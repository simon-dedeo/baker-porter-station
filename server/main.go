// Baker-Porter Station — High-Concurrency Binary WebSocket Ghost Relay
// Features:
// - Strict 1,000-visitor active capacity ("Station Full, Please Wait" above cap)
// - /status endpoint returning live ghost count, full flag, and CMU IP exemption
// - 30-minute idle eviction for non-CMU IPs (CMU campus & VPN IPs exempt!)
// - Floor partitioning + 32m spatial hash grid AOI (nearest K=48 ghosts per visitor)
// - Pure Go stdlib RFC 6455 binary WebSockets (zero external deps)

package main

import (
	"bufio"
	"crypto/sha1"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"io"
	"log"
	"math"
	"net"
	"net/http"
	"os"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
	"unicode/utf8"
)

const (
	wsGUID         = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
	numFloors      = 6
	cellSizeCm     = 3200 // 32m spatial hash cells
	maxVisible     = 48
	maxScanPerCell = 96
	maxRangeSq     = int64(7000) * int64(7000) // 70m visibility
	tickInterval   = 166 * time.Millisecond    // ~6 Hz
	readTimeout    = 45 * time.Second
	writeTimeout   = 4 * time.Second
	maxPayloadLen  = 512
	maxChatBytes   = 240
	maxChatRangeSq = int64(1600) * int64(1600) // 16m max proximity for direct shadow chat
	idleBootSec    = 30 * 60                   // 30 minutes for non-CMU visitors
)

var (
	maxConns = envInt("BP_MAX_CONNS", 1000)
	maxPerIP = envInt("BP_MAX_PER_IP", 120)
	cmuNets  []*net.IPNet
)

func init() {
	// Exact CMU campus public prefixes + campus RFC1918 / loopback ranges (matching /etc/caddy/Caddyfile)
	cidrs := []string{
		"128.2.0.0/16",
		"128.237.0.0/16",
		"192.12.32.0/24",
		"192.58.107.0/24",
		"192.80.210.0/24",
		"192.5.146.0/24",
		"204.194.28.0/22",
		"2607:fb28::/32",
		"10.0.0.0/8",
		"172.16.0.0/12",
		"192.168.0.0/16",
		"127.0.0.0/8",
		"::1/128",
		"fc00::/7",
	}
	for _, c := range cidrs {
		if _, ipnet, err := net.ParseCIDR(c); err == nil {
			cmuNets = append(cmuNets, ipnet)
		}
	}
}

func isCMUIP(raw string) bool {
	ip := net.ParseIP(strings.TrimSpace(raw))
	if ip == nil {
		return false
	}
	for _, n := range cmuNets {
		if n.Contains(ip) {
			return true
		}
	}
	return false
}

func envInt(key string, def int) int {
	if v := os.Getenv(key); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 {
			return n
		}
	}
	return def
}

type Client struct {
	id     uint16
	ip     string
	isCMU  bool
	conn   net.Conn
	sendCh chan []byte
	done   chan struct{}
	closed atomic.Bool

	packedState  atomic.Uint64
	active       atomic.Bool
	lastMoveUnix atomic.Int64
}

type clientSnap struct {
	c        *Client
	id       uint16
	floorIdx uint8
	flags    uint8
	x        int16
	z        int16
	yaw      uint16
}

func packState(floorIdx uint8, x, z int16, yaw uint16, flags uint8) uint64 {
	if floorIdx >= numFloors {
		floorIdx = 2
	}
	return uint64(floorIdx&0x7) |
		(uint64(flags&0x1F) << 3) |
		(uint64(yaw) << 8) |
		(uint64(uint16(x)) << 24) |
		(uint64(uint16(z)) << 40)
}

func unpackState(v uint64) (floorIdx uint8, x, z int16, yaw uint16, flags uint8) {
	floorIdx = uint8(v & 0x7)
	flags = uint8((v >> 3) & 0x1F)
	yaw = uint16((v >> 8) & 0xFFFF)
	x = int16(uint16((v >> 24) & 0xFFFF))
	z = int16(uint16((v >> 40) & 0xFFFF))
	return
}

type cellKey struct {
	cx, cz int16
}

type Hub struct {
	mu       sync.RWMutex
	clients  map[uint16]*Client
	ipCounts map[string]int
	nextID   uint16

	peakOnline atomic.Int64
	lastTickUs atomic.Int64
	totalMsgs  atomic.Uint64
	chatMsgs   atomic.Uint64
	idleBoots  atomic.Uint64
	byFloor    [numFloors]atomic.Int32
}

func newHub() *Hub {
	return &Hub{
		clients:  make(map[uint16]*Client, 1024),
		ipCounts: make(map[string]int, 512),
		nextID:   1,
	}
}

func (h *Hub) register(conn net.Conn, ip string) (*Client, error) {
	h.mu.Lock()
	defer h.mu.Unlock()

	if len(h.clients) >= maxConns {
		return nil, errors.New("station full")
	}
	if ip != "127.0.0.1" && ip != "::1" && h.ipCounts[ip] >= maxPerIP {
		return nil, errors.New("too many connections from IP")
	}

	var id uint16
	for tries := 0; tries < 65535; tries++ {
		cand := h.nextID
		h.nextID++
		if cand == 0 {
			cand = 1
			h.nextID = 2
		}
		if _, exists := h.clients[cand]; !exists {
			id = cand
			break
		}
	}
	if id == 0 {
		return nil, errors.New("no free client ids")
	}

	c := &Client{
		id:     id,
		ip:     ip,
		isCMU:  isCMUIP(ip),
		conn:   conn,
		sendCh: make(chan []byte, 8),
		done:   make(chan struct{}),
	}
	c.packedState.Store(packState(2, 15233, -455, 16384, 0))
	c.active.Store(false)
	c.lastMoveUnix.Store(time.Now().Unix())

	h.clients[id] = c
	h.ipCounts[ip]++
	cur := int64(len(h.clients))
	for {
		peak := h.peakOnline.Load()
		if cur <= peak || h.peakOnline.CompareAndSwap(peak, cur) {
			break
		}
	}
	return c, nil
}

func (h *Hub) unregister(c *Client) {
	if c.closed.Swap(true) {
		return
	}
	close(c.done)
	_ = c.conn.Close()

	h.mu.Lock()
	if _, ok := h.clients[c.id]; ok {
		delete(h.clients, c.id)
		h.ipCounts[c.ip]--
		if h.ipCounts[c.ip] <= 0 {
			delete(h.ipCounts, c.ip)
		}
	}
	h.mu.Unlock()
}

// Reap non-CMU visitors who have been idle > 30 minutes
func (h *Hub) runIdleSweeper() {
	ticker := time.NewTicker(15 * time.Second)
	defer ticker.Stop()

	bootFrame := encodeWSBinaryFrame(2)
	bootFrame[len(bootFrame)-2] = 0x03 // opcode 0x03 = Idle Boot to Main Screen
	bootFrame[len(bootFrame)-1] = 0x01

	for range ticker.C {
		cutoff := time.Now().Unix() - idleBootSec
		var victims []*Client

		h.mu.RLock()
		for _, c := range h.clients {
			if c.isCMU {
				continue // CMU IPs are exempt from idle eviction
			}
			if c.lastMoveUnix.Load() < cutoff {
				victims = append(victims, c)
			}
		}
		h.mu.RUnlock()

		for _, v := range victims {
			if !v.closed.Load() {
				select {
				case v.sendCh <- bootFrame:
				default:
				}
				h.idleBoots.Add(1)
				// Allow 150ms for the boot notice frame to flush before closing
				go func(cl *Client) {
					time.Sleep(150 * time.Millisecond)
					h.unregister(cl)
				}(v)
			}
		}
	}
}

func (h *Hub) runBroadcastLoop() {
	ticker := time.NewTicker(tickInterval)
	defer ticker.Stop()

	workers := runtime.NumCPU()
	if workers > 16 {
		workers = 16
	}
	if workers < 2 {
		workers = 2
	}

	var snaps []clientSnap
	var grids [numFloors]map[cellKey][]int
	for f := 0; f < numFloors; f++ {
		grids[f] = make(map[cellKey][]int, 64)
	}

	for range ticker.C {
		t0 := time.Now()

		snaps = snaps[:0]
		h.mu.RLock()
		totalOnline := len(h.clients)
		for _, c := range h.clients {
			if !c.active.Load() {
				continue
			}
			fl, x, z, yaw, flags := unpackState(c.packedState.Load())
			snaps = append(snaps, clientSnap{
				c:        c,
				id:       c.id,
				floorIdx: fl,
				flags:    flags,
				x:        x,
				z:        z,
				yaw:      yaw,
			})
		}
		h.mu.RUnlock()

		var floorCounts [numFloors]int
		for f := 0; f < numFloors; f++ {
			for k := range grids[f] {
				grids[f][k] = grids[f][k][:0]
			}
		}

		for i := range snaps {
			s := &snaps[i]
			fl := s.floorIdx
			if fl >= numFloors {
				fl = 2
			}
			floorCounts[fl]++
			ck := cellKey{
				cx: int16(math.Floor(float64(s.x) / float64(cellSizeCm))),
				cz: int16(math.Floor(float64(s.z) / float64(cellSizeCm))),
			}
			g := grids[fl]
			if len(g[ck]) < maxScanPerCell {
				g[ck] = append(g[ck], i)
			}
		}

		for f := 0; f < numFloors; f++ {
			h.byFloor[f].Store(int32(floorCounts[f]))
		}

		if len(snaps) == 0 {
			h.lastTickUs.Store(time.Since(t0).Microseconds())
			continue
		}

		n := len(snaps)
		chunk := (n + workers - 1) / workers
		var wg sync.WaitGroup
		var sentCount atomic.Uint64

		for w := 0; w < workers; w++ {
			start := w * chunk
			if start >= n {
				break
			}
			end := start + chunk
			if end > n {
				end = n
			}
			wg.Add(1)
			go func(lo, hi int) {
				defer wg.Done()
				type cand struct {
					idx int
					d2  int64
				}
				cands := make([]cand, 0, maxVisible+8)

				for i := lo; i < hi; i++ {
					me := &snaps[i]
					fl := me.floorIdx
					grid := grids[fl]
					cx := int16(math.Floor(float64(me.x) / float64(cellSizeCm)))
					cz := int16(math.Floor(float64(me.z) / float64(cellSizeCm)))

					cands = cands[:0]
					for dx := int16(-1); dx <= 1; dx++ {
						for dz := int16(-1); dz <= 1; dz++ {
							bucket := grid[cellKey{cx + dx, cz + dz}]
							for _, oIdx := range bucket {
								if oIdx == i {
									continue
								}
								o := &snaps[oIdx]
								rx := int64(o.x) - int64(me.x)
								rz := int64(o.z) - int64(me.z)
								d2 := rx*rx + rz*rz
								if d2 > maxRangeSq {
									continue
								}
								if len(cands) < maxVisible {
									cands = append(cands, cand{idx: oIdx, d2: d2})
								} else {
									maxI := 0
									maxD := cands[0].d2
									for k := 1; k < len(cands); k++ {
										if cands[k].d2 > maxD {
											maxD = cands[k].d2
											maxI = k
										}
									}
									if d2 < maxD {
										cands[maxI] = cand{idx: oIdx, d2: d2}
									}
								}
							}
						}
					}

					payloadLen := 6 + len(cands)*10
					frame := encodeWSBinaryFrame(payloadLen)
					off := len(frame) - payloadLen
					frame[off] = 0x02
					binary.LittleEndian.PutUint16(frame[off+1:off+3], uint16(minInt(totalOnline, 65535)))
					binary.LittleEndian.PutUint16(frame[off+3:off+5], uint16(minInt(floorCounts[fl], 65535)))
					frame[off+5] = uint8(len(cands))
					p := off + 6
					for _, cd := range cands {
						o := &snaps[cd.idx]
						binary.LittleEndian.PutUint16(frame[p:p+2], o.id)
						binary.LittleEndian.PutUint16(frame[p+2:p+4], uint16(o.x))
						binary.LittleEndian.PutUint16(frame[p+4:p+6], uint16(o.z))
						binary.LittleEndian.PutUint16(frame[p+6:p+8], o.yaw)
						frame[p+8] = o.flags
						frame[p+9] = o.floorIdx
						p += 10
					}

					// Keep headroom in sendCh so chat/welcome/pong/boot control frames are never dropped
					if !me.c.closed.Load() && len(me.c.sendCh) < 4 {
						select {
						case me.c.sendCh <- frame:
							sentCount.Add(1)
						default:
						}
					}
				}
			}(start, end)
		}
		wg.Wait()
		h.totalMsgs.Add(sentCount.Load())
		h.lastTickUs.Store(time.Since(t0).Microseconds())
	}
}

func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func encodeWSBinaryFrame(payloadLen int) []byte {
	if payloadLen < 126 {
		buf := make([]byte, 2+payloadLen)
		buf[0] = 0x82
		buf[1] = byte(payloadLen)
		return buf
	}
	buf := make([]byte, 4+payloadLen)
	buf[0] = 0x82
	buf[1] = 126
	binary.BigEndian.PutUint16(buf[2:4], uint16(payloadLen))
	return buf
}

func encodeWSPong(payload []byte) []byte {
	n := len(payload)
	if n > 125 {
		n = 125
	}
	buf := make([]byte, 2+n)
	buf[0] = 0x8A
	buf[1] = byte(n)
	copy(buf[2:], payload[:n])
	return buf
}

func (h *Hub) handleWS(w http.ResponseWriter, r *http.Request) {
	if !strings.EqualFold(r.Header.Get("Upgrade"), "websocket") {
		http.Error(w, "Expected WebSocket Upgrade", http.StatusUpgradeRequired)
		return
	}
	key := strings.TrimSpace(r.Header.Get("Sec-WebSocket-Key"))
	if key == "" {
		http.Error(w, "Missing Sec-WebSocket-Key", http.StatusBadRequest)
		return
	}

	hj, ok := w.(http.Hijacker)
	if !ok {
		http.Error(w, "Hijacking unsupported", http.StatusInternalServerError)
		return
	}

	ip := clientIP(r)
	conn, rw, err := hj.Hijack()
	if err != nil {
		return
	}

	c, err := h.register(conn, ip)
	if err != nil {
		_, _ = conn.Write([]byte("HTTP/1.1 503 Service Unavailable\r\nContent-Length: 12\r\n\r\nStation Full"))
		_ = conn.Close()
		return
	}

	sum := sha1.Sum([]byte(key + wsGUID))
	accept := base64.StdEncoding.EncodeToString(sum[:])
	resp := "HTTP/1.1 101 Switching Protocols\r\n" +
		"Upgrade: websocket\r\n" +
		"Connection: Upgrade\r\n" +
		"Sec-WebSocket-Accept: " + accept + "\r\n\r\n"
	_ = conn.SetWriteDeadline(time.Now().Add(writeTimeout))
	if _, err := conn.Write([]byte(resp)); err != nil {
		h.unregister(c)
		return
	}

	// Send initial welcome frame: [0x04, isCMU, selfIdLo, selfIdHi]
	welcome := encodeWSBinaryFrame(4)
	wOff := len(welcome) - 4
	welcome[wOff] = 0x04
	if c.isCMU {
		welcome[wOff+1] = 1
	} else {
		welcome[wOff+1] = 0
	}
	binary.LittleEndian.PutUint16(welcome[wOff+2:wOff+4], c.id)
	c.sendCh <- welcome

	go func() {
		defer h.unregister(c)
		for {
			select {
			case <-c.done:
				return
			case frame := <-c.sendCh:
				_ = conn.SetWriteDeadline(time.Now().Add(writeTimeout))
				if _, err := conn.Write(frame); err != nil {
					return
				}
			}
		}
	}()

	defer h.unregister(c)
	br := rw.Reader
	if br == nil {
		br = bufio.NewReaderSize(conn, 256)
	}
	var hdr [2]byte
	var maskKey [4]byte
	var payload [maxPayloadLen]byte
	chatTokens := 5.0
	lastChatCheck := time.Now()

	for {
		_ = conn.SetReadDeadline(time.Now().Add(readTimeout))
		if _, err := io.ReadFull(br, hdr[:]); err != nil {
			return
		}
		opcode := hdr[0] & 0x0F
		masked := (hdr[1] & 0x80) != 0
		plen := int(hdr[1] & 0x7F)
		if plen == 126 {
			var ext [2]byte
			if _, err := io.ReadFull(br, ext[:]); err != nil {
				return
			}
			plen = int(binary.BigEndian.Uint16(ext[:]))
		} else if plen == 127 {
			return
		}
		if plen > maxPayloadLen {
			return
		}
		if masked {
			if _, err := io.ReadFull(br, maskKey[:]); err != nil {
				return
			}
		}
		if plen > 0 {
			if _, err := io.ReadFull(br, payload[:plen]); err != nil {
				return
			}
			if masked {
				for i := 0; i < plen; i++ {
					payload[i] ^= maskKey[i&3]
				}
			}
		}

		switch opcode {
		case 0x8:
			return
		case 0x9:
			select {
			case c.sendCh <- encodeWSPong(payload[:plen]):
			default:
			}
		case 0xA:
		case 0x2:
			if plen >= 9 && payload[0] == 0x01 {
				fl := payload[1]
				x := int16(binary.LittleEndian.Uint16(payload[2:4]))
				z := int16(binary.LittleEndian.Uint16(payload[4:6]))
				yaw := binary.LittleEndian.Uint16(payload[6:8])
				flags := payload[8]
				next := packState(fl, x, z, yaw, flags)
				prev := c.packedState.Swap(next)
				c.active.Store(true)
				// Refresh idle clock only if visitor actually moved, turned, or interacted (bit 3 = activeInput)
				if next != prev || (flags&8) != 0 {
					c.lastMoveUnix.Store(time.Now().Unix())
				}
			} else if plen >= 4 && payload[0] == 0x05 && c.active.Load() {
				// Proximity shadow chat: [0x05, targetId (uint16 LE), utf8 text...]
				now := time.Now()
				chatTokens += now.Sub(lastChatCheck).Seconds() * 1.5
				if chatTokens > 5.0 {
					chatTokens = 5.0
				}
				lastChatCheck = now
				if chatTokens >= 1.0 {
					chatTokens -= 1.0
					targetID := binary.LittleEndian.Uint16(payload[1:3])
					msg := sanitizeChatText(payload[3:plen])
					if len(msg) > 0 && targetID != 0 && targetID != c.id {
						c.lastMoveUnix.Store(now.Unix())
						h.relayProximityChat(c, targetID, msg)
					}
				}
			}
		}
	}
}

func sanitizeChatText(raw []byte) []byte {
	// Replace control characters with spaces and enforce valid UTF-8 <= maxChatBytes
	clean := make([]byte, 0, minInt(len(raw), maxChatBytes))
	for len(raw) > 0 {
		r, size := utf8.DecodeRune(raw)
		raw = raw[size:]
		if r == utf8.RuneError && size == 1 {
			continue
		}
		if r < 0x20 || r == 0x7f {
			clean = append(clean, ' ')
			continue
		}
		var buf [4]byte
		n := utf8.EncodeRune(buf[:], r)
		if len(clean)+n > maxChatBytes {
			break
		}
		clean = append(clean, buf[:n]...)
	}
	return []byte(strings.TrimSpace(string(clean)))
}

func (h *Hub) relayProximityChat(sender *Client, targetID uint16, msg []byte) {
	h.mu.RLock()
	target := h.clients[targetID]
	h.mu.RUnlock()
	if target == nil || target.closed.Load() || !target.active.Load() {
		return
	}

	flA, xA, zA, _, _ := unpackState(sender.packedState.Load())
	flB, xB, zB, _, _ := unpackState(target.packedState.Load())
	if flA != flB {
		return
	}
	dx := int64(xA) - int64(xB)
	dz := int64(zA) - int64(zB)
	if dx*dx+dz*dz > maxChatRangeSq {
		return
	}

	plen := 3 + len(msg)
	frame := encodeWSBinaryFrame(plen)
	off := len(frame) - plen
	frame[off] = 0x05
	binary.LittleEndian.PutUint16(frame[off+1:off+3], sender.id)
	copy(frame[off+3:], msg)

	if !target.closed.Load() {
		select {
		case target.sendCh <- frame:
			h.chatMsgs.Add(1)
		default:
		}
	}
}

func clientIP(r *http.Request) string {
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		if idx := strings.IndexByte(xff, ','); idx >= 0 {
			return strings.TrimSpace(xff[:idx])
		}
		return strings.TrimSpace(xff)
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func (h *Hub) handleStatus(w http.ResponseWriter, r *http.Request) {
	h.mu.RLock()
	online := len(h.clients)
	h.mu.RUnlock()

	ip := clientIP(r)
	resp := map[string]any{
		"online":       online,
		"maxConns":     maxConns,
		"full":         online >= maxConns,
		"isCMU":        isCMUIP(ip),
		"idleLimitSec": idleBootSec,
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(resp)
}

func (h *Hub) handleHealth(w http.ResponseWriter, _ *http.Request) {
	var ms runtime.MemStats
	runtime.ReadMemStats(&ms)

	h.mu.RLock()
	online := len(h.clients)
	h.mu.RUnlock()

	floors := map[string]int32{
		"B": h.byFloor[0].Load(),
		"A": h.byFloor[1].Load(),
		"1": h.byFloor[2].Load(),
		"2": h.byFloor[3].Load(),
		"3": h.byFloor[4].Load(),
		"4": h.byFloor[5].Load(),
	}
	resp := map[string]any{
		"status":      "ok",
		"online":      online,
		"peakOnline":  h.peakOnline.Load(),
		"byFloor":     floors,
		"lastTickMs":  float64(h.lastTickUs.Load()) / 1000.0,
		"totalFrames": h.totalMsgs.Load(),
		"chatMsgs":    h.chatMsgs.Load(),
		"idleBoots":   h.idleBoots.Load(),
		"goroutines":  runtime.NumGoroutine(),
		"allocMB":     math.Round(float64(ms.Alloc)/1048576.0*10) / 10,
		"sysMB":       math.Round(float64(ms.Sys)/1048576.0*10) / 10,
		"maxConns":    maxConns,
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(resp)
}

func main() {
	addr := os.Getenv("BP_LISTEN")
	if addr == "" {
		addr = "127.0.0.1:8772"
	}

	hub := newHub()
	go hub.runBroadcastLoop()
	go hub.runIdleSweeper()

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", hub.handleWS)
	mux.HandleFunc("/baker-porter/ws", hub.handleWS)
	mux.HandleFunc("/status", hub.handleStatus)
	mux.HandleFunc("/baker-porter/status", hub.handleStatus)
	mux.HandleFunc("/healthz", hub.handleHealth)
	mux.HandleFunc("/baker-porter/healthz", hub.handleHealth)

	srv := &http.Server{
		Addr:              addr,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("Baker-Porter Ghost Relay listening on %s (maxConns=%d, maxPerIP=%d, idleBoot=%ds, CPUs=%d)",
		addr, maxConns, maxPerIP, idleBootSec, runtime.NumCPU())
	if err := srv.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}

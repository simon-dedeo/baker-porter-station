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
	"context"
	"crypto/rand"
	"crypto/sha1"
	"encoding/base64"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"log"
	"math"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"
	"time"
	"unicode/utf8"
)

const (
	wsGUID         = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
	numFloors      = 8
	cellSizeCm     = 3200 // 32m spatial hash cells
	maxVisible     = 48
	maxScanPerCell = 96
	maxRangeSq     = int64(7000) * int64(7000) // 70m visibility
	tickInterval   = 166 * time.Millisecond    // ~6 Hz
	readTimeout    = 95 * time.Second          // >60s so browser-throttled background-tab timers stay connected
	writeTimeout   = 4 * time.Second
	maxPayloadLen  = 16384
	maxChatBytes   = 240
	maxChatRangeSq = int64(1600) * int64(1600) // 16m max proximity for direct shadow chat
	idleBootSec    = 30 * 60                   // 30 minutes for non-CMU visitors
	maxUsageLogSz  = 50 * 1024 * 1024          // 50 MB rotation threshold
	maxLogEntries  = 500
	maxBoards      = 64
	maxOpsPerBoard = 120
	maxWorldFx     = 32

	podHomeX = float32(-103.51)
	podHomeY = float32(5.1872)
	podHomeZ = float32(-11.46)
)

var (
	floorIDs = [numFloors]string{"C", "B", "B.5", "A", "1", "2", "3", "4"}
	maxConns = envInt("BP_MAX_CONNS", 1000)
	maxPerIP = envInt("BP_MAX_PER_IP", 250)
	cmuNets  []*net.IPNet
	usage    *usageLogger
	store    *StationStore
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

type ipRate struct {
	tokens float64
	last   time.Time
}

type usageLogger struct {
	enabled          bool
	path             string
	excludeIPs       []net.IP
	excludeNets      []*net.IPNet
	mu               sync.Mutex
	file             *os.File
	written          int64
	rates            map[string]*ipRate
	lastRateWalk     time.Time
	recentSessions   map[string]int64
	lastSessionPrune time.Time
	lastVisitorUnix  atomic.Int64
	loggedEvents     atomic.Uint64
}

func newUsageLogger(pathRaw, excludeRaw string) *usageLogger {
	p := strings.TrimSpace(pathRaw)
	now := time.Now()
	u := &usageLogger{
		enabled:          p != "",
		path:             p,
		rates:            make(map[string]*ipRate, 128),
		lastRateWalk:     now,
		recentSessions:   make(map[string]int64, 256),
		lastSessionPrune: now,
	}
	for _, tok := range strings.FieldsFunc(excludeRaw, func(r rune) bool {
		return r == ',' || r == ';' || r == ' ' || r == '\t' || r == '\n'
	}) {
		tok = strings.TrimSpace(tok)
		if tok == "" {
			continue
		}
		if strings.Contains(tok, "/") {
			if _, ipnet, err := net.ParseCIDR(tok); err == nil {
				u.excludeNets = append(u.excludeNets, ipnet)
			}
		} else if ip := net.ParseIP(tok); ip != nil {
			u.excludeIPs = append(u.excludeIPs, ip)
		}
	}
	if u.enabled {
		u.seedRecentFromDisk()
	}
	return u
}

func (u *usageLogger) seedRecentFromDisk() {
	cutoff := time.Now().Unix() - 86400
	var latest int64
	scanTail := func(filePath string, maxTail int64) {
		f, err := os.Open(filePath)
		if err != nil {
			return
		}
		defer f.Close()
		st, err := f.Stat()
		if err != nil || st.Size() == 0 {
			return
		}
		offset := int64(0)
		if st.Size() > maxTail {
			offset = st.Size() - maxTail
			_, _ = f.Seek(offset, io.SeekStart)
		}
		sc := bufio.NewScanner(f)
		sc.Buffer(make([]byte, 64*1024), 256*1024)
		if offset > 0 {
			// Discard partial first line after mid-file seek
			_ = sc.Scan()
		}
		for sc.Scan() {
			var row struct {
				TS        string `json:"ts"`
				IP        string `json:"ip"`
				Event     string `json:"event"`
				SessionID string `json:"sessionId"`
			}
			if err := json.Unmarshal(sc.Bytes(), &row); err != nil || row.IP == "" {
				continue
			}
			if u.isExcluded(row.IP) {
				continue
			}
			tm, err := time.Parse(time.RFC3339Nano, row.TS)
			if err != nil {
				continue
			}
			unix := tm.Unix()
			if unix > latest {
				latest = unix
			}
			if unix >= cutoff {
				key := row.SessionID
				if key == "" {
					key = row.IP
				}
				if prev, ok := u.recentSessions[key]; !ok || unix > prev {
					u.recentSessions[key] = unix
				}
			}
		}
	}
	scanTail(u.path+".1", 2*1024*1024)
	scanTail(u.path, 4*1024*1024)
	if latest > 0 {
		u.lastVisitorUnix.Store(latest)
	}
}

func (u *usageLogger) visitorStats() (visitors24h int, lastAgoSec int64) {
	if u == nil || !u.enabled {
		return 0, -1
	}
	now := time.Now()
	nowUnix := now.Unix()
	cutoff := nowUnix - 86400

	u.mu.Lock()
	if now.Sub(u.lastSessionPrune) > 60*time.Second || len(u.recentSessions) > 4096 {
		for k, ts := range u.recentSessions {
			if ts < cutoff {
				delete(u.recentSessions, k)
			}
		}
		u.lastSessionPrune = now
	}
	for _, ts := range u.recentSessions {
		if ts >= cutoff {
			visitors24h++
		}
	}
	u.mu.Unlock()

	last := u.lastVisitorUnix.Load()
	if last <= 0 {
		return visitors24h, -1
	}
	ago := nowUnix - last
	if ago < 0 {
		ago = 0
	}
	return visitors24h, ago
}

func (u *usageLogger) isExcluded(raw string) bool {
	if u == nil || !u.enabled {
		return true
	}
	ip := net.ParseIP(strings.TrimSpace(raw))
	if ip == nil {
		return false
	}
	for _, ex := range u.excludeIPs {
		if ex.Equal(ip) {
			return true
		}
	}
	for _, n := range u.excludeNets {
		if n.Contains(ip) {
			return true
		}
	}
	return false
}

func (u *usageLogger) allowEvent(ip string) bool {
	if u == nil || !u.enabled {
		return false
	}
	now := time.Now()
	u.mu.Lock()
	defer u.mu.Unlock()

	if len(u.rates) > 512 && now.Sub(u.lastRateWalk) > 3*time.Minute {
		for k, st := range u.rates {
			if now.Sub(st.last) > 5*time.Minute {
				delete(u.rates, k)
			}
		}
		u.lastRateWalk = now
	}

	st, ok := u.rates[ip]
	if !ok {
		u.rates[ip] = &ipRate{tokens: 29.0, last: now}
		return true
	}
	st.tokens += now.Sub(st.last).Seconds() * 3.0
	if st.tokens > 30.0 {
		st.tokens = 30.0
	}
	st.last = now
	if st.tokens < 1.0 {
		return false
	}
	st.tokens -= 1.0
	return true
}

func (u *usageLogger) openLocked() error {
	if u.file != nil {
		return nil
	}
	f, err := os.OpenFile(u.path, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		return err
	}
	_ = os.Chmod(u.path, 0644)
	if st, err := f.Stat(); err == nil {
		u.written = st.Size()
	}
	u.file = f
	return nil
}

func (u *usageLogger) logEvent(ip string, fields map[string]any) {
	if u.isExcluded(ip) {
		return
	}
	rec := make(map[string]any, len(fields)+3)
	for k, v := range fields {
		rec[k] = v
	}
	rec["ts"] = time.Now().UTC().Format("2006-01-02T15:04:05.000Z")
	rec["ip"] = ip
	rec["isCMU"] = isCMUIP(ip)

	line, err := json.Marshal(rec)
	if err != nil {
		return
	}
	line = append(line, '\n')

	now := time.Now()
	nowUnix := now.Unix()
	u.lastVisitorUnix.Store(nowUnix)
	sidKey, _ := fields["sessionId"].(string)
	if sidKey == "" {
		sidKey = ip
	}

	u.mu.Lock()
	defer u.mu.Unlock()
	u.recentSessions[sidKey] = nowUnix
	if len(u.recentSessions) > 4096 && now.Sub(u.lastSessionPrune) > 60*time.Second {
		cutoff := nowUnix - 86400
		for k, ts := range u.recentSessions {
			if ts < cutoff {
				delete(u.recentSessions, k)
			}
		}
		u.lastSessionPrune = now
	}
	if err := u.openLocked(); err != nil {
		return
	}
	if u.written+int64(len(line)) > maxUsageLogSz {
		_ = u.file.Close()
		u.file = nil
		u.written = 0
		rot := u.path + ".1"
		_ = os.Rename(u.path, rot)
		_ = os.Chmod(rot, 0644)
		if err := u.openLocked(); err != nil {
			return
		}
	}
	if n, err := u.file.Write(line); err == nil {
		u.written += int64(n)
		u.loggedEvents.Add(1)
	}
}

func randomHexID(nBytes int) string {
	b := make([]byte, nBytes)
	if _, err := rand.Read(b); err != nil {
		return strconv.FormatInt(time.Now().UnixNano(), 36)
	}
	return hex.EncodeToString(b)
}

func sanitizeToken(raw string, maxLen int) string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return ""
	}
	var b strings.Builder
	for i := 0; i < len(raw) && b.Len() < maxLen; i++ {
		ch := raw[i]
		if (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch == '_' || ch == '-' {
			b.WriteByte(ch)
		}
	}
	return b.String()
}

func isValidEventName(name string) bool {
	if len(name) < 2 || len(name) > 40 {
		return false
	}
	for i := 0; i < len(name); i++ {
		ch := name[i]
		if !((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9') || ch == '_') {
			return false
		}
	}
	return true
}

func sanitizeLogString(s string, maxBytes int) string {
	return string(sanitizeBytesUTF8([]byte(s), maxBytes))
}

func sanitizeClientTelemetry(rawBytes []byte) (sid string, evName string, clean map[string]any, ok bool) {
	var raw map[string]any
	if err := json.Unmarshal(rawBytes, &raw); err != nil || len(raw) == 0 {
		return "", "", nil, false
	}
	evRaw, _ := raw["event"].(string)
	evName = strings.TrimSpace(evRaw)
	if !isValidEventName(evName) {
		return "", "", nil, false
	}
	if sRaw, okS := raw["sid"].(string); okS {
		sid = sanitizeToken(sRaw, 24)
	}

	reserved := map[string]bool{
		"event": true, "sid": true, "ts": true, "ip": true,
		"isCMU": true, "clientId": true, "sessionId": true, "source": true, "ua": true,
	}
	clean = make(map[string]any, minInt(len(raw), 16))
	kept := 0
	for k, v := range raw {
		if kept >= 16 {
			break
		}
		if reserved[k] {
			continue
		}
		key := sanitizeToken(k, 32)
		if key == "" || reserved[key] {
			continue
		}
		switch val := v.(type) {
		case string:
			clean[key] = sanitizeLogString(val, 240)
			kept++
		case float64:
			if !math.IsNaN(val) && !math.IsInf(val, 0) {
				clean[key] = math.Round(val*1000.0) / 1000.0
				kept++
			}
		case bool:
			clean[key] = val
			kept++
		case []any:
			arr := make([]any, 0, minInt(len(val), 8))
			for _, elem := range val {
				if len(arr) >= 8 {
					break
				}
				switch ev := elem.(type) {
				case string:
					arr = append(arr, sanitizeLogString(ev, 32))
				case float64:
					if !math.IsNaN(ev) && !math.IsInf(ev, 0) {
						arr = append(arr, math.Round(ev*100.0)/100.0)
					}
				}
			}
			clean[key] = arr
			kept++
		}
	}
	return sid, evName, clean, true
}

type Client struct {
	id          uint16
	ip          string
	isCMU       bool
	excluded    bool
	sessionID   string
	connectedAt time.Time
	conn        net.Conn
	sendCh      chan []byte
	done        chan struct{}
	closed      atomic.Bool
	bootedIdle  atomic.Bool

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
		floorIdx = 4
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

type EvaPodState struct {
	status         uint8 // 0 = docked, 1 = flying, 2 = homing (auto-returning after disconnect)
	pilotID        uint16
	flags          uint8 // bit0 = headlamps, bit1 = claws flexing, bit2 = RCS thrusting
	x, y, z        float32
	yaw, pitch     float32
	roll           float32
	pilotName      string
	lastUpdate     time.Time
	dirtyBroadcast bool
}

type Hub struct {
	mu           sync.RWMutex
	clients      map[uint16]*Client
	ipCounts     map[string]int
	ipLastActive map[string]int64
	ipEmptyDrops map[string]int
	nextID       uint16

	podMu sync.Mutex
	pod   EvaPodState

	liftMu sync.RWMutex
	lifts  map[string]string

	akMu    sync.Mutex
	akBody  []byte
	akAt    time.Time

	ghMu    sync.Mutex
	ghBody  []byte
	ghAt    time.Time

	gnMu    sync.Mutex
	gnBody  []byte
	gnAt    time.Time

	peakOnline atomic.Int64
	lastTickUs atomic.Int64
	totalMsgs  atomic.Uint64
	chatMsgs   atomic.Uint64
	idleBoots  atomic.Uint64
	byFloor    [numFloors]atomic.Int32
	evaCount   atomic.Int32
}

func newHub() *Hub {
	return &Hub{
		clients:      make(map[uint16]*Client, 1024),
		ipCounts:     make(map[string]int, 512),
		ipLastActive: make(map[string]int64, 512),
		ipEmptyDrops: make(map[string]int, 512),
		nextID:       1,
		pod: EvaPodState{
			status: 0,
			flags:  1,
			x:      podHomeX,
			y:      podHomeY,
			z:      podHomeZ,
		},
		lifts: map[string]string{
			"baker_east":   "1",
			"porter_west":  "1",
			"adamson_lift": "1",
		},
	}
}

func isValidLiftFloor(liftID, fl string) bool {
	switch liftID {
	case "baker_east":
		return fl == "A" || fl == "1" || fl == "2" || fl == "3"
	case "porter_west":
		return fl == "A" || fl == "1" || fl == "2"
	case "adamson_lift":
		return fl == "A" || fl == "1"
	}
	return false
}

func (h *Hub) getLiftSyncFrame(fromID uint16) []byte {
	h.liftMu.RLock()
	cp := make(map[string]string, len(h.lifts))
	for k, v := range h.lifts {
		cp[k] = v
	}
	h.liftMu.RUnlock()
	msg := map[string]any{
		"t":     "lift_sync",
		"lifts": cp,
	}
	if fromID != 0 {
		msg["from"] = fromID
	}
	fr, err := encodeCollabJSONFrame(msg)
	if err != nil {
		return nil
	}
	return fr
}

func (h *Hub) setLiftFloor(liftID, floorID string, fromID uint16) []byte {
	if !isValidLiftFloor(liftID, floorID) {
		return nil
	}
	h.liftMu.Lock()
	if h.lifts == nil {
		h.lifts = map[string]string{"baker_east": "1", "porter_west": "1", "adamson_lift": "1"}
	}
	h.lifts[liftID] = floorID
	h.liftMu.Unlock()
	return h.getLiftSyncFrame(fromID)
}

func (h *Hub) resetLiftsToFloor1() {
	h.liftMu.Lock()
	h.lifts = map[string]string{
		"baker_east":   "1",
		"porter_west":  "1",
		"adamson_lift": "1",
	}
	h.liftMu.Unlock()
}

func clampF32(v, lo, hi float32) float32 {
	if math.IsNaN(float64(v)) || math.IsInf(float64(v), 0) {
		return 0
	}
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func lerpAngleF32(cur, tgt, alpha float32) float32 {
	diff := float64(tgt - cur)
	for diff > math.Pi {
		diff -= 2 * math.Pi
	}
	for diff < -math.Pi {
		diff += 2 * math.Pi
	}
	return cur + float32(diff)*alpha
}

func encodePodFrameLocked(p *EvaPodState) []byte {
	nameBytes := sanitizeBytesUTF8([]byte(p.pilotName), 28)
	plen := 30 + len(nameBytes)
	frame := encodeWSBinaryFrame(plen)
	off := len(frame) - plen
	frame[off] = 0x08
	frame[off+1] = p.status
	binary.LittleEndian.PutUint16(frame[off+2:off+4], p.pilotID)
	frame[off+4] = p.flags
	binary.LittleEndian.PutUint32(frame[off+5:off+9], math.Float32bits(p.x))
	binary.LittleEndian.PutUint32(frame[off+9:off+13], math.Float32bits(p.y))
	binary.LittleEndian.PutUint32(frame[off+13:off+17], math.Float32bits(p.z))
	binary.LittleEndian.PutUint32(frame[off+17:off+21], math.Float32bits(p.yaw))
	binary.LittleEndian.PutUint32(frame[off+21:off+25], math.Float32bits(p.pitch))
	binary.LittleEndian.PutUint32(frame[off+25:off+29], math.Float32bits(p.roll))
	frame[off+29] = uint8(len(nameBytes))
	copy(frame[off+30:], nameBytes)
	return frame
}

func (h *Hub) getPodSnapshotFrame() []byte {
	h.podMu.Lock()
	defer h.podMu.Unlock()
	return encodePodFrameLocked(&h.pod)
}

func (h *Hub) releasePodFromPilot(clientID uint16) []byte {
	h.podMu.Lock()
	defer h.podMu.Unlock()
	if h.pod.status != 1 || h.pod.pilotID != clientID {
		return nil
	}
	dx := float64(h.pod.x - podHomeX)
	dy := float64(h.pod.y - podHomeY)
	dz := float64(h.pod.z - podHomeZ)
	if math.Sqrt(dx*dx+dy*dy+dz*dz) <= 1.05 {
		h.pod.status = 0
		h.pod.pilotID = 0
		h.pod.pilotName = ""
		h.pod.flags = 1
		h.pod.x = podHomeX
		h.pod.y = podHomeY
		h.pod.z = podHomeZ
		h.pod.yaw = 0
		h.pod.pitch = 0
		h.pod.roll = 0
	} else {
		h.pod.status = 2 // Homing autopilot back to Pod Bay 4!
		h.pod.pilotID = 0
		h.pod.pilotName = ""
		h.pod.flags = 1 | 4 // Headlamps + RCS thrusters active
	}
	h.pod.dirtyBroadcast = true
	return encodePodFrameLocked(&h.pod)
}

func (h *Hub) stepPodAutopilotAndFrame(dt float64) []byte {
	h.podMu.Lock()
	defer h.podMu.Unlock()

	// Watchdog: if an active pilot vanished or stopped sending frames for >45s, engage homing!
	if h.pod.status == 1 && time.Since(h.pod.lastUpdate) > 45*time.Second {
		h.pod.status = 2
		h.pod.pilotID = 0
		h.pod.pilotName = ""
		h.pod.flags = 1 | 4
		h.pod.dirtyBroadcast = true
	}

	if h.pod.status == 2 {
		px := float64(h.pod.x)
		py := float64(h.pod.y)
		pz := float64(h.pod.z)
		hx := float64(podHomeX)
		hy := float64(podHomeY)
		hz := float64(podHomeZ)

		var tx, ty, tz float64
		var speed float64
		alignedInSlot := math.Abs(px-hx) < 2.2 && math.Abs(py-hy) < 2.2 && pz <= hz+0.15
		clearNorth := pz <= -17.0 || alignedInSlot

		if !clearNorth {
			// Climb safely above Floor 4 copper roofs (y = 28m) before crossing north over Baker-Porter Hall
			inBuildingFootprint := px > -168.0 && px < 176.0 && pz > -17.0 && pz < 38.0
			if inBuildingFootprint && py < 26.5 {
				tx, ty, tz = px, 28.5, pz
				speed = 15.0
			} else {
				tx, ty, tz = hx, 28.5, -21.0
				speed = 20.0
			}
		} else if math.Hypot(px-hx, py-hy) > 0.75 && pz < -14.0 {
			// Align onto the Pod Bay 4 north approach axis outside the hull
			tx, ty, tz = hx, hy, -19.0
			speed = 14.0
		} else {
			// Final straight-in magnetic umbilical docking glide!
			tx, ty, tz = hx, hy, hz
			rem := math.Sqrt((px-hx)*(px-hx) + (py-hy)*(py-hy) + (pz-hz)*(pz-hz))
			speed = math.Max(2.6, math.Min(11.0, rem*1.45))
		}

		vx := tx - px
		vy := ty - py
		vz := tz - pz
		dist := math.Sqrt(vx*vx + vy*vy + vz*vz)
		step := speed * dt

		totalRem := math.Sqrt((px-hx)*(px-hx) + (py-hy)*(py-hy) + (pz-hz)*(pz-hz))
		if totalRem <= 0.20 || (tx == hx && ty == hy && tz == hz && dist <= step) {
			h.pod.status = 0
			h.pod.pilotID = 0
			h.pod.pilotName = ""
			h.pod.flags = 1
			h.pod.x = podHomeX
			h.pod.y = podHomeY
			h.pod.z = podHomeZ
			h.pod.yaw = 0
			h.pod.pitch = 0
			h.pod.roll = 0
			h.pod.dirtyBroadcast = false
			return encodePodFrameLocked(&h.pod)
		}

		if dist > 1e-5 {
			move := math.Min(dist, step)
			nx := px + (vx/dist)*move
			ny := py + (vy/dist)*move
			nz := pz + (vz/dist)*move
			h.pod.x = float32(nx)
			h.pod.y = float32(ny)
			h.pod.z = float32(nz)

			alpha := float32(math.Min(1.0, dt*5.0))
			if totalRem < 7.5 && clearNorth {
				// Rotate cleanly to yaw=0, pitch=0 so the rear umbilical hatch backs into Pod Bay 4!
				h.pod.yaw = lerpAngleF32(h.pod.yaw, 0, alpha)
				h.pod.pitch += (0 - h.pod.pitch) * alpha
			} else if math.Hypot(vx, vz) > 0.25 {
				goalYaw := float32(math.Atan2(-vx, -vz))
				h.pod.yaw = lerpAngleF32(h.pod.yaw, goalYaw, alpha)
				goalPitch := clampF32(float32(math.Asin(vy/dist))*0.55, -0.55, 0.55)
				h.pod.pitch += (goalPitch - h.pod.pitch) * alpha
			}
			h.pod.roll += (0 - h.pod.roll) * alpha
		}
		h.pod.flags = 1 | 4
		h.pod.dirtyBroadcast = false
		return encodePodFrameLocked(&h.pod)
	}

	if h.pod.status == 1 || h.pod.dirtyBroadcast {
		h.pod.dirtyBroadcast = false
		return encodePodFrameLocked(&h.pod)
	}
	return nil
}

func (h *Hub) register(conn net.Conn, ip string, sessionID string) (*Client, error) {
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

	if sessionID == "" {
		sessionID = randomHexID(6)
	}
	c := &Client{
		id:          id,
		ip:          ip,
		isCMU:       isCMUIP(ip),
		excluded:    usage.isExcluded(ip),
		sessionID:   sessionID,
		connectedAt: time.Now(),
		conn:        conn,
		sendCh:      make(chan []byte, 24),
		done:        make(chan struct{}),
	}
	c.packedState.Store(packState(4, 15233, -455, 16384, 0))
	c.active.Store(false)
	nowUnix := time.Now().Unix()
	lastMove := nowUnix
	if !c.isCMU {
		if prev, ok := h.ipLastActive[ip]; ok {
			lastMove = prev
		} else {
			h.ipLastActive[ip] = nowUnix
		}
	}
	c.lastMoveUnix.Store(lastMove)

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
	remaining := len(h.clients)
	h.mu.Unlock()

	if remaining == 0 {
		h.resetLiftsToFloor1()
	}

	if podFr := h.releasePodFromPilot(c.id); len(podFr) > 0 {
		h.broadcastCollabFrame(podFr)
	}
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
				v.bootedIdle.Store(true)
				h.mu.Lock()
				delete(h.ipLastActive, v.ip)
				delete(h.ipEmptyDrops, v.ip)
				h.mu.Unlock()
				select {
				case v.sendCh <- bootFrame:
				default:
				}
				h.idleBoots.Add(1)
				if !v.excluded {
					fl, x, z, _, _ := unpackState(v.packedState.Load())
					usage.logEvent(v.ip, map[string]any{
						"event":     "idle_boot",
						"sessionId": v.sessionID,
						"clientId":  v.id,
						"floor":     floorIDs[minInt(int(fl), numFloors-1)],
						"x":         float64(x) / 100.0,
						"z":         float64(z) / 100.0,
					})
				}
				// Allow 150ms for the boot notice frame to flush before closing
				go func(cl *Client) {
					time.Sleep(150 * time.Millisecond)
					h.unregister(cl)
				}(v)
			}
		}

		// Periodically prune stale disconnected IP idle-tracking entries so maps stay bounded
		h.mu.Lock()
		if len(h.ipLastActive) > 2048 {
			staleCutoff := cutoff - 600
			for ipKey, ts := range h.ipLastActive {
				if ts < staleCutoff && h.ipCounts[ipKey] == 0 {
					delete(h.ipLastActive, ipKey)
					delete(h.ipEmptyDrops, ipKey)
				}
			}
		}
		h.mu.Unlock()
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
		evaOnline := 0
		for f := 0; f < numFloors; f++ {
			for k := range grids[f] {
				grids[f][k] = grids[f][k][:0]
			}
		}

		for i := range snaps {
			s := &snaps[i]
			fl := s.floorIdx
			if fl >= numFloors {
				fl = 4
			}
			// When a traveler is outside piloting EVA Pod 4 (flag bit 16), count them as EVA
			// rather than an interior floor ghost!
			if (s.flags & 16) != 0 {
				evaOnline++
				continue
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
		h.evaCount.Store(int32(evaOnline))

		if podTickFrame := h.stepPodAutopilotAndFrame(tickInterval.Seconds()); len(podTickFrame) > 0 {
			h.broadcastCollabFrame(podTickFrame)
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

					// Collect up to 24 other-ghost map beacons (distant same-floor or other floors)
					// so clients know which floors other ghosts are on and can see them on the Full Map!
					type beacon struct {
						fl uint8
						x  int16
						z  int16
					}
					var beacons [24]beacon
					bCount := 0
					for oIdx := 0; oIdx < len(snaps) && bCount < 24; oIdx++ {
						if oIdx == i {
							continue
						}
						inCands := false
						for _, cd := range cands {
							if cd.idx == oIdx {
								inCands = true
								break
							}
						}
						if inCands {
							continue
						}
						o := &snaps[oIdx]
						if (o.flags & 16) != 0 {
							continue
						}
						beacons[bCount] = beacon{fl: o.floorIdx, x: o.x, z: o.z}
						bCount++
					}

					payloadLen := 6 + len(cands)*10 + numFloors*2 + 1 + bCount*5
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
					for f := 0; f < numFloors; f++ {
						binary.LittleEndian.PutUint16(frame[p:p+2], uint16(minInt(floorCounts[f], 65535)))
						p += 2
					}
					frame[p] = uint8(bCount)
					p++
					for b := 0; b < bCount; b++ {
						frame[p] = beacons[b].fl
						binary.LittleEndian.PutUint16(frame[p+1:p+3], uint16(beacons[b].x))
						binary.LittleEndian.PutUint16(frame[p+3:p+5], uint16(beacons[b].z))
						p += 5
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
	if payloadLen <= 65535 {
		buf := make([]byte, 4+payloadLen)
		buf[0] = 0x82
		buf[1] = 126
		binary.BigEndian.PutUint16(buf[2:4], uint16(payloadLen))
		return buf
	}
	buf := make([]byte, 10+payloadLen)
	buf[0] = 0x82
	buf[1] = 127
	binary.BigEndian.PutUint64(buf[2:10], uint64(payloadLen))
	return buf
}

func encodeCollabJSONFrame(v any) ([]byte, error) {
	raw, err := json.Marshal(v)
	if err != nil {
		return nil, err
	}
	plen := 1 + len(raw)
	frame := encodeWSBinaryFrame(plen)
	off := len(frame) - plen
	frame[off] = 0x07
	copy(frame[off+1:], raw)
	return frame, nil
}

type LogEntry struct {
	ID     int    `json:"id"`
	Author string `json:"author"`
	Text   string `json:"text"`
	TS     string `json:"ts"`
}

type ChalkOp struct {
	K   string `json:"k"`
	C   int    `json:"c"`
	W   int    `json:"w,omitempty"`
	P   []int  `json:"p,omitempty"`
	X   int    `json:"x,omitempty"`
	Y   int    `json:"y,omitempty"`
	Sz  int    `json:"sz,omitempty"`
	Txt string `json:"txt,omitempty"`
	By  string `json:"by,omitempty"`
}

type persistedStationState struct {
	NextLogID int                  `json:"nextLogId"`
	Logbook   []LogEntry           `json:"logbook"`
	Boards    map[string][]ChalkOp `json:"boards"`
}

type WorldEffect struct {
	ID        string  `json:"id"`
	Preset    string  `json:"preset,omitempty"`
	Level     float64 `json:"level"`
	DurMs     int64   `json:"durMs"`
	RemainMs  int64   `json:"remainMs"`
	StartedMs int64   `json:"-"`
	Mode      int     `json:"mode,omitempty"`
	Floor     string  `json:"floor,omitempty"`
	Room      string  `json:"room,omitempty"`
	Label     string  `json:"label,omitempty"`
	Toast     string  `json:"toast,omitempty"`
	By        string  `json:"by,omitempty"`
}

type StationStore struct {
	mu              sync.RWMutex
	diskMu          sync.Mutex
	path            string
	state           persistedStationState
	cachedInitFrame []byte
	saveCh          chan struct{}

	fxMu    sync.Mutex
	worldFx map[string]WorldEffect

	rateMu        sync.Mutex
	logRates      map[string]*ipRate
	chalkRate     map[string]*ipRate
	fxRate        map[string]*ipRate
	lastRateSweep time.Time
}

func defaultStatePath() string {
	if v := strings.TrimSpace(os.Getenv("BP_STATE_FILE")); v != "" {
		return v
	}
	if st, err := os.Stat("/var/log/baker-porter"); err == nil && st.IsDir() {
		return "/var/log/baker-porter/station_state.json"
	}
	return "./station_state.json"
}

func seedLogbookEntries() []LogEntry {
	return []LogEntry{
		{
			ID:     1,
			Author: "M. Vance · Wardens' Watch",
			Text:   "Left this ledger tucked inside the fallen critical-line coil before boarding Pod 4 for the Miami Gaiasphere. If anyone walks these halls after the tug settles Baker-Porter into belt orbit — sign your name so the old bricks know they are not empty.",
			TS:     "Departure Day +0",
		},
		{
			ID:     2,
			Author: "K. Subramanian (255A)",
			Text:   "Checked the chalk ledges across Floors A, 1, 2, and 3 before lockup. Plenty of white Hagoromo and colored sticks left in every classroom. Feel free to add to the boards — or fix my contour integral in 154A if you spot the dropped minus sign.",
			TS:     "Belt Orbit · Year 1",
		},
	}
}

func newStationStore(path string) *StationStore {
	s := &StationStore{
		path: path,
		state: persistedStationState{
			NextLogID: 3,
			Logbook:   seedLogbookEntries(),
			Boards:    make(map[string][]ChalkOp, 40),
		},
		saveCh:        make(chan struct{}, 1),
		worldFx:       make(map[string]WorldEffect, 16),
		logRates:      make(map[string]*ipRate, 64),
		chalkRate:     make(map[string]*ipRate, 128),
		fxRate:        make(map[string]*ipRate, 64),
		lastRateSweep: time.Now(),
	}
	if raw, err := os.ReadFile(path); err == nil && len(raw) > 0 {
		var loaded persistedStationState
		if err := json.Unmarshal(raw, &loaded); err == nil {
			if loaded.Boards == nil {
				loaded.Boards = make(map[string][]ChalkOp, 40)
			}
			if len(loaded.Logbook) == 0 {
				loaded.Logbook = seedLogbookEntries()
			}
			maxID := loaded.NextLogID
			for _, e := range loaded.Logbook {
				if e.ID >= maxID {
					maxID = e.ID + 1
				}
			}
			if maxID < 1 {
				maxID = 1
			}
			loaded.NextLogID = maxID
			s.state = loaded
		}
	} else {
		_ = s.writeToDisk()
	}
	go s.saveWorker()
	return s
}

func (s *StationStore) saveWorker() {
	for range s.saveCh {
		time.Sleep(350 * time.Millisecond)
		// Drain any queued trigger accumulated during debounce sleep
		select {
		case <-s.saveCh:
		default:
		}
		if err := s.writeToDisk(); err != nil {
			log.Printf("station state save error (%s): %v", s.path, err)
		}
	}
}

func (s *StationStore) scheduleSave() {
	select {
	case s.saveCh <- struct{}{}:
	default:
	}
}

func (s *StationStore) writeToDisk() error {
	s.diskMu.Lock()
	defer s.diskMu.Unlock()

	s.mu.RLock()
	raw, err := json.Marshal(s.state)
	s.mu.RUnlock()
	if err != nil {
		return err
	}
	dir := filepath.Dir(s.path)
	f, err := os.CreateTemp(dir, ".station_state_*.tmp")
	if err != nil {
		return err
	}
	tmp := f.Name()
	if _, err := f.Write(raw); err != nil {
		_ = f.Close()
		_ = os.Remove(tmp)
		return err
	}
	_ = f.Sync()
	if err := f.Close(); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	_ = os.Chmod(tmp, 0644)
	if err := os.Rename(tmp, s.path); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	_ = os.Chmod(s.path, 0644)
	return nil
}

func (s *StationStore) sweepStaleRatesLocked(now time.Time) {
	if (len(s.logRates) > 512 || len(s.chalkRate) > 512 || len(s.fxRate) > 512) && now.Sub(s.lastRateSweep) > 3*time.Minute {
		for k, st := range s.logRates {
			if now.Sub(st.last) > 5*time.Minute {
				delete(s.logRates, k)
			}
		}
		for k, st := range s.chalkRate {
			if now.Sub(st.last) > 5*time.Minute {
				delete(s.chalkRate, k)
			}
		}
		for k, st := range s.fxRate {
			if now.Sub(st.last) > 5*time.Minute {
				delete(s.fxRate, k)
			}
		}
		s.lastRateSweep = now
	}
}

func (s *StationStore) allowLogAdd(ip string) bool {
	now := time.Now()
	s.rateMu.Lock()
	defer s.rateMu.Unlock()
	s.sweepStaleRatesLocked(now)
	st, ok := s.logRates[ip]
	if !ok {
		s.logRates[ip] = &ipRate{tokens: 2.0, last: now}
		return true
	}
	st.tokens += now.Sub(st.last).Seconds() * 0.05 // 1 entry per 20s steady, burst 3
	if st.tokens > 3.0 {
		st.tokens = 3.0
	}
	st.last = now
	if st.tokens < 1.0 {
		return false
	}
	st.tokens -= 1.0
	return true
}

func (s *StationStore) allowChalkOp(ip string) bool {
	now := time.Now()
	s.rateMu.Lock()
	defer s.rateMu.Unlock()
	s.sweepStaleRatesLocked(now)
	st, ok := s.chalkRate[ip]
	if !ok {
		s.chalkRate[ip] = &ipRate{tokens: 39.0, last: now}
		return true
	}
	st.tokens += now.Sub(st.last).Seconds() * 5.0 // 5 strokes/s steady, burst 40
	if st.tokens > 40.0 {
		st.tokens = 40.0
	}
	st.last = now
	if st.tokens < 1.0 {
		return false
	}
	st.tokens -= 1.0
	return true
}

func (s *StationStore) allowFxSet(ip string) bool {
	now := time.Now()
	s.rateMu.Lock()
	defer s.rateMu.Unlock()
	s.sweepStaleRatesLocked(now)
	st, ok := s.fxRate[ip]
	if !ok {
		s.fxRate[ip] = &ipRate{tokens: 5.0, last: now}
		return true
	}
	st.tokens += now.Sub(st.last).Seconds() * 0.35 // ~1 trigger per 3s steady, burst 6
	if st.tokens > 6.0 {
		st.tokens = 6.0
	}
	st.last = now
	if st.tokens < 1.0 {
		return false
	}
	st.tokens -= 1.0
	return true
}

func isValidSlugID(id string, minLen, maxLen int) bool {
	if len(id) < minLen || len(id) > maxLen {
		return false
	}
	for i := 0; i < len(id); i++ {
		ch := id[i]
		if !((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch == '_' || ch == '-') {
			return false
		}
	}
	return true
}

func (s *StationStore) setWorldEffect(raw WorldEffect, durSec float64, fromID uint16) (WorldEffect, []byte, bool) {
	id := strings.TrimSpace(raw.ID)
	if !isValidSlugID(id, 2, 40) {
		return WorldEffect{}, nil, false
	}
	preset := strings.TrimSpace(raw.Preset)
	if preset != "" && !isValidSlugID(preset, 2, 32) {
		preset = ""
	}
	lvl := raw.Level
	if math.IsNaN(lvl) || math.IsInf(lvl, 0) {
		lvl = 1.0
	}
	if lvl < 0.05 {
		lvl = 0.05
	} else if lvl > 1.0 {
		lvl = 1.0
	}
	if math.IsNaN(durSec) || math.IsInf(durSec, 0) || durSec <= 0 {
		durSec = 360
	}
	if durSec < 15 {
		durSec = 15
	} else if durSec > 1200 {
		durSec = 1200
	}
	durMs := int64(math.Round(durSec * 1000))
	nowMs := time.Now().UnixMilli()

	clean := WorldEffect{
		ID:        id,
		Preset:    preset,
		Level:     math.Round(lvl*1000) / 1000,
		DurMs:     durMs,
		RemainMs:  durMs,
		StartedMs: nowMs,
		Mode:      clampInt(raw.Mode, 0, 64),
		Floor:     sanitizeLogString(raw.Floor, 8),
		Room:      sanitizeLogString(raw.Room, 16),
		Label:     sanitizeLogString(raw.Label, 120),
		Toast:     sanitizeLogString(raw.Toast, 160),
		By:        sanitizeLogString(raw.By, 28),
	}

	s.fxMu.Lock()
	for k, fx := range s.worldFx {
		if nowMs >= fx.StartedMs+fx.DurMs {
			delete(s.worldFx, k)
		}
	}
	if _, exists := s.worldFx[id]; !exists && len(s.worldFx) >= maxWorldFx {
		var oldestKey string
		var oldestEnd int64 = math.MaxInt64
		for k, fx := range s.worldFx {
			end := fx.StartedMs + fx.DurMs
			if end < oldestEnd {
				oldestEnd = end
				oldestKey = k
			}
		}
		if oldestKey != "" {
			delete(s.worldFx, oldestKey)
		}
	}
	s.worldFx[id] = clean
	s.fxMu.Unlock()

	fr, err := encodeCollabJSONFrame(map[string]any{
		"t":    "fx_update",
		"fx":   clean,
		"from": fromID,
	})
	if err != nil {
		return clean, nil, false
	}
	return clean, fr, true
}

func (s *StationStore) getActiveEffectsFrame() []byte {
	nowMs := time.Now().UnixMilli()
	s.fxMu.Lock()
	active := make([]WorldEffect, 0, len(s.worldFx))
	for k, fx := range s.worldFx {
		rem := (fx.StartedMs + fx.DurMs) - nowMs
		if rem <= 500 {
			delete(s.worldFx, k)
			continue
		}
		fx.RemainMs = rem
		fx.Toast = "" // Only show live toast on fresh triggers, not historical sync
		active = append(active, fx)
	}
	s.fxMu.Unlock()
	if len(active) == 0 {
		return nil
	}
	fr, err := encodeCollabJSONFrame(map[string]any{
		"t":       "fx_sync",
		"effects": active,
	})
	if err != nil {
		return nil
	}
	return fr
}

func (s *StationStore) getInitFrame() []byte {
	s.mu.RLock()
	if s.cachedInitFrame != nil {
		fr := s.cachedInitFrame
		s.mu.RUnlock()
		return fr
	}
	s.mu.RUnlock()

	s.mu.Lock()
	defer s.mu.Unlock()
	if s.cachedInitFrame != nil {
		return s.cachedInitFrame
	}
	msg := map[string]any{
		"t":       "sync_init",
		"logbook": s.state.Logbook,
		"boards":  s.state.Boards,
	}
	fr, err := encodeCollabJSONFrame(msg)
	if err != nil {
		return nil
	}
	s.cachedInitFrame = fr
	return fr
}

func (s *StationStore) stats() (logEntries int, activeBoards int, totalChalkOps int) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	logEntries = len(s.state.Logbook)
	for _, ops := range s.state.Boards {
		if len(ops) > 0 {
			activeBoards++
			totalChalkOps += len(ops)
		}
	}
	return
}

func (s *StationStore) latestLogSummary() (author string, snippet string) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	n := len(s.state.Logbook)
	if n == 0 {
		return "", ""
	}
	last := s.state.Logbook[n-1]
	author = last.Author
	flat := strings.Join(strings.Fields(last.Text), " ")
	if len(flat) > 84 {
		flat = sanitizeLogString(flat, 80) + "…"
	}
	return author, flat
}

func sanitizeMultilineUTF8(raw string, maxBytes int, maxLines int) string {
	src := []byte(raw)
	clean := make([]byte, 0, minInt(len(src), maxBytes))
	lines := 1
	for len(src) > 0 {
		r, size := utf8.DecodeRune(src)
		src = src[size:]
		if r == utf8.RuneError && size == 1 {
			continue
		}
		if r == '\n' {
			if lines < maxLines && len(clean)+1 <= maxBytes {
				clean = append(clean, '\n')
				lines++
			} else if len(clean)+1 <= maxBytes {
				clean = append(clean, ' ')
			}
			continue
		}
		if r < 0x20 || r == 0x7f {
			if r == '\t' && len(clean)+1 <= maxBytes {
				clean = append(clean, ' ')
			}
			continue
		}
		var buf [4]byte
		n := utf8.EncodeRune(buf[:], r)
		if len(clean)+n > maxBytes {
			break
		}
		clean = append(clean, buf[:n]...)
	}
	return strings.TrimSpace(string(clean))
}

func isValidBoardID(id string) bool {
	if len(id) < 3 || len(id) > 16 {
		return false
	}
	colon := strings.IndexByte(id, ':')
	if colon < 1 || colon > 3 {
		return false
	}
	fl := id[:colon]
	validFloor := false
	for _, fid := range floorIDs {
		if fl == fid {
			validFloor = true
			break
		}
	}
	if !validFloor {
		return false
	}
	room := id[colon+1:]
	if len(room) < 1 || len(room) > 12 {
		return false
	}
	for i := 0; i < len(room); i++ {
		ch := room[i]
		if !((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9') || ch == '_' || ch == '-') {
			return false
		}
	}
	return true
}

func clampInt(v, lo, hi int) int {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func (s *StationStore) addLogEntry(authorRaw, textRaw string, fromID uint16) (LogEntry, []byte, bool) {
	text := sanitizeMultilineUTF8(textRaw, 420, 5)
	if len(text) == 0 {
		return LogEntry{}, nil, false
	}
	author := sanitizeLogString(authorRaw, 36)
	if author == "" {
		author = "Anonymous Traveler"
	}
	ts := time.Now().UTC().Format("2006-01-02 15:04 UTC")

	s.mu.Lock()
	entry := LogEntry{
		ID:     s.state.NextLogID,
		Author: author,
		Text:   text,
		TS:     ts,
	}
	s.state.NextLogID++
	s.state.Logbook = append(s.state.Logbook, entry)
	if len(s.state.Logbook) > maxLogEntries {
		// Preserve the first 2 founding entries and the newest maxLogEntries-2 visitor entries
		kept := make([]LogEntry, 0, maxLogEntries)
		if len(s.state.Logbook) >= 2 {
			kept = append(kept, s.state.Logbook[0], s.state.Logbook[1])
			kept = append(kept, s.state.Logbook[len(s.state.Logbook)-(maxLogEntries-2):]...)
		} else {
			kept = append(kept, s.state.Logbook[len(s.state.Logbook)-maxLogEntries:]...)
		}
		s.state.Logbook = kept
	}
	s.cachedInitFrame = nil
	s.mu.Unlock()

	s.scheduleSave()
	fr, err := encodeCollabJSONFrame(map[string]any{
		"t":     "log_entry",
		"entry": entry,
		"from":  fromID,
	})
	if err != nil {
		return entry, nil, false
	}
	return entry, fr, true
}

func (s *StationStore) addChalkOp(boardID string, rawOp ChalkOp, fromID uint16) (ChalkOp, []byte, bool) {
	if !isValidBoardID(boardID) {
		return ChalkOp{}, nil, false
	}
	var clean ChalkOp
	switch rawOp.K {
	case "s":
		c := clampInt(rawOp.C, 0, 5)
		maxW := 4
		if c == 5 {
			maxW = 6
		}
		w := clampInt(rawOp.W, 1, maxW)
		n := len(rawOp.P)
		if n < 4 || n%2 != 0 {
			return ChalkOp{}, nil, false
		}
		if n > 192 {
			n = 192
		}
		pts := make([]int, n)
		for i := 0; i < n; i++ {
			pts[i] = clampInt(rawOp.P[i], 0, 1000)
		}
		clean = ChalkOp{
			K: "s",
			C: c,
			W: w,
			P: pts,
		}
	case "t":
		txt := sanitizeMultilineUTF8(rawOp.Txt, 160, 3)
		if len(txt) == 0 {
			return ChalkOp{}, nil, false
		}
		c := clampInt(rawOp.C, 0, 4)
		sz := clampInt(rawOp.Sz, 1, 3)
		if rawOp.Sz == 0 {
			sz = 2
		}
		clean = ChalkOp{
			K:   "t",
			C:   c,
			X:   clampInt(rawOp.X, 20, 980),
			Y:   clampInt(rawOp.Y, 35, 965),
			Sz:  sz,
			Txt: txt,
			By:  sanitizeLogString(rawOp.By, 32),
		}
	default:
		return ChalkOp{}, nil, false
	}

	s.mu.Lock()
	ops, exists := s.state.Boards[boardID]
	if !exists && len(s.state.Boards) >= maxBoards {
		s.mu.Unlock()
		return ChalkOp{}, nil, false
	}
	ops = append(ops, clean)
	if len(ops) > maxOpsPerBoard {
		ops = append([]ChalkOp(nil), ops[len(ops)-maxOpsPerBoard:]...)
	}
	s.state.Boards[boardID] = ops
	s.cachedInitFrame = nil
	s.mu.Unlock()

	s.scheduleSave()
	fr, err := encodeCollabJSONFrame(map[string]any{
		"t":     "chalk_op",
		"board": boardID,
		"op":    clean,
		"from":  fromID,
	})
	if err != nil {
		return clean, nil, false
	}
	return clean, fr, true
}

func (h *Hub) broadcastCollabFrame(frame []byte) {
	if len(frame) == 0 {
		return
	}
	h.mu.RLock()
	defer h.mu.RUnlock()
	for _, cl := range h.clients {
		if cl.closed.Load() {
			continue
		}
		select {
		case cl.sendCh <- frame:
		default:
		}
	}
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
	sid := sanitizeToken(r.URL.Query().Get("sid"), 24)
	ua := sanitizeLogString(r.UserAgent(), 200)
	referer := sanitizeLogString(r.Referer(), 200)

	conn, rw, err := hj.Hijack()
	if err != nil {
		return
	}

	c, err := h.register(conn, ip, sid)
	if err != nil {
		h.mu.RLock()
		onlineNow := len(h.clients)
		h.mu.RUnlock()
		usage.logEvent(ip, map[string]any{
			"event":     "ws_reject",
			"sessionId": sid,
			"reason":    err.Error(),
			"online":    onlineNow,
			"ua":        ua,
		})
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

	if !c.excluded {
		h.mu.RLock()
		onlineNow := len(h.clients)
		h.mu.RUnlock()
		usage.logEvent(ip, map[string]any{
			"event":     "ws_connect",
			"sessionId": c.sessionID,
			"clientId":  c.id,
			"online":    onlineNow,
			"ua":        ua,
			"referer":   referer,
		})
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
	if podSnap := h.getPodSnapshotFrame(); len(podSnap) > 0 {
		select {
		case c.sendCh <- podSnap:
		default:
		}
	}
	if liftSnap := h.getLiftSyncFrame(0); len(liftSnap) > 0 {
		select {
		case c.sendCh <- liftSnap:
		default:
		}
	}
	if store != nil {
		if initFrame := store.getInitFrame(); len(initFrame) > 0 {
			select {
			case c.sendCh <- initFrame:
			default:
			}
		}
		if fxFrame := store.getActiveEffectsFrame(); len(fxFrame) > 0 {
			select {
			case c.sendCh <- fxFrame:
			default:
			}
		}
	}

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

	var (
		wasActive          bool
		activeAt           time.Time
		hasPos             bool
		prevFl             uint8
		prevX, prevZ       int16
		distCm             float64
		floorsMask         uint8
		serverFloorChanges int
		clientFloorChanges int
		entered219         bool
		chatSent           int
		chatDelivered      int
		clientEvents       int
		stuckEvents        int
		errorEvents        int
		lastRoom           string
		lastIpSyncUnix     int64
	)

	defer func() {
		if !c.isCMU && !c.bootedIdle.Load() {
			h.mu.Lock()
			if !wasActive && clientEvents == 0 {
				h.ipEmptyDrops[c.ip]++
				if h.ipEmptyDrops[c.ip] >= 3 {
					// Hidden pre-v28 tab reconnecting repeatedly without sending any frames:
					// mark idle-expired so the next reconnect receives 0x03 and stops looping.
					h.ipLastActive[c.ip] = time.Now().Unix() - idleBootSec - 5
				}
			} else {
				h.ipLastActive[c.ip] = c.lastMoveUnix.Load()
				delete(h.ipEmptyDrops, c.ip)
			}
			h.mu.Unlock()
		}
		h.unregister(c)
		if c.excluded {
			return
		}
		floorsVisited := make([]string, 0, numFloors)
		for f := 0; f < numFloors; f++ {
			if (floorsMask & (1 << f)) != 0 {
				floorsVisited = append(floorsVisited, floorIDs[f])
			}
		}
		durSec := math.Round(time.Since(c.connectedAt).Seconds()*10) / 10
		actSec := 0.0
		if wasActive {
			actSec = math.Round(time.Since(activeAt).Seconds()*10) / 10
		}
		fl, lx, lz, _, _ := unpackState(c.packedState.Load())
		flChanges := serverFloorChanges
		if clientFloorChanges > flChanges {
			flChanges = clientFloorChanges
		}
		summary := map[string]any{
			"event":           "ws_disconnect",
			"sessionId":       c.sessionID,
			"clientId":        c.id,
			"durationSec":     durSec,
			"activeSec":       actSec,
			"wasActive":       wasActive,
			"bootedIdle":      c.bootedIdle.Load(),
			"distanceWalkedM": math.Round(distCm/10.0) / 10.0,
			"floorsVisited":   floorsVisited,
			"floorChanges":    flChanges,
			"entered219":      entered219,
			"lastFloor":       floorIDs[minInt(int(fl), numFloors-1)],
			"lastX":           float64(lx) / 100.0,
			"lastZ":           float64(lz) / 100.0,
			"chatSent":        chatSent,
			"chatDelivered":   chatDelivered,
			"stuckEvents":     stuckEvents,
			"errorEvents":     errorEvents,
			"clientEvents":    clientEvents,
		}
		if lastRoom != "" {
			summary["lastRoom"] = lastRoom
		}
		usage.logEvent(c.ip, summary)
	}()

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
				// Refresh per-client atomic idle clock lock-free on every move; only sync the cross-reconnect
				// IP map at most once per 15s (and on disconnect) to avoid 6 Hz exclusive Hub.mu write-lock contention!
				if next != prev || (flags&8) != 0 {
					nowUnix := time.Now().Unix()
					c.lastMoveUnix.Store(nowUnix)
					if !c.isCMU && nowUnix-lastIpSyncUnix >= 15 {
						lastIpSyncUnix = nowUnix
						h.mu.Lock()
						h.ipLastActive[c.ip] = nowUnix
						delete(h.ipEmptyDrops, c.ip)
						h.mu.Unlock()
					}
				}

				flIdx := fl
				if flIdx >= numFloors {
					flIdx = 4
				}
				floorsMask |= (1 << flIdx)
				if !wasActive {
					wasActive = true
					activeAt = time.Now()
				}
				if hasPos {
					if flIdx != prevFl {
						serverFloorChanges++
					} else {
						step := math.Hypot(float64(int(x)-int(prevX)), float64(int(z)-int(prevZ)))
						if step >= 2.0 && step <= 800.0 {
							distCm += step
						}
					}
				}
				hasPos = true
				prevFl = flIdx
				prevX = x
				prevZ = z

				if !entered219 && (flags&4) != 0 {
					entered219 = true
					if !c.excluded {
						usage.logEvent(c.ip, map[string]any{
							"event":      "suite219_enter",
							"sessionId":  c.sessionID,
							"clientId":   c.id,
							"floor":      floorIDs[flIdx],
							"x":          float64(x) / 100.0,
							"z":          float64(z) / 100.0,
							"elapsedSec": math.Round(time.Since(c.connectedAt).Seconds()*10) / 10,
						})
					}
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
						nowUnix := now.Unix()
						c.lastMoveUnix.Store(nowUnix)
						if !c.isCMU {
							h.mu.Lock()
							h.ipLastActive[c.ip] = nowUnix
							delete(h.ipEmptyDrops, c.ip)
							h.mu.Unlock()
						}
						delivered, reason := h.relayProximityChat(c, targetID, msg)
						chatSent++
						if delivered {
							chatDelivered++
						}
						if !c.excluded {
							fl, _, _, _, _ := unpackState(c.packedState.Load())
							usage.logEvent(c.ip, map[string]any{
								"event":     "proximity_chat",
								"sessionId": c.sessionID,
								"clientId":  c.id,
								"targetId":  targetID,
								"floor":     floorIDs[minInt(int(fl), numFloors-1)],
								"bytes":     len(msg),
								"delivered": delivered,
								"reason":    reason,
							})
						}
					}
				}
			} else if plen >= 3 && payload[0] == 0x06 {
				// Client UX & diagnostic telemetry: [0x06, utf8 json...]
				if !c.excluded && usage.allowEvent(c.ip) {
					if tSid, evName, clean, ok := sanitizeClientTelemetry(payload[1:plen]); ok {
						if tSid != "" && c.sessionID == "" {
							c.sessionID = tSid
						}
						clientEvents++
						if rStr, okR := clean["room"].(string); okR && rStr != "" {
							lastRoom = rStr
						}
						switch evName {
						case "stuck_bump", "rapid_floor_flip":
							stuckEvents++
						case "js_error", "asset_error", "webgl_context_lost", "low_fps":
							errorEvents++
						case "floor_change":
							clientFloorChanges++
						}
						clean["event"] = evName
						clean["sessionId"] = c.sessionID
						clean["clientId"] = c.id
						clean["source"] = "ws"
						usage.logEvent(c.ip, clean)
					}
				}
			} else if plen >= 2 && payload[0] == 0x08 {
				// EVA Pod 4 Flight & Docking Control: [0x08, cmd, ...]
				cmd := payload[1]
				now := time.Now()
				switch cmd {
				case 1: // Claim & Undock from Pod Bay 4
					var pName string
					if plen > 2 {
						pName = sanitizeLogString(string(payload[2:plen]), 28)
					}
					var bcast []byte
					var snapSelf []byte
					h.podMu.Lock()
					if h.pod.status == 0 || (h.pod.status == 1 && h.pod.pilotID == c.id) {
						h.pod.status = 1
						h.pod.pilotID = c.id
						h.pod.pilotName = pName
						h.pod.flags = 1 | 4
						h.pod.x = podHomeX
						h.pod.y = podHomeY
						h.pod.z = podHomeZ - 0.75
						h.pod.yaw = 0
						h.pod.pitch = 0
						h.pod.roll = 0
						h.pod.lastUpdate = now
						h.pod.dirtyBroadcast = false
						bcast = encodePodFrameLocked(&h.pod)
					} else {
						snapSelf = encodePodFrameLocked(&h.pod)
					}
					h.podMu.Unlock()
					if len(bcast) > 0 {
						c.lastMoveUnix.Store(now.Unix())
						h.broadcastCollabFrame(bcast)
						if !c.excluded {
							usage.logEvent(c.ip, map[string]any{
								"event":     "pod_undock",
								"sessionId": c.sessionID,
								"clientId":  c.id,
								"pilot":     pName,
							})
						}
					} else if len(snapSelf) > 0 && !c.closed.Load() {
						select {
						case c.sendCh <- snapSelf:
						default:
						}
					}
				case 2: // 6-DOF Pose Update while piloting: [0x08, 2, flags, x, y, z, yaw, pitch, roll (6x float32 LE)]
					if plen >= 27 {
						pFlags := payload[2] & 0x07
						px := clampF32(math.Float32frombits(binary.LittleEndian.Uint32(payload[3:7])), -950, 950)
						py := clampF32(math.Float32frombits(binary.LittleEndian.Uint32(payload[7:11])), -450, 450)
						pz := clampF32(math.Float32frombits(binary.LittleEndian.Uint32(payload[11:15])), -950, 950)
						pyaw := clampF32(math.Float32frombits(binary.LittleEndian.Uint32(payload[15:19])), -100, 100)
						ppitch := clampF32(math.Float32frombits(binary.LittleEndian.Uint32(payload[19:23])), -1.55, 1.55)
						proll := clampF32(math.Float32frombits(binary.LittleEndian.Uint32(payload[23:27])), -1.25, 1.25)

						h.podMu.Lock()
						if h.pod.status == 1 && h.pod.pilotID == c.id {
							h.pod.flags = pFlags
							h.pod.x = px
							h.pod.y = py
							h.pod.z = pz
							h.pod.yaw = pyaw
							h.pod.pitch = ppitch
							h.pod.roll = proll
							h.pod.lastUpdate = now
							h.pod.dirtyBroadcast = true
						}
						h.podMu.Unlock()
						c.lastMoveUnix.Store(now.Unix())
					}
				case 3: // Dock back at Pod Bay 4 attach point
					var bcast []byte
					h.podMu.Lock()
					if h.pod.pilotID == c.id {
						h.pod.status = 0
						h.pod.pilotID = 0
						h.pod.pilotName = ""
						h.pod.flags = 1
						h.pod.x = podHomeX
						h.pod.y = podHomeY
						h.pod.z = podHomeZ
						h.pod.yaw = 0
						h.pod.pitch = 0
						h.pod.roll = 0
						h.pod.dirtyBroadcast = false
						bcast = encodePodFrameLocked(&h.pod)
					}
					h.podMu.Unlock()
					if len(bcast) > 0 {
						c.lastMoveUnix.Store(now.Unix())
						h.broadcastCollabFrame(bcast)
						if !c.excluded {
							usage.logEvent(c.ip, map[string]any{
								"event":     "pod_dock",
								"sessionId": c.sessionID,
								"clientId":  c.id,
							})
						}
					}
				case 4: // Pilot left to title screen -> engage auto-return homing!
					if bcast := h.releasePodFromPilot(c.id); len(bcast) > 0 {
						h.broadcastCollabFrame(bcast)
					}
				}
			} else if plen >= 3 && payload[0] == 0x07 && store != nil {
				// Collaborative station state: [0x07, utf8 json...]
				var req struct {
					T      string      `json:"t"`
					Author string      `json:"author"`
					Text   string      `json:"text"`
					Board  string      `json:"board"`
					Op     ChalkOp     `json:"op"`
					ID     string      `json:"id"`
					Preset string      `json:"preset"`
					Level  float64     `json:"level"`
					DurSec float64     `json:"durSec"`
					Mode   int         `json:"mode"`
					Floor  string      `json:"floor"`
					Room   string      `json:"room"`
					Label  string      `json:"label"`
					Toast  string      `json:"toast"`
					By     string      `json:"by"`
				}
				if err := json.Unmarshal(payload[1:plen], &req); err == nil {
					switch req.T {
					case "sync_req":
						if initFrame := store.getInitFrame(); len(initFrame) > 0 && !c.closed.Load() {
							select {
							case c.sendCh <- initFrame:
							default:
							}
						}
						if fxFrame := store.getActiveEffectsFrame(); len(fxFrame) > 0 && !c.closed.Load() {
							select {
							case c.sendCh <- fxFrame:
							default:
							}
						}
					case "log_add":
						if store.allowLogAdd(c.ip) {
							if entry, fr, ok := store.addLogEntry(req.Author, req.Text, c.id); ok {
								nowUnix := time.Now().Unix()
								c.lastMoveUnix.Store(nowUnix)
								h.broadcastCollabFrame(fr)
								if !c.excluded {
									usage.logEvent(c.ip, map[string]any{
										"event":     "logbook_sign",
										"sessionId": c.sessionID,
										"clientId":  c.id,
										"entryId":   entry.ID,
										"author":    entry.Author,
										"chars":     len(entry.Text),
									})
								}
							}
						}
					case "chalk_add":
						if store.allowChalkOp(c.ip) {
							if op, fr, ok := store.addChalkOp(req.Board, req.Op, c.id); ok {
								nowUnix := time.Now().Unix()
								c.lastMoveUnix.Store(nowUnix)
								h.broadcastCollabFrame(fr)
								if !c.excluded && usage.allowEvent(c.ip) {
									usage.logEvent(c.ip, map[string]any{
										"event":     "chalkboard_write",
										"sessionId": c.sessionID,
										"clientId":  c.id,
										"board":     req.Board,
										"kind":      op.K,
									})
								}
							}
						}
					case "lift_move":
						if fr := h.setLiftFloor(req.ID, req.Floor, c.id); len(fr) > 0 {
							c.lastMoveUnix.Store(time.Now().Unix())
							h.broadcastCollabFrame(fr)
						}
					case "fx_set":
						if store.allowFxSet(c.ip) {
							rawFx := WorldEffect{
								ID:     req.ID,
								Preset: req.Preset,
								Level:  req.Level,
								Mode:   req.Mode,
								Floor:  req.Floor,
								Room:   req.Room,
								Label:  req.Label,
								Toast:  req.Toast,
								By:     req.By,
							}
							if fx, fr, ok := store.setWorldEffect(rawFx, req.DurSec, c.id); ok {
								nowUnix := time.Now().Unix()
								c.lastMoveUnix.Store(nowUnix)
								h.broadcastCollabFrame(fr)
								if !c.excluded && usage.allowEvent(c.ip) {
									usage.logEvent(c.ip, map[string]any{
										"event":     "minigame_fx",
										"sessionId": c.sessionID,
										"clientId":  c.id,
										"fxId":      fx.ID,
										"preset":    fx.Preset,
										"durSec":    fx.DurMs / 1000,
										"floor":     fx.Floor,
										"room":      fx.Room,
									})
								}
							}
						}
					}
				}
			}
		}
	}
}

func sanitizeBytesUTF8(raw []byte, maxBytes int) []byte {
	clean := make([]byte, 0, minInt(len(raw), maxBytes))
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
		if len(clean)+n > maxBytes {
			break
		}
		clean = append(clean, buf[:n]...)
	}
	return []byte(strings.TrimSpace(string(clean)))
}

func sanitizeChatText(raw []byte) []byte {
	return sanitizeBytesUTF8(raw, maxChatBytes)
}

func (h *Hub) relayProximityChat(sender *Client, targetID uint16, msg []byte) (bool, string) {
	h.mu.RLock()
	target := h.clients[targetID]
	h.mu.RUnlock()
	if target == nil || target.closed.Load() || !target.active.Load() {
		return false, "target_gone"
	}

	flA, xA, zA, _, _ := unpackState(sender.packedState.Load())
	flB, xB, zB, _, _ := unpackState(target.packedState.Load())
	if flA != flB {
		return false, "different_floor"
	}
	dx := int64(xA) - int64(xB)
	dz := int64(zA) - int64(zB)
	if dx*dx+dz*dz > maxChatRangeSq {
		return false, "out_of_range"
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
			return true, "ok"
		default:
			return false, "buffer_full"
		}
	}
	return false, "target_closed"
}

func clientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		host = r.RemoteAddr
	}
	parsedPeer := net.ParseIP(strings.TrimSpace(host))
	if parsedPeer != nil && parsedPeer.IsLoopback() {
		if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
			// Caddy sits directly on the wire and appends the true client IP last;
			// reading the rightmost hop prevents client X-Forwarded-For spoofing.
			if idx := strings.LastIndexByte(xff, ','); idx >= 0 {
				return strings.TrimSpace(xff[idx+1:])
			}
			return strings.TrimSpace(xff)
		}
	}
	return strings.TrimSpace(host)
}

func (h *Hub) handleEvent(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	ip := clientIP(r)
	if usage.isExcluded(ip) {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if !usage.allowEvent(ip) {
		w.WriteHeader(http.StatusTooManyRequests)
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, 2048))
	if err != nil || len(body) == 0 {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	sid, evName, clean, ok := sanitizeClientTelemetry(body)
	if !ok {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	if sid == "" {
		sid = randomHexID(6)
	}
	clean["event"] = evName
	clean["sessionId"] = sid
	clean["source"] = "http"
	if evName == "page_load" || evName == "asset_error" || evName == "js_error" {
		clean["ua"] = sanitizeLogString(r.UserAgent(), 200)
		if ref := sanitizeLogString(r.Referer(), 200); ref != "" {
			clean["referer"] = ref
		}
	}
	usage.logEvent(ip, clean)
	w.WriteHeader(http.StatusNoContent)
}

func (h *Hub) handleStatus(w http.ResponseWriter, r *http.Request) {
	h.mu.RLock()
	online := len(h.clients)
	h.mu.RUnlock()

	ip := clientIP(r)
	floors := map[string]int32{
		"C":   h.byFloor[0].Load(),
		"B":   h.byFloor[1].Load(),
		"B.5": h.byFloor[2].Load(),
		"A":   h.byFloor[3].Load(),
		"1":   h.byFloor[4].Load(),
		"2":   h.byFloor[5].Load(),
		"3":   h.byFloor[6].Load(),
		"4":   h.byFloor[7].Load(),
	}
	logCount, boardCount, chalkOps := 0, 0, 0
	latestAuthor, latestSnippet := "", ""
	if store != nil {
		logCount, boardCount, chalkOps = store.stats()
		latestAuthor, latestSnippet = store.latestLogSummary()
	}
	visitors24h, lastAgoSec := 0, int64(-1)
	if usage != nil {
		visitors24h, lastAgoSec = usage.visitorStats()
	}
	if online > 0 {
		lastAgoSec = 0
	}
	resp := map[string]any{
		"online":            online,
		"byFloor":           floors,
		"eva":               h.evaCount.Load(),
		"maxConns":          maxConns,
		"full":              online >= maxConns,
		"isCMU":             isCMUIP(ip),
		"idleLimitSec":      idleBootSec,
		"logbookEntries":    logCount,
		"chalkboardsActive": boardCount,
		"chalkOpsTotal":     chalkOps,
		"visitors24h":       visitors24h,
		"lastActiveAgoSec":  lastAgoSec,
		"latestLogAuthor":   latestAuthor,
		"latestLogSnippet":  latestSnippet,
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	_ = json.NewEncoder(w).Encode(resp)
}

func (h *Hub) handleAkdeniz(w http.ResponseWriter, _ *http.Request) {
	h.akMu.Lock()
	if len(h.akBody) > 0 && time.Since(h.akAt) < 5*time.Minute {
		cached := h.akBody
		h.akMu.Unlock()
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "public, max-age=60")
		_, _ = w.Write(cached)
		return
	}
	h.akMu.Unlock()

	hc := &http.Client{Timeout: 6 * time.Second}
	fetchJSON := func(url string) map[string]any {
		resp, err := hc.Get(url)
		if err != nil {
			return nil
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			return nil
		}
		raw, err := io.ReadAll(io.LimitReader(resp.Body, 4*1024*1024))
		if err != nil {
			return nil
		}
		var out map[string]any
		if json.Unmarshal(raw, &out) != nil {
			return nil
		}
		return out
	}

	jobsDoc := fetchJSON("https://photos.proofsandreasons.io/akdeniz/jobs.json")
	metricsDoc := fetchJSON("https://photos.proofsandreasons.io/akdeniz/metrics.json")

	summary := map[string]any{
		"ok":       jobsDoc != nil || metricsDoc != nil,
		"fetchedS": time.Now().Unix(),
	}
	if jobsDoc != nil {
		summary["jobsIso"] = jobsDoc["iso"]
		summary["jobsTs"] = jobsDoc["ts"]
		summary["clusters"] = jobsDoc["clusters"]
	}
	if metricsDoc != nil {
		summary["metricsIso"] = metricsDoc["iso"]
		summary["tok"] = metricsDoc["tok"]
		if gpus, ok := metricsDoc["gpu"].([]any); ok && len(gpus) > 0 {
			summary["gpu"] = gpus[0]
		}
	}

	encoded, err := json.Marshal(summary)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	if summary["ok"] == true {
		h.akMu.Lock()
		h.akBody = encoded
		h.akAt = time.Now()
		h.akMu.Unlock()
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=60")
	_, _ = w.Write(encoded)
}

var commitVerRe = regexp.MustCompile(`(?i)\(\s*\?v=(\d+)\s*\)|\?v=(\d+)|\bv=(\d+)\b|\bv(\d{2,4})\b`)

func extractCommitVersionAndMessage(rawMsg string) (string, string) {
	firstLine := strings.TrimSpace(strings.SplitN(rawMsg, "\n", 2)[0])
	ver := ""
	if m := commitVerRe.FindStringSubmatch(firstLine); len(m) > 0 {
		for i := 1; i < len(m); i++ {
			if m[i] != "" {
				ver = "v" + m[i]
				break
			}
		}
	}
	cleaned := strings.TrimSpace(regexp.MustCompile(`(?i)\s*\(\s*\?v=\d+\s*\)\s*$`).ReplaceAllString(firstLine, ""))
	return ver, cleaned
}

func (h *Hub) handleCommits(w http.ResponseWriter, _ *http.Request) {
	h.ghMu.Lock()
	if len(h.ghBody) > 0 && time.Since(h.ghAt) < 5*time.Minute {
		cached := h.ghBody
		h.ghMu.Unlock()
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "public, max-age=60")
		_, _ = w.Write(cached)
		return
	}
	stale := h.ghBody
	h.ghMu.Unlock()

	hc := &http.Client{Timeout: 6 * time.Second}
	req, _ := http.NewRequest(http.MethodGet, "https://api.github.com/repos/simon-dedeo/baker-porter-station/commits?per_page=10", nil)
	req.Header.Set("User-Agent", "BakerPorterStation-Relay/1.0")
	req.Header.Set("Accept", "application/vnd.github+json")

	type ghCommitItem struct {
		SHA    string `json:"sha"`
		Commit struct {
			Message string `json:"message"`
			Author  struct {
				Name string `json:"name"`
				Date string `json:"date"`
			} `json:"author"`
			Committer struct {
				Date string `json:"date"`
			} `json:"committer"`
		} `json:"commit"`
	}

	var items []ghCommitItem
	ok := false
	if resp, err := hc.Do(req); err == nil {
		defer resp.Body.Close()
		if resp.StatusCode == http.StatusOK {
			if raw, err := io.ReadAll(io.LimitReader(resp.Body, 2*1024*1024)); err == nil {
				if json.Unmarshal(raw, &items) == nil && len(items) > 0 {
					ok = true
				}
			}
		}
	}

	if !ok && len(stale) > 0 {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "public, max-age=30")
		_, _ = w.Write(stale)
		return
	}

	outCommits := make([]map[string]any, 0, len(items))
	for _, it := range items {
		shortSha := it.SHA
		if len(shortSha) > 7 {
			shortSha = shortSha[:7]
		}
		iso := it.Commit.Committer.Date
		if iso == "" {
			iso = it.Commit.Author.Date
		}
		ver, cleanMsg := extractCommitVersionAndMessage(it.Commit.Message)
		outCommits = append(outCommits, map[string]any{
			"sha":     shortSha,
			"fullSha": it.SHA,
			"iso":     iso,
			"version": ver,
			"message": cleanMsg,
			"author":  it.Commit.Author.Name,
		})
	}

	payload := map[string]any{
		"ok":       ok,
		"repo":     "simon-dedeo/baker-porter-station",
		"fetchedS": time.Now().Unix(),
		"commits":  outCommits,
	}
	encoded, err := json.Marshal(payload)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	if ok {
		h.ghMu.Lock()
		h.ghBody = encoded
		h.ghAt = time.Now()
		h.ghMu.Unlock()
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=60")
	_, _ = w.Write(encoded)
}

func (h *Hub) handleGanesha(w http.ResponseWriter, _ *http.Request) {
	h.gnMu.Lock()
	if len(h.gnBody) > 0 && time.Since(h.gnAt) < 5*time.Minute {
		cached := h.gnBody
		h.gnMu.Unlock()
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "public, max-age=60")
		_, _ = w.Write(cached)
		return
	}
	stale := h.gnBody
	h.gnMu.Unlock()

	var doc map[string]any
	if raw, err := os.ReadFile("/data/www/ganesha/metrics.json"); err == nil && len(raw) > 0 {
		_ = json.Unmarshal(raw, &doc)
	}
	if doc == nil {
		hc := &http.Client{Timeout: 6 * time.Second}
		if resp, err := hc.Get("https://photos.proofsandreasons.io/ganesha/metrics.json"); err == nil {
			defer resp.Body.Close()
			if resp.StatusCode == http.StatusOK {
				if raw, err := io.ReadAll(io.LimitReader(resp.Body, 4*1024*1024)); err == nil {
					_ = json.Unmarshal(raw, &doc)
				}
			}
		}
	}

	if doc == nil && len(stale) > 0 {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "public, max-age=30")
		_, _ = w.Write(stale)
		return
	}

	summary := map[string]any{
		"ok":       doc != nil,
		"fetchedS": time.Now().Unix(),
	}
	if doc != nil {
		for _, k := range []string{"host", "fqdn", "kernel", "ts", "iso", "uptime_s", "health", "events", "disk", "ipmi"} {
			if v, exists := doc[k]; exists {
				summary[k] = v
			}
		}
	}

	encoded, err := json.Marshal(summary)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	if doc != nil {
		h.gnMu.Lock()
		h.gnBody = encoded
		h.gnAt = time.Now()
		h.gnMu.Unlock()
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=60")
	_, _ = w.Write(encoded)
}
func (h *Hub) handleHealth(w http.ResponseWriter, _ *http.Request) {
	var ms runtime.MemStats
	runtime.ReadMemStats(&ms)

	h.mu.RLock()
	online := len(h.clients)
	h.mu.RUnlock()

	floors := map[string]int32{
		"C":   h.byFloor[0].Load(),
		"B":   h.byFloor[1].Load(),
		"B.5": h.byFloor[2].Load(),
		"A":   h.byFloor[3].Load(),
		"1":   h.byFloor[4].Load(),
		"2":   h.byFloor[5].Load(),
		"3":   h.byFloor[6].Load(),
		"4":   h.byFloor[7].Load(),
	}
	logCount, boardCount, chalkOps := 0, 0, 0
	if store != nil {
		logCount, boardCount, chalkOps = store.stats()
	}
	resp := map[string]any{
		"status":            "ok",
		"online":            online,
		"peakOnline":        h.peakOnline.Load(),
		"byFloor":           floors,
		"eva":               h.evaCount.Load(),
		"lastTickMs":        float64(h.lastTickUs.Load()) / 1000.0,
		"totalFrames":       h.totalMsgs.Load(),
		"chatMsgs":          h.chatMsgs.Load(),
		"idleBoots":         h.idleBoots.Load(),
		"usageLogEnabled":   usage != nil && usage.enabled,
		"usageEventsLogged": usage.loggedEvents.Load(),
		"logbookEntries":    logCount,
		"chalkboardsActive": boardCount,
		"chalkOpsTotal":     chalkOps,
		"goroutines":        runtime.NumGoroutine(),
		"allocMB":           math.Round(float64(ms.Alloc)/1048576.0*10) / 10,
		"sysMB":             math.Round(float64(ms.Sys)/1048576.0*10) / 10,
		"maxConns":          maxConns,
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
	usage = newUsageLogger(os.Getenv("BP_USAGE_LOG"), os.Getenv("BP_EXCLUDE_IPS"))
	store = newStationStore(defaultStatePath())

	hub := newHub()
	go hub.runBroadcastLoop()
	go hub.runIdleSweeper()

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", hub.handleWS)
	mux.HandleFunc("/baker-porter/ws", hub.handleWS)
	mux.HandleFunc("/event", hub.handleEvent)
	mux.HandleFunc("/baker-porter/event", hub.handleEvent)
	mux.HandleFunc("/status", hub.handleStatus)
	mux.HandleFunc("/baker-porter/status", hub.handleStatus)
	mux.HandleFunc("/healthz", hub.handleHealth)
	mux.HandleFunc("/baker-porter/healthz", hub.handleHealth)
	mux.HandleFunc("/akdeniz", hub.handleAkdeniz)
	mux.HandleFunc("/baker-porter/akdeniz", hub.handleAkdeniz)
	mux.HandleFunc("/commits", hub.handleCommits)
	mux.HandleFunc("/baker-porter/commits", hub.handleCommits)
	mux.HandleFunc("/ganesha", hub.handleGanesha)
	mux.HandleFunc("/baker-porter/ganesha", hub.handleGanesha)

	srv := &http.Server{
		Addr:              addr,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("Baker-Porter Ghost Relay listening on %s (maxConns=%d, maxPerIP=%d, idleBoot=%ds, usageLog=%v, excludedIPs=%d, CPUs=%d)",
		addr, maxConns, maxPerIP, idleBootSec, usage.enabled, len(usage.excludeIPs)+len(usage.excludeNets), runtime.NumCPU())

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-sigCh
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		defer cancel()
		_ = srv.Shutdown(ctx)
		if store != nil {
			_ = store.writeToDisk()
		}
	}()

	if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}

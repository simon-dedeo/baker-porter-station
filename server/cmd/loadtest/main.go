// Load tester: spawns N (default 1000) concurrent binary WebSocket visitors
// moving across all 6 floors of Baker-Porter Hall (including a dense crowd in the 219 Suite!)
// and reports exact connect success rate, frames received, and server /healthz telemetry.
package main

import (
	"bufio"
	"crypto/rand"
	"encoding/base64"
	"encoding/binary"
	"flag"
	"fmt"
	"io"
	"math"
	mrand "math/rand"
	"net"
	"net/http"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

func dialWS(addr, path string) (net.Conn, *bufio.Reader, error) {
	conn, err := net.DialTimeout("tcp", addr, 5*time.Second)
	if err != nil {
		return nil, nil, err
	}
	var kb [16]byte
	_, _ = rand.Read(kb[:])
	key := base64.StdEncoding.EncodeToString(kb[:])
	req := fmt.Sprintf("GET %s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n", path, addr, key)
	if _, err := conn.Write([]byte(req)); err != nil {
		conn.Close()
		return nil, nil, err
	}
	br := bufio.NewReaderSize(conn, 512)
	line, err := br.ReadString('\n')
	if err != nil || !strings.Contains(line, "101") {
		conn.Close()
		return nil, nil, fmt.Errorf("bad upgrade: %q err=%v", strings.TrimSpace(line), err)
	}
	for {
		l, err := br.ReadString('\n')
		if err != nil {
			conn.Close()
			return nil, nil, err
		}
		if l == "\r\n" {
			break
		}
	}
	return conn, br, nil
}

func sendMaskedBinary(conn net.Conn, payload []byte) error {
	n := len(payload)
	buf := make([]byte, 2+4+n)
	buf[0] = 0x82
	buf[1] = 0x80 | byte(n)
	mask := [4]byte{0x12, 0x34, 0x56, 0x78}
	copy(buf[2:6], mask[:])
	for i := 0; i < n; i++ {
		buf[6+i] = payload[i] ^ mask[i&3]
	}
	_ = conn.SetWriteDeadline(time.Now().Add(3 * time.Second))
	_, err := conn.Write(buf)
	return err
}

func main() {
	nClients := flag.Int("n", 1000, "number of concurrent WebSocket visitors")
	dur := flag.Duration("dur", 6*time.Second, "duration to hold and walk")
	addr := flag.String("addr", "127.0.0.1:8772", "relay host:port")
	flag.Parse()

	var connected atomic.Int64
	var failed atomic.Int64
	var recvFrames atomic.Uint64
	var recvShadows atomic.Uint64
	var sentUpdates atomic.Uint64

	stop := make(chan struct{})
	var wg sync.WaitGroup
	tStart := time.Now()

	for i := 0; i < *nClients; i++ {
		wg.Add(1)
		go func(idx int) {
			defer wg.Done()
			// Stagger ramp-up across 1.2s
			time.Sleep(time.Duration(idx%120) * 10 * time.Millisecond)

			conn, br, err := dialWS(*addr, "/ws")
			if err != nil {
				failed.Add(1)
				return
			}
			connected.Add(1)
			defer conn.Close()

			// Reader goroutine
			doneRead := make(chan struct{})
			go func() {
				defer close(doneRead)
				var hdr [2]byte
				for {
					_ = conn.SetReadDeadline(time.Now().Add(8 * time.Second))
					if _, err := io.ReadFull(br, hdr[:]); err != nil {
						return
					}
					plen := int(hdr[1] & 0x7F)
					if plen == 126 {
						var ext [2]byte
						if _, err := io.ReadFull(br, ext[:]); err != nil {
							return
						}
						plen = int(binary.BigEndian.Uint16(ext[:]))
					}
					body := make([]byte, plen)
					if _, err := io.ReadFull(br, body); err != nil {
						return
					}
					if plen >= 6 && body[0] == 0x02 {
						recvFrames.Add(1)
						recvShadows.Add(uint64(body[5]))
					}
				}
			}()

			// Put 30% of visitors in the 219 Suite crowd (Floor 2), 45% along Floor 1, rest across other floors
			r := mrand.New(mrand.NewSource(int64(idx + 1000)))
			var fl uint8
			var x, z float64
			if idx%10 < 3 {
				fl = 3 // Floor 2 (219 Suite stress crowd!)
				x = -81.75 + (r.Float64()-0.5)*14
				z = -1.54 + (r.Float64()-0.5)*14
			} else if idx%10 < 7 {
				fl = 2 // Floor 1 corridor
				x = -70 + r.Float64()*175
				z = (r.Float64() - 0.5) * 20
			} else {
				fl = uint8(idx % 6)
				x = (r.Float64() - 0.5) * 160
				z = (r.Float64() - 0.5) * 30
			}
			yaw := r.Float64() * math.Pi * 2

			var pkt [10]byte
			tk := time.NewTicker(166 * time.Millisecond)
			defer tk.Stop()
			for {
				select {
				case <-stop:
					return
				case <-doneRead:
					return
				case <-tk.C:
					x += math.Cos(yaw) * 0.45
					z += math.Sin(yaw) * 0.45
					yaw += 0.08
					pkt[0] = 0x01
					pkt[1] = fl
					binary.LittleEndian.PutUint16(pkt[2:4], uint16(int16(x*100)))
					binary.LittleEndian.PutUint16(pkt[4:6], uint16(int16(z*100)))
					binary.LittleEndian.PutUint16(pkt[6:8], uint16((math.Mod(yaw, 2*math.Pi)/(2*math.Pi))*65535))
					pkt[8] = 1
					if err := sendMaskedBinary(conn, pkt[:]); err != nil {
						return
					}
					sentUpdates.Add(1)
				}
			}
		}(i)
	}

	time.Sleep(*dur)
	// Query /healthz at peak 1,000-user load!
	resp, err := http.Get("http://" + *addr + "/healthz")
	var healthBody string
	if err == nil {
		b, _ := io.ReadAll(resp.Body)
		resp.Body.Close()
		healthBody = strings.TrimSpace(string(b))
	}

	close(stop)
	wg.Wait()
	elapsed := time.Since(tStart)
	fmt.Printf("Load test complete in %v:\n", elapsed.Round(time.Millisecond))
	fmt.Printf("  Connected: %d / %d (failed=%d)\n", connected.Load(), *nClients, failed.Load())
	fmt.Printf("  Client updates sent: %d\n", sentUpdates.Load())
	fmt.Printf("  Server snapshots received: %d (avg nearby shadows/frame: %.1f)\n",
		recvFrames.Load(), float64(recvShadows.Load())/math.Max(1, float64(recvFrames.Load())))
	fmt.Printf("  Peak /healthz: %s\n", healthBody)
}

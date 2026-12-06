package main

import (
	"encoding/json"
	"fmt"
	"net"
	"os"
	"path/filepath"
	"sync"
	"testing"
	"time"
)

type noopConn struct{ net.Conn }

func (noopConn) Close() error                       { return nil }
func (noopConn) SetWriteDeadline(_ time.Time) error { return nil }

func TestConcurrentStationStoreAndHubRaceFree(t *testing.T) {
	tmpDir := t.TempDir()
	statePath := filepath.Join(tmpDir, "station_state.json")
	usage = newUsageLogger(filepath.Join(tmpDir, "usage.jsonl"), "")
	st := newStationStore(statePath)

	// 1. Hammer StationStore concurrently from 80 goroutines (logbook + chalkboards + explicit writeToDisk + getInitFrame)
	var wg sync.WaitGroup
	for g := 0; g < 80; g++ {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			ip := fmt.Sprintf("198.51.100.%d", id%200+1)
			if st.allowLogAdd(ip) {
				st.addLogEntry(fmt.Sprintf("Visitor %d", id), "Testing concurrent logbook writes!", uint16(id+1))
			}
			for k := 0; k < 5; k++ {
				if st.allowChalkOp(ip) {
					board := fmt.Sprintf("%d:100", (id%3)+1)
					st.addChalkOp(board, ChalkOp{K: "s", C: id % 5, W: 2, P: []int{10, 20, 300, 400}}, uint16(id+1))
				}
			}
			_ = st.getInitFrame()
			if id%10 == 0 {
				if err := st.writeToDisk(); err != nil {
					t.Errorf("concurrent writeToDisk failed: %v", err)
				}
			}
		}(g)
	}
	wg.Wait()

	if err := st.writeToDisk(); err != nil {
		t.Fatalf("final writeToDisk failed: %v", err)
	}
	raw, err := os.ReadFile(statePath)
	if err != nil {
		t.Fatalf("failed reading persisted state: %v", err)
	}
	var decoded persistedStationState
	if err := json.Unmarshal(raw, &decoded); err != nil {
		t.Fatalf("persisted JSON corrupted: %v", err)
	}
	if len(decoded.Logbook) < 50 {
		t.Fatalf("expected >= 50 logbook entries, got %d", len(decoded.Logbook))
	}

	// 2. Register 500 concurrent Hub clients, update packed states atomically, and broadcast!
	h := newHub()
	clients := make([]*Client, 0, 500)
	for i := 0; i < 500; i++ {
		ip := fmt.Sprintf("203.0.113.%d", (i%250)+1)
		cl, err := h.register(noopConn{}, ip, fmt.Sprintf("sid%d", i))
		if err != nil {
			t.Fatalf("register %d failed: %v", i, err)
		}
		cl.active.Store(true)
		cl.packedState.Store(packState(uint8(i%numFloors), int16((i*37)%12000-6000), int16((i*53)%4000-2000), uint16(i*100), 1))
		clients = append(clients, cl)
	}

	for i := 0; i < len(clients); i += 25 {
		wg.Add(1)
		go func(start int) {
			defer wg.Done()
			for j := start; j < start+25 && j < len(clients); j++ {
				c := clients[j]
				for step := 0; step < 20; step++ {
					c.packedState.Store(packState(uint8((j+step)%numFloors), int16(step*50), int16(step*20), uint16(step*500), 1))
					c.lastMoveUnix.Store(time.Now().Unix())
				}
			}
		}(i)
	}
	h.broadcastCollabFrame([]byte{0x82, 0x03, 0x07, '{', '}'})
	wg.Wait()

	for _, cl := range clients {
		h.unregister(cl)
	}
}

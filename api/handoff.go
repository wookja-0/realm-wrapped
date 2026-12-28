package main

import (
	"encoding/hex"
	"encoding/json"
	"log/slog"
	"os"
	"strings"
)

// A deploy replaces the api's container, and the day's salt and hashes with it. The old process
// leaves them for the next one in HANDOFF_FILE as it stops, and the next takes and deletes them as it
// starts, so a visitor back after a deploy isn't counted again. The file must be on a tmpfs
// (deploy/compose.prod.yml mounts one): it is memory, never a disk, as the privacy page promises.
type handoff struct {
	Day      string   `json:"day"`
	Salt     string   `json:"salt"`
	Seen     []string `json:"seen"`
	LookedUp []string `json:"lookedUp"`
	// what is known of each Seen, in its order: "kind source", or "" once active
	Visitors []string `json:"visitors"`
}

// leave writes the day's visitor state for the next process. No file set: nothing is handed over.
func (s *stats) leave(file string) {
	if file == "" {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.day == "" { // no visit yet
		return
	}
	h := handoff{Day: s.day, Salt: hex.EncodeToString(s.salt[:]), Seen: hashes(s.seen), LookedUp: hashes(s.lookedUp)}
	for _, k := range h.Seen {
		h.Visitors = append(h.Visitors, s.seen[unhex(k)].String())
	}
	b, err := json.Marshal(h)
	if err == nil {
		err = os.WriteFile(file, b, 0o600)
	}
	if err != nil {
		slog.Warn("visitor state not handed over: today may count a visitor twice", "err", err)
	}
}

// take picks up what the last process left and deletes it. today() drops it if the day has changed.
func (s *stats) take(file string) {
	if file == "" {
		return
	}
	b, err := os.ReadFile(file)
	if err != nil {
		return // a first start, or after a crash or a reboot
	}
	if err := os.Remove(file); err != nil {
		slog.Warn("handoff file not deleted", "file", file, "err", err)
	}
	var h handoff
	if json.Unmarshal(b, &h) != nil {
		return
	}
	salt, err := hex.DecodeString(h.Salt)
	if err != nil || len(salt) != len(s.salt) {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	copy(s.salt[:], salt)
	s.day, s.seen, s.lookedUp = h.Day, map[[16]byte]*visitor{}, map[[16]byte]bool{}
	for i, k := range h.Seen {
		// a process from before active visitors left no more than the hash: it can't turn active today
		v := &visitor{active: true}
		if i < len(h.Visitors) {
			if kind, source, ok := strings.Cut(h.Visitors[i], " "); ok {
				v = &visitor{kind: kind, source: source}
			}
		}
		s.seen[unhex(k)] = v
	}
	for _, k := range h.LookedUp {
		s.lookedUp[unhex(k)] = true
	}
}

func (v *visitor) String() string {
	if v.active {
		return ""
	}
	return v.kind + " " + v.source
}

func hashes[V any](set map[[16]byte]V) []string {
	out := make([]string, 0, len(set))
	for k := range set {
		out = append(out, hex.EncodeToString(k[:]))
	}
	return out
}

// unhex reads a hash back; one that isn't a hash gives the zero hash, which nobody has.
func unhex(k string) (h [16]byte) {
	if b, err := hex.DecodeString(k); err == nil {
		copy(h[:], b)
	}
	return h
}

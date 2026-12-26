package main

import (
	"encoding/hex"
	"encoding/json"
	"log/slog"
	"os"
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
	b, err := json.Marshal(handoff{Day: s.day, Salt: hex.EncodeToString(s.salt[:]), Seen: hashes(s.seen), LookedUp: hashes(s.lookedUp)})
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
	s.day, s.seen, s.lookedUp = h.Day, hashSet(h.Seen), hashSet(h.LookedUp)
}

func hashes(set map[[16]byte]bool) []string {
	out := make([]string, 0, len(set))
	for k := range set {
		out = append(out, hex.EncodeToString(k[:]))
	}
	return out
}

func hashSet(keys []string) map[[16]byte]bool {
	set := make(map[[16]byte]bool, len(keys))
	for _, k := range keys {
		if b, err := hex.DecodeString(k); err == nil && len(b) == 16 {
			set[[16]byte(b)] = true
		}
	}
	return set
}

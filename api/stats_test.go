package main

import (
	"encoding/hex"
	"maps"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

const (
	testUA   = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"
	testAddr = addr
)

func TestStatsCountsVisitorsOncePerDay(t *testing.T) {
	s := newStats("")
	s.country = func(ip string) string { return map[string]string{"1.2.3.4": "KR"}[ip] }
	now := time.Date(2026, 12, 7, 10, 0, 0, 0, time.UTC)
	s.now = func() time.Time { return now }
	has := func(string) bool { return true }

	s.hit(hit{Kind: "home", Ref: "t.co", UA: testUA, IP: "1.2.3.4", Lang: "ko-KR,ko;q=0.9"}, has)
	s.hit(hit{Kind: "recap", Address: testAddr, UA: testUA, IP: "1.2.3.4"}, has)
	s.hit(hit{Kind: "share", UA: "Mozilla/5.0 (Macintosh)", IP: "5.6.7.8", Lang: "en-US"}, has)
	s.hit(hit{Kind: "sample", UA: testUA, IP: "1.2.3.4"}, has)
	s.hit(hit{Kind: "home", UA: "Twitterbot/1.0", IP: "9.9.9.9"}, has) // a link preview: not a visit
	s.hit(hit{Kind: "login", UA: testUA, IP: "1.2.3.4"}, has)          // unknown kind: dropped

	d := s.view().Days["2026-12-07"]
	if d == nil || d.Visitors != 2 || d.Views["home"] != 1 || d.Views["recap"] != 1 || d.Views["share"] != 1 || d.Views["sample"] != 1 {
		t.Fatalf("views %v, visitors %d", d.Views, d.Visitors)
	}
	// the first page decides the source: t.co is X; a share link is the share loop
	if d.Sources["x"] != 1 || d.Sources["share"] != 1 || d.Devices["mobile"] != 1 || d.Devices["desktop"] != 1 {
		t.Fatalf("sources %v devices %v", d.Sources, d.Devices)
	}
	if d.Countries["KR"] != 1 || d.Countries["ZZ"] != 1 {
		t.Fatalf("countries %v", d.Countries)
	}
	if d.Langs["ko"] != 1 || d.Langs["en"] != 1 || d.Lookups != 1 || d.Addresses != 1 || d.EmptyLookups != 0 {
		t.Fatalf("langs %v lookups %d/%d/%d", d.Langs, d.Lookups, d.EmptyLookups, d.Addresses)
	}

	// next day: the same visitor counts again (new salt), and an address with no recap is empty
	now = now.Add(24 * time.Hour)
	s.hit(hit{Kind: "recap", Address: testAddr, UA: testUA, IP: "1.2.3.4"}, func(string) bool { return false })
	if d := s.view().Days["2026-12-08"]; d.Visitors != 1 || d.EmptyLookups != 1 {
		t.Fatalf("next day %+v", d)
	}
}

func TestStatsEventsAllowlist(t *testing.T) {
	s := newStats("")
	s.event("card")
	s.event("card")
	s.event("<script>")
	ev := s.view().Days[time.Now().In(kst).Format(time.DateOnly)].Events
	if ev["card"] != 2 || len(ev) != 1 {
		t.Fatalf("events %v", ev)
	}
}

func TestStatsFileKeepsNoIPOrAddress(t *testing.T) {
	file := filepath.Join(t.TempDir(), "stats", "stats.json")
	s := newStats(file)
	s.hit(hit{Kind: "recap", Address: testAddr, UA: testUA, IP: "203.0.113.7", Ref: "discord.com"}, func(string) bool { return true })
	s.request(200, 30*time.Millisecond)
	s.flush()
	b, err := os.ReadFile(file)
	if err != nil {
		t.Fatal(err)
	}
	for _, leak := range []string{"203.0.113.7", testAddr, "iPhone"} {
		if strings.Contains(string(b), leak) {
			t.Fatalf("stats file holds %q: %s", leak, b)
		}
	}
	again := newStats(file)
	if again.view().Days[time.Now().In(kst).Format(time.DateOnly)].Sources["discord"] != 1 {
		t.Fatalf("days not reloaded: %s", b)
	}
	again.request(200, 30*time.Millisecond) // the same hour goes on from where it was
	if h := again.view().Hours; len(h) != 1 || h[0].Requests != 2 || h[0].P95Ms != 50 {
		t.Fatalf("hours not reloaded: %+v", h)
	}
}

func TestStatsHoursAndP95(t *testing.T) {
	s := newStats("")
	for i := 0; i < 100; i++ {
		s.request(200, 8*time.Millisecond)
	}
	s.request(503, 400*time.Millisecond)
	h := s.view().Hours[0]
	if h.Requests != 101 || h.Errors != 1 || h.P95Ms != 10 {
		t.Fatalf("hour %+v", h)
	}
}

func TestStatsRoutes(t *testing.T) {
	dir, _ := setup(t)
	st, s := newStore(dir), newStats("")
	mux := http.NewServeMux()
	s.routes(mux, st)

	post := func(path, body string) int {
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, path, strings.NewReader(body)))
		return rec.Code
	}
	if c := post("/internal/hit", `{"kind":"recap","address":"`+strings.ToUpper(testAddr)+`","ua":"`+testUA+`","ip":"1.2.3.4"}`); c != http.StatusNoContent {
		t.Fatalf("hit %d", c)
	}
	if c := post("/internal/event", `{"name":"x"}`); c != http.StatusNoContent {
		t.Fatalf("event %d", c)
	}
	if c := post("/internal/hit", `not json`); c != http.StatusBadRequest {
		t.Fatalf("bad hit %d", c)
	}
	// nothing serves the totals: they go to the file only
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/internal/stats", nil))
	if rec.Code == http.StatusOK {
		t.Fatal("GET /internal/stats answered")
	}
	d := s.view().Days[time.Now().In(kst).Format(time.DateOnly)]
	if d.Visitors != 1 || d.Lookups != 1 || d.EmptyLookups != 0 || d.Events["x"] != 1 {
		t.Fatalf("day %+v", d)
	}
}

func TestCountryLookup(t *testing.T) {
	db := os.Getenv("GEOIP_DB")
	if db == "" {
		t.Skip("GEOIP_DB not set")
	}
	look := countryLookup(db)
	if got := look("1.1.1.1"); got == "" || look("not an ip") != "" || look("") != "" {
		t.Fatalf("lookup: %q", got)
	}
}

func TestStatsDaysAreKorean(t *testing.T) {
	s := newStats("")
	now := time.Date(2026, 12, 27, 14, 59, 0, 0, time.UTC) // 23:59 in Seoul
	s.now = func() time.Time { return now }
	s.event("card")
	now = now.Add(time.Minute)
	s.event("card")
	if d := s.view().Days; d["2026-12-27"].Events["card"] != 1 || d["2026-12-28"].Events["card"] != 1 {
		t.Fatalf("days %+v", d)
	}
}

func TestLangAndSource(t *testing.T) {
	for in, want := range map[string]string{
		"ko-KR,ko;q=0.9": "ko", "en-US,en;q=0.9": "en", "JA": "ja", "zh-Hant-TW,zh;q=0.8": "zh", "es;q=1": "es",
		"fr-FR,en;q=0.5": "other", "kok-IN": "other", "": "other",
	} {
		if got := lang(in); got != want {
			t.Errorf("lang(%q) = %q, want %q", in, got, want)
		}
	}
	for ref, want := range map[string]string{
		"": "direct", "t.co": "x", "mobile.twitter.com": "x", "discord.com": "discord", "web.telegram.org": "telegram",
		"dorahacks.io": "dorahacks", "github.com": "github", "onyx.testnets.gno.land": "gnoland", "Gno.Land": "gnoland",
		"www.google.co.kr": "search", "search.naver.com": "search", "docs.google.com": "other", "notx.com": "other", "example.org": "other",
	} {
		if got := source("home", ref); got != want {
			t.Errorf("source(%q) = %q, want %q", ref, got, want)
		}
	}
	if got := source("share", "github.com"); got != "share" {
		t.Errorf("a share link from github counted as %q", got)
	}
}

func TestSigningStepsAreCounted(t *testing.T) {
	s := newStats("")
	for _, e := range []string{"sign-try", "sign-ok", "demo-try", "seat-cancel", "sign-hacked"} {
		s.event(e)
	}
	if ev := s.view().Days[time.Now().In(kst).Format(time.DateOnly)].Events; len(ev) != 4 {
		t.Fatalf("events %v", ev)
	}
}

func TestHandoffKeepsVisitorsCountedOnce(t *testing.T) {
	dir := t.TempDir()
	file, left := filepath.Join(dir, "stats.json"), filepath.Join(dir, "handoff.json")
	now := time.Date(2026, 12, 27, 3, 0, 0, 0, time.UTC)
	has := func(string) bool { return true }
	start := func() *stats {
		s := newStats(file)
		s.now = func() time.Time { return now }
		s.take(left)
		return s
	}
	back := hit{Kind: "recap", Address: testAddr, UA: testUA, IP: "203.0.113.7"}

	s := start()
	s.hit(back, has)
	s.flush()
	s.leave(left)
	b, _ := os.ReadFile(left)
	for _, leak := range []string{"203.0.113.7", testAddr, "iPhone"} {
		if strings.Contains(string(b), leak) {
			t.Fatalf("handoff holds %q", leak)
		}
	}

	s = start() // the next process
	if _, err := os.Stat(left); !os.IsNotExist(err) {
		t.Fatal("handoff file still there after it was taken")
	}
	s.hit(back, has)
	if d := s.view().Days["2026-12-27"]; d.Visitors != 1 || d.Addresses != 1 || d.Lookups != 2 {
		t.Fatalf("after a restart %+v", d)
	}

	// left over from yesterday: a new day starts a new salt
	s.leave(left)
	now = now.Add(24 * time.Hour)
	s = start()
	old := s.salt
	s.hit(back, has)
	if d := s.view().Days["2026-12-28"]; d.Visitors != 1 || s.salt == old {
		t.Fatalf("next day %+v", d)
	}
}

func TestActiveVisitorsLookedAround(t *testing.T) {
	dir := t.TempDir()
	left := filepath.Join(dir, "handoff.json")
	now := time.Date(2026, 12, 29, 3, 0, 0, 0, time.UTC)
	has := func(string) bool { return true }
	start := func() *stats {
		s := newStats(filepath.Join(dir, "stats.json"))
		s.now = func() time.Time { return now }
		s.take(left)
		return s
	}
	from := func(ip, kind, ref string) hit { return hit{Kind: kind, Ref: ref, UA: testUA, IP: ip} }
	check := func(s *stats, visitors, active int, sources map[string]int) {
		t.Helper()
		d := s.view().Days["2026-12-29"]
		if d.Visitors != visitors || d.Active == nil || *d.Active != active || !maps.Equal(d.ActiveSources, sources) {
			t.Fatalf("visitors %d, active %v by %v; want %d, %d by %v", d.Visitors, *d.Active, d.ActiveSources, visitors, active, sources)
		}
	}

	s := start()
	s.hit(from("1", "home", "t.co"), has)
	s.hit(from("1", "home", ""), has) // a reload
	s.hit(from("2", "home", ""), has)
	check(s, 2, 0, map[string]int{})
	s.hit(from("1", "personas", ""), has)
	s.hit(from("1", "season", ""), has) // once a day, under the source they came from
	s.hit(hit{Kind: "recap", Address: testAddr, Ref: "discord.com", UA: testUA, IP: "3"}, has)
	s.hit(hit{Kind: "recap", Address: "g1nope", UA: testUA, IP: "4"}, has) // not an address
	check(s, 4, 2, map[string]int{"x": 1, "discord": 1})

	// a deploy: nobody turns active twice, and one who had only started still can
	s.flush()
	s.leave(left)
	s = start()
	s.hit(from("1", "privacy", ""), has)
	s.hit(from("2", "home", ""), has)
	check(s, 4, 2, map[string]int{"x": 1, "discord": 1})
	s.hit(from("2", "season", ""), has)
	check(s, 4, 3, map[string]int{"x": 1, "discord": 1, "direct": 1})
}

func TestActiveVisitorsStartWithTheirDay(t *testing.T) {
	dir := t.TempDir()
	file, left := filepath.Join(dir, "stats.json"), filepath.Join(dir, "handoff.json")
	if err := os.WriteFile(file, []byte(`{"days":{"2026-12-27":{"visitors":17},"2026-12-28":{"visitors":1}}}`), 0o644); err != nil {
		t.Fatal(err)
	}
	s := newStats(file)
	s.now = func() time.Time { return time.Date(2026, 12, 28, 10, 0, 0, 0, time.UTC) }
	id := func() [16]byte { return s.hash("visitor", "1", testUA) }
	// what a process from before them leaves: the hashes alone
	seen := id()
	if err := os.WriteFile(left, []byte(`{"day":"2026-12-28","salt":"`+strings.Repeat("00", 32)+`","seen":["`+hex.EncodeToString(seen[:])+`"],"lookedUp":[]}`), 0o600); err != nil {
		t.Fatal(err)
	}
	s.take(left)
	s.hit(hit{Kind: "season", UA: testUA, IP: "1"}, nil)
	d := s.view().Days
	if d["2026-12-27"].Active != nil {
		t.Fatal("a day before the count says 0 active, not that it wasn't counted")
	}
	if d["2026-12-28"].Visitors != 1 || *d["2026-12-28"].Active != 0 {
		t.Fatalf("day %+v", d["2026-12-28"])
	}
}

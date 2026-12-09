package main

import (
	"encoding/json"
	"os"
	"testing"
)

// Cung bo ca voi worker/tests/tieude.test.js (tu khoa chep tu danhmuc.js gameweb.tu_khoa).
var tuKhoaGameWeb = []string{"poki", "crazygames", "play online games", "pes 2013", "bloxd", "friv", "miniclip", "coolmath", "krunker", "slither.io", "agar.io", "1v1.lol", "unblocked games", "kizi", "lagged.com", "optijuegos", "optiprojects", "pes 20", "in your browser", "in the browser", "on browser", "en el navegador", "browserkicks", "retrario", "bitrunlog", "emulator"}

func TestKhopTieuDe(t *testing.T) {
	raw, err := os.ReadFile("testdata/tieu_de_20261208.json")
	if err != nil {
		t.Fatal(err)
	}
	var f struct {
		Ca []struct {
			Game   bool   `json:"game"`
			TieuDe string `json:"tieu_de"`
		} `json:"ca"`
	}
	if err := json.Unmarshal(raw, &f); err != nil {
		t.Fatal(err)
	}
	for _, c := range f.Ca {
		if got := KhopTieuDe(c.TieuDe, tuKhoaGameWeb) != ""; got != c.Game {
			t.Errorf("%q: khop=%v, muon %v", c.TieuDe, got, c.Game)
		}
	}
	if KhopTieuDe("PLAY POKI NOW", []string{"poki"}) != "poki" || KhopTieuDe("Poki", nil) != "" || KhopTieuDe("", []string{"poki"}) != "" {
		t.Fatal("ca co ban sai")
	}
}

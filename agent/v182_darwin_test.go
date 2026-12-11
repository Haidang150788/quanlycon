//go:build darwin

package main

import (
	"reflect"
	"strings"
	"testing"
)

func TestKhopAppAIVaRobloxTrenMac(t *testing.T) {
	// 1. Che do lam bai: dong trinh duyet phu + app AI + Terminal/iTerm
	b := &Ban{
		TienTrinh: []string{"robloxplayerbeta.exe"},
		CheDoLamBai: &CheDoLamBai{
			Bat: true,
		},
	}
	dsLamBai := dsTienTrinhChanLamBai(b)
	for _, c := range []struct{ ten, duong string }{
		{"ChatGPT", "/Applications/ChatGPT.app/Contents/MacOS/ChatGPT"},
		{"Claude", "/Applications/Claude.app/Contents/MacOS/Claude"},
		{"Perplexity", "/Applications/Perplexity.app/Contents/MacOS/Perplexity"},
		{"Cursor", "/Applications/Cursor.app/Contents/MacOS/Cursor"},
		{"Terminal", "/System/Applications/Utilities/Terminal.app/Contents/MacOS/Terminal"},
		{"iTerm2", "/Applications/iTerm.app/Contents/MacOS/iTerm2"},
		{"Warp", "/Applications/Warp.app/Contents/MacOS/Warp"},
		{"Safari", "/System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app/Contents/MacOS/Safari"},
		{"firefox", "/Applications/Firefox.app/Contents/MacOS/firefox"},
		{"Arc", "/Applications/Arc.app/Contents/MacOS/Arc"},
		{"Brave Browser", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"},
		{"RobloxPlayer", "/Applications/Roblox.app/Contents/MacOS/RobloxPlayer"},
	} {
		if _, ok := khopTienTrinhMac(c.ten, c.duong, dsLamBai); !ok {
			t.Errorf("che do lam bai phai dong: ten=%q duong=%q", c.ten, c.duong)
		}
	}
	// Chrome KHONG nam trong danh sach dong lien tuc (chi restart 1 nhip khi moi bat dau phien!)
	if _, ok := khopTienTrinhMac("Google Chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", dsLamBai); ok {
		t.Fatal("Google Chrome khong duoc nam trong danh sach dong lien tuc khi dang lam bai")
	}

	// 2. Ngoai gio thuong: dong sach moi tien trinh Roblox (ke ca pbi_name bi cat ngan)
	dsRoblox := map[string]bool{"robloxplayerbeta.exe": true}
	for _, c := range []struct{ ten, duong string }{
		{"RobloxPlayer", "/Applications/Roblox.app/Contents/MacOS/RobloxPlayer"},
		{"Roblox", "/Users/con/Applications/Roblox.app/Contents/MacOS/Roblox"},
		{"RobloxStudio", "/Applications/RobloxStudio.app/Contents/MacOS/RobloxStudio"},
		{"RobloxCrashHand", "/Applications/Roblox.app/Contents/MacOS/RobloxCrashHandler"},
		{"RobloxPlayerBet", "/Users/con/Library/Application Support/Roblox/Versions/v1/RobloxPlayerBeta"},
	} {
		if _, ok := khopTienTrinhMac(c.ten, c.duong, dsRoblox); !ok {
			t.Errorf("ngoai gio thuong phai khop & dong Roblox: ten=%q duong=%q", c.ten, c.duong)
		}
	}
}

func TestLenhMoChromeAsUserVaPlistLamBai(t *testing.T) {
	bin, args := lenhMoChromeAsUser(502, "https://quanly.example.test/hoc")
	if bin != "/bin/launchctl" {
		t.Fatalf("bin=%q, muon /bin/launchctl", bin)
	}
	want := []string{"asuser", "502", "/usr/bin/open", "-a", "Google Chrome", "https://quanly.example.test/hoc"}
	if !reflect.DeepEqual(args, want) {
		t.Fatalf("args=%v, muon %v", args, want)
	}

	// Plist Chrome sinh tu TinhDanhSachChan trong che_do_lam_bai phai hop le voi plutil
	b := &Ban{
		Bat:    true,
		UrlCho: []string{"google.com", "lms.example.edu.vn"},
		CheDoLamBai: &CheDoLamBai{
			Bat:    true,
			UrlCho: []string{"https://quanly.example.test/hoc", "https://quanly.example.test/api/hoc"},
			UrlHoc: "https://quanly.example.test/hoc",
		},
	}
	d := TinhDanhSachChan(b, true, false, false)
	xml, err := taoPlistChinhSach(chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: d.UrlCho,
		UrlBlocklist: d.UrlChrome,
	})
	if err != nil {
		t.Fatal(err)
	}
	m := kiemTraPlutil(t, xml)
	if !reflect.DeepEqual(toStrings(m["URLBlocklist"]), []string{"*"}) {
		t.Fatalf("URLBlocklist=%v, muon ['*']", m["URLBlocklist"])
	}
	if !reflect.DeepEqual(toStrings(m["URLAllowlist"]), []string{"https://quanly.example.test/hoc", "https://quanly.example.test/api/hoc"}) {
		t.Fatalf("URLAllowlist=%v", m["URLAllowlist"])
	}
	if strings.Contains(string(xml), "google.com") {
		t.Fatal("Plist che do lam bai khong duoc chua trang hoc thuong (google.com)")
	}
}

//go:build darwin

package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"time"
)

// Ca kiem that tren macOS qua CoreFoundation CFPreferences (CFPreferencesAppSynchronize + CFPreferencesCopyAppValue):
// Trong gio choi (KhongGioiHan == true): xoa sach TOAN BO khoa gioi han cua Chrome & Edge
// (URLBlocklist, URLAllowlist, IncognitoModeAvailability, InPrivateModeAvailability, BrowserGuestModeEnabled,
// DnsOverHttpsMode, ExtensionInstallForcelist, DeveloperToolsAvailability, ExtensionDeveloperModeSettings),
// va KHONG xoa ~/Library/Preferences/; khi het gio choi phai ghi lai day du.
func TestChinhSachChromeEdgeXoaSachTrongGioChoiQuaCFPreferences(t *testing.T) {
	home, err := os.UserHomeDir()
	if err != nil {
		t.Fatal(err)
	}

	extList := []string{"abcdefghijklmnopabcdefghijklmnop;" + khoChrome}
	dChan := DanhSachChan{
		Mien:               []string{"roblox.com", "poki.com"},
		UrlChrome:          []string{"sites.google.com", "*"},
		UrlEdge:            []string{"sites.google.com", "*"},
		UrlCho:             []string{"google.com", "lms.example.edu.vn"},
		DongTrinhDuyetKhac: true,
		KhongGioiHan:       false,
	}
	dChoi := DanhSachChan{KhongGioiHan: true}

	for _, td := range dsTrinhDuyetMac {
		bundleID := fmt.Sprintf("vn.quanlycon.testv185.%s.%d.%d", strings.ReplaceAll(td.bundleID, ".", "_"), os.Getpid(), time.Now().UnixNano())
		plistPath := filepath.Join(home, "Library", "Preferences", bundleID+".plist")
		t.Cleanup(func() {
			_ = exec.Command("/usr/bin/defaults", "delete", bundleID).Run()
			_ = os.Remove(plistPath)
		})

		// Ghi 1 khoa rieng de chac chan KHONG bi xoa nham khi xoa khoa quan ly
		if out, err := exec.Command("/usr/bin/defaults", "write", bundleID, "LastRunAppBundlePath", "-string", "/Applications/Test.app").CombinedOutput(); err != nil {
			t.Fatalf("tao khoa rieng loi: %v %s", err, out)
		}

		// Buoc 1: Ngoai gio choi -> ghi day du tat ca khoa chinh sach + chong lach + extension
		pChan := chinhSachChoTrinhDuyet(td, dChan, extList)
		if !pChan.ChongLach || pChan.BoQuaXoaGhiDe {
			t.Fatalf("ngoai gio choi (%s) phai bat ChongLach va khong bo qua chong ghi de: %+v", td.bundleID, pChan)
		}
		if err := ghiChinhSachVaoFile(plistPath, pChan); err != nil {
			t.Fatalf("buoc 1 ghi chinh sach (%s) loi: %v", td.bundleID, err)
		}

		if blk, ok := docCFPrefMangMac(bundleID, "URLBlocklist"); !ok || !reflect.DeepEqual(blk, dChan.UrlChrome) {
			t.Fatalf("%s buoc 1 thieu URLBlocklist: ok=%v val=%v", td.bundleID, ok, blk)
		}
		if allow, ok := docCFPrefMangMac(bundleID, "URLAllowlist"); !ok || !reflect.DeepEqual(allow, dChan.UrlCho) {
			t.Fatalf("%s buoc 1 thieu URLAllowlist: ok=%v val=%v", td.bundleID, ok, allow)
		}
		if doh, ok := docCFPrefChuoiMac(bundleID, "DnsOverHttpsMode"); !ok || doh != "off" {
			t.Fatalf("%s buoc 1 thieu DnsOverHttpsMode=off: ok=%v val=%q", td.bundleID, ok, doh)
		}
		if incog, ok := docCFPrefSoMac(bundleID, td.anDanhKey); !ok || incog != 1 {
			t.Fatalf("%s buoc 1 thieu %s=1: ok=%v val=%d", td.bundleID, td.anDanhKey, ok, incog)
		}
		if guest, ok := docCFPrefBoolMac(bundleID, "BrowserGuestModeEnabled"); !ok || guest != false {
			t.Fatalf("%s buoc 1 thieu BrowserGuestModeEnabled=false: ok=%v val=%v", td.bundleID, ok, guest)
		}
		if ext, ok := docCFPrefMangMac(bundleID, "ExtensionInstallForcelist"); !ok || !reflect.DeepEqual(ext, extList) {
			t.Fatalf("%s buoc 1 thieu ExtensionInstallForcelist: ok=%v val=%v", td.bundleID, ok, ext)
		}
		if dev, ok := docCFPrefSoMac(bundleID, "DeveloperToolsAvailability"); !ok || dev != 2 {
			t.Fatalf("%s buoc 1 thieu DeveloperToolsAvailability=2: ok=%v val=%d", td.bundleID, ok, dev)
		}
		if extDev, ok := docCFPrefSoMac(bundleID, "ExtensionDeveloperModeSettings"); !ok || extDev != 1 {
			t.Fatalf("%s buoc 1 thieu ExtensionDeveloperModeSettings=1: ok=%v val=%d", td.bundleID, ok, extDev)
		}

		// Buoc 2: Trong gio choi (KhongGioiHan == true) -> XOA SACH TOAN BO khoa gioi han qua CFPreferences
		// va phai dat BoQuaXoaGhiDe=true de KHONG chay vong xoa ~/Library/Preferences/!
		pChoi := chinhSachChoTrinhDuyet(td, dChoi, extList)
		if pChoi.ChongLach || !pChoi.BoQuaXoaGhiDe || len(pChoi.UrlBlocklist) != 0 || len(pChoi.UrlAllowlist) != 0 || len(pChoi.ExtForcelist) != 0 {
			t.Fatalf("trong gio choi (%s) phai tat sach chinh sach va bo qua xoa ghi de: %+v", td.bundleID, pChoi)
		}
		if err := ghiChinhSachVaoFile(plistPath, pChoi); err != nil {
			t.Fatalf("buoc 2 xoa chinh sach trong gio choi (%s) loi: %v", td.bundleID, err)
		}

		for _, key := range khoaQuanLyTrinhDuyet {
			if docCFPrefTonTaiMac(bundleID, key) {
				t.Fatalf("%s trong gio choi van con khoa %q trong CFPreferences!", td.bundleID, key)
			}
		}
		if lastRun, ok := docCFPrefChuoiMac(bundleID, "LastRunAppBundlePath"); !ok || lastRun != "/Applications/Test.app" {
			t.Fatalf("%s khong duoc lam mat khoa rieng LastRunAppBundlePath: ok=%v val=%q", td.bundleID, ok, lastRun)
		}
		if out, err := exec.Command("/usr/bin/plutil", "-lint", plistPath).CombinedOutput(); err != nil {
			t.Fatalf("%s plist sau khi xoa khong hop le: %v %s", td.bundleID, err, out)
		}

		// Buoc 3: Het gio choi -> ghi lai day du TOAN BO khoa gioi han qua CFPreferences!
		if err := ghiChinhSachVaoFile(plistPath, pChan); err != nil {
			t.Fatalf("buoc 3 khoi phuc chinh sach (%s) loi: %v", td.bundleID, err)
		}
		if blk, ok := docCFPrefMangMac(bundleID, "URLBlocklist"); !ok || !reflect.DeepEqual(blk, dChan.UrlChrome) {
			t.Fatalf("%s buoc 3 chua khoi phuc URLBlocklist: ok=%v val=%v", td.bundleID, ok, blk)
		}
		if allow, ok := docCFPrefMangMac(bundleID, "URLAllowlist"); !ok || !reflect.DeepEqual(allow, dChan.UrlCho) {
			t.Fatalf("%s buoc 3 chua khoi phuc URLAllowlist: ok=%v val=%v", td.bundleID, ok, allow)
		}
		if doh, ok := docCFPrefChuoiMac(bundleID, "DnsOverHttpsMode"); !ok || doh != "off" {
			t.Fatalf("%s buoc 3 chua khoi phuc DnsOverHttpsMode=off: ok=%v val=%q", td.bundleID, ok, doh)
		}
		if incog, ok := docCFPrefSoMac(bundleID, td.anDanhKey); !ok || incog != 1 {
			t.Fatalf("%s buoc 3 chua khoi phuc %s=1: ok=%v val=%d", td.bundleID, td.anDanhKey, ok, incog)
		}
		if guest, ok := docCFPrefBoolMac(bundleID, "BrowserGuestModeEnabled"); !ok || guest != false {
			t.Fatalf("%s buoc 3 chua khoi phuc BrowserGuestModeEnabled=false: ok=%v val=%v", td.bundleID, ok, guest)
		}
		if ext, ok := docCFPrefMangMac(bundleID, "ExtensionInstallForcelist"); !ok || !reflect.DeepEqual(ext, extList) {
			t.Fatalf("%s buoc 3 chua khoi phuc ExtensionInstallForcelist: ok=%v val=%v", td.bundleID, ok, ext)
		}
	}
}

func TestHostsGoSachTrongGioChoi(t *testing.T) {
	goc := "127.0.0.1\tlocalhost\n::1\tlocalhost\n"
	coChan := noiDungHostsMac(goc, []string{"roblox.com", "poki.com", "chatgpt.com"})
	if !strings.Contains(coChan, dauKhoiMac) || !strings.Contains(coChan, "roblox.com") {
		t.Fatalf("hosts luc chan thieu khoi chan:\n%s", coChan)
	}
	dChoi := DanhSachChan{KhongGioiHan: true}
	sauMo := noiDungHostsMac(coChan, dChoi.Mien)
	if strings.Contains(sauMo, dauKhoiMac) || strings.Contains(sauMo, cuoiKhoiMac) || strings.Contains(sauMo, "roblox.com") {
		t.Fatalf("trong gio choi phai go sach khoi chan trong /etc/hosts:\n%s", sauMo)
	}
	if !strings.Contains(sauMo, "127.0.0.1\tlocalhost") {
		t.Fatalf("go khoi chan khong duoc lam mat dong goc:\n%s", sauMo)
	}
}

func TestOTA185GiuNguyenHelper181(t *testing.T) {
	cmp, err := SoSanhSemVer(PhienBan, "1.8.5")
	if err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.8.5 (err=%v)", PhienBan, err)
	}
	if PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBanHelper=%q, muon 1.8.1 de khong dong vao QuanLyCon.app va giu nguyen Screen Recording", PhienBanHelper)
	}
	hi := HelperInfo{HelperVersion: "1.8.1", HelperSHA256: strings.Repeat("b", 64)}
	if CanCapNhatHelper(hi, nil) {
		t.Fatal("manifest bo qua helper_app phai tra CanCapNhatHelper=false de giu nguyen Screen Recording")
	}
}

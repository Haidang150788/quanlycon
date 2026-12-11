//go:build darwin

package main

import (
	"bytes"
	"encoding/json"
	"image"
	"image/jpeg"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"syscall"
	"testing"
	"time"
)

func kiemTraPlutil(t *testing.T, data []byte) map[string]any {
	t.Helper()
	p := filepath.Join(t.TempDir(), "test.plist")
	if err := os.WriteFile(p, data, 0600); err != nil {
		t.Fatal(err)
	}
	if out, err := exec.Command("/usr/bin/plutil", "-lint", p).CombinedOutput(); err != nil {
		t.Fatalf("plutil -lint loi: %v\n%s\nXML:\n%s", err, out, string(data))
	}
	out, err := exec.Command("/usr/bin/plutil", "-convert", "json", "-o", "-", p).CombinedOutput()
	if err != nil {
		t.Fatalf("plutil -convert json loi: %v\n%s", err, out)
	}
	var m map[string]any
	if err := json.Unmarshal(out, &m); err != nil {
		t.Fatalf("json parse loi: %v\n%s", err, out)
	}
	return m
}

func TestNoiDungHostsMac(t *testing.T) {
	goc := "127.0.0.1\tlocalhost\n255.255.255.255\tbroadcasthost\n::1\tlocalhost\n"
	coChan := noiDungHostsMac(goc, []string{"facebook.com", "poki.com"})
	if !strings.Contains(coChan, "127.0.0.1\tlocalhost") {
		t.Fatalf("mat dong goc:\n%s", coChan)
	}
	if !strings.Contains(coChan, "0.0.0.0 facebook.com\n:: facebook.com\n") || !strings.Contains(coChan, "0.0.0.0 poki.com\n:: poki.com\n") {
		t.Fatalf("thieu dong chan:\n%s", coChan)
	}
	if strings.Contains(coChan, "\r\n") {
		t.Fatalf("hosts macOS phai dung LF, khong dung CRLF")
	}
	// Cap nhat danh sach moi khong bi trung khoi cu
	capNhat := noiDungHostsMac(coChan, []string{"tiktok.com"})
	if strings.Contains(capNhat, "facebook.com") || !strings.Contains(capNhat, "0.0.0.0 tiktok.com\n") {
		t.Fatalf("cap nhat hosts sai:\n%s", capNhat)
	}
	if strings.Count(capNhat, dauKhoiMac) != 1 {
		t.Fatalf("bi trung dauKhoiMac:\n%s", capNhat)
	}
	// Go chan => sach khoi QUANLYCON, giu nguyen goc
	sach := noiDungHostsMac(capNhat, nil)
	if strings.Contains(sach, dauKhoiMac) || strings.Contains(sach, "tiktok.com") {
		t.Fatalf("go chan phai xoa khoi:\n%s", sach)
	}
	if !strings.Contains(sach, "127.0.0.1\tlocalhost") {
		t.Fatalf("go chan lam mat dong goc:\n%s", sach)
	}
}

func TestTaoPlistChinhSachChromeAllowlistVaBlocklist(t *testing.T) {
	// 1. Che do chi_cho_phep (allowlist 24 trang) cho Chrome
	xml, err := taoPlistChinhSach(chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlBlocklist: []string{"sites.google.com", "*"},
		UrlAllowlist: []string{"lms.example.edu.vn", "google.com", "chrome://*", "file://*"},
	})
	if err != nil {
		t.Fatal(err)
	}
	m := kiemTraPlutil(t, xml)
	if m["DnsOverHttpsMode"] != "off" {
		t.Fatalf("DnsOverHttpsMode=%v, muon off", m["DnsOverHttpsMode"])
	}
	if m["IncognitoModeAvailability"] != float64(1) {
		t.Fatalf("IncognitoModeAvailability=%v, muon 1", m["IncognitoModeAvailability"])
	}
	if m["BrowserGuestModeEnabled"] != false {
		t.Fatalf("BrowserGuestModeEnabled=%v, muon false", m["BrowserGuestModeEnabled"])
	}
	gotBlock := toStrings(m["URLBlocklist"])
	gotAllow := toStrings(m["URLAllowlist"])
	if !reflect.DeepEqual(gotBlock, []string{"sites.google.com", "*"}) {
		t.Fatalf("URLBlocklist=%v", gotBlock)
	}
	if !reflect.DeepEqual(gotAllow, []string{"lms.example.edu.vn", "google.com", "chrome://*", "file://*"}) {
		t.Fatalf("URLAllowlist=%v", gotAllow)
	}
	// URLAllowlist xuat hien truoc URLBlocklist trong XML
	if strings.Index(string(xml), "<key>URLAllowlist</key>") > strings.Index(string(xml), "<key>URLBlocklist</key>") {
		t.Fatal("URLAllowlist phai dung truoc URLBlocklist")
	}

	// 2. Che do blocklist thuong + Edge + Extension
	xmlEdge, err := taoPlistChinhSach(chinhSachTrinhDuyet{
		AnDanhKey:    "InPrivateModeAvailability",
		ChongLach:    true,
		UrlBlocklist: []string{"poki.com", "roblox.com"},
		ExtForcelist: []string{"abcdefghijklmnopabcdefghijklmnop;" + khoEdge},
	})
	if err != nil {
		t.Fatal(err)
	}
	me := kiemTraPlutil(t, xmlEdge)
	if me["InPrivateModeAvailability"] != float64(1) {
		t.Fatalf("Edge InPrivateModeAvailability=%v", me["InPrivateModeAvailability"])
	}
	if _, ok := me["URLAllowlist"]; ok {
		t.Fatal("blocklist thuong khong duoc co URLAllowlist")
	}
	if me["DeveloperToolsAvailability"] != float64(2) || me["ExtensionDeveloperModeSettings"] != float64(1) {
		t.Fatalf("co extension phai tat DevTools: %v", me)
	}
	if !reflect.DeepEqual(toStrings(me["ExtensionInstallForcelist"]), []string{"abcdefghijklmnopabcdefghijklmnop;" + khoEdge}) {
		t.Fatalf("ExtensionInstallForcelist sai: %v", me["ExtensionInstallForcelist"])
	}

	// 3. Gio giai lao: chi giu chong lach, bo URLBlocklist + URLAllowlist
	xmlMo, err := taoPlistChinhSach(chinhSachTrinhDuyet{
		AnDanhKey: "IncognitoModeAvailability",
		ChongLach: true,
	})
	if err != nil {
		t.Fatal(err)
	}
	mm := kiemTraPlutil(t, xmlMo)
	if _, ok := mm["URLBlocklist"]; ok {
		t.Fatal("gio mo khong duoc co URLBlocklist")
	}
	if mm["DnsOverHttpsMode"] != "off" {
		t.Fatal("gio mo van phai tat DoH")
	}
}

func TestGopVaXoaChinhSachTrongFileTam(t *testing.T) {
	dir := t.TempDir()
	p := filepath.Join(dir, "com.google.Chrome.plist")
	// File co san khoa rieng khong lien quan
	banDau := `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>LastRunAppBundlePath</key><string>/Applications/Google Chrome.app</string>
<key>URLBlocklist</key><array><string>cu.com</string></array>
</dict></plist>`
	if err := os.WriteFile(p, []byte(banDau), 0644); err != nil {
		t.Fatal(err)
	}
	// Cap nhat chinh sach => giu khoa rieng, thay URLBlocklist
	if err := ghiChinhSachVaoFile(p, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlBlocklist: []string{"*"},
		UrlAllowlist: []string{"google.com"},
	}); err != nil {
		t.Fatal(err)
	}
	raw, _ := os.ReadFile(p)
	m := kiemTraPlutil(t, raw)
	if m["LastRunAppBundlePath"] != "/Applications/Google Chrome.app" {
		t.Fatalf("lam mat khoa rieng: %v", m)
	}
	if !reflect.DeepEqual(toStrings(m["URLAllowlist"]), []string{"google.com"}) {
		t.Fatalf("URLAllowlist sai: %v", m["URLAllowlist"])
	}

	// Xoa sach khoa quan ly (khi go cai dat hoac chong ghi de o ~/Library/Preferences)
	daXoa, err := xoaKhoaQuanLyTrongFile(p)
	if err != nil || !daXoa {
		t.Fatalf("xoaKhoaQuanLyTrongFile loi=%v daXoa=%v", err, daXoa)
	}
	raw2, _ := os.ReadFile(p)
	m2 := kiemTraPlutil(t, raw2)
	if m2["LastRunAppBundlePath"] != "/Applications/Google Chrome.app" {
		t.Fatal("xoa khoa quan ly lam mat khoa rieng")
	}
	for _, k := range khoaQuanLyTrinhDuyet {
		if _, ok := m2[k]; ok {
			t.Fatalf("van con khoa quan ly %s sau khi xoa", k)
		}
	}
}

func TestTaoMobileConfigChongLach(t *testing.T) {
	raw := taoMobileConfigChongLach()
	m := kiemTraPlutil(t, raw)
	if m["PayloadType"] != "Configuration" {
		t.Fatalf("PayloadType=%v", m["PayloadType"])
	}
	s := string(raw)
	for _, must := range []string{"com.apple.ManagedClient.preferences", "com.google.Chrome", "com.microsoft.edgemac", "DnsOverHttpsMode", "IncognitoModeAvailability", "InPrivateModeAvailability", "BrowserGuestModeEnabled"} {
		if !strings.Contains(s, must) {
			t.Fatalf("mobileconfig thieu %s", must)
		}
	}
}

func TestKhopTienTrinhMac(t *testing.T) {
	dsGame := map[string]bool{
		"robloxplayerbeta.exe":  true,
		"minecraftlauncher.exe": true,
		"discord.exe":           true,
		"steam.exe":             true,
		"telegram.exe":          true,
	}
	caDung := []struct {
		ten, duong string
	}{
		{"RobloxPlayer", "/Applications/Roblox.app/Contents/MacOS/RobloxPlayer"},
		{"RobloxStudio", "/Users/con/Downloads/RobloxStudio.app/Contents/MacOS/RobloxStudio"},
		{"launcher", "/Applications/Minecraft.app/Contents/MacOS/launcher"},
		{"PrismLauncher", "/Users/con/Applications/PrismLauncher.app/Contents/MacOS/PrismLauncher"},
		{"Discord", "/Applications/Discord.app/Contents/MacOS/Discord"},
		{"steam_osx", "/Users/con/Library/Application Support/Steam/Steam.AppBundle/Steam/Contents/MacOS/steam_osx"},
		{"Telegram", "/Applications/Telegram.app/Contents/MacOS/Telegram"},
	}
	for _, c := range caDung {
		if _, ok := khopTienTrinhMac(c.ten, c.duong, dsGame); !ok {
			t.Errorf("phai khop game: ten=%q duong=%q", c.ten, c.duong)
		}
	}

	// Trinh duyet khong quan ly (Safari, Firefox, Brave, Arc...) khi bat allowlist
	dsTD := map[string]bool{}
	for _, e := range trinhDuyetKhongExt {
		dsTD[e] = true
	}
	for _, b := range []struct{ ten, duong string }{
		{"Safari", "/System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app/Contents/MacOS/Safari"},
		{"firefox", "/Applications/Firefox.app/Contents/MacOS/firefox"},
		{"Brave Browser", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"},
		{"Arc", "/Applications/Arc.app/Contents/MacOS/Arc"},
		{"Opera", "/Applications/Opera.app/Contents/MacOS/Opera"},
		{"Vivaldi", "/Applications/Vivaldi.app/Contents/MacOS/Vivaldi"},
		{"Orion", "/Applications/Orion.app/Contents/MacOS/Orion"},
		{"DuckDuckGo", "/Applications/DuckDuckGo.app/Contents/MacOS/DuckDuckGo"},
	} {
		if _, ok := khopTienTrinhMac(b.ten, b.duong, dsTD); !ok {
			t.Errorf("phai khop trinh duyet khong quan ly: %q (%q)", b.ten, b.duong)
		}
	}
	// Chrome va Edge KHONG duoc bi dong boi trinhDuyetKhongExt
	if _, ok := khopTienTrinhMac("Google Chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", dsTD); ok {
		t.Fatal("Google Chrome khong duoc khop trinhDuyetKhongExt")
	}
	if _, ok := khopTienTrinhMac("Microsoft Edge", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", dsTD); ok {
		t.Fatal("Microsoft Edge khong duoc khop trinhDuyetKhongExt")
	}

	// Tien trinh he thong va chinh quanlycon khong bao gio bi giet
	dsDoc := map[string]bool{"quanlycon": true, "launchd": true, "windowserver": true, "finder": true, "cfprefsd": true, "loginwindow": true}
	for _, sys := range []string{"quanlycon", "launchd", "WindowServer", "Finder", "cfprefsd", "loginwindow"} {
		if _, ok := khopTienTrinhMac(sys, "/usr/sbin/"+sys, dsDoc); ok {
			t.Fatalf("khong bao gio duoc giet tien trinh bao ve %q", sys)
		}
	}
}

func TestLaTrinhDuyetVaKhopTieuDeMac(t *testing.T) {
	for _, b := range []string{"Google Chrome", "Microsoft Edge", "Safari", "Firefox", "Brave Browser", "Arc", "Opera", "Vivaldi", "chrome.exe", "msedge.exe"} {
		if !laTrinhDuyet(strings.ToLower(b)) {
			t.Errorf("laTrinhDuyet(%q) phai true", b)
		}
	}
	for _, nb := range []string{"RobloxPlayer", "Finder", "zoom.us", "Minecraft"} {
		if laTrinhDuyet(strings.ToLower(nb)) {
			t.Errorf("laTrinhDuyet(%q) phai false", nb)
		}
	}
	// Doi chieu voi fixture that 08/12/2026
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
		// Tren macOS, CGWindowListCopyWindowInfo tra tieu de tab co the khong co duoi " - Google Chrome"
		tdMac := strings.TrimSuffix(strings.TrimSuffix(c.TieuDe, " - Google Chrome"), " - Personal - Microsoft​ Edge")
		if got := KhopTieuDe(tdMac, tuKhoaGameWeb) != ""; got != c.Game {
			t.Errorf("mac tieu de %q: khop=%v muon=%v", tdMac, got, c.Game)
		}
	}
}

func TestPlistLaunchd(t *testing.T) {
	dm := kiemTraPlutil(t, taoPlistLaunchDaemon("/Library/Application Support/QuanLyCon/quanlycon", "/Library/Application Support/QuanLyCon"))
	if dm["Label"] != nhanLaunchDaemon || dm["KeepAlive"] != true || dm["RunAtLoad"] != true {
		t.Fatalf("LaunchDaemon plist sai: %v", dm)
	}
	ag := kiemTraPlutil(t, taoPlistLaunchAgent("/Applications/QuanLyCon.app/Contents/MacOS/quanlycon"))
	if ag["Label"] != nhanLaunchAgent || ag["KeepAlive"] != true || ag["RunAtLoad"] != true || ag["LimitLoadToSessionType"] != "Aqua" {
		t.Fatalf("LaunchAgent plist sai: %v", ag)
	}
	info := kiemTraPlutil(t, taoInfoPlistApp())
	if info["CFBundleIdentifier"] != nhanLaunchAgent || info["LSUIElement"] != true || info["LSMinimumSystemVersion"] != "14.0" {
		t.Fatalf("Info.plist sai: %v", info)
	}
}

func TestThuMucAppMac(t *testing.T) {
	ca := map[string]string{
		"/Users/con/Applications/Zoom.app/Contents/MacOS/zoom.us":                 "/users/con/applications/zoom.app/",
		"/Users/con/Library/Application Support/Scratch 3/bin/scratch":            "/users/con/library/application support/scratch 3/",
		"/Users/con/Downloads/Roblox.app/Contents/MacOS/RobloxPlayer":             "",
		"/Users/con/Desktop/game":                                                 "",
		"/tmp/setup":                                                              "",
		"/Volumes/USB/MyGame.app/Contents/MacOS/MyGame":                           "",
		"/Users/con/Library/Application Support/Google/Chrome/Helper":             "/users/con/library/application support/google/",
		"/Users/con/Library/Caches/foo/bar":                                       "",
	}
	for p, muon := range ca {
		if got := thuMucApp(p); got != muon {
			t.Errorf("thuMucApp(%q) = %q, muon %q", p, got, muon)
		}
	}
}

func TestTroLyIPC(t *testing.T) {
	sock := filepath.Join(t.TempDir(), "gui.sock")
	dung := make(chan struct{})
	khoaGoi := false
	baoNhan := ""

	var anhMau bytes.Buffer
	_ = jpeg.Encode(&anhMau, image.NewRGBA(image.Rect(0, 0, 16, 16)), nil)

	errCh := make(chan error, 1)
	go func() {
		errCh <- chayTroLyTai(sock, dung, func(lenh string) ([]byte, error) {
			switch {
			case lenh == "nhin":
				return []byte(`{"exe":"Google Chrome","tieu_de":"Canvas LMS","ranh":5}` + "\n"), nil
			case lenh == "nhin anh":
				var b bytes.Buffer
				b.WriteString(`{"exe":"Google Chrome","tieu_de":"Canvas LMS","ranh":5}` + "\n")
				b.Write(anhMau.Bytes())
				return b.Bytes(), nil
			case lenh == "khoa":
				khoaGoi = true
				return []byte("OK\n"), nil
			case strings.HasPrefix(lenh, "bao "):
				baoNhan = strings.TrimPrefix(lenh, "bao ")
				return []byte("OK\n"), nil
			default:
				return nil, os.ErrInvalid
			}
		})
	}()

	// Cho socket mo
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if _, err := os.Stat(sock); err == nil {
			break
		}
		time.Sleep(10 * time.Millisecond)
	}

	raw, err := guiLenhTroLy(sock, "nhin", 2*time.Second)
	if err != nil {
		t.Fatalf("gui nhin loi: %v", err)
	}
	n, anh, err := tachNhin(raw)
	if err != nil || n.Exe != "Google Chrome" || n.TieuDe != "Canvas LMS" || n.Ranh != 5 || len(anh) != 0 {
		t.Fatalf("tachNhin nhin sai: %+v len=%d err=%v", n, len(anh), err)
	}

	raw2, err := guiLenhTroLy(sock, "nhin anh", 2*time.Second)
	if err != nil {
		t.Fatalf("gui nhin anh loi: %v", err)
	}
	n2, anh2, err := tachNhin(raw2)
	if err != nil || n2.Exe != "Google Chrome" || len(anh2) == 0 {
		t.Fatalf("tachNhin nhin anh sai: %+v len=%d err=%v", n2, len(anh2), err)
	}

	if _, err := guiLenhTroLy(sock, "khoa", 2*time.Second); err != nil || !khoaGoi {
		t.Fatalf("gui khoa sai: err=%v khoaGoi=%v", err, khoaGoi)
	}
	if _, err := guiLenhTroLy(sock, `bao {"tieu_de":"Test","noi_dung":"OK"}`, 2*time.Second); err != nil || !strings.Contains(baoNhan, "Test") {
		t.Fatalf("gui bao sai: err=%v baoNhan=%q", err, baoNhan)
	}

	close(dung)
	select {
	case err := <-errCh:
		if err != nil {
			t.Fatalf("chayTroLyTai ket thuc loi: %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("chayTroLyTai khong dung kip")
	}
}

func toStrings(v any) []string {
	arr, ok := v.([]any)
	if !ok {
		return nil
	}
	out := make([]string, 0, len(arr))
	for _, x := range arr {
		if s, ok := x.(string); ok {
			out = append(out, s)
		}
	}
	return out
}

func TestPhanTichUIDPhienGUI(t *testing.T) {
	psOut := strings.Join([]string{
		"    0 /sbin/launchd",
		"   88 /System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer",
		"    0 /System/Library/CoreServices/loginwindow.app/Contents/MacOS/loginwindow",
		"  501 /System/Library/CoreServices/loginwindow.app/Contents/MacOS/loginwindow",
		"  501 /System/Library/CoreServices/Dock.app/Contents/MacOS/Dock",
		"  502 /System/Library/CoreServices/Finder.app/Contents/MacOS/Finder",
		"  502 /System/Library/CoreServices/Dock.app/Contents/MacOS/Dock",
		"  503 /usr/bin/sleep",
	}, "\n")

	// Admin (501) dang o console, Con (502) dang dang nhap nen qua Fast User Switching => phai gom ca [501, 502], bo 0/88/503.
	got := phanTichUIDPhienGUI(psOut, 501)
	want := []uint32{501, 502}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("phanTichUIDPhienGUI(501) = %v, muon %v", got, want)
	}

	// Luc dang o man hinh khoa / loginwindow (consoleUID=0), van tim duoc cac phien GUI nen [501, 502].
	got2 := phanTichUIDPhienGUI(psOut, 0)
	if !reflect.DeepEqual(got2, want) {
		t.Fatalf("phanTichUIDPhienGUI(0) = %v, muon %v", got2, want)
	}
}

func TestChepFileAtomicInodeMoi(t *testing.T) {
	dir := t.TempDir()
	src := filepath.Join(dir, "src")
	dst := filepath.Join(dir, "dst")
	if err := os.WriteFile(src, []byte("ban-moi"), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(dst, []byte("ban-cu"), 0755); err != nil {
		t.Fatal(err)
	}
	stCu, err := os.Stat(dst)
	if err != nil {
		t.Fatal(err)
	}
	inoCu := stCu.Sys().(*syscall.Stat_t).Ino

	if err := chepFile(src, dst); err != nil {
		t.Fatalf("chepFile loi: %v", err)
	}
	stMoi, err := os.Stat(dst)
	if err != nil {
		t.Fatal(err)
	}
	inoMoi := stMoi.Sys().(*syscall.Stat_t).Ino
	if inoMoi == inoCu {
		t.Fatalf("chepFile ghi de in-place cung inode (%d); phai thay the atomic bang inode moi cho Apple Silicon", inoMoi)
	}
	raw, _ := os.ReadFile(dst)
	if string(raw) != "ban-moi" {
		t.Fatalf("noi dung dst = %q, muon ban-moi", string(raw))
	}
}

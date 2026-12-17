//go:build darwin

package main

// Phan he dieu hanh macOS (LaunchDaemon root + chinh sach Chrome/Edge + /etc/hosts + dong tien trinh + khoa man hinh).
// Kien truc chuan macOS:
//   - LaunchDaemon (root, /Library/LaunchDaemons/vn.quanlycon.agent.plist): chay `quanlycon dichvu`,
//     giu may.json (chmod 600 root:wheel), ghi /etc/hosts, ghi chinh sach Chrome/Edge, dong game/trinh duyet phu, khoa cai.
//   - LaunchAgent (Aqua GUI session, /Library/LaunchAgents/vn.quanlycon.helper.plist, root:wheel 644):
//     chay `/Applications/QuanLyCon.app/Contents/MacOS/quanlycon troly` de chup man hinh, doc tieu de cua so,
//     thong bao va khoa man hinh ngay trong phien do hoa cua con (cap quyen Screen Recording 1 lan cho QuanLyCon.app).

import (
	"bytes"
	"context"
	"encoding/json"
	"encoding/xml"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"
)

const (
	nhanLaunchDaemon = "vn.quanlycon.agent"
	nhanLaunchAgent  = "vn.quanlycon.helper"
	thuMucCaiMac     = "/Library/Application Support/QuanLyCon"
	duongAppHelper   = "/Applications/QuanLyCon.app"
	duongHostsMac    = "/etc/hosts"
	duongLoiTatMac   = "/Users/Shared/Xin thêm giờ.webloc"
	dauKhoiMac       = "# >>> QUANLYCON (tu dong, dung sua tay) >>>"
	cuoiKhoiMac      = "# <<< QUANLYCON <<<"
)

// Danh sach khoa chinh sach do QuanLyCon quan ly tren Chrome/Edge.
var khoaQuanLyTrinhDuyet = []string{
	"DnsOverHttpsMode",
	"IncognitoModeAvailability",
	"InPrivateModeAvailability",
	"BrowserGuestModeEnabled",
	"URLAllowlist",
	"URLBlocklist",
	"ExtensionInstallForcelist",
	"DeveloperToolsAvailability",
	"ExtensionDeveloperModeSettings",
	"ForceGoogleSafeSearch",
	"ForceBingSafeSearch",
}

type trinhDuyetMac struct {
	bundleID  string
	anDanhKey string
}

var dsTrinhDuyetMac = []trinhDuyetMac{
	{bundleID: "com.google.Chrome", anDanhKey: "IncognitoModeAvailability"},
	{bundleID: "com.microsoft.edgemac", anDanhKey: "InPrivateModeAvailability"},
}

type chinhSachTrinhDuyet struct {
	AnDanhKey     string
	ChongLach     bool
	TatDoH        bool // chi tat DNS-over-HTTPS (gio choi van loc web xau); ChongLach da gom san
	TimAnToan     bool // ep Google SafeSearch, rieng Edge ep them Bing
	BoQuaXoaGhiDe bool
	UrlAllowlist  []string
	UrlBlocklist  []string
	ExtForcelist  []string
}

var (
	macChinhSachMu sync.Mutex
	macExtChrome   []string
	macExtEdge     []string
	lanKiemGhiDe   time.Time
)

func thuMucDuLieu() string {
	if v := os.Getenv("QUANLYCON_DATA_DIR"); v != "" {
		return v
	}
	if os.Geteuid() == 0 {
		return thuMucCaiMac
	}
	return "./du-lieu-thu"
}

// ---------- /etc/hosts ----------

func boKhoiCuMac(s string) string {
	for {
		a := strings.Index(s, dauKhoiMac)
		if a < 0 {
			return s
		}
		b := strings.Index(s[a:], cuoiKhoiMac)
		if b < 0 {
			return s[:a]
		}
		s = s[:a] + strings.TrimLeft(s[a+b+len(cuoiKhoiMac):], "\r\n")
	}
}

func noiDungHostsMac(cu string, mien []string, anhXa ...string) string {
	s := strings.ReplaceAll(cu, "\r\n", "\n")
	s = strings.TrimRight(boKhoiCuMac(s), "\n \t")
	if len(mien) > 0 || len(anhXa) > 0 {
		var b strings.Builder
		b.WriteString(s)
		b.WriteString("\n\n" + dauKhoiMac + "\n")
		for _, d := range anhXa {
			b.WriteString(d + "\n")
		}
		for _, m := range mien {
			m = strings.TrimSpace(m)
			if m == "" {
				continue
			}
			b.WriteString("0.0.0.0 " + m + "\n")
			b.WriteString(":: " + m + "\n")
		}
		b.WriteString(cuoiKhoiMac + "\n")
		return b.String()
	}
	return s + "\n"
}

func ghiHosts(mien []string, anhXa ...string) error {
	if os.Geteuid() != 0 {
		log.Printf("(khong phai root) bo qua ghi %s (%d ten mien)", duongHostsMac, len(mien))
		return nil
	}
	cu, err := os.ReadFile(duongHostsMac)
	if err != nil && !os.IsNotExist(err) {
		return err
	}
	moi := noiDungHostsMac(string(cu), mien, anhXa...)
	if moi == string(cu) {
		ghiNhanHashFileBaoVe(duongHostsMac)
		return nil
	}
	tmp := duongHostsMac + ".quanlycon.tmp"
	if err := os.WriteFile(tmp, []byte(moi), 0644); err != nil {
		return err
	}
	if err := os.Rename(tmp, duongHostsMac); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	ghiNhanHashFileBaoVe(duongHostsMac)
	_ = exec.Command("/usr/bin/dscacheutil", "-flushcache").Run()
	_ = exec.Command("/usr/bin/killall", "-HUP", "mDNSResponder").Run()
	return nil
}

// ---------- XML plist & chinh sach Chrome / Edge ----------

func xmlEscape(s string) string {
	var b bytes.Buffer
	_ = xml.EscapeText(&b, []byte(s))
	return b.String()
}

func vietMangXML(b *strings.Builder, key string, items []string) {
	b.WriteString("\t<key>" + xmlEscape(key) + "</key>\n\t<array>\n")
	for _, it := range items {
		b.WriteString("\t\t<string>" + xmlEscape(it) + "</string>\n")
	}
	b.WriteString("\t</array>\n")
}

func (p chinhSachTrinhDuyet) epBing() bool {
	return p.TimAnToan && p.AnDanhKey == "InPrivateModeAvailability" // chi Edge co chinh sach nay
}

// Tao noi dung Apple XML plist cho mot trinh duyet (URLAllowlist luon ghi truoc URLBlocklist).
func taoPlistChinhSach(p chinhSachTrinhDuyet) ([]byte, error) {
	var b strings.Builder
	b.WriteString(`<?xml version="1.0" encoding="UTF-8"?>` + "\n")
	b.WriteString(`<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">` + "\n")
	b.WriteString(`<plist version="1.0">` + "\n<dict>\n")
	if p.ChongLach {
		b.WriteString("\t<key>DnsOverHttpsMode</key>\n\t<string>off</string>\n")
		if p.AnDanhKey != "" {
			b.WriteString("\t<key>" + xmlEscape(p.AnDanhKey) + "</key>\n\t<integer>1</integer>\n")
		}
		b.WriteString("\t<key>BrowserGuestModeEnabled</key>\n\t<false/>\n")
	} else if p.TatDoH {
		b.WriteString("\t<key>DnsOverHttpsMode</key>\n\t<string>off</string>\n")
	}
	if p.TimAnToan {
		b.WriteString("\t<key>ForceGoogleSafeSearch</key>\n\t<true/>\n")
		if p.epBing() {
			b.WriteString("\t<key>ForceBingSafeSearch</key>\n\t<integer>2</integer>\n")
		}
	}
	if len(p.UrlAllowlist) > 0 {
		vietMangXML(&b, "URLAllowlist", p.UrlAllowlist)
	}
	if len(p.UrlBlocklist) > 0 {
		vietMangXML(&b, "URLBlocklist", p.UrlBlocklist)
	}
	if len(p.ExtForcelist) > 0 {
		vietMangXML(&b, "ExtensionInstallForcelist", p.ExtForcelist)
		b.WriteString("\t<key>DeveloperToolsAvailability</key>\n\t<integer>2</integer>\n")
		b.WriteString("\t<key>ExtensionDeveloperModeSettings</key>\n\t<integer>1</integer>\n")
	}
	b.WriteString("</dict>\n</plist>\n")
	return []byte(b.String()), nil
}

func mangXMLFragment(items []string) string {
	var b strings.Builder
	b.WriteString("<array>")
	for _, it := range items {
		b.WriteString("<string>" + xmlEscape(it) + "</string>")
	}
	b.WriteString("</array>")
	return b.String()
}

// Ghi chinh sach vao file plist qua `defaults write`/`defaults delete` (di thang qua cfprefsd IPC),
// giu nguyen cac khoa khong lien quan neu file da ton tai.
// KHONG dung plutil + os.Rename len file plist he thong/user vi cfprefsd giu cache cu trong RAM
// (khien Chrome bi ket URLBlocklist=["*"] ngay ca sau khi thoat che_do_lam_bai va mo lai Chrome).
func ghiChinhSachVaoFile(path string, p chinhSachTrinhDuyet) error {
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		return err
	}
	// Neu file chua ton tai (hoac bi hong khong doc duoc) va khong co khoa nao can ghi => tao plist rong hop le.
	if _, err := os.Stat(path); err != nil {
		data, err := taoPlistChinhSach(p)
		if err != nil {
			return err
		}
		if err := os.WriteFile(path, data, 0644); err != nil {
			return err
		}
	} else if exec.Command("/usr/bin/plutil", "-lint", path).Run() != nil {
		data, err := taoPlistChinhSach(p)
		if err != nil {
			return err
		}
		if err := os.WriteFile(path, data, 0644); err != nil {
			return err
		}
	}

	domain := strings.TrimSuffix(path, ".plist")
	setVal := func(k string, args ...string) error {
		cmdArgs := append([]string{"write", domain, k}, args...)
		out, err := exec.Command("/usr/bin/defaults", cmdArgs...).CombinedOutput()
		if err != nil {
			return fmt.Errorf("defaults write %s %s: %v %s", domain, k, err, strings.TrimSpace(string(out)))
		}
		return nil
	}
	delKey := func(k string) {
		_ = exec.Command("/usr/bin/defaults", "delete", domain, k).Run()
	}
	var phaiXoa []string

	if p.ChongLach {
		if err := setVal("DnsOverHttpsMode", "-string", "off"); err != nil {
			return err
		}
		if p.AnDanhKey != "" {
			if err := setVal(p.AnDanhKey, "-int", "1"); err != nil {
				return err
			}
		}
		if err := setVal("BrowserGuestModeEnabled", "-bool", "false"); err != nil {
			return err
		}
	} else {
		if p.TatDoH {
			if err := setVal("DnsOverHttpsMode", "-string", "off"); err != nil {
				return err
			}
		} else {
			delKey("DnsOverHttpsMode")
			phaiXoa = append(phaiXoa, "DnsOverHttpsMode")
		}
		delKey("IncognitoModeAvailability")
		delKey("InPrivateModeAvailability")
		phaiXoa = append(phaiXoa, "IncognitoModeAvailability", "InPrivateModeAvailability", "BrowserGuestModeEnabled")
		if p.AnDanhKey != "" && p.AnDanhKey != "IncognitoModeAvailability" && p.AnDanhKey != "InPrivateModeAvailability" {
			delKey(p.AnDanhKey)
			phaiXoa = append(phaiXoa, p.AnDanhKey)
		}
		delKey("BrowserGuestModeEnabled")
	}
	if p.TimAnToan {
		if err := setVal("ForceGoogleSafeSearch", "-bool", "true"); err != nil {
			return err
		}
	} else {
		delKey("ForceGoogleSafeSearch")
		phaiXoa = append(phaiXoa, "ForceGoogleSafeSearch")
	}
	if p.epBing() {
		if err := setVal("ForceBingSafeSearch", "-int", "2"); err != nil {
			return err
		}
	} else {
		delKey("ForceBingSafeSearch")
		phaiXoa = append(phaiXoa, "ForceBingSafeSearch")
	}

	// Thu tu an toan:
	//   - Khi BAT chan: ghi URLAllowlist TRUOC URLBlocklist.
	//   - Khi GO chan: xoa URLBlocklist TRUOC URLAllowlist (tranh khoang trong xoa allowlist truoc khi go "*").
	if len(p.UrlBlocklist) > 0 {
		if len(p.UrlAllowlist) > 0 {
			if err := setVal("URLAllowlist", mangXMLFragment(p.UrlAllowlist)); err != nil {
				return err
			}
		} else {
			delKey("URLAllowlist")
			phaiXoa = append(phaiXoa, "URLAllowlist")
		}
		if err := setVal("URLBlocklist", mangXMLFragment(p.UrlBlocklist)); err != nil {
			return err
		}
	} else {
		delKey("URLBlocklist")
		phaiXoa = append(phaiXoa, "URLBlocklist")
		if len(p.UrlAllowlist) > 0 {
			if err := setVal("URLAllowlist", mangXMLFragment(p.UrlAllowlist)); err != nil {
				return err
			}
		} else {
			delKey("URLAllowlist")
			phaiXoa = append(phaiXoa, "URLAllowlist")
		}
	}
	if len(p.ExtForcelist) > 0 {
		if err := setVal("ExtensionInstallForcelist", mangXMLFragment(p.ExtForcelist)); err != nil {
			return err
		}
		if err := setVal("DeveloperToolsAvailability", "-int", "2"); err != nil {
			return err
		}
		if err := setVal("ExtensionDeveloperModeSettings", "-int", "1"); err != nil {
			return err
		}
	} else {
		delKey("ExtensionInstallForcelist")
		delKey("DeveloperToolsAvailability")
		delKey("ExtensionDeveloperModeSettings")
		phaiXoa = append(phaiXoa, "ExtensionInstallForcelist", "DeveloperToolsAvailability", "ExtensionDeveloperModeSettings")
	}
	if err := damBaoDaXoaKhoa(path, phaiXoa); err != nil {
		return err
	}
	return os.Chmod(path, 0644)
}

// Kiem tra lai bang plutil rang moi khoa can xoa THUC SU da bi xoa khoi file plist;
// neu `defaults delete` / CFPreferences bo sot vi bat ky ly do nao, goi `plutil -remove` va kiem chung lai.
// Tra ve (daDungPlutil, err) de biet co phai sua file truc tiep (bo qua cfprefsd) hay khong.
func damBaoDaXoaKhoaCoBao(path string, keys []string) (bool, error) {
	if _, err := os.Stat(path); err != nil {
		if os.IsNotExist(err) {
			return false, nil
		}
		return false, err
	}
	daDungPlutil := false
	for _, k := range keys {
		if exec.Command("/usr/bin/plutil", "-extract", k, "raw", "-o", "/dev/null", path).Run() != nil {
			continue
		}
		daDungPlutil = true
		_ = exec.Command("/usr/bin/plutil", "-remove", k, path).Run()
		if exec.Command("/usr/bin/plutil", "-extract", k, "raw", "-o", "/dev/null", path).Run() == nil {
			return daDungPlutil, fmt.Errorf("khong xoa duoc khoa %s trong %s", k, path)
		}
	}
	return daDungPlutil, nil
}

func damBaoDaXoaKhoa(path string, keys []string) error {
	_, err := damBaoDaXoaKhoaCoBao(path, keys)
	return err
}

func dsKhoaPhaiXoaChoChinhSach(p chinhSachTrinhDuyet) []string {
	var phaiXoa []string
	if !p.ChongLach && !p.TatDoH {
		phaiXoa = append(phaiXoa, "DnsOverHttpsMode")
	}
	if !p.TimAnToan {
		phaiXoa = append(phaiXoa, "ForceGoogleSafeSearch")
	}
	if !p.epBing() {
		phaiXoa = append(phaiXoa, "ForceBingSafeSearch")
	}
	if !p.ChongLach {
		phaiXoa = append(phaiXoa, "IncognitoModeAvailability", "InPrivateModeAvailability", "BrowserGuestModeEnabled")
		if p.AnDanhKey != "" && p.AnDanhKey != "IncognitoModeAvailability" && p.AnDanhKey != "InPrivateModeAvailability" {
			phaiXoa = append(phaiXoa, p.AnDanhKey)
		}
	}
	if len(p.UrlBlocklist) == 0 {
		phaiXoa = append(phaiXoa, "URLBlocklist")
	}
	if len(p.UrlAllowlist) == 0 {
		phaiXoa = append(phaiXoa, "URLAllowlist")
	}
	if len(p.ExtForcelist) == 0 {
		phaiXoa = append(phaiXoa, "ExtensionInstallForcelist", "DeveloperToolsAvailability", "ExtensionDeveloperModeSettings")
	}
	return phaiXoa
}

// Xoa cac khoa do QuanLyCon quan ly trong mot file plist qua `defaults delete` + kiem chung plutil
// (cap nhat luon cfprefsd, giu nguyen cac khoa khac). Tra ve true neu co it nhat mot khoa bi xoa.
func xoaKhoaQuanLyTrongFile(path string) (bool, error) {
	st, err := os.Stat(path)
	if err != nil {
		if os.IsNotExist(err) {
			return false, nil
		}
		return false, err
	}
	var canXoa []string
	for _, k := range khoaQuanLyTrinhDuyet {
		if exec.Command("/usr/bin/plutil", "-extract", k, "raw", "-o", "/dev/null", path).Run() == nil {
			canXoa = append(canXoa, k)
		}
	}
	if len(canXoa) == 0 {
		return false, nil
	}
	perm := st.Mode().Perm()
	var uid, gid int
	hasOwner := false
	if sys, ok := st.Sys().(*syscall.Stat_t); ok {
		uid, gid = int(sys.Uid), int(sys.Gid)
		hasOwner = true
	}
	domain := strings.TrimSuffix(path, ".plist")
	for _, k := range canXoa {
		_ = exec.Command("/usr/bin/defaults", "delete", domain, k).Run()
	}
	if err := damBaoDaXoaKhoa(path, canXoa); err != nil {
		return false, err
	}
	_ = os.Chmod(path, perm)
	if os.Geteuid() == 0 && hasOwner {
		_ = os.Chown(path, uid, gid)
	}
	return true, nil
}

// Ho so .mobileconfig tuy chon (cai 1 lan) de ep 3 khoa chong lach thanh Mandatory trong Chrome/Edge.
func inMobileConfig() error {
	_, err := os.Stdout.Write(taoMobileConfigChongLach())
	return err
}

func taoMobileConfigChongLach() []byte {
	return []byte(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>PayloadContent</key>
	<array>
		<dict>
			<key>PayloadContent</key>
			<dict>
				<key>com.google.Chrome</key>
				<dict>
					<key>Forced</key>
					<array>
						<dict>
							<key>mcx_preference_settings</key>
							<dict>
								<key>DnsOverHttpsMode</key>
								<string>off</string>
								<key>IncognitoModeAvailability</key>
								<integer>1</integer>
								<key>BrowserGuestModeEnabled</key>
								<false/>
							</dict>
						</dict>
					</array>
				</dict>
				<key>com.microsoft.edgemac</key>
				<dict>
					<key>Forced</key>
					<array>
						<dict>
							<key>mcx_preference_settings</key>
							<dict>
								<key>DnsOverHttpsMode</key>
								<string>off</string>
								<key>InPrivateModeAvailability</key>
								<integer>1</integer>
								<key>BrowserGuestModeEnabled</key>
								<false/>
							</dict>
						</dict>
					</array>
				</dict>
			</dict>
			<key>PayloadDisplayName</key>
			<string>QuanLyCon — Chống lách trình duyệt</string>
			<key>PayloadIdentifier</key>
			<string>vn.quanlycon.chonglach.prefs</string>
			<key>PayloadType</key>
			<string>com.apple.ManagedClient.preferences</string>
			<key>PayloadUUID</key>
			<string>5D9A4C2B-7E18-4F62-9B3C-1A8E5F042C11</string>
			<key>PayloadVersion</key>
			<integer>1</integer>
		</dict>
	</array>
	<key>PayloadDescription</key>
	<string>Tắt DNS-over-HTTPS, cửa sổ ẩn danh và chế độ Khách trên Google Chrome và Microsoft Edge.</string>
	<key>PayloadDisplayName</key>
	<string>Quản lý học tập — Chống lách trình duyệt</string>
	<key>PayloadIdentifier</key>
	<string>vn.quanlycon.chonglach</string>
	<key>PayloadScope</key>
	<string>System</string>
	<key>PayloadType</key>
	<string>Configuration</string>
	<key>PayloadUUID</key>
	<string>8C4F2A19-3B7D-4E55-A2C8-9D71E6B3F402</string>
	<key>PayloadVersion</key>
	<integer>1</integer>
</dict>
</plist>
`)
}

func tenNguoiDungHopLeMac(u string) bool {
	u = strings.TrimSpace(u)
	if u == "" || u == "root" || u == "loginwindow" || u == "." || u == ".." || strings.HasPrefix(u, ".") {
		return false
	}
	lu := strings.ToLower(u)
	if lu == "shared" || lu == "guest" {
		return false
	}
	return !strings.ContainsAny(u, "/\\")
}

// Danh sach ten user can cap nhat trong /Library/Managed Preferences/<user>/<bundleID>.plist:
//   - user dang ngoi man hinh (consoleUser), neu hop le
//   - TAT CA cac thu muc user da ton tai file <bundleID>.plist tu truoc
// (tranh de sot URLBlocklist=["*"] cu khi man hinh dang khoa hoac Fast User Switching).
func dsNguoiDungManagedPrefs(mpRoot, consoleUser, bundleID string) []string {
	tap := map[string]bool{}
	if tenNguoiDungHopLeMac(consoleUser) {
		tap[strings.TrimSpace(consoleUser)] = true
	}
	if dirs, err := os.ReadDir(mpRoot); err == nil {
		for _, d := range dirs {
			if !d.IsDir() || !tenNguoiDungHopLeMac(d.Name()) {
				continue
			}
			p := filepath.Join(mpRoot, d.Name(), bundleID+".plist")
			if _, err := os.Stat(p); err == nil {
				tap[d.Name()] = true
			}
		}
	}
	out := make([]string, 0, len(tap))
	for u := range tap {
		out = append(out, u)
	}
	sort.Strings(out)
	return out
}

// Mo rong dsNguoiDungManagedPrefs them TAT CA tai khoan local trong /Users/ (ca Admin lan Standard)
// de FilePathWatcher cua Chrome/Edge duoc kich hoat cho MOI tai khoan tren may (tranh tai khoan Admin
// hoac tai khoan dang mo Chrome qua Fast User Switching bi ket URLBlocklist=["*"] trong 15 phut).
func dsNguoiDungHeThongVaManagedPrefs(usersRoot, mpRoot, consoleUser, bundleID string) []string {
	tap := map[string]bool{}
	for _, u := range dsNguoiDungManagedPrefs(mpRoot, consoleUser, bundleID) {
		tap[u] = true
	}
	if dirs, err := os.ReadDir(usersRoot); err == nil {
		for _, d := range dirs {
			if !d.IsDir() || !tenNguoiDungHopLeMac(d.Name()) {
				continue
			}
			tap[d.Name()] = true
		}
	}
	out := make([]string, 0, len(tap))
	for u := range tap {
		out = append(out, u)
	}
	sort.Strings(out)
	return out
}

const (
	khoaDongBoPolicyMac     = "_qlc_policy_sync"
	khoaTriggerManagedPrefs = "_qlc_trigger"
)

// Lenh lam moi cfprefsd tren macOS: dung SIGTERM (KHONG dung -HUP vi cfprefsd khong reload cache tren SIGHUP).
// CHI goi trong truong hop phuc hoi (don khoa cu <=1.8.5 / xoa ghi de nguoi dung / plutil fallback);
// trong luong cap nhat binh thuong KHONG goi killall cfprefsd de tranh lam ngat ket noi shmem cua Chrome dang mo.
func lenhLamMoiCfprefsd() (string, []string) {
	return "/usr/bin/killall", []string{"cfprefsd"}
}

// Lenh IPC qua `launchctl asuser <uid> sudo -n -u #<uid> -H /usr/bin/defaults` de danh thuc DUNG user cfprefsd
// va tang bo dem shmem cho user do. Lenh cu cua v1.8.6 goi `launchctl asuser <uid> /usr/bin/defaults` truc tiep
// khong ha UID nen van chay voi UID 0 (root), khong bao gio cham duoc user cfprefsd!
func lenhDongBoCfprefsdAsUser(uid uint32, bundleID, token string) [][]string {
	uStr := strconv.FormatUint(uint64(uid), 10)
	userSpec := "#" + uStr
	return [][]string{
		{"/bin/launchctl", "asuser", uStr, "/usr/bin/sudo", "-n", "-u", userSpec, "-H", "/usr/bin/defaults", "write", bundleID, khoaDongBoPolicyMac, "-string", token},
		{"/bin/launchctl", "asuser", uStr, "/usr/bin/sudo", "-n", "-u", userSpec, "-H", "/usr/bin/defaults", "delete", bundleID, khoaDongBoPolicyMac},
	}
}

// Dong bo / xa cache in-process CFPreferences cho mot domain (hoac duong dan plist) bang 1 cap write+delete tam.
func dongBoCfprefsdChoDomain(domain string) error {
	tok := strconv.FormatInt(time.Now().UnixNano(), 10)
	if out, err := exec.Command("/usr/bin/defaults", "write", domain, khoaDongBoPolicyMac, "-string", tok).CombinedOutput(); err != nil {
		return fmt.Errorf("defaults write %s %s: %v %s", domain, khoaDongBoPolicyMac, err, strings.TrimSpace(string(out)))
	}
	_ = exec.Command("/usr/bin/defaults", "delete", domain, khoaDongBoPolicyMac).Run()
	return nil
}

// Tao noi dung plist trigger SACH (KHONG chua bat ky khoa chinh sach Chrome/Edge nao):
// PolicyLoaderMac chi duyet cac khoa nam trong Schema chinh sach Chrome nen bo qua _qlc_trigger,
// con FilePathWatcherKQueue nhan NOTE_WRITE + NOTE_EXTEND + NOTE_ATTRIB + mtime tang de reload ngay.
func taoPlistTriggerManagedPrefs(token string) []byte {
	return []byte(fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>%s</key>
	<string>%s</string>
</dict>
</plist>
`, xmlEscape(khoaTriggerManagedPrefs), xmlEscape(token)))
}

// Cap nhat mtime tang nghiem ngat (luon lon hon mtime cu) de PolicyLoaderMac::LastModificationTime()
// va FilePathWatcher cua Chrome/Edge chac chan nhan su kien reload.
func chamFileManagedPrefs(paths []string) {
	now := time.Now()
	for _, p := range paths {
		if strings.TrimSpace(p) == "" {
			continue
		}
		target := now
		if st, err := os.Stat(p); err == nil && !target.After(st.ModTime()) {
			target = st.ModTime().Add(time.Second)
		}
		_ = os.Chtimes(p, target, target)
	}
}

// Ghi file trigger /Library/Managed Preferences/<user>/<bundleID>.plist IN-PLACE (giu nguyen inode):
//   1. Dam bao thu muc cha (/Library/Managed Preferences va /Library/Managed Preferences/<user>) co quyen 0755
//      de Chrome/Edge (Standard user) mo duoc O_EVTONLY tren tung thanh phan duong dan.
//   2. Neu file cu tu <=1.8.5 con sot URLBlocklist/URLAllowlist => xoa sach va tra daXoaCu=true.
//   3. Ghi de noi dung XML sach chi chua `_qlc_trigger` bang os.WriteFile (KHONG os.Rename) de giu inode
//      va phat NOTE_WRITE + NOTE_EXTEND + NOTE_ATTRIB + tang nghiem ngat mtime cho FilePathWatcherKQueue!
func kichHoatTriggerManagedPrefs(path string) (bool, error) {
	mpUserDir := filepath.Dir(path)
	mpRootDir := filepath.Dir(mpUserDir)
	if err := os.MkdirAll(mpUserDir, 0755); err != nil {
		return false, err
	}
	_ = os.Chmod(mpRootDir, 0755)
	_ = os.Chmod(mpUserDir, 0755)
	if os.Geteuid() == 0 {
		_ = os.Chown(mpRootDir, 0, 0)
		_ = os.Chown(mpUserDir, 0, 0)
	}

	daXoaCu := false
	var prevMtime time.Time
	if st, err := os.Stat(path); err == nil {
		prevMtime = st.ModTime()
		for _, k := range khoaQuanLyTrinhDuyet {
			if exec.Command("/usr/bin/plutil", "-extract", k, "raw", "-o", "/dev/null", path).Run() == nil {
				daXoaCu = true
				break
			}
		}
	}

	tok := strconv.FormatInt(time.Now().UnixNano(), 10)
	data := taoPlistTriggerManagedPrefs(tok)
	// Ghi in-place (O_WRONLY|O_CREATE|O_TRUNC) de giu nguyen inode va kich hoat NOTE_WRITE tren kqueue.
	if err := os.WriteFile(path, data, 0644); err != nil {
		return daXoaCu, err
	}
	if os.Geteuid() == 0 {
		_ = os.Chown(path, 0, 0)
	}
	if err := os.Chmod(path, 0644); err != nil {
		return daXoaCu, err
	}
	if !prevMtime.IsZero() {
		if stAfter, err := os.Stat(path); err == nil && !stAfter.ModTime().After(prevMtime) {
			next := prevMtime.Add(time.Second)
			_ = os.Chtimes(path, next, next)
		}
	}
	return daXoaCu, nil
}

// Phuc hoi cache cfprefsd (CHI goi khi phai don khoa cu/ghi de nguoi dung/plutil fallback).
func lamMoiCfprefsd(mpPaths []string) {
	if os.Geteuid() != 0 {
		return
	}
	bin, args := lenhLamMoiCfprefsd()
	_ = exec.Command(bin, args...).Run()
	time.Sleep(250 * time.Millisecond)

	tok := strconv.FormatInt(time.Now().UnixNano(), 10)
	for _, td := range dsTrinhDuyetMac {
		_ = datCFPrefChuoiMac(td.bundleID, khoaDongBoPolicyMac, tok, true)
		_ = dongBoCFPrefMac(td.bundleID, true)
		_ = xoaCFPrefKhoaMac(td.bundleID, khoaDongBoPolicyMac, true)
		_ = dongBoCFPrefMac(td.bundleID, true)
		sysPlist := filepath.Join("/Library/Preferences", td.bundleID+".plist")
		if _, err := os.Stat(sysPlist); err == nil {
			_ = os.Chown(sysPlist, 0, 0)
			_ = os.Chmod(sysPlist, 0644)
		}
	}
	for _, uid := range cacUIDPhienGUI() {
		for _, td := range dsTrinhDuyetMac {
			for _, cmd := range lenhDongBoCfprefsdAsUser(uid, td.bundleID, tok) {
				ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
				_ = exec.CommandContext(ctx, cmd[0], cmd[1:]...).Run()
				cancel()
			}
		}
	}
	for _, p := range mpPaths {
		_, _ = kichHoatTriggerManagedPrefs(p)
	}
}

// Giu /Library/Managed Preferences/<user>/<bundleID>.plist la file trigger SACH (KHONG chua URLBlocklist/URLAllowlist
// hay bat ky khoa quan ly nao): goi kichHoatTriggerManagedPrefs (ghi in-place + 0755/0644 + mtime tang).
func donFileTriggerManagedPrefs(path string) (bool, error) {
	return kichHoatTriggerManagedPrefs(path)
}

// Don khoa quan ly trong /Users/<user>/Library/Preferences/ByHost/<bundleID>.*.plist (neu co).
func xoaKhoaChanByHost(homeDir, bundleID string) bool {
	byHostDir := filepath.Join(homeDir, "Library", "Preferences", "ByHost")
	entries, err := os.ReadDir(byHostDir)
	if err != nil {
		return false
	}
	prefix := bundleID + "."
	daXoa := false
	for _, e := range entries {
		if e.IsDir() || !strings.HasPrefix(e.Name(), prefix) || !strings.HasSuffix(e.Name(), ".plist") {
			continue
		}
		p := filepath.Join(byHostDir, e.Name())
		if ok, err := xoaKhoaQuanLyTrongFile(p); err == nil && ok {
			log.Printf("da xoa khoa ghi de ByHost trong %s", p)
			daXoa = true
		}
	}
	return daXoa
}

// Ap dung chinh sach cho Chrome + Edge (Ban 1.8.7 — CoreFoundation native + in-place kqueue trigger):
//   1. Ghi/xoa /Library/Preferences/<bundleID>.plist TRUC TIEP qua CoreFoundation
//      CFPreferencesSetValue/Synchronize(bundleID, kCFPreferencesAnyUser, kCFPreferencesAnyHost)
//      (tang shmem generation nguyen tu, KHONG killall cfprefsd trong luong thuong!)
//   2. Kiem chung lai tren dia bang plutil (chi bat canLamMoiCache neu phai dung fallback plutil -remove)
//   3. Ghi in-place file trigger SACH /Library/Managed Preferences/<user>/<bundleID>.plist (giu inode,
//      phat NOTE_WRITE + NOTE_ATTRIB + tang mtime, 0755 thu muc cha, 0644 file) cho MOI tai khoan tren may
//   4. Xoa ghi de (neu co) trong /Users/<user>/Library/Preferences/<bundleID>.plist va ByHost/
func apDungChinhSachTrinhDuyet(td trinhDuyetMac, p chinhSachTrinhDuyet) (bool, []string, error) {
	if os.Geteuid() != 0 {
		log.Printf("(khong phai root) bo qua ghi chinh sach %s (block=%d allow=%d)", td.bundleID, len(p.UrlBlocklist), len(p.UrlAllowlist))
		return false, nil, nil
	}
	sysPlist := filepath.Join("/Library/Preferences", td.bundleID+".plist")
	canLamMoiCache := false
	if err := ghiChinhSachCFPrefs(td.bundleID, p, true); err != nil {
		// Du phong: neu CoreFoundation tra loi, quay ve ghiChinhSachVaoFile qua defaults + danh dau lam moi cache.
		if err2 := ghiChinhSachVaoFile(sysPlist, p); err2 != nil {
			return false, nil, fmt.Errorf("cfprefs (%v) va defaults (%w)", err, err2)
		}
		canLamMoiCache = true
	} else {
		daDungPlutil, err := damBaoDaXoaKhoaCoBao(sysPlist, dsKhoaPhaiXoaChoChinhSach(p))
		if err != nil {
			return false, nil, err
		}
		if daDungPlutil {
			canLamMoiCache = true
		}
	}
	if _, err := os.Stat(sysPlist); err == nil {
		_ = os.Chown(sysPlist, 0, 0)
		_ = os.Chmod(sysPlist, 0644)
	}

	user, _ := nguoiDungManHinh()
	users := dsNguoiDungHeThongVaManagedPrefs("/Users", "/Library/Managed Preferences", user, td.bundleID)
	var mpPaths []string
	var firstErr error
	for _, u := range users {
		mpDir := filepath.Join("/Library/Managed Preferences", u)
		mpPlist := filepath.Join(mpDir, td.bundleID+".plist")
		daXoaCu, err := kichHoatTriggerManagedPrefs(mpPlist)
		if err != nil {
			log.Printf("loi ghi file trigger Managed Preferences %s: %v", mpPlist, err)
			if firstErr == nil {
				firstErr = err
			}
		} else {
			mpPaths = append(mpPaths, mpPlist)
			if daXoaCu {
				canLamMoiCache = true
			}
		}
		if !p.BoQuaXoaGhiDe {
			if xoaGhiDeNguoiDung(u, td.bundleID, false) {
				canLamMoiCache = true
			}
		}
	}
	// Don khoa quan ly cu neu tung ton tai o muc goc /Library/Managed Preferences/<bundleID>.plist
	rootMP := filepath.Join("/Library/Managed Preferences", td.bundleID+".plist")
	if daXoaRoot, err := xoaKhoaQuanLyTrongFile(rootMP); err != nil && firstErr == nil {
		firstErr = err
	} else if daXoaRoot {
		canLamMoiCache = true
	}
	return canLamMoiCache, mpPaths, firstErr
}

func xoaGhiDeNguoiDung(user, bundleID string, lamMoi bool) bool {
	if !tenNguoiDungHopLeMac(user) {
		return false
	}
	homeDir := filepath.Join("/Users", user)
	userPlist := filepath.Join(homeDir, "Library/Preferences", bundleID+".plist")
	daXoa, err := xoaKhoaQuanLyTrongFile(userPlist)
	if err == nil && daXoa {
		log.Printf("da xoa khoa ghi de chinh sach trong %s", userPlist)
	}
	if xoaKhoaChanByHost(homeDir, bundleID) {
		daXoa = true
	}
	if daXoa && lamMoi {
		mpPlist := filepath.Join("/Library/Managed Preferences", user, bundleID+".plist")
		var paths []string
		if _, stErr := os.Stat(mpPlist); stErr == nil {
			paths = []string{mpPlist}
		}
		lamMoiCfprefsd(paths)
	}
	return daXoa
}

func baoVeChinhSach() {
	baoVeChinhSachNhanh(15 * time.Second)
}

func baoVeChinhSachNhanh(khoang time.Duration) {
	if os.Geteuid() != 0 || time.Since(lanKiemGhiDe) < khoang {
		return
	}
	lanKiemGhiDe = time.Now()
	user, _ := nguoiDungManHinh()
	if user == "" || user == "root" || user == "loginwindow" {
		return
	}
	for _, td := range dsTrinhDuyetMac {
		xoaGhiDeNguoiDung(user, td.bundleID, true)
	}
}

func datChongLach() error {
	macChinhSachMu.Lock()
	extC := append([]string{}, macExtChrome...)
	extE := append([]string{}, macExtEdge...)
	macChinhSachMu.Unlock()
	lm1, mp1, err := apDungChinhSachTrinhDuyet(dsTrinhDuyetMac[0], chinhSachTrinhDuyet{
		AnDanhKey: dsTrinhDuyetMac[0].anDanhKey, ChongLach: true, ExtForcelist: extC,
	})
	if err != nil {
		return err
	}
	lm2, mp2, err := apDungChinhSachTrinhDuyet(dsTrinhDuyetMac[1], chinhSachTrinhDuyet{
		AnDanhKey: dsTrinhDuyetMac[1].anDanhKey, ChongLach: true, ExtForcelist: extE,
	})
	if lm1 || lm2 {
		lamMoiCfprefsd(append(mp1, mp2...))
	}
	return err
}

// Xay cau hinh chinh sach cho Chrome/Edge tu DanhSachChan.
// Khi d.KhongGioiHan == true (dang trong thoi gian choi): xoa sach TOAN BO khoa gioi han va KHONG xoa ~/Library/Preferences/.
// Rieng loc web nguoi lon + co bac (d.Loc != nil) van giu: danh sach chan do, tim kiem an toan, tat DNS-over-HTTPS
// (bat DoH thi trinh duyet bo qua hosts); an danh va che do Khach van duoc dung.
func chinhSachChoTrinhDuyet(td trinhDuyetMac, d DanhSachChan, ext []string) chinhSachTrinhDuyet {
	if d.KhongGioiHan {
		p := chinhSachTrinhDuyet{
			AnDanhKey:     td.anDanhKey,
			ChongLach:     false,
			BoQuaXoaGhiDe: true,
			UrlAllowlist:  nil,
			UrlBlocklist:  nil,
			ExtForcelist:  nil,
		}
		if d.Loc != nil {
			p.TatDoH, p.TimAnToan, p.BoQuaXoaGhiDe = true, true, false
			p.UrlBlocklist, p.UrlAllowlist = urlVoiLoc(d, nil)
		}
		return p
	}
	urls := d.UrlChrome
	if td.bundleID == "com.microsoft.edgemac" {
		urls = d.UrlEdge
	}
	chan_, cho := urlVoiLoc(d, urls)
	return chinhSachTrinhDuyet{
		AnDanhKey:    td.anDanhKey,
		ChongLach:    true,
		TimAnToan:    d.Loc != nil,
		UrlAllowlist: cho,
		UrlBlocklist: chan_,
		ExtForcelist: ext,
	}
}

func apDungChan(d DanhSachChan) error {
	mien, anhXa := hostsVoiLoc(d, false)
	e1 := ghiHosts(mien, anhXa...)
	macChinhSachMu.Lock()
	extC := append([]string{}, macExtChrome...)
	extE := append([]string{}, macExtEdge...)
	macChinhSachMu.Unlock()

	lm1, mp1, e2 := apDungChinhSachTrinhDuyet(dsTrinhDuyetMac[0], chinhSachChoTrinhDuyet(dsTrinhDuyetMac[0], d, extC))
	lm2, mp2, errEdge := apDungChinhSachTrinhDuyet(dsTrinhDuyetMac[1], chinhSachChoTrinhDuyet(dsTrinhDuyetMac[1], d, extE))
	if errEdge != nil && e2 == nil {
		e2 = errEdge
	}
	if lm1 || lm2 {
		lamMoiCfprefsd(append(mp1, mp2...))
	}
	if e1 != nil {
		return fmt.Errorf("hosts: %w", e1)
	}
	return e2
}

// kiemLocXau doc lai tu chinh may (file hosts + CFPreferences nhu Chrome doc) sau khi ap dung; tra cac phan con thieu.
func kiemLocXau(d DanhSachChan) (thieu []string) {
	if d.Loc == nil || os.Geteuid() != 0 {
		return nil
	}
	mien, _ := hostsVoiLoc(d, false)
	nd, err := os.ReadFile(duongHostsMac)
	if err != nil || len(mien) == 0 || !bytes.Contains(nd, []byte("\n0.0.0.0 "+mien[len(mien)-1]+"\n")) {
		thieu = append(thieu, "file hosts")
	}
	for _, td := range dsTrinhDuyetMac {
		ten := map[string]string{"com.google.Chrome": "Chrome"}[td.bundleID]
		if ten == "" {
			ten = "Edge"
		}
		p := chinhSachChoTrinhDuyet(td, d, nil)
		if co, ok := docCFPrefMangMac(td.bundleID, "URLBlocklist"); !ok || len(co) != len(p.UrlBlocklist) {
			thieu = append(thieu, ten+" danh sách chặn")
		}
		if v, ok := docCFPrefBoolMac(td.bundleID, "ForceGoogleSafeSearch"); !ok || !v {
			thieu = append(thieu, ten+" tìm kiếm an toàn")
		}
	}
	return thieu
}

func datExtension(chrome, edge string) error {
	macChinhSachMu.Lock()
	macExtChrome = nil
	if chrome != "" {
		macExtChrome = []string{chrome}
	}
	macExtEdge = nil
	if edge != "" {
		macExtEdge = []string{edge}
	}
	macChinhSachMu.Unlock()
	// Se duoc ghi cung apDungChan/datChongLach; goi luon datChongLach de ap dung ngay neu chua chan.
	if os.Geteuid() != 0 {
		return nil
	}
	if chrome != "" {
		_ = datCFPrefMangMac("com.google.Chrome", "ExtensionInstallForcelist", []string{chrome}, true)
		_ = datCFPrefSoMac("com.google.Chrome", "DeveloperToolsAvailability", 2, true)
		_ = datCFPrefSoMac("com.google.Chrome", "ExtensionDeveloperModeSettings", 1, true)
		_ = dongBoCFPrefMac("com.google.Chrome", true)
	}
	if edge != "" {
		_ = datCFPrefMangMac("com.microsoft.edgemac", "ExtensionInstallForcelist", []string{edge}, true)
		_ = datCFPrefSoMac("com.microsoft.edgemac", "DeveloperToolsAvailability", 2, true)
		_ = datCFPrefSoMac("com.microsoft.edgemac", "ExtensionDeveloperModeSettings", 1, true)
		_ = dongBoCFPrefMac("com.microsoft.edgemac", true)
	}
	return nil
}

func boChinhSach() {
	if os.Geteuid() != 0 {
		return
	}
	user, _ := nguoiDungManHinh()
	var mpPaths []string
	canLamMoi := false
	for _, td := range dsTrinhDuyetMac {
		if err := xoaKhoaQuanLyCFPrefs(td.bundleID, true); err != nil {
			canLamMoi = true
		}
		sysPlist := filepath.Join("/Library/Preferences", td.bundleID+".plist")
		if daDungPlutil, _ := damBaoDaXoaKhoaCoBao(sysPlist, khoaQuanLyTrinhDuyet); daDungPlutil {
			canLamMoi = true
		}
		for _, u := range dsNguoiDungHeThongVaManagedPrefs("/Users", "/Library/Managed Preferences", user, td.bundleID) {
			p := filepath.Join("/Library/Managed Preferences", u, td.bundleID+".plist")
			if daXoaCu, err := kichHoatTriggerManagedPrefs(p); err == nil {
				mpPaths = append(mpPaths, p)
				if daXoaCu {
					canLamMoi = true
				}
			}
			if xoaGhiDeNguoiDung(u, td.bundleID, false) {
				canLamMoi = true
			}
		}
		if daXoaRoot, _ := xoaKhoaQuanLyTrongFile(filepath.Join("/Library/Managed Preferences", td.bundleID+".plist")); daXoaRoot {
			canLamMoi = true
		}
	}
	if canLamMoi {
		lamMoiCfprefsd(mpPaths)
	}
}

// ---------- dong tien trinh tren macOS ----------

// Anh xa ten .exe Windows tu server danhmuc.js sang ten tien trinh / .app tren macOS,
// de agent macOS chay ngay voi server hien tai ma khong phu thuoc deploy worker.
var anhXaExeSangMac = map[string][]string{
	"robloxplayerbeta.exe":      {"robloxplayer", "roblox", "robloxplayerlauncher", "robloxstudio", "robloxcrashhandler", "robloxplayerbeta", "robloxplayerinstaller"},
	"robloxplayerlauncher.exe":  {"robloxplayer", "roblox", "robloxplayerlauncher"},
	"robloxstudiobeta.exe":      {"robloxstudio"},
	"robloxplayerinstaller.exe": {"robloxplayerinstaller", "roblox"},
	"minecraft.exe":            {"minecraft", "minecraft launcher", "prismlauncher", "lunar client", "badlion client"},
	"minecraftlauncher.exe":    {"minecraft", "minecraft launcher", "prismlauncher", "lunar client", "badlion client"},
	"tlauncher.exe":            {"tlauncher"},
	"discord.exe":              {"discord"},
	"discordptb.exe":           {"discord ptb"},
	"discordcanary.exe":        {"discord canary"},
	"telegram.exe":             {"telegram"},
	"messenger.exe":            {"messenger"},
	"tiktok.exe":               {"tiktok"},
	"instagram.exe":            {"instagram"},
	"freetube.exe":             {"freetube"},
	"grayjay.exe":              {"grayjay"},
	"steam.exe":                {"steam_osx", "steam"},
	"steamwebhelper.exe":       {"steamwebhelper", "steam_osx"},
	"epicgameslauncher.exe":    {"epicgameslauncher", "heroic"},
	"riotclientservices.exe":   {"riotclientservices", "riot client"},
	"leagueclient.exe":         {"leagueclient", "league of legends"},
	"garena.exe":               {"garena"},
	"chrome.exe":               {"google chrome"},
	"msedge.exe":               {"microsoft edge"},
	"firefox.exe":              {"firefox"},
	"opera.exe":                {"opera"},
	"brave.exe":                {"brave browser", "brave"},
	"coccoc.exe":               {"coccoc", "cốc cốc"},
	"vivaldi.exe":              {"vivaldi"},
	"chromium.exe":             {"chromium"},
	"waterfox.exe":             {"waterfox"},
	"librewolf.exe":            {"librewolf"},
	"floorp.exe":               {"floorp"},
	"thorium.exe":              {"thorium"},
	"yandex.exe":               {"yandex"},
}

var tienTrinhBaoVe = map[string]bool{
	"quanlycon": true, "launchd": true, "windowserver": true, "loginwindow": true,
	"finder": true, "dock": true, "cfprefsd": true, "mdnsresponder": true, "kernel_task": true,
	"systemd": true, "systemuiserver": true, "controlcenter": true,
}

func trichTenAppTuDuongDan(duongDan string) string {
	p := filepath.ToSlash(duongDan)
	for _, seg := range strings.Split(p, "/") {
		if strings.HasSuffix(strings.ToLower(seg), ".app") {
			return strings.ToLower(strings.TrimSuffix(seg, filepath.Ext(seg)))
		}
	}
	return ""
}

func chuanHoaTenChan(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	s = strings.TrimSuffix(s, ".exe")
	s = strings.TrimSuffix(s, ".app")
	return s
}

// Kiem tra tien trinh macOS (ten binary + duong dan day du) co khop danh sach chan khong.
func khopTienTrinhMac(tenTT, duongDan string, dsChan map[string]bool) (string, bool) {
	if len(dsChan) == 0 {
		return "", false
	}
	ten := strings.ToLower(strings.TrimSpace(tenTT))
	if ten == "" && duongDan != "" {
		ten = strings.ToLower(filepath.Base(duongDan))
	}
	if ten == "" || tienTrinhBaoVe[ten] {
		return "", false
	}
	appName := trichTenAppTuDuongDan(duongDan)
	if appName != "" && tienTrinhBaoVe[appName] {
		return "", false
	}
	ungVien := []string{ten}
	if duongDan != "" {
		base := strings.ToLower(strings.TrimSpace(filepath.Base(duongDan)))
		if base != "" && base != ten {
			ungVien = append(ungVien, base)
		}
	}
	if appName != "" && appName != ten {
		ungVien = append(ungVien, appName)
	}

	// Xay tap muc tieu da mo rong tu dsChan (ca ten goc lan anh xa .exe -> macOS).
	for k, bat := range dsChan {
		if !bat {
			continue
		}
		kl := strings.ToLower(strings.TrimSpace(k))
		if kl == "" {
			continue
		}
		for _, u := range ungVien {
			if u == kl || u == chuanHoaTenChan(kl) {
				if appName != "" {
					return appName, true
				}
				return ten, true
			}
		}
		if dsMac, ok := anhXaExeSangMac[kl]; ok {
			for _, m := range dsMac {
				for _, u := range ungVien {
					if u == m {
						if appName != "" {
							return appName, true
						}
						return ten, true
					}
				}
			}
		}
	}
	return "", false
}

func dongTienTrinh(ds map[string]bool) []string {
	if len(ds) == 0 {
		return nil
	}
	selfPID := uint32(os.Getpid())
	dsTT := lietKeTienTrinhMac()
	daMap := map[string]bool{}
	var da []string
	for _, tt := range dsTT {
		if tt.PID <= 1 || tt.PID == selfPID {
			continue
		}
		tenKhop, ok := khopTienTrinhMac(tt.Ten, tt.DuongDan, ds)
		if !ok {
			continue
		}
		sig := syscall.SIGKILL
		if laTrinhDuyet(tenKhop) {
			sig = syscall.SIGTERM
		}
		if err := syscall.Kill(int(tt.PID), sig); err == nil {
			if sig == syscall.SIGTERM {
				pid := int(tt.PID)
				go func() {
					time.Sleep(1500 * time.Millisecond)
					_ = syscall.Kill(pid, syscall.SIGKILL)
				}()
			}
			if !daMap[tenKhop] {
				daMap[tenKhop] = true
				da = append(da, tenKhop)
			}
		}
	}
	return da
}

func lenhMoChromeAsUser(uid uint32, urlHoc string) (string, []string) {
	return "/bin/launchctl", []string{
		"asuser",
		strconv.FormatUint(uint64(uid), 10),
		"/usr/bin/open",
		"-a", "Google Chrome",
		urlHoc,
	}
}

// Dong Chrome/Edge 1 nhip de xoa sach moi tab AI/WebSocket dang mo san, roi mo lai dung trang /hoc
// trong phien GUI cua con bang `launchctl asuser <uid>` (100% tu LaunchDaemon root, KHONG can sua QuanLyCon.app!).
func khoiDongLaiChromeVaoHoc(urlHoc string) {
	if os.Geteuid() != 0 {
		log.Printf("(khong phai root) bo qua khoi dong lai Chrome vao %s", urlHoc)
		return
	}
	urlHoc = strings.TrimSpace(urlHoc)
	if urlHoc == "" {
		return
	}
	dsTD := map[string]bool{
		"google chrome":  true,
		"microsoft edge": true,
	}
	_ = dongTienTrinh(dsTD)
	// Cho Chrome thoat gon toi da 2.5 giay truoc khi mo lai /hoc.
	han := time.Now().Add(2500 * time.Millisecond)
	for time.Now().Before(han) {
		conChrome := false
		for _, tt := range lietKeTienTrinhMac() {
			if _, ok := khopTienTrinhMac(tt.Ten, tt.DuongDan, dsTD); ok {
				conChrome = true
				break
			}
		}
		if !conChrome {
			break
		}
		time.Sleep(150 * time.Millisecond)
	}
	user, uid := nguoiDungManHinh()
	if uid == 0 || user == "" || user == "root" || user == "loginwindow" {
		return
	}
	bin, args := lenhMoChromeAsUser(uid, urlHoc)
	if out, err := exec.Command(bin, args...).CombinedOutput(); err != nil {
		log.Printf("mo lai Chrome vao %s loi: %v %s", urlHoc, err, strings.TrimSpace(string(out)))
	}
}

// ---------- thong bao + khoa man hinh ----------

func baoNguoiDung(tieuDe, noiDung string) {
	payload, _ := json.Marshal(struct {
		TieuDe  string `json:"tieu_de"`
		NoiDung string `json:"noi_dung"`
	}{TieuDe: tieuDe, NoiDung: noiDung})
	if os.Geteuid() == 0 {
		if _, uid := nguoiDungManHinh(); uid > 0 {
			sock := duongSocketTroLy(uid)
			if _, err := guiLenhTroLy(sock, "bao "+string(payload), 5*time.Second); err == nil {
				return
			}
		}
		return
	}
	hienThongBaoMac(tieuDe, noiDung)
}

func hienThongBaoMac(tieuDe, noiDung string) {
	// Truyen tieuDe/noiDung qua argv (on run argv) => tuyet doi khong bi chen lenh AppleScript.
	script := `on run argv
display notification (item 2 of argv) with title (item 1 of argv)
end run`
	_ = exec.Command("/usr/bin/osascript", "-e", script, "--", tieuDe, noiDung).Start()
}

func khoaManHinh() error {
	if os.Geteuid() == 0 {
		if _, uid := nguoiDungManHinh(); uid > 0 {
			if _, err := guiLenhTroLy(duongSocketTroLy(uid), "khoa", 5*time.Second); err == nil {
				return nil
			}
		}
		// Du phong neu LaunchAgent chua chay: tat man hinh ngay (macOS yeu cau mat khau khi bat lai).
		if out, err := exec.Command("/usr/bin/pmset", "displaysleepnow").CombinedOutput(); err != nil {
			return fmt.Errorf("pmset displaysleepnow: %v %s", err, strings.TrimSpace(string(out)))
		}
		return nil
	}
	return khoaManHinhTrucTiep()
}

// ---------- dich vu launchd ----------

func laDichVu() bool {
	// Tren macOS, launchd chay binary voi tham so `dichvu` (xu ly trong main.go).
	return false
}

func chayDichVu(f func(<-chan struct{})) {
	dung := make(chan struct{})
	c := make(chan os.Signal, 2)
	signal.Notify(c, syscall.SIGTERM, syscall.SIGINT)
	go func() {
		sig := <-c
		if sig == syscall.SIGTERM {
			lyDoDung.Store("tat_may")
		} else {
			lyDoDung.Store("tay")
		}
		close(dung)
	}()
	f(dung)
}

func choCtrlC(dung chan struct{}) {
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt, syscall.SIGTERM)
	go func() { <-c; close(dung) }()
}

func taoPlistLaunchDaemon(exePath, dataDir string) []byte {
	logOut := filepath.Join(dataDir, "stdout.log")
	logErr := filepath.Join(dataDir, "stderr.log")
	return []byte(fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key>
	<string>%s</string>
	<key>ProgramArguments</key>
	<array>
		<string>%s</string>
		<string>dichvu</string>
	</array>
	<key>RunAtLoad</key>
	<true/>
	<key>KeepAlive</key>
	<true/>
	<key>StandardOutPath</key>
	<string>%s</string>
	<key>StandardErrorPath</key>
	<string>%s</string>
</dict>
</plist>
`, xmlEscape(nhanLaunchDaemon), xmlEscape(exePath), xmlEscape(logOut), xmlEscape(logErr)))
}

func taoPlistLaunchAgent(appExePath string) []byte {
	return []byte(fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key>
	<string>%s</string>
	<key>ProgramArguments</key>
	<array>
		<string>%s</string>
		<string>troly</string>
	</array>
	<key>LimitLoadToSessionType</key>
	<string>Aqua</string>
	<key>RunAtLoad</key>
	<true/>
	<key>KeepAlive</key>
	<true/>
</dict>
</plist>
`, xmlEscape(nhanLaunchAgent), xmlEscape(appExePath)))
}

func taoInfoPlistApp() []byte {
	return []byte(fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleExecutable</key>
	<string>quanlycon</string>
	<key>CFBundleIdentifier</key>
	<string>%s</string>
	<key>CFBundleName</key>
	<string>QuanLyCon</string>
	<key>CFBundleDisplayName</key>
	<string>Quản lý học tập</string>
	<key>CFBundlePackageType</key>
	<string>APPL</string>
	<key>CFBundleShortVersionString</key>
	<string>%s</string>
	<key>CFBundleVersion</key>
	<string>%s</string>
	<key>LSMinimumSystemVersion</key>
	<string>14.0</string>
	<key>LSUIElement</key>
	<true/>
</dict>
</plist>
`, nhanLaunchAgent, PhienBan, PhienBan))
}

func chepFile(tu, den string) error {
	a, err := os.Open(tu)
	if err != nil {
		return err
	}
	defer a.Close()
	// Ghi ra file tam roi rename de luon tao inode moi (tranh vo CS_BLOB tren Apple Silicon khi ghi de binary dang chay).
	tmp, err := os.CreateTemp(filepath.Dir(den), ".qlc-copy-*")
	if err != nil {
		return err
	}
	tmpPath := tmp.Name()
	if _, err := io.Copy(tmp, a); err != nil {
		tmp.Close()
		_ = os.Remove(tmpPath)
		return err
	}
	if err := tmp.Close(); err != nil {
		_ = os.Remove(tmpPath)
		return err
	}
	if err := os.Rename(tmpPath, den); err != nil {
		_ = os.Remove(tmpPath)
		return err
	}
	return nil
}

func taoLoiTatMac() error {
	nd := fmt.Sprintf(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>URL</key>
	<string>http://%s/</string>
</dict>
</plist>
`, DiaChiTrangCon)
	return os.WriteFile(duongLoiTatMac, []byte(nd), 0644)
}

func caiTay() { caiTayDaAdmin() }

func caiDat(token, server, id string) error {
	if os.Geteuid() != 0 {
		return fmt.Errorf("phải chạy bằng quyền quản trị (sudo)")
	}
	dl := thuMucCaiMac
	exeDich := filepath.Join(dl, "quanlycon")
	daemonPlist := filepath.Join("/Library/LaunchDaemons", nhanLaunchDaemon+".plist")
	agentPlist := filepath.Join("/Library/LaunchAgents", nhanLaunchAgent+".plist")
	appExe := filepath.Join(duongAppHelper, "Contents/MacOS/quanlycon")

	// Danh dau dang cai lai de daemon cu dung khong bao dong nham.
	if err := os.MkdirAll(dl, 0700); err != nil {
		return err
	}
	_ = os.Chown(dl, 0, 0)
	_ = os.WriteFile(filepath.Join(dl, "dang_cai"), []byte(time.Now().String()), 0600)

	// Dung dich vu cu (neu co) tren system va TAT CA cac phien GUI dang mo (ke ca Fast User Switching).
	_ = exec.Command("/bin/launchctl", "bootout", "system", daemonPlist).Run()
	dungTroLyTatCaPhien(agentPlist)
	time.Sleep(500 * time.Millisecond)

	// Chep binary chinh vao /Library/Application Support/QuanLyCon/quanlycon + xoa token nhung (neu co)
	exe, err := os.Executable()
	if err != nil {
		return err
	}
	if filepath.Clean(exe) != filepath.Clean(exeDich) {
		if err := chepFile(exe, exeDich); err != nil {
			return fmt.Errorf("chép binary: %w", err)
		}
		if err := xoaTokenTrongFile(exeDich); err != nil {
			return fmt.Errorf("xoá mã trong bản cài: %w", err)
		}
		// Tren Apple Silicon (arm64), sua byte trong binary lam vo chu ky ad-hoc => phai ky lai ngay.
		if out, err := exec.Command("/usr/bin/codesign", "--force", "--sign", "-", exeDich).CombinedOutput(); err != nil {
			return fmt.Errorf("ký lại binary sau khi xoá mã: %v %s", err, strings.TrimSpace(string(out)))
		}
	}
	_ = os.Chown(exeDich, 0, 0)
	_ = os.Chmod(exeDich, 0755)

	// Tao/cap nhat /Applications/QuanLyCon.app (bundle ID co dinh + ky ad-hoc de giu quyen Screen Recording)
	if err := os.MkdirAll(filepath.Dir(appExe), 0755); err != nil {
		return err
	}
	if filepath.Clean(exe) != filepath.Clean(appExe) {
		if err := chepFile(exeDich, appExe); err != nil {
			return fmt.Errorf("chép QuanLyCon.app: %w", err)
		}
	}
	_ = os.Chmod(appExe, 0755)
	if err := os.WriteFile(filepath.Join(duongAppHelper, "Contents/Info.plist"), taoInfoPlistApp(), 0644); err != nil {
		return err
	}
	_ = exec.Command("/usr/sbin/chown", "-R", "root:wheel", duongAppHelper).Run()
	_ = exec.Command("/usr/bin/codesign", "--force", "--deep", "--sign", "-", "--identifier", nhanLaunchAgent, duongAppHelper).Run()
	// Ghi nhan helper_version & helper_sha256 de cac lan OTA sau biet khi nao KHONG can dong toi .app (giu nguyen quyen Screen Recording).
	ghiHelperInfoSauCai(exe, dl)
	_ = os.Remove(filepath.Join(dl, tenFileChoXacNhan))
	_ = os.Remove(filepath.Join(dl, tenFileDaRollback))

	if id == "" {
		ten, _ := os.Hostname()
		id = strings.ToLower(strings.TrimSuffix(ten, ".local"))
	}
	ch := CauHinhMay{Server: server, Token: token, ID: id}
	if err := ghiJSON(filepath.Join(dl, "may.json"), ch); err != nil {
		return err
	}
	_ = os.Chown(filepath.Join(dl, "may.json"), 0, 0)
	_ = os.Chmod(filepath.Join(dl, "may.json"), 0600)

	// Thu ket noi server truoc khi bat daemon
	fmt.Println("Đang thử kết nối", server, "...")
	t := &TacNhan{ch: ch}
	t.suKien("cai", "Cài đặt phần mềm macOS phiên bản "+PhienBan)
	if err := t.hoiServer(); err != nil {
		return fmt.Errorf("không kết nối được server: %w", err)
	}
	fmt.Printf("Kết nối OK — server đang chặn %d tên miền, %d ứng dụng.\n", len(t.ban.TenMien), len(t.ban.TienTrinh))

	// Ghi LaunchDaemon + LaunchAgent (root:wheel 0644 => tai khoan Standard khong sua/xoa duoc)
	if err := os.WriteFile(daemonPlist, taoPlistLaunchDaemon(exeDich, dl), 0644); err != nil {
		return err
	}
	_ = os.Chown(daemonPlist, 0, 0)
	if err := os.WriteFile(agentPlist, taoPlistLaunchAgent(appExe), 0644); err != nil {
		return err
	}
	_ = os.Chown(agentPlist, 0, 0)

	if out, err := exec.Command("/bin/launchctl", "bootstrap", "system", daemonPlist).CombinedOutput(); err != nil {
		return fmt.Errorf("launchctl bootstrap daemon: %v %s", err, strings.TrimSpace(string(out)))
	}
	khoiDongTroLyTatCaPhien(agentPlist)
	if err := taoLoiTatMac(); err != nil {
		fmt.Println("Cảnh báo: không tạo được lối tắt Xin thêm giờ:", err)
	}
	fmt.Println("Dịch vụ QuanLyCon (macOS) đã chạy. Nhật ký:", filepath.Join(dl, "nhatky.log"))
	return nil
}

func goCaiDat() error {
	if os.Geteuid() != 0 {
		return fmt.Errorf("phải chạy bằng quyền quản trị (sudo)")
	}
	daemonPlist := filepath.Join("/Library/LaunchDaemons", nhanLaunchDaemon+".plist")
	agentPlist := filepath.Join("/Library/LaunchAgents", nhanLaunchAgent+".plist")
	_ = os.WriteFile(filepath.Join(thuMucCaiMac, "dang_cai"), []byte(time.Now().String()), 0600)
	_ = exec.Command("/bin/launchctl", "bootout", "system", daemonPlist).Run()
	dungTroLyTatCaPhien(agentPlist)
	_ = os.Remove(daemonPlist)
	_ = os.Remove(agentPlist)
	_ = os.RemoveAll(duongAppHelper)
	_ = os.Remove(duongLoiTatMac)
	if err := ghiHosts(nil); err != nil {
		fmt.Println("Cảnh báo: không dọn được /etc/hosts:", err)
	}
	boChinhSach()
	fmt.Println("Đã gỡ LaunchDaemon, LaunchAgent, dọn /etc/hosts và chính sách Chrome/Edge.")
	fmt.Println("Thư mục dữ liệu còn lại (xoá tay nếu muốn):", thuMucCaiMac)
	return nil
}

// Lay ten dang nhap + UID cua nguoi dang ngoi man hinh (/dev/console).
func nguoiDungManHinh() (string, uint32) {
	st, err := os.Stat("/dev/console")
	if err != nil {
		return "", 0
	}
	sys, ok := st.Sys().(*syscall.Stat_t)
	if !ok || sys.Uid == 0 {
		return "", 0
	}
	out, err := exec.Command("/usr/bin/stat", "-f", "%Su", "/dev/console").Output()
	if err != nil {
		return "", sys.Uid
	}
	return strings.TrimSpace(string(out)), sys.Uid
}

// Phan tich ket qua `ps -axo uid=,comm=` de tim tat ca UID nguoi dung (>= 500) dang co phien GUI
// (loginwindow / Dock / Finder), gom ca user dang o nen qua Fast User Switching.
func phanTichUIDPhienGUI(psOut string, consoleUID uint32) []uint32 {
	thay := map[uint32]bool{}
	if consoleUID >= 500 {
		thay[consoleUID] = true
	}
	for _, dong := range strings.Split(psOut, "\n") {
		dong = strings.TrimSpace(dong)
		if dong == "" {
			continue
		}
		parts := strings.Fields(dong)
		if len(parts) < 2 {
			continue
		}
		uid64, err := strconv.ParseUint(parts[0], 10, 32)
		if err != nil || uid64 < 500 {
			continue
		}
		comm := filepath.Base(strings.Join(parts[1:], " "))
		switch comm {
		case "loginwindow", "Dock", "Finder":
			thay[uint32(uid64)] = true
		}
	}
	ds := make([]uint32, 0, len(thay))
	for uid := range thay {
		ds = append(ds, uid)
	}
	sort.Slice(ds, func(i, j int) bool { return ds[i] < ds[j] })
	return ds
}

func cacUIDPhienGUI() []uint32 {
	_, consoleUID := nguoiDungManHinh()
	out, _ := exec.Command("/bin/ps", "-axo", "uid=,comm=").Output()
	return phanTichUIDPhienGUI(string(out), consoleUID)
}

func dungTroLyTatCaPhien(agentPlist string) {
	for _, uid := range cacUIDPhienGUI() {
		_ = exec.Command("/bin/launchctl", "bootout", fmt.Sprintf("gui/%d", uid), agentPlist).Run()
	}
}

func khoiDongTroLyTatCaPhien(agentPlist string) {
	for _, uid := range cacUIDPhienGUI() {
		_ = exec.Command("/bin/launchctl", "bootstrap", fmt.Sprintf("gui/%d", uid), agentPlist).Run()
		_ = exec.Command("/bin/launchctl", "kickstart", "-k", fmt.Sprintf("gui/%d/%s", uid, nhanLaunchAgent)).Run()
	}
}

// ---------- Doc thong tin Wi-Fi & Router Gateway MAC tren macOS (Ban 1.8.3) ----------

func chayLenhMangNgan(gioiHan time.Duration, ten string, args ...string) string {
	ctx, cancel := context.WithTimeout(context.Background(), gioiHan)
	defer cancel()
	out, _ := exec.CommandContext(ctx, ten, args...).CombinedOutput()
	return string(out)
}

func docThongTinMangOS() ThongTinMang {
	var kq ThongTinMang
	const timeout = 2 * time.Second

	gw, iface := phanTichRouteDefault(chayLenhMangNgan(timeout, "/sbin/route", "-n", "get", "default"))
	if gw != "" {
		mac := phanTichArpMAC(chayLenhMangNgan(timeout, "/usr/sbin/arp", "-n", gw))
		if mac == "" {
			// Neu bang ARP vua het han (-- no entry), gui 1 goi ping ngan de macOS cap nhat lai ARP roi doc lai.
			_ = chayLenhMangNgan(800*time.Millisecond, "/sbin/ping", "-c", "1", "-W", "300", gw)
			mac = phanTichArpMAC(chayLenhMangNgan(timeout, "/usr/sbin/arp", "-n", gw))
		}
		if mac == "" {
			mac = phanTichNetstatMAC(chayLenhMangNgan(timeout, "/usr/sbin/netstat", "-rn", "-f", "inet"), gw)
		}
		kq.GatewayMAC = mac
	}

	if iface == "" {
		iface = phanTichHardwarePortWifi(chayLenhMangNgan(timeout, "/usr/sbin/networksetup", "-listallhardwareports"))
	}
	if iface == "" {
		iface = "en0"
	}

	// Thu lan luot cac cong cu doc SSID (nhanh <30ms); luon loc <redacted> thanh "".
	ssid := phanTichIpconfigSSID(chayLenhMangNgan(timeout, "/usr/sbin/ipconfig", "getsummary", iface))
	if ssid == "" {
		ssid = phanTichNetworksetupSSID(chayLenhMangNgan(timeout, "/usr/sbin/networksetup", "-getairportnetwork", iface))
	}
	if ssid == "" && os.Geteuid() == 0 {
		ssid = phanTichWdutilSSID(chayLenhMangNgan(timeout, "/usr/bin/wdutil", "info"))
	}
	kq.WifiSSID = ssid
	return kq
}

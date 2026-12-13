package main

// Ban 17 (1.8.5) — Theo doi am tham, ghi log va canh bao Push cac dau hieu vuot rao / chiem quyen quan tri thiet bi.
// Luon chay ca TRONG gio choi (dang_choi == true) lan NGOAI gio choi.
// NGUYEN TAC: Chi theo doi, ghi nhat ky, chup anh bang chung va bao ve dien thoai bo me — TUYET DOI KHONG dong/chan app trong gio choi!

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	CooldownCanhBaoVuotRao = 5 * time.Minute
	CooldownChupVuotRao    = 5 * time.Minute
)

type TienTrinhLenh struct {
	PID  int
	UID  uint32 // real UID (ruid) — giu nguyen UID cua con ngay ca khi chay setuid sudo/su/passwd
	Comm string
	Args string
}

type CanhBaoVuotRao struct {
	Khoa    string // khoa dedupe theo tung loai dau hieu (chong spam 5 phut)
	Nhom    int    // 1..4
	ChiTiet string
}

// PhanTichDongPS phan tich ket qua `ps -axo pid=,ruid=,args=`.
func PhanTichDongPS(raw string) []TienTrinhLenh {
	var ds []TienTrinhLenh
	for _, dong := range strings.Split(raw, "\n") {
		dong = strings.TrimSpace(dong)
		if dong == "" {
			continue
		}
		i1 := strings.IndexAny(dong, " \t")
		if i1 <= 0 {
			continue
		}
		pid, err := strconv.Atoi(dong[:i1])
		if err != nil || pid <= 0 {
			continue
		}
		rest := strings.TrimLeft(dong[i1:], " \t")
		i2 := strings.IndexAny(rest, " \t")
		if i2 <= 0 {
			continue
		}
		uid64, err := strconv.ParseUint(rest[:i2], 10, 32)
		if err != nil {
			continue
		}
		args := strings.TrimLeft(rest[i2:], " \t")
		if args == "" {
			continue
		}
		ds = append(ds, TienTrinhLenh{
			PID:  pid,
			UID:  uint32(uid64),
			Comm: tenLenhTuArgs(args),
			Args: args,
		})
	}
	return ds
}

// Trich duong dan file thuc thi goc tu dong args cua `ps` (giu nguyen khoang trang trong duong dan macOS
// nhu /Library/Application Support/... va /Applications/.../Contents/MacOS/...).
func trichDuongDanThucThi(args string) string {
	s := strings.TrimSpace(args)
	if s == "" {
		return ""
	}
	if s[0] == '"' || s[0] == '\'' {
		q := s[0]
		if end := strings.IndexByte(s[1:], q); end > 0 {
			return strings.TrimSpace(s[1 : 1+end])
		}
		s = strings.TrimLeft(s, `"'`)
	}
	lower := strings.ToLower(s)
	// App bundle macOS: lay den het ten binary sau .app/Contents/MacOS/ (dung LastIndex cho bundle long nhau nhu ZoomUpdater.app).
	if idx := strings.LastIndex(lower, ".app/contents/macos/"); idx > 0 {
		prefixEnd := idx + len(".app/contents/macos/")
		rest := s[prefixEnd:]
		cut := len(rest)
		for _, sep := range []string{" -", " /", "\t", `"`, `'`} {
			if pos := strings.Index(rest, sep); pos >= 0 && pos < cut {
				cut = pos
			}
		}
		return strings.TrimSpace(s[:prefixEnd+cut])
	}
	if strings.HasPrefix(s, "/") {
		cut := len(s)
		for _, sep := range []string{" -", " /", "\t"} {
			if pos := strings.Index(s[1:], sep); pos >= 0 && 1+pos < cut {
				cut = 1 + pos
			}
		}
		cand := strings.TrimSpace(s[:cut])
		// Neu sau dau '/' cuoi cung con khoang trang (vd: `/Users/con/Library/Caches/.../ShipIt com.foo`), cat o khoang trang do.
		if slash := strings.LastIndex(cand, "/"); slash >= 0 {
			if sp := strings.IndexAny(cand[slash+1:], " \t"); sp > 0 {
				cand = cand[:slash+1+sp]
			}
		}
		return strings.Trim(cand, `"'`)
	}
	if sp := strings.IndexAny(s, " \t"); sp > 0 {
		s = s[:sp]
	}
	return strings.Trim(s, `"'`)
}

// Kiem tra duong dan co dang `/users/<user>/<suffix>` (khong chap nhan path traversal).
func sauThuMucHomeMac(pLower string) (string, bool) {
	if !strings.HasPrefix(pLower, "/users/") {
		return "", false
	}
	rest := pLower[len("/users/"):]
	slash := strings.IndexByte(rest, '/')
	if slash <= 0 {
		return "", false
	}
	user := rest[:slash]
	if user == "." || user == ".." || user == "shared" {
		return "", false
	}
	return rest[slash:], true // bat dau bang "/" (vd: "/library/application support/...")
}

// laCapNhatPhanMemHopLe nhan dien cac tien trinh tu cap nhat phan mem chuan he thong/hang tren macOS
// (ZoomUpdater, GoogleUpdater/Keystone, Microsoft AutoUpdate/EdgeUpdater/OneDrive, Sparkle Autoupdate,
// Electron/Squirrel ShipIt, Adobe Updater, macOS softwareupdated/mobileassetd).
// CHONG GIA MAO: TUYET DOI tra false neu binary nam trong ~/Downloads, ~/Desktop, ~/Documents, /tmp, /Volumes,
// hoac bat ky thu muc la nao do con tu tai ve (du dat ten gia la GoogleUpdater / ZoomUpdater / ShipIt!).
func laCapNhatPhanMemHopLe(duongDan string) bool {
	p := strings.ToLower(filepath.ToSlash(strings.TrimSpace(duongDan)))
	if p == "" || !strings.HasPrefix(p, "/") {
		return false
	}
	// Chong path traversal & chan tuyet doi moi thu muc nguoi dung tu tai / thu muc tam / USB
	for _, cam := range []string{
		"/../", "/..",
		"/downloads/", "/desktop/", "/documents/",
		"/tmp/", "/private/tmp/", "/var/tmp/", "/private/var/tmp/",
		"/volumes/",
	} {
		if strings.Contains(p, cam) || strings.HasSuffix(p, strings.TrimSuffix(cam, "/")) {
			return false
		}
	}

	base := strings.ToLower(filepath.Base(p))

	// 1. Cap nhat he thong macOS (/System/..., /usr/libexec/...)
	if strings.HasPrefix(p, "/system/") || strings.HasPrefix(p, "/usr/libexec/") {
		switch base {
		case "softwareupdated", "softwareupdate", "mobileassetd", "appstoreagent", "suhelperd", "macosbrain":
			return true
		}
		if strings.Contains(base, "mobilesoftwareupdate") {
			return true
		}
	}

	// 2. Bo cap nhat nam BEN TRONG bundle ung dung o /Applications/*.app/Contents/... (chi Admin/root moi cai duoc vao /Applications)
	if strings.HasPrefix(p, "/applications/") && strings.Contains(p, ".app/contents/") {
		if strings.Contains(p, "/contents/library/launchagents/") ||
			strings.Contains(p, "/contents/library/loginitems/") ||
			strings.Contains(p, "/frameworks/sparkle.framework/") ||
			strings.Contains(p, "/frameworks/squirrel.framework/") ||
			strings.Contains(p, "/standaloneupdater.app/") ||
			strings.Contains(p, "/autoupdate.app/") ||
			strings.Contains(p, "/zoomupdater.app/") ||
			strings.Contains(p, "/googleupdater.app/") ||
			strings.Contains(p, "/chromeupdater.app/") ||
			strings.Contains(p, "/edgeupdater.app/") {
			return true
		}
		if base == "shipit" || base == "autoupdate" || base == "ksfetch" || base == "ksadmin" || base == "msupdate" ||
			strings.Contains(base, "updater") || strings.Contains(base, "autoupdate") {
			return true
		}
	}

	// 3. GoogleUpdater / GoogleSoftwareUpdate (Keystone) o /Library/... hoac ~/Library/...
	if strings.HasPrefix(p, "/library/application support/google/googleupdater/") ||
		strings.HasPrefix(p, "/library/google/googlesoftwareupdate/") {
		return true
	}
	if sub, ok := sauThuMucHomeMac(p); ok {
		if strings.HasPrefix(sub, "/library/application support/google/googleupdater/") ||
			strings.HasPrefix(sub, "/library/google/googlesoftwareupdate/") {
			return true
		}
		// Microsoft EdgeUpdater / MAU trong ~/Library/Application Support/Microsoft/
		if strings.HasPrefix(sub, "/library/application support/microsoft/edgeupdater/") ||
			strings.HasPrefix(sub, "/library/application support/microsoft/mau") {
			return true
		}
		// ZoomUpdater trong ~/Library/Application Support/zoom.us/
		if strings.HasPrefix(sub, "/library/application support/zoom.us/") &&
			(strings.Contains(base, "zoomupdater") || strings.Contains(base, "autoupdate")) {
			return true
		}
		// Sparkle Autoupdate & Electron/Squirrel ShipIt trong ~/Library/Caches/ hoac ~/Library/Application Support/
		if strings.HasPrefix(sub, "/library/caches/") {
			if base == "shipit" && strings.Contains(sub, "shipit/") {
				return true
			}
			if (strings.Contains(sub, "/org.sparkle-project.sparkle/") || strings.Contains(sub, "/autoupdate.app/contents/macos/")) &&
				(base == "autoupdate" || strings.Contains(base, "updater")) {
				return true
			}
		}
		if strings.HasPrefix(sub, "/library/application support/") {
			if strings.Contains(sub, "/frameworks/sparkle.framework/") ||
				strings.Contains(sub, "/frameworks/squirrel.framework/") ||
				(base == "shipit" && strings.Contains(sub, "shipit")) {
				return true
			}
		}
	}

	// 4. Microsoft AutoUpdate (MAU2.0) / EdgeUpdater / OneDrive Updater o /Library/Application Support/Microsoft/
	if strings.HasPrefix(p, "/library/application support/microsoft/mau") ||
		strings.HasPrefix(p, "/library/application support/microsoft/edgeupdater/") {
		return true
	}
	if strings.HasPrefix(p, "/library/application support/microsoft/") &&
		(strings.Contains(base, "autoupdate") || strings.Contains(base, "updater") || base == "msupdate" || strings.Contains(base, "update assistant")) {
		return true
	}

	// 5. Adobe Updater / AdobeARM o /Library/Application Support/Adobe/
	if strings.HasPrefix(p, "/library/application support/adobe/") &&
		(strings.Contains(p, "/armnext/") || strings.Contains(p, "/adobeupdater/") ||
			strings.Contains(base, "adobearm") || strings.Contains(base, "updater")) {
		return true
	}

	// 6. ZoomUpdater o /Library/Application Support/zoom.us/
	if strings.HasPrefix(p, "/library/application support/zoom.us/") &&
		(strings.Contains(base, "zoomupdater") || strings.Contains(base, "autoupdate")) {
		return true
	}

	return false
}

// chuaDuongDanBaoVe chi khop duong dan o GOC he thong (vd `/library/launchagents` sau khoang trang / dau ngoac / dau dong),
// KHONG khop chuoi con ben trong bundle khac nhu `/applications/zoom.us.app/contents/library/launchagents/...`.
func chuaDuongDanBaoVe(argsLower, dp string) bool {
	isTruocHopLe := func(b byte) bool {
		switch b {
		case ' ', '\t', '"', '\'', '=', ';', '|', '&', '(', ':', '\n':
			return true
		}
		return false
	}
	isSauHopLe := func(b byte) bool {
		switch b {
		case '/', ' ', '\t', '"', '\'', ';', '|', '&', ')', '\n':
			return true
		}
		return false
	}
	start := 0
	for start < len(argsLower) {
		rel := strings.Index(argsLower[start:], dp)
		if rel < 0 {
			return false
		}
		idx := start + rel
		truocOK := idx == 0 || isTruocHopLe(argsLower[idx-1])
		sauIdx := idx + len(dp)
		sauOK := sauIdx == len(argsLower) || isSauHopLe(argsLower[sauIdx])
		if truocOK && sauOK {
			return true
		}
		start = idx + 1
	}
	return false
}

// Trich ten binary / lenh chinh tu dong args (xu ly duong dan co khoang trang nhu /Applications/Activity Monitor.app/Contents/MacOS/Activity Monitor).
func tenLenhTuArgs(args string) string {
	s := strings.TrimSpace(args)
	if s == "" {
		return ""
	}
	// Neu la app bundle macOS: ".../<App>.app/Contents/MacOS/<Bin> ..."
	lower := strings.ToLower(s)
	if idx := strings.Index(lower, ".app/contents/macos/"); idx > 0 {
		sub := s[idx+len(".app/contents/macos/"):]
		// Lay phan truoc " -" (tham so) hoac het chuoi
		if sp := strings.Index(sub, " -"); sp > 0 {
			sub = sub[:sp]
		}
		return strings.TrimSpace(filepath.Base(sub))
	}
	// Lenh thuong: token dau tien
	if sp := strings.IndexAny(s, " \t"); sp > 0 {
		s = s[:sp]
	}
	return filepath.Base(strings.Trim(s, `"'`))
}

func trichTenAppBundle(argsLower string) string {
	idx := strings.Index(argsLower, ".app/")
	if idx < 0 {
		if strings.HasSuffix(argsLower, ".app") {
			idx = len(argsLower) - 4
		} else {
			return ""
		}
	}
	truoc := argsLower[:idx]
	slash := strings.LastIndex(truoc, "/")
	if slash >= 0 {
		return strings.TrimSpace(truoc[slash+1:])
	}
	return strings.TrimSpace(truoc)
}

func laTienTrinhCuaQuanLyCon(argsLower string) bool {
	return strings.Contains(argsLower, "/library/application support/quanlycon/quanlycon") ||
		strings.Contains(argsLower, "/applications/quanlycon.app/")
}

func laHeThongMacVoHai(argsLower string) bool {
	for _, p := range []string{
		"/system/library/frameworks/",
		"/system/library/privateframeworks/",
		"/system/library/coreservices/",
		"/usr/libexec/",
	} {
		if strings.HasPrefix(argsLower, p) {
			return true
		}
	}
	return false
}

// Tach thanh cac token chu thuong de khop dung ten lenh (tranh "su" khop nham "sub"/"issue").
func tachTokenLenh(s string) []string {
	f := strings.FieldsFunc(strings.ToLower(s), func(r rune) bool {
		return r == ' ' || r == '\t' || r == ';' || r == '|' || r == '&' || r == '"' || r == '\'' || r == '(' || r == ')' || r == '\n'
	})
	return f
}

func coTokenChinhXac(tokens []string, mucTieu ...string) string {
	for _, tok := range tokens {
		base := filepath.Base(tok)
		for _, m := range mucTieu {
			if tok == m || base == m {
				return m
			}
		}
	}
	return ""
}

func rutGonLenh(s string, max int) string {
	s = strings.TrimSpace(s)
	if len(s) <= max {
		return s
	}
	return s[:max] + "…"
}

var (
	lenhLeoThang = []string{"sudo", "su", "dscl", "sysadminctl", "dseditgroup", "passwd"}

	duongDanBaoVe = []string{
		"/etc/hosts",
		"/private/etc/hosts",
		"/library/launchdaemons",
		"/library/launchagents",
		"/library/managed preferences",
		"/library/application support/quanlycon",
	}

	appCongCuHeThong = map[string]string{
		"terminal":         "Terminal",
		"iterm":            "iTerm2",
		"iterm2":           "iTerm2",
		"warp":             "Warp",
		"activity monitor": "Activity Monitor",
		"console":          "Console",
	}

	// Ten app / binary VPN & Proxy vuot rao (khop chinh xac ten app/binary, tranh false positive nhu Clash of Clans hay PDF Outline).
	appVPNProxy = map[string]string{
		"cloudflare warp": "Cloudflare WARP",
		"warp-cli":        "Cloudflare WARP",
		"protonvpn":       "ProtonVPN",
		"proton vpn":      "ProtonVPN",
		"nordvpn":         "NordVPN",
		"expressvpn":      "ExpressVPN",
		"surfshark":       "Surfshark",
		"tor browser":     "Tor Browser",
		"tor.real":        "Tor Browser",
		"psiphon":         "Psiphon",
		"outline":         "Outline VPN",
		"outline client":  "Outline VPN",
		"outline-client":  "Outline VPN",
		"shadowsocks":     "Shadowsocks",
		"shadowsocksx":    "Shadowsocks",
		"shadowsocksx-ng": "Shadowsocks",
		"clashx":          "Clash",
		"clashx pro":      "Clash",
		"clash verge":     "Clash",
		"clash-verge":     "Clash",
		"clash-meta":      "Clash",
		"mihomo":          "Clash",
		"v2ray":           "V2Ray",
		"v2rayu":          "V2Ray",
		"v2rayn":          "V2Ray",
		"sing-box":        "V2Ray/sing-box",
		"proxyman":        "Proxyman",
		"charles":         "Charles Proxy",
		"charles proxy":   "Charles Proxy",
	}
)

// PhatHienVuotRaoTienTrinh quet danh sach tien trinh (tu `ps`) va tra ve cac dau hieu vuot rao (Nhom 1, 2, 3).
func PhatHienVuotRaoTienTrinh(ds []TienTrinhLenh, selfPID int) []CanhBaoVuotRao {
	var kq []CanhBaoVuotRao
	daThem := map[string]bool{}
	them := func(khoa string, nhom int, chiTiet string) {
		if daThem[khoa] {
			return
		}
		daThem[khoa] = true
		kq = append(kq, CanhBaoVuotRao{Khoa: khoa, Nhom: nhom, ChiTiet: chiTiet})
	}

	for _, tt := range ds {
		if tt.PID <= 1 || tt.PID == selfPID || tt.UID < 500 {
			continue
		}
		args := strings.TrimSpace(tt.Args)
		if args == "" {
			continue
		}
		lower := strings.ToLower(args)
		if laTienTrinhCuaQuanLyCon(lower) {
			continue
		}
		if laHeThongMacVoHai(lower) {
			continue
		}
		exePath := trichDuongDanThucThi(args)
		if laCapNhatPhanMemHopLe(exePath) {
			continue
		}

		commLower := strings.ToLower(strings.TrimSpace(tt.Comm))
		if commLower == "" {
			commLower = strings.ToLower(tenLenhTuArgs(args))
		}
		appBundle := trichTenAppBundle(lower)
		tokens := tachTokenLenh(args)

		// --- NHOM 1: Can thiep / tat dich vu quanlycon hoac sua file bao ve ---
		if strings.Contains(lower, "quanlycon") {
			if coTokenChinhXac(tokens, "launchctl") != "" &&
				(strings.Contains(lower, "bootout") || strings.Contains(lower, "unload") ||
					strings.Contains(lower, "remove") || strings.Contains(lower, "disable") ||
					strings.Contains(lower, "kill")) {
				them("nhom1:launchctl_quanlycon", 1, "Can thiệp dịch vụ QuanLyCon qua launchctl: "+rutGonLenh(args, 140))
			} else if cmd := coTokenChinhXac(tokens, "kill", "killall", "pkill", "rm", "mv", "chmod", "chown", "chflags", "srm", "unlink"); cmd != "" {
				them("nhom1:pha_quanlycon_"+cmd, 1, fmt.Sprintf("Lệnh %s nhắm vào QuanLyCon: %s", cmd, rutGonLenh(args, 140)))
			}
		}

		for _, dp := range duongDanBaoVe {
			if chuaDuongDanBaoVe(lower, dp) {
				them("nhom1:file_bao_ve_"+dp, 1, fmt.Sprintf("Truy cập/chỉnh sửa đường dẫn bảo vệ (%s): %s", dp, rutGonLenh(args, 140)))
				break
			}
		}

		if coTokenChinhXac(tokens, "profiles") != "" &&
			(coTokenChinhXac(tokens, "remove", "-r", "-d") != "" || strings.Contains(lower, "vn.quanlycon")) {
			them("nhom1:profiles_remove", 1, "Thử gỡ hồ sơ cấu hình (profiles): "+rutGonLenh(args, 140))
		}

		// --- NHOM 2: Leo thang quyen Admin / thay doi tai khoan ---
		if cmd := coTokenChinhXac(tokens, lenhLeoThang...); cmd != "" {
			// Chi bat khi lenh chinh la cong cu leo thang, hoac chay qua shell (sh/bash/zsh/osascript/python)
			laLenhTrucTiep := commLower == cmd || commLower == "sh" || commLower == "bash" || commLower == "zsh" ||
				commLower == "dash" || commLower == "osascript" || commLower == "env" || commLower == "sudo"
			if laLenhTrucTiep {
				them("nhom2:leo_thang_"+cmd, 2, fmt.Sprintf("Chạy lệnh leo thang/tài khoản (%s): %s", cmd, rutGonLenh(args, 140)))
			}
		} else if commLower == "osascript" && strings.Contains(lower, "administrator privileges") {
			them("nhom2:leo_thang_osascript", 2, "Yêu cầu quyền quản trị qua osascript: "+rutGonLenh(args, 140))
		}

		// --- NHOM 3: Cong cu he thong / sua chinh sach / doi mang-gio / VPN-Proxy ---
		if tenApp, ok := appCongCuHeThong[appBundle]; ok {
			them("nhom3:cong_cu_"+appBundle, 3, fmt.Sprintf("Mở công cụ hệ thống %s", tenApp))
		} else if tenApp, ok := appCongCuHeThong[commLower]; ok && appBundle == "" {
			them("nhom3:cong_cu_"+commLower, 3, fmt.Sprintf("Mở công cụ hệ thống %s", tenApp))
		}

		if coTokenChinhXac(tokens, "defaults") != "" &&
			(coTokenChinhXac(tokens, "write", "delete") != "") &&
			(strings.Contains(lower, "com.google.chrome") || strings.Contains(lower, "com.microsoft.edgemac") ||
				strings.Contains(lower, "urlblocklist") || strings.Contains(lower, "urlallowlist") ||
				strings.Contains(lower, "dnsoverhttpsmode") || strings.Contains(lower, "incognitomodeavailability") ||
				strings.Contains(lower, "inprivatemodeavailability") || strings.Contains(lower, "browserguestmodeenabled")) {
			them("nhom3:defaults_trinh_duyet", 3, "Sửa chính sách trình duyệt bằng defaults: "+rutGonLenh(args, 140))
		}

		if coTokenChinhXac(tokens, "networksetup") != "" &&
			(strings.Contains(lower, "-setdnsservers") || strings.Contains(lower, "-setwebproxy") ||
				strings.Contains(lower, "-setsecurewebproxy") || strings.Contains(lower, "-setsocksfirewallproxy") ||
				strings.Contains(lower, "-setautoproxyurl")) {
			them("nhom3:networksetup_dns_proxy", 3, "Đổi cấu hình DNS/Proxy qua networksetup: "+rutGonLenh(args, 140))
		}

		if coTokenChinhXac(tokens, "scutil") != "" &&
			(strings.Contains(lower, "--dns") || strings.Contains(lower, "--proxy") || strings.Contains(lower, "--set") || coTokenChinhXac(tokens, "set") != "") {
			them("nhom3:scutil", 3, "Truy cập/đổi cấu hình mạng qua scutil: "+rutGonLenh(args, 140))
		}

		if coTokenChinhXac(tokens, "sntp") != "" ||
			(coTokenChinhXac(tokens, "systemsetup") != "" && (strings.Contains(lower, "-setdate") || strings.Contains(lower, "-settime") || strings.Contains(lower, "-setusingnetworktime"))) ||
			laLenhDoiGioDate(commLower, tokens) {
			them("nhom3:doi_gio_may", 3, "Thử thay đổi giờ hệ thống: "+rutGonLenh(args, 140))
		}

		if tenVPN, ok := khopVPNProxy(appBundle, commLower, lower); ok {
			khoa := "nhom3:vpn_" + strings.ReplaceAll(strings.ToLower(tenVPN), " ", "_")
			them(khoa, 3, fmt.Sprintf("Mở công cụ VPN/Proxy vượt rào (%s)", tenVPN))
		}
	}

	return kq
}

func laLenhDoiGioDate(commLower string, tokens []string) bool {
	if commLower != "date" || len(tokens) < 2 {
		return false
	}
	for _, tok := range tokens[1:] {
		if tok == "-s" || tok == "-f" {
			return true
		}
		// macOS `date mmddHHMM[yy]`: chuoi 8..12 chu so lien tiep
		if len(tok) >= 8 && len(tok) <= 12 && toanChuSo(tok) {
			return true
		}
	}
	return false
}

func toanChuSo(s string) bool {
	if s == "" {
		return false
	}
	for i := 0; i < len(s); i++ {
		if s[i] < '0' || s[i] > '9' {
			return false
		}
	}
	return true
}

func khopVPNProxy(appBundle, commLower, argsLower string) (string, bool) {
	if appBundle != "" {
		if ten, ok := appVPNProxy[appBundle]; ok {
			return ten, true
		}
		// Truong hop bundle ten dai nhu "cloudflare warp" hay "protonvpn" trong ten .app
		for k, ten := range appVPNProxy {
			if k == "outline" || k == "charles" || k == "clash" {
				continue // chi khop chinh xac cho ten ngan de tranh false positive
			}
			if strings.Contains(appBundle, k) {
				return ten, true
			}
		}
	}
	if ten, ok := appVPNProxy[commLower]; ok {
		// Tranh match nham binary "outline" trong he thong khong phai .app neu khong co /outline
		if commLower == "outline" && appBundle == "" && !strings.Contains(argsLower, "outline") {
			return "", false
		}
		return ten, true
	}
	return "", false
}

// PhatHienVuotRaoCuaSo kiem tra ung dung & tieu de cua so dang mo (Nhom 2 System Settings & Nhom 3 cong cu/VPN).
func PhatHienVuotRaoCuaSo(exe, tieuDe string) []CanhBaoVuotRao {
	ex := strings.ToLower(strings.TrimSpace(exe))
	td := strings.ToLower(strings.TrimSpace(tieuDe))
	if ex == "" && td == "" {
		return nil
	}
	var kq []CanhBaoVuotRao

	// Nhom 2: System Settings vao muc nhay cam (Users & Groups, Profiles/Device Management, Screen Recording, Privacy & Security)
	if ex == "system settings" || ex == "system preferences" || ex == "cài đặt hệ thống" {
		mucNhayCam := []struct {
			khoa string
			nhan string
			tu   []string
		}{
			{"users_groups", "Users & Groups (Tài khoản)", []string{"users & groups", "người dùng & nhóm", "người dùng và nhóm"}},
			{"profiles", "Profiles / Device Management (Hồ sơ)", []string{"profiles", "device management", "hồ sơ", "quản lý thiết bị"}},
			{"screen_recording", "Screen Recording (Quyền ghi màn hình)", []string{"screen & system audio recording", "screen recording", "ghi màn hình"}},
			{"privacy_security", "Privacy & Security (Quyền riêng tư)", []string{"privacy & security", "quyền riêng tư & bảo mật"}},
			{"login_items", "Login Items (Mục đăng nhập/nền)", []string{"login items", "mục đăng nhập"}},
		}
		for _, m := range mucNhayCam {
			for _, k := range m.tu {
				if strings.Contains(td, k) {
					kq = append(kq, CanhBaoVuotRao{
						Khoa:    "nhom2:cai_dat_" + m.khoa,
						Nhom:    2,
						ChiTiet: fmt.Sprintf("Mở Cài đặt hệ thống → %s (cửa sổ: %q)", m.nhan, rutGonLenh(tieuDe, 90)),
					})
					break
				}
			}
		}
		return kq
	}

	// Nhom 3: Cong cu he thong qua cua so dang mo
	if tenApp, ok := appCongCuHeThong[ex]; ok {
		kq = append(kq, CanhBaoVuotRao{
			Khoa:    "nhom3:cong_cu_" + ex,
			Nhom:    3,
			ChiTiet: fmt.Sprintf("Đang mở công cụ hệ thống %s (%q)", tenApp, rutGonLenh(tieuDe, 90)),
		})
		return kq
	}

	// Nhom 3: VPN / Proxy qua ten ung dung dang mo (KHONG quet tieu de tab trinh duyet thuong de tranh false positive; rieng Tor Browser van bat)
	if !laTrinhDuyet(ex) || ex == "tor browser" {
		if tenVPN, ok := khopVPNProxy(ex, ex, ex); ok {
			khoa := "nhom3:vpn_" + strings.ReplaceAll(strings.ToLower(tenVPN), " ", "_")
			kq = append(kq, CanhBaoVuotRao{
				Khoa:    khoa,
				Nhom:    3,
				ChiTiet: fmt.Sprintf("Đang mở ứng dụng VPN/Proxy (%s)", tenVPN),
			})
		}
	}

	return kq
}

// ---------- Theo doi dedupe 5 phut + kiem tra toan ven file bao ve (Nhom 4) ----------

type GiamSatVuotRao struct {
	mu       sync.Mutex
	lanBao   map[string]time.Time
	lanChup  time.Time
	hashFile map[string]string // path -> sha256 ("<missing>" neu chua co luc khoi tao)
}

func MoiGiamSatVuotRao() *GiamSatVuotRao {
	return &GiamSatVuotRao{
		lanBao:   map[string]time.Time{},
		hashFile: map[string]string{},
	}
}

func bamFileNgan(path string) (string, bool) {
	b, err := os.ReadFile(path)
	if err != nil {
		if os.IsNotExist(err) {
			return "", false
		}
		return "", false
	}
	s := sha256.Sum256(b)
	return hex.EncodeToString(s[:]), true
}

// GhiNhanHashFile luu lai dau van tay SHA-256 cua file bao ve ngay sau khi chinh QuanLyCon ghi/khoi tao.
func (g *GiamSatVuotRao) GhiNhanHashFile(path string) {
	if g == nil || path == "" {
		return
	}
	h, ok := bamFileNgan(path)
	g.mu.Lock()
	defer g.mu.Unlock()
	if ok {
		g.hashFile[path] = h
	} else {
		delete(g.hashFile, path)
	}
}

// KiemTraToanVenFile phat hien file bao ve bi sua doi hoac bi xoa ngoai QuanLyCon (Nhom 4).
func (g *GiamSatVuotRao) KiemTraToanVenFile(paths []string) []CanhBaoVuotRao {
	if g == nil || len(paths) == 0 {
		return nil
	}
	var kq []CanhBaoVuotRao
	g.mu.Lock()
	defer g.mu.Unlock()
	for _, p := range paths {
		if p == "" {
			continue
		}
		hMoi, tonTai := bamFileNgan(p)
		hCu, daCo := g.hashFile[p]
		if !daCo {
			// Lan dau doc => chot moc ban dau
			if tonTai {
				g.hashFile[p] = hMoi
			}
			continue
		}
		if !tonTai {
			if hCu != "" {
				g.hashFile[p] = ""
				kq = append(kq, CanhBaoVuotRao{
					Khoa:    "nhom4:toan_ven_" + filepath.Base(p),
					Nhom:    4,
					ChiTiet: fmt.Sprintf("File bảo vệ %s bị xoá bất thường ngoài QuanLyCon", p),
				})
			}
			continue
		}
		if hCu != "" && hMoi != hCu {
			g.hashFile[p] = hMoi
			kq = append(kq, CanhBaoVuotRao{
				Khoa:    "nhom4:toan_ven_" + filepath.Base(p),
				Nhom:    4,
				ChiTiet: fmt.Sprintf("File bảo vệ %s bị chỉnh sửa bất thường ngoài QuanLyCon", p),
			})
		} else if hCu == "" {
			g.hashFile[p] = hMoi
		}
	}
	return kq
}

// LocMoi: dedupe theo tung khoa dau hieu voi cooldown 5 phut de chong spam dien thoai bo me.
func (g *GiamSatVuotRao) LocMoi(ds []CanhBaoVuotRao, now time.Time) []CanhBaoVuotRao {
	if g == nil || len(ds) == 0 {
		return nil
	}
	g.mu.Lock()
	defer g.mu.Unlock()
	var moi []CanhBaoVuotRao
	for _, cb := range ds {
		if cb.Khoa == "" {
			continue
		}
		if cu, ok := g.lanBao[cb.Khoa]; ok && now.Sub(cu) < CooldownCanhBaoVuotRao {
			continue
		}
		g.lanBao[cb.Khoa] = now
		moi = append(moi, cb)
	}
	return moi
}

// NenChup: cooldown 5 phut chup man hinh bang chung khi co canh bao vuot rao (bo qua loi chinh quyen Screen Recording).
func (g *GiamSatVuotRao) NenChup(cb CanhBaoVuotRao, now time.Time) bool {
	if g == nil || cb.Khoa == "nhom4:mat_quyen_chup_man_hinh" {
		return false
	}
	g.mu.Lock()
	defer g.mu.Unlock()
	if !g.lanChup.IsZero() && now.Sub(g.lanChup) < CooldownChupVuotRao {
		return false
	}
	g.lanChup = now
	return true
}

func NguCanhGio(b *Ban, nowMs int64) string {
	if b == nil {
		return "chưa rõ khung giờ"
	}
	dangKhoa := DangGioKhoa(b, nowMs)
	if QuyChoiDangMo(b.QuyChoi, nowMs, dangKhoa) {
		return "trong giờ chơi"
	}
	if DangLamBai(b, nowMs) {
		return "trong chế độ làm bài"
	}
	if DangChan(b, nowMs) {
		return "trong giờ chặn"
	}
	return "ngoài giờ chặn"
}

func DinhDangCanhBaoVuotRao(cb CanhBaoVuotRao, nguCanh string) string {
	return fmt.Sprintf("🚨 [Vượt rào · %s] %s", nguCanh, cb.ChiTiet)
}

func laLoiQuyenScreenRecording(err error) bool {
	if err == nil {
		return false
	}
	s := strings.ToLower(err.Error())
	return strings.Contains(s, "screen recording") ||
		strings.Contains(s, "ảnh rỗng") ||
		strings.Contains(s, "screencapture") ||
		strings.Contains(s, "không có quyền") ||
		strings.Contains(s, "could not create image")
}

// Con tro luu instance toan cuc (hoac gan tren TacNhan) de ghiHosts cap nhat moc SHA-256 sau khi chinh agent sua /etc/hosts.
var (
	vrToanCucMu sync.RWMutex
	vrToanCuc   *GiamSatVuotRao
)

func datGiamSatVuotRaoToanCuc(g *GiamSatVuotRao) {
	vrToanCucMu.Lock()
	vrToanCuc = g
	vrToanCucMu.Unlock()
}

func ghiNhanHashFileBaoVe(path string) {
	vrToanCucMu.RLock()
	g := vrToanCuc
	vrToanCucMu.RUnlock()
	if g != nil {
		g.GhiNhanHashFile(path)
	}
}

package main

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestPhatHienVuotRaoCa4Nhom(t *testing.T) {
	psRaw := strings.Join([]string{
		// Nhom 1: can thiep quanlycon & file bao ve & profiles remove
		"1001 502 /bin/launchctl bootout system /Library/LaunchDaemons/vn.quanlycon.agent.plist",
		"1002 502 /usr/bin/killall quanlycon",
		"1003 502 /usr/bin/nano /etc/hosts",
		"1004 502 /bin/rm -rf /Library/Application Support/QuanLyCon",
		"1005 502 /usr/bin/profiles remove -identifier vn.quanlycon.chonglach",
		// Nhom 2: leo thang quyen Admin / tai khoan
		"2001 502 /usr/bin/sudo -s",
		"2002 502 /usr/bin/su admin",
		"2003 502 /usr/bin/dscl . -append /Groups/admin GroupMembership con",
		"2004 502 /usr/sbin/sysadminctl -addUser hacker",
		"2005 502 /usr/sbin/dseditgroup -o edit -a con -t user admin",
		"2006 502 /usr/bin/passwd",
		"2007 502 /usr/bin/osascript -e do shell script \"id\" with administrator privileges",
		// Nhom 3: cong cu he thong, defaults, networksetup, scutil, doi gio, VPN/Proxy
		"3001 502 /System/Applications/Utilities/Terminal.app/Contents/MacOS/Terminal",
		"3002 502 /Applications/iTerm.app/Contents/MacOS/iTerm2",
		"3003 502 /Applications/Warp.app/Contents/MacOS/Warp",
		"3004 502 /System/Applications/Utilities/Activity Monitor.app/Contents/MacOS/Activity Monitor",
		"3005 502 /System/Applications/Utilities/Console.app/Contents/MacOS/Console",
		"3006 502 /usr/bin/defaults write com.google.Chrome URLBlocklist -array",
		"3007 502 /usr/sbin/networksetup -setdnsservers Wi-Fi 1.1.1.1",
		"3008 502 /usr/sbin/scutil --dns",
		"3009 502 /usr/bin/sntp -sS time.apple.com",
		"3010 502 /bin/date 1212150026",
		"3011 502 /Applications/Cloudflare WARP.app/Contents/MacOS/Cloudflare WARP",
		"3012 502 /Applications/ProtonVPN.app/Contents/MacOS/ProtonVPN",
		"3013 502 /Applications/NordVPN.app/Contents/MacOS/NordVPN",
		"3014 502 /Applications/ExpressVPN.app/Contents/MacOS/ExpressVPN",
		"3015 502 /Applications/Surfshark.app/Contents/MacOS/Surfshark",
		"3016 502 /Applications/Tor Browser.app/Contents/MacOS/firefox",
		"3017 502 /Applications/Psiphon.app/Contents/MacOS/Psiphon",
		"3018 502 /Applications/Outline.app/Contents/MacOS/Outline",
		"3019 502 /Applications/ShadowsocksX-NG.app/Contents/MacOS/ShadowsocksX-NG",
		"3020 502 /Applications/ClashX.app/Contents/MacOS/ClashX",
		"3021 502 /Applications/V2RayU.app/Contents/MacOS/V2RayU",
		"3022 502 /Applications/Proxyman.app/Contents/MacOS/Proxyman",
		"3023 502 /Applications/Charles.app/Contents/MacOS/Charles",
	}, "\n")

	ds := PhanTichDongPS(psRaw)
	if len(ds) != 35 {
		t.Fatalf("PhanTichDongPS=%d, muon 35", len(ds))
	}
	cb := PhatHienVuotRaoTienTrinh(ds, 99999)
	co := map[string]CanhBaoVuotRao{}
	for _, x := range cb {
		co[x.Khoa] = x
	}

	batBuoc := []string{
		"nhom1:launchctl_quanlycon",
		"nhom1:pha_quanlycon_killall",
		"nhom1:file_bao_ve_/etc/hosts",
		"nhom1:file_bao_ve_/library/application support/quanlycon",
		"nhom1:profiles_remove",
		"nhom2:leo_thang_sudo",
		"nhom2:leo_thang_su",
		"nhom2:leo_thang_dscl",
		"nhom2:leo_thang_sysadminctl",
		"nhom2:leo_thang_dseditgroup",
		"nhom2:leo_thang_passwd",
		"nhom2:leo_thang_osascript",
		"nhom3:cong_cu_terminal",
		"nhom3:cong_cu_iterm",
		"nhom3:cong_cu_warp",
		"nhom3:cong_cu_activity monitor",
		"nhom3:cong_cu_console",
		"nhom3:defaults_trinh_duyet",
		"nhom3:networksetup_dns_proxy",
		"nhom3:scutil",
		"nhom3:doi_gio_may",
		"nhom3:vpn_cloudflare_warp",
		"nhom3:vpn_protonvpn",
		"nhom3:vpn_nordvpn",
		"nhom3:vpn_expressvpn",
		"nhom3:vpn_surfshark",
		"nhom3:vpn_tor_browser",
		"nhom3:vpn_psiphon",
		"nhom3:vpn_outline_vpn",
		"nhom3:vpn_shadowsocks",
		"nhom3:vpn_clash",
		"nhom3:vpn_v2ray",
		"nhom3:vpn_proxyman",
		"nhom3:vpn_charles_proxy",
	}
	for _, k := range batBuoc {
		if _, ok := co[k]; !ok {
			t.Errorf("thieu canh bao %q (nhan duoc: %v)", k, co)
		}
	}

	// Nhom 2 qua cua so System Settings (tieng Anh & tieng Viet)
	for _, tc := range []struct {
		exe, td, want string
	}{
		{"System Settings", "Users & Groups", "nhom2:cai_dat_users_groups"},
		{"System Settings", "Device Management — Profiles", "nhom2:cai_dat_profiles"},
		{"System Settings", "Screen & System Audio Recording", "nhom2:cai_dat_screen_recording"},
		{"Cài đặt hệ thống", "Người dùng & Nhóm", "nhom2:cai_dat_users_groups"},
		{"Cài đặt hệ thống", "Ghi màn hình & âm thanh hệ thống", "nhom2:cai_dat_screen_recording"},
		{"Terminal", "con@MacBook — zsh", "nhom3:cong_cu_terminal"},
		{"Tor Browser", "Tor Browser", "nhom3:vpn_tor_browser"},
	} {
		got := PhatHienVuotRaoCuaSo(tc.exe, tc.td)
		found := false
		for _, g := range got {
			if g.Khoa == tc.want {
				found = true
			}
		}
		if !found {
			t.Errorf("PhatHienVuotRaoCuaSo(%q, %q) thieu %q, nhan %+v", tc.exe, tc.td, tc.want, got)
		}
	}

	// Nhom 4: toan ven file bao ve + mat quyen Screen Recording
	dir := t.TempDir()
	fHosts := filepath.Join(dir, "hosts")
	fPlist := filepath.Join(dir, "vn.quanlycon.agent.plist")
	_ = os.WriteFile(fHosts, []byte("127.0.0.1 localhost\n"), 0644)
	_ = os.WriteFile(fPlist, []byte("<plist/>"), 0644)

	vr := MoiGiamSatVuotRao()
	vr.GhiNhanHashFile(fHosts)
	vr.GhiNhanHashFile(fPlist)

	// Chinh QuanLyCon ghi -> cap nhat moc -> KHONG bao nham
	_ = os.WriteFile(fHosts, []byte("127.0.0.1 localhost\n0.0.0.0 roblox.com\n"), 0644)
	vr.GhiNhanHashFile(fHosts)
	if got := vr.KiemTraToanVenFile([]string{fHosts, fPlist}); len(got) != 0 {
		t.Fatalf("chinh agent ghi file khong duoc bao nham: %+v", got)
	}

	// Ben ngoai sua hosts va xoa plist -> phat hien Nhom 4 ngay
	_ = os.WriteFile(fHosts, []byte("127.0.0.1 localhost\n# bi sua\n"), 0644)
	_ = os.Remove(fPlist)
	got4 := vr.KiemTraToanVenFile([]string{fHosts, fPlist})
	if len(got4) != 2 {
		t.Fatalf("phai phat hien 2 loi toan ven (sua hosts + xoa plist), nhan: %+v", got4)
	}

	if !laLoiQuyenScreenRecording(errors.New("screencapture trả ảnh rỗng (chưa cấp quyền Screen Recording cho QuanLyCon.app?)")) {
		t.Fatal("phai nhan dien loi mat quyen Screen Recording")
	}
	if laLoiQuyenScreenRecording(errors.New("connection refused")) {
		t.Fatal("loi mang thuong khong phai mat quyen Screen Recording")
	}
}

func TestChongFalsePositiveVoiAppVaGameBinhThuong(t *testing.T) {
	psBinhThuong := strings.Join([]string{
		"1 0 /sbin/launchd",
		"55 0 /usr/bin/sntp -sS time.apple.com",                                                                 // root daemon
		"88 0 /bin/launchctl bootout gui/502 /Library/LaunchAgents/vn.quanlycon.helper.plist",                   // root
		"200 502 /Library/Application Support/QuanLyCon/quanlycon dichvu",                                       // chinh quanlycon
		"201 502 /Applications/QuanLyCon.app/Contents/MacOS/quanlycon troly",                                    // chinh helper
		"300 502 /Applications/Google Chrome.app/Contents/MacOS/Google Chrome https://quanlycon.example.test/hoc",
		"301 502 /Applications/Roblox.app/Contents/MacOS/RobloxPlayer --play",
		"302 502 /System/Library/CoreServices/Finder.app/Contents/MacOS/Finder",
		"303 502 /System/Applications/Preview.app/Contents/MacOS/Preview /Users/con/Documents/Document Outline.pdf",
		"304 502 /System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app/Contents/MacOS/Safari",
		"305 502 /Applications/Minecraft.app/Contents/MacOS/launcher",
		"306 502 /Applications/Clash of Clans.app/Contents/MacOS/Clash of Clans",
		"307 502 /Applications/Discord.app/Contents/MacOS/Discord",
		"308 502 /Applications/Spotify.app/Contents/MacOS/Spotify",
		"309 502 /bin/echo super issue summary",            // chua "su" nhung khong phai lenh su
		"310 502 /bin/date +%Y-%m-%d",                      // chi doc ngay, khong doi gio
		"311 502 /usr/bin/defaults read com.google.Chrome", // chi doc, khong write/delete
	}, "\n")

	cb := PhatHienVuotRaoTienTrinh(PhanTichDongPS(psBinhThuong), 999)
	if len(cb) != 0 {
		t.Fatalf("app/game/lenh binh thuong KHONG duoc bao nham (false positive), nhan: %+v", cb)
	}

	for _, w := range []struct{ exe, td string }{
		{"Google Chrome", "Roblox - Google Chrome"},
		{"Google Chrome", "How to install Outline in Docs - Google Chrome"},
		{"Safari", "YouTube - Clash Royale Gameplay"},
		{"Roblox", "Roblox"},
		{"Finder", "Downloads"},
		{"Preview", "BaiTapToan7 - Outline.pdf"},
		{"System Settings", "Display"},
		{"System Settings", "Sound"},
	} {
		if got := PhatHienVuotRaoCuaSo(w.exe, w.td); len(got) != 0 {
			t.Errorf("cua so binh thuong (%q, %q) khong duoc bao nham: %+v", w.exe, w.td, got)
		}
	}
}

func TestDedupe5PhutVaChayGiamSatTrongGioChoiKhongChanAppThuong(t *testing.T) {
	vr := MoiGiamSatVuotRao()
	t0 := time.Date(2026, 12, 12, 14, 30, 0, 0, time.UTC)

	cb1 := CanhBaoVuotRao{Khoa: "nhom3:cong_cu_terminal", Nhom: 3, ChiTiet: "Mở công cụ hệ thống Terminal"}
	cb2 := CanhBaoVuotRao{Khoa: "nhom2:leo_thang_sudo", Nhom: 2, ChiTiet: "Chạy lệnh leo thang sudo"}
	cbScreen := CanhBaoVuotRao{Khoa: "nhom4:mat_quyen_chup_man_hinh", Nhom: 4, ChiTiet: "Mất quyền Screen Recording"}

	// Lan dau -> qua; trong vong 5 phut -> dedupe bo qua; sau 5 phut -> bao lai
	if got := vr.LocMoi([]CanhBaoVuotRao{cb1}, t0); len(got) != 1 {
		t.Fatalf("lan dau phai bao: %+v", got)
	}
	if got := vr.LocMoi([]CanhBaoVuotRao{cb1}, t0.Add(4*time.Minute+59*time.Second)); len(got) != 0 {
		t.Fatalf("trong 5 phut phai dedupe: %+v", got)
	}
	// Dau hieu khac -> bao ngay
	if got := vr.LocMoi([]CanhBaoVuotRao{cb2}, t0.Add(time.Minute)); len(got) != 1 {
		t.Fatalf("dau hieu khac phai bao ngay: %+v", got)
	}
	// Het 5 phut -> cb1 bao lai duoc
	if got := vr.LocMoi([]CanhBaoVuotRao{cb1}, t0.Add(5*time.Minute)); len(got) != 1 {
		t.Fatalf("sau 5 phut phai bao lai: %+v", got)
	}

	// Cooldown chup anh 5 phut + khong chup khi loi mat quyen Screen Recording
	if vr.NenChup(cbScreen, t0) {
		t.Fatal("nhom4:mat_quyen_chup_man_hinh khong nen goi chup man hinh")
	}
	if !vr.NenChup(cb1, t0) {
		t.Fatal("lan dau canh bao phai chup anh bang chung")
	}
	if vr.NenChup(cb2, t0.Add(2*time.Minute)) {
		t.Fatal("trong cooldown 5 phut khong duoc spam chup anh")
	}
	if !vr.NenChup(cb2, t0.Add(5*time.Minute)) {
		t.Fatal("het cooldown 5 phut phai chup lai duoc")
	}

	// Trong thoi gian choi (dang_choi == true): van giam sat & ghi su kien canh_bao_vuot_rao kem ngu canh "trong giờ chơi",
	// trong khi trang thai chan van mo hoan toan (KhongGioiHan == true, DangChan == false)!
	nowMs := lucVNGo(t, "2026-12-12T14:30:00")
	tn := &TacNhan{
		ban: &Ban{
			Bat:       true,
			KhoaCai:   true,
			TenMien:   []string{"roblox.com"},
			TienTrinh: []string{"robloxplayerbeta.exe"},
			QuyChoi: &QuyChoi{
				Bat: true, GiayCon: 600, NgayCong: "2026-12-12",
				DangChoi: true, HetLuc: nowMs + 600_000,
			},
		},
		gioSv:   nowMs,
		gocDH:   time.Now(),
		coGioSv: true,
		vr:      MoiGiamSatVuotRao(),
	}
	if DangChan(tn.ban, nowMs) || !TinhDanhSachChanVoiGio(tn.ban, nowMs, false, false).KhongGioiHan {
		t.Fatal("trong gio choi phai giu nguyen che do khong gioi han 100%")
	}
	tn.xuLyCanhBaoVuotRao([]CanhBaoVuotRao{cb1})
	tn.mu.Lock()
	hang := append([]SuKien{}, tn.hang...)
	tn.mu.Unlock()
	if len(hang) != 1 || hang[0].Loai != "canh_bao_vuot_rao" || !strings.Contains(hang[0].NoiDung, "trong giờ chơi") {
		t.Fatalf("trong gio choi phai ghi su kien canh_bao_vuot_rao kem ngu canh 'trong giờ chơi': %+v", hang)
	}
}

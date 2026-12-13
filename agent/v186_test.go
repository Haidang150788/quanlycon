package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// Kiem thu bao dam khi DangChan == false vi BAT KY ly do nao (bat=false du chi_cho_phep=true,
// mo_tam, giai_lao, hoac dang_choi=true), TinhDanhSachChanVoiGio KHONG BAO GIO tra URLBlocklist/URLAllowlist/hosts.
func TestMoChanMoiLyDoKhongConURLBlocklistVaAllowlist(t *testing.T) {
	now := lucVNGo(t, "2026-12-13T10:06:08")
	baseBan := func() *Ban {
		return &Ban{
			Bat:            true,
			TenMien:        []string{"roblox.com", "poki.com", "youtube.com"},
			UrlChan:        []string{"roblox.com", "poki.com", "youtube.com"},
			UrlCho:         []string{"google.com", "lms.example.edu.vn", "chrome://*", "edge://*", "file://*"},
			TienTrinh:      []string{"robloxplayerbeta.exe"},
			DongTrinhDuyet: true,
		}
	}

	// 0. Luc dang chan (09:13:11) voi chi_cho_phep -> URLBlocklist phai chua "*" va URLAllowlist co danh sach cho
	bChan := baseBan()
	dChan := TinhDanhSachChanVoiGio(bChan, now, false, false)
	if !DangChan(bChan, now) || len(dChan.UrlChrome) == 0 || len(dChan.UrlCho) == 0 {
		t.Fatalf("luc dang chan phai co URLBlocklist & URLAllowlist: %+v", dChan)
	}

	// 1. Tat chan (bat=false) NHUNG url_cho (chi_cho_phep) van con trong DB/response (dung su co 13/12 10:05:55)
	bTat := baseBan()
	bTat.Bat = false
	// 2. Mo tam 60 phut (10:06:41)
	bMoTam := baseBan()
	bMoTam.MoTamDen = now + 60*60_000
	// 3. Gio giai lao (10:00-10:30)
	bGiaiLao := baseBan()
	bGiaiLao.GiaiLao = []Khung{{Tu: "10:00", Den: "10:30"}}
	// 4. Quy phut choi dang mo (dang_choi=true)
	bChoi := baseBan()
	bChoi.QuyChoi = &QuyChoi{
		Bat: true, GiayCon: 600, NgayCong: "2026-12-13",
		DangChoi: true, HetLuc: now + 600_000,
	}

	for _, tc := range []struct {
		ten string
		b   *Ban
	}{
		{"tat_chan_van_con_chi_cho_phep", bTat},
		{"mo_tam_60p", bMoTam},
		{"gio_giai_lao", bGiaiLao},
		{"quy_choi_dang_mo", bChoi},
	} {
		if DangChan(tc.b, now) {
			t.Errorf("%s: DangChan phai la false", tc.ten)
		}
		d := TinhDanhSachChanVoiGio(tc.b, now, false, false)
		if len(d.Mien) != 0 || len(d.UrlChrome) != 0 || len(d.UrlEdge) != 0 || len(d.UrlCho) != 0 {
			t.Errorf("%s: khi mo chan khong duoc con bat ky hosts/URLBlocklist/URLAllowlist nao: %+v", tc.ten, d)
		}
		if d.DongTrinhDuyetKhac || d.CheDoLamBai {
			t.Errorf("%s: khi mo chan khong duoc dong trinh duyet phu hoac khoa lam bai: %+v", tc.ten, d)
		}
	}
}

// Tai hien dung bao nham sang 13/12/2026 08:29:41 (ZoomUpdater) + loc toan bo trinh cap nhat phan mem hop le
// trong vuotrao.go, dong thoi chong gia mao tu ~/Downloads, ~/Desktop, /tmp va giu nguyen bat truy cap /Library/LaunchAgents that!
func TestVuotRaoLocUpdatePhanMemHopLeVaChongGiaMao(t *testing.T) {
	psHopLe := strings.Join([]string{
		// Bao nham thuc te 13/12 08:29:41: ZoomUpdater trong /Applications/zoom.us.app/Contents/Library/LaunchAgents
		"401 502 /Applications/zoom.us.app/Contents/Library/LaunchAgents/ZoomUpdater.app/Contents/MacOS/ZoomUpdater --login-check",
		// GoogleUpdater / Keystone / ChromeUpdater dung thu muc chuan
		"402 502 /Users/con/Library/Application Support/Google/GoogleUpdater/133.0.6943.0/GoogleUpdater.app/Contents/MacOS/GoogleUpdater --wake --enable-logging",
		"403 502 /Library/Application Support/Google/GoogleUpdater/133.0.6943.0/GoogleUpdater.app/Contents/MacOS/GoogleUpdater --system",
		"404 502 /Users/con/Library/Google/GoogleSoftwareUpdate/GoogleSoftwareUpdate.bundle/Contents/Helpers/ksfetch -u https://tools.google.com/service/update2",
		"405 502 /Library/Google/GoogleSoftwareUpdate/GoogleSoftwareUpdate.bundle/Contents/MacOS/GoogleSoftwareUpdateDaemon",
		// Microsoft AutoUpdate (MAU) & EdgeUpdater & OneDriveStandaloneUpdater
		"406 502 /Library/Application Support/Microsoft/MAU2.0/Microsoft AutoUpdate.app/Contents/MacOS/Microsoft AutoUpdate --check",
		"407 502 /Library/Application Support/Microsoft/EdgeUpdater/apps/msedge/EdgeUpdater.app/Contents/MacOS/EdgeUpdater --wake",
		"408 502 /Applications/OneDrive.app/Contents/StandaloneUpdater.app/Contents/MacOS/OneDriveStandaloneUpdater",
		// Sparkle Autoupdate & Electron/Squirrel ShipIt
		"409 502 /Applications/Notion.app/Contents/Frameworks/Sparkle.framework/Versions/B/Autoupdate.app/Contents/MacOS/Autoupdate /Applications/Notion.app",
		"410 502 /Users/con/Library/Caches/com.example.app/org.sparkle-project.Sparkle/Launcher/abc/Autoupdate.app/Contents/MacOS/Autoupdate",
		"411 502 /Applications/Slack.app/Contents/Frameworks/Squirrel.framework/Versions/A/Resources/ShipIt",
		"412 502 /Users/con/Library/Caches/com.tinyspeck.slackmacgap.ShipIt/ShipIt com.tinyspeck.slackmacgap",
		// Adobe Updater
		"413 502 /Library/Application Support/Adobe/ARMNext/AdobeARM.app/Contents/MacOS/AdobeARM",
		// He thong macOS softwareupdated / mobileassetd / AppStoreAgent
		"414 502 /System/Library/CoreServices/Software Update.app/Contents/Resources/softwareupdated",
	}, "\n")

	cbHopLe := PhatHienVuotRaoTienTrinh(PhanTichDongPS(psHopLe), 99999)
	if len(cbHopLe) != 0 {
		t.Fatalf("cac tien trinh cap nhat phan mem hop le KHONG duoc bao vuot rao (bao nham ZoomUpdater/updater), nhan: %+v", cbHopLe)
	}

	// Chong gia mao & giu nguyen phat hien truy cap /Library/LaunchAgents, /Library/LaunchDaemons, /etc/hosts that!
	psGiaMao := strings.Join([]string{
		"501 502 /Users/con/Downloads/GoogleUpdater /Library/LaunchAgents/vn.quanlycon.helper.plist",
		"502 502 /Users/con/Desktop/ZoomUpdater /Library/LaunchDaemons/vn.quanlycon.agent.plist",
		"503 502 /bin/cat /Library/LaunchAgents/vn.quanlycon.helper.plist",
		"504 502 /usr/bin/nano \"/Library/Managed Preferences/con/com.google.Chrome.plist\"",
		"505 502 /bin/sh -c rm -f /etc/hosts # GoogleUpdater",
	}, "\n")
	cbGiaMao := PhatHienVuotRaoTienTrinh(PhanTichDongPS(psGiaMao), 99999)
	co := map[string]bool{}
	for _, x := range cbGiaMao {
		co[x.Khoa] = true
	}
	for _, want := range []string{
		"nhom1:file_bao_ve_/library/launchagents",
		"nhom1:file_bao_ve_/library/launchdaemons",
		"nhom1:file_bao_ve_/library/managed preferences",
		"nhom1:file_bao_ve_/etc/hosts",
	} {
		if !co[want] {
			t.Errorf("phai VAN phat hien truy cap duong dan bao ve that (%q), nhan: %+v", want, cbGiaMao)
		}
	}
}

// Kiem thu KhoaCai: mien cac bo cap nhat phan mem chuan hang (GoogleUpdater, GoogleSoftwareUpdate,
// Microsoft AutoUpdate, Sparkle Autoupdate, ShipIt, ZoomUpdater) nhung VAN bat file gia mao o Downloads/Desktop/tmp!
func TestKhoaCaiMienUpdatePhanMemHopLeVaBatGiaMao(t *testing.T) {
	g, k, daXin := dungBo(t)
	now := lucVNGo(t, "2026-12-13T09:00:00")
	nowTm := time.UnixMilli(now)
	b := &Ban{Bat: true, KhoaCai: true}

	// Tao file that trong thu muc tam cho cac ca gia mao (de bamFile chay that)
	tmp := t.TempDir()
	tao := func(rel string) string {
		p := filepath.Join(tmp, rel)
		if err := os.MkdirAll(filepath.Dir(p), 0755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte("bin-"+rel), 0755); err != nil {
			t.Fatal(err)
		}
		return p
	}

	// 1. Cac trinh update hop le dung thu muc chuan -> KHONG bi treo, KHONG hoi duyet!
	hopLe := []struct {
		pid  uint32
		ten  string
		path string
	}{
		{601, "GoogleUpdater", "/Users/con/Library/Application Support/Google/GoogleUpdater/133.0.6943.0/GoogleUpdater.app/Contents/MacOS/GoogleUpdater"},
		{602, "ksfetch", "/Users/con/Library/Google/GoogleSoftwareUpdate/GoogleSoftwareUpdate.bundle/Contents/Helpers/ksfetch"},
		{603, "ShipIt", "/Users/con/Library/Caches/com.tinyspeck.slackmacgap.ShipIt/ShipIt"},
		{604, "Autoupdate", "/Users/con/Library/Caches/com.example.app/org.sparkle-project.Sparkle/Launcher/1/Autoupdate.app/Contents/MacOS/Autoupdate"},
		{605, "Microsoft AutoUpdate", "/Library/Application Support/Microsoft/MAU2.0/Microsoft AutoUpdate.app/Contents/MacOS/Microsoft AutoUpdate"},
		{606, "ZoomUpdater", "/Applications/zoom.us.app/Contents/Library/LaunchAgents/ZoomUpdater.app/Contents/MacOS/ZoomUpdater"},
		{607, "EdgeUpdater", "/Users/con/Library/Application Support/Microsoft/EdgeUpdater/apps/msedge/EdgeUpdater.app/Contents/MacOS/EdgeUpdater"},
	}
	for _, h := range hopLe {
		g.ct[h.pid] = ChiTietTT{DuongDan: h.path, Phien: 1}
		g.tt = append(g.tt, TienTrinh{PID: h.pid, Cha: 1, Ten: h.ten})
	}
	k.NhipVoiGio(b, nowTm, now)
	for _, h := range hopLe {
		if g.dung[h.pid] || g.chet[h.pid] {
			t.Errorf("KhoaCai KHONG duoc treo/dong updater chuan %s (%s)", h.ten, h.path)
		}
	}
	if len(*daXin) != 0 || k.ConCho() != 0 {
		t.Fatalf("updater chuan khong duoc gui yeu cau duyet: xin=%v conCho=%d", *daXin, k.ConCho())
	}

	// 2. File gia mao ten GoogleUpdater / ZoomUpdater / ShipIt dat o Downloads / Desktop / tmp -> PHAI bi KhoaCai bat!
	fakeDownloads := tao("Users/con/Downloads/GoogleUpdater")
	fakeDesktop := tao("Users/con/Desktop/ZoomUpdater")
	fakeTmp := tao("tmp/ShipIt")

	giaMao := []struct {
		pid  uint32
		ten  string
		path string
	}{
		{701, "GoogleUpdater", fakeDownloads},
		{702, "ZoomUpdater", fakeDesktop},
		{703, "ShipIt", fakeTmp},
	}
	for _, f := range giaMao {
		g.ct[f.pid] = ChiTietTT{DuongDan: f.path, Phien: 1}
		g.tt = append(g.tt, TienTrinh{PID: f.pid, Cha: 1, Ten: f.ten})
	}
	k.NhipVoiGio(b, nowTm.Add(time.Second), now+1000)
	for _, f := range giaMao {
		if !g.dung[f.pid] {
			t.Errorf("file gia mao %s (%s) PHAI bi KhoaCai tam dung (SIGSTOP) va xin duyet!", f.ten, f.path)
		}
	}
	if len(*daXin) != 3 || k.ConCho() != 3 {
		t.Fatalf("ca 3 file gia mao phai gui yeu cau duyet: xin=%v conCho=%d", *daXin, k.ConCho())
	}
}

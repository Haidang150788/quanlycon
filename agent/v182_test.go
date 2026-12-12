package main

import (
	"reflect"
	"strings"
	"testing"
	"time"
)

func TestQuyChoiPhutNgayBangKhong(t *testing.T) {
	// ChuanHoaQuyChoi phai giu nguyen 0, va gia tri am/vuot nguong cung ve 0 (KHONG nhay ve 10).
	if q := ChuanHoaQuyChoi(QuyChoi{Bat: true, PhutNgay: 0}); q.PhutNgay != 0 {
		t.Fatalf("PhutNgay=0 bi doi thanh %d", q.PhutNgay)
	}
	if q := ChuanHoaQuyChoi(QuyChoi{Bat: true, PhutNgay: -5}); q.PhutNgay != 0 {
		t.Fatalf("PhutNgay am phai ve 0, nhan %d", q.PhutNgay)
	}

	// Bat quy voi phut_ngay = 0: lan dau + qua 7 ngay => van 0 giay.
	q0 := QuyChoi{Bat: true, PhutNgay: 0, TranPhut: 0, GiayCon: 0}
	q1, _, _ := CapNhatQuyChoi(q0, lucVNGo(t, "2026-12-11T08:00:00"), false)
	if q1.GiayCon != 0 || q1.NgayCong != "2026-12-11" {
		t.Fatalf("lan dau phut_ngay=0 sai: %+v", q1)
	}
	q7, _, _ := CapNhatQuyChoi(q1, lucVNGo(t, "2026-12-18T09:00:00"), false)
	if q7.GiayCon != 0 || q7.NgayCong != "2026-12-18" {
		t.Fatalf("qua 7 ngay phut_ngay=0 khong duoc tu cong: %+v", q7)
	}

	// Con kiem duoc 240s tu bai Toan => qua 3 ngay giu nguyen 240s, KHONG cong them 10p/ngay.
	q7.GiayCon = 240
	q10, _, _ := CapNhatQuyChoi(q7, lucVNGo(t, "2026-12-21T09:00:00"), false)
	if q10.GiayCon != 240 || q10.NgayCong != "2026-12-21" {
		t.Fatalf("phut kiem tu bai Toan phai duoc giu nguyen: %+v", q10)
	}
}

func TestTinhDanhSachChanCheDoLamBai(t *testing.T) {
	now := lucVNGo(t, "2026-12-11T20:00:00")
	b := &Ban{
		Bat:       true,
		TenMien:   []string{"roblox.com", "poki.com"},
		UrlChan:   []string{"roblox.com", "poki.com"},
		UrlCho:    []string{"google.com", "lms.example.edu.vn", "chrome://*", "file://*"},
		TienTrinh: []string{"RobloxPlayerBeta.exe"},
		CheDoLamBai: &CheDoLamBai{
			Bat:       true,
			BatLuc:    now - 10_000,
			HetHanLuc: now + 44*60*1000,
			UrlCho:    []string{"https://quanly.example.test/hoc", "https://quanly.example.test/api/hoc"},
			UrlHoc:    "https://quanly.example.test/hoc",
		},
	}

	if !DangLamBai(b, now) {
		t.Fatal("DangLamBai phai la true khi chua het han va khong dang choi")
	}

	// Ke ca khi biChan=false (gio giai lao), che_do_lam_bai van phai khoa tuyet doi chi mo /hoc!
	d := TinhDanhSachChan(b, false, false, false)
	if !d.CheDoLamBai || !d.DongTrinhDuyetKhac {
		t.Fatalf("phai bat CheDoLamBai va DongTrinhDuyetKhac: %+v", d)
	}
	if !reflect.DeepEqual(d.UrlChrome, []string{"*"}) || !reflect.DeepEqual(d.UrlEdge, []string{"*"}) {
		t.Fatalf("URLBlocklist phai la ['*'], nhan Chrome=%v Edge=%v", d.UrlChrome, d.UrlEdge)
	}
	wantAllow := []string{"https://quanly.example.test/hoc", "https://quanly.example.test/api/hoc"}
	if !reflect.DeepEqual(d.UrlCho, wantAllow) {
		t.Fatalf("URLAllowlist chi duoc chua /hoc va /api/hoc, nhan %v", d.UrlCho)
	}
	// Khong duoc chua 24 trang thuong hay chrome://*
	for _, u := range d.UrlCho {
		if strings.Contains(u, "google.com") || strings.Contains(u, "chrome://") {
			t.Fatalf("URLAllowlist lam bai khong duoc chua %q", u)
		}
	}

	// /etc/hosts phai chan cac ten mien AI + giai bai tap, nhung KHONG chan chinh server hoc
	mienSet := map[string]bool{}
	for _, m := range d.Mien {
		mienSet[m] = true
	}
	for _, mustBlock := range []string{
		"chatgpt.com", "chat.openai.com", "openai.com", "gemini.google.com",
		"aistudio.google.com", "claude.ai", "perplexity.ai", "copilot.microsoft.com",
		"poe.com", "deepseek.com", "grok.com", "photomath.com", "mathway.com",
		"symbolab.com", "wolframalpha.com", "gauthmath.com", "qanda.ai",
		"vietjack.com", "loigiaihay.com", "vndoc.com", "hoc24.vn", "olm.vn",
		"roblox.com", "poki.com",
	} {
		if !mienSet[mustBlock] {
			t.Errorf("hosts che do lam bai thieu ten mien AI/giai bai: %s", mustBlock)
		}
	}
	if mienSet["quanly.example.test"] {
		t.Fatal("hosts KHONG duoc chan chinh server /hoc")
	}

	// Qua han 45 phut (mat mang) => DangLamBai tu ve false de khong khoa vinh vien
	if DangLamBai(b, b.CheDoLamBai.HetHanLuc+1000) {
		t.Fatal("qua HetHanLuc thi DangLamBai phai tu ve false")
	}
}

func TestKhoaCaiRobloxGioThuongVaNgoaiGioThuong(t *testing.T) {
	g, k, daXin := dungBo(t)
	now := lucVNGo(t, "2026-12-11T21:00:00")
	nowTm := time.UnixMilli(now)

	// Tao file gia lap Roblox trong ~/Applications, ~/Library/Application Support/Roblox, ~/Downloads
	pApp := fileThat(t, "RobloxPlayer", "roblox-bin")
	pUpd := fileThat(t, "RobloxPlayerInstaller", "roblox-installer")
	pVpn := fileThat(t, "FreeVPN_Setup", "vpn-bin")

	// 1. Trong gio thuong (quy_choi.dang_choi == true): Roblox & installer KHONG bi KhoaCai treo (SIGSTOP)
	banChoi := &Ban{
		Bat:     true,
		KhoaCai: true,
		QuyChoi: &QuyChoi{
			Bat: true, PhutNgay: 0, GiayCon: 600,
			NgayCong: "2026-12-11", DangChoi: true, HetLuc: now + 600_000,
		},
	}
	g.ct[101] = ChiTietTT{DuongDan: pApp, Phien: 1}
	g.ct[102] = ChiTietTT{DuongDan: pUpd, Phien: 1}
	g.ct[103] = ChiTietTT{DuongDan: "/Users/con/Library/Application Support/Roblox/Versions/v1/Helper", Phien: 1}
	g.tt = append(g.tt,
		TienTrinh{PID: 101, Cha: 1, Ten: "RobloxPlayer"},
		TienTrinh{PID: 102, Cha: 101, Ten: "RobloxPlayerInstaller"},
		TienTrinh{PID: 103, Cha: 1, Ten: "Helper"},
	)
	k.NhipVoiGio(banChoi, nowTm, now)
	if g.dung[101] || g.dung[102] || g.dung[103] || len(*daXin) != 0 {
		t.Fatalf("trong gio thuong Roblox khong duoc bi KhoaCai dung/hoi: dung=%v xin=%v", g.dung, *daXin)
	}

	// Ban 17 (1.8.5): trong gio thuong, TAT HOAN TOAN KhoaCai cho MOI phan mem (khong chi Roblox)!
	g.ct[104] = ChiTietTT{DuongDan: pVpn, Phien: 1}
	g.tt = append(g.tt, TienTrinh{PID: 104, Cha: 1, Ten: "FreeVPN_Setup"})
	k.NhipVoiGio(banChoi, nowTm, now)
	if g.dung[104] || len(*daXin) != 0 {
		t.Fatalf("trong gio thuong (1.8.5+) khong duoc KhoaCai dung bat ky app nao: dung=%v xin=%v", g.dung, *daXin)
	}

	// 2. Ngoai gio thuong (dang_choi == false): DangChan=true, Roblox nam trong danh sach chan va KhoaCai bat lai ngay
	banChan := &Ban{
		Bat:       true,
		KhoaCai:   true,
		TenMien:   []string{"roblox.com", "rbxcdn.com", "robloxlabs.com"},
		UrlChan:   []string{"roblox.com", "rbxcdn.com", "robloxlabs.com"},
		TienTrinh: []string{"robloxplayerbeta.exe", "robloxplayer", "roblox"},
		QuyChoi:   &QuyChoi{Bat: true, PhutNgay: 0, GiayCon: 600, NgayCong: "2026-12-11", DangChoi: false},
	}
	g.ct[105] = ChiTietTT{DuongDan: pVpn, Phien: 1}
	g.tt = append(g.tt, TienTrinh{PID: 105, Cha: 1, Ten: "FreeVPN_Setup"})
	k.NhipVoiGio(banChan, nowTm.Add(time.Second), now+1000)
	if !g.dung[105] || len(*daXin) != 1 {
		t.Fatalf("ngoai gio thuong phan mem la phai bi KhoaCai dung ngay: dung=%v xin=%v", g.dung, *daXin)
	}
	if !DangChan(banChan, now) {
		t.Fatal("ngoai gio thuong phai DangChan=true")
	}
	dChan := TinhDanhSachChan(banChan, true, false, false)
	if len(dChan.Mien) != 3 || len(dChan.UrlChrome) != 3 {
		t.Fatalf("ngoai gio thuong phai chan du mien Roblox: %+v", dChan)
	}
}

func TestOTA182GiuNguyenHelper181KhongMatScreenRecording(t *testing.T) {
	cmp, err := SoSanhSemVer(PhienBan, "1.8.2")
	if err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.8.2 (err=%v)", PhienBan, err)
	}
	if PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBanHelper=%q, muon 1.8.1 de khong dong vao QuanLyCon.app qua OTA", PhienBanHelper)
	}
	hi := HelperInfo{HelperVersion: "1.8.1", HelperSHA256: strings.Repeat("a", 64)}
	if CanCapNhatHelper(hi, nil) {
		t.Fatal("manifest bo qua helper_app phai tra CanCapNhatHelper=false de giu nguyen Screen Recording")
	}
}


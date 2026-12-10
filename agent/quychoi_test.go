package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func lucVNGo(t *testing.T, s string) int64 {
	t.Helper()
	tm, err := time.Parse(time.RFC3339, s+"+07:00")
	if err != nil {
		t.Fatal(err)
	}
	return tm.UnixMilli()
}

func TestQuyChoiNgayVNVaCongDon(t *testing.T) {
	t2359, _ := time.Parse(time.RFC3339, "2026-12-10T16:59:59Z")
	t0000, _ := time.Parse(time.RFC3339, "2026-12-10T17:00:00Z")
	if NgayVN(t2359.UnixMilli()) != "2026-12-10" || NgayVN(t0000.UnixMilli()) != "2026-12-11" {
		t.Fatalf("NgayVN sai: %s / %s", NgayVN(t2359.UnixMilli()), NgayVN(t0000.UnixMilli()))
	}

	// Lan dau bat => cong ngay 10 phut (600s)
	q0 := QuyChoi{Bat: true, PhutNgay: 10, TranPhut: 0}
	q1, doi1, _ := CapNhatQuyChoi(q0, lucVNGo(t, "2026-12-10T08:00:00"), false)
	if !doi1 || q1.GiayCon != 600 || q1.NgayCong != "2026-12-10" {
		t.Fatalf("lan dau cong sai: %+v doi=%v", q1, doi1)
	}
	// Cung ngay khong cong dup
	qSame, doiSame, _ := CapNhatQuyChoi(q1, lucVNGo(t, "2026-12-10T23:59:59"), false)
	if doiSame || qSame.GiayCon != 600 {
		t.Fatalf("cong dup cung ngay: %+v doi=%v", qSame, doiSame)
	}
	// Qua 00:00 sang ngay 11 => +600s = 1200s
	q2, doi2, _ := CapNhatQuyChoi(q1, lucVNGo(t, "2026-12-11T00:00:01"), false)
	if !doi2 || q2.GiayCon != 1200 || q2.NgayCong != "2026-12-11" {
		t.Fatalf("qua ngay moi sai: %+v", q2)
	}
	// Bo qua 5 ngay => +3000s = 4200s (khong tran)
	q3, _, _ := CapNhatQuyChoi(q2, lucVNGo(t, "2026-12-16T09:00:00"), false)
	if q3.GiayCon != 4200 || q3.NgayCong != "2026-12-16" {
		t.Fatalf("cong don 5 ngay sai: %+v", q3)
	}
}

func TestQuyChoiTranPhutCaLucChoiVaDung(t *testing.T) {
	// Tam dung: 1500s + 2 ngay (1200s) voi tran 30p (1800s) => 1800s
	qDung := QuyChoi{Bat: true, PhutNgay: 10, TranPhut: 30, GiayCon: 1500, NgayCong: "2026-12-10"}
	rDung, _, _ := CapNhatQuyChoi(qDung, lucVNGo(t, "2026-12-12T07:00:00"), false)
	if rDung.GiayCon != 1800 || rDung.NgayCong != "2026-12-12" {
		t.Fatalf("tran tam dung sai: %+v", rDung)
	}

	// Dang choi qua nua dem: con 4p + 10p = 14p, tran 12p (720s) => het_luc = t0001 + 720s
	t0001 := lucVNGo(t, "2026-12-11T00:01:00")
	qChoi := QuyChoi{
		Bat: true, PhutNgay: 10, TranPhut: 12, GiayCon: 600,
		NgayCong: "2026-12-10", DangChoi: true, HetLuc: lucVNGo(t, "2026-12-11T00:05:00"),
	}
	rChoi, _, _ := CapNhatQuyChoi(qChoi, t0001, false)
	if !rChoi.DangChoi || GiayConLive(&rChoi, t0001) != 720 || rChoi.HetLuc != t0001+720*1000 {
		t.Fatalf("tran dang choi sai: %+v", rChoi)
	}
}

func TestQuyChoiBatDauTamDungHetGioVaMoChanToanBo(t *testing.T) {
	t0 := lucVNGo(t, "2026-12-10T15:00:00")
	b := &Ban{
		Bat:      true,
		TenMien:  []string{"roblox.com", "poki.com"},
		UrlChan:  []string{"roblox.com", "poki.com"},
		UrlCho:   []string{"google.com", "chrome://*"},
		TienTrinh: []string{"robloxplayerbeta.exe"},
		QuyChoi:  &QuyChoi{Bat: true, PhutNgay: 10, GiayCon: 600, NgayCong: "2026-12-10"},
	}

	// Truoc khi bat dau => dang chan, allowlist/blocklist/hosts/dong trinh duyet phu deu bat
	if !DangChan(b, t0) {
		t.Fatal("truoc khi bat dau phai chan")
	}
	dChan := TinhDanhSachChan(b, DangChan(b, t0), false, false)
	if len(dChan.Mien) == 0 || len(dChan.UrlCho) == 0 || !dChan.DongTrinhDuyetKhac {
		t.Fatalf("luc chan phai co danh sach chan: %+v", dChan)
	}

	// Bat dau => mo chan toan bo (bo hosts, URLBlocklist, URLAllowlist, bo dong trinh duyet phu)
	q, err := BatDauQuyChoi(*b.QuyChoi, t0, false)
	if err != nil {
		t.Fatalf("BatDauQuyChoi loi: %v", err)
	}
	b.QuyChoi = &q
	if DangChan(b, t0+1000) {
		t.Fatal("dang dung quy choi phai khong chan")
	}
	if con := ConBaoLauThiChan(b, t0+1000); con != 599*1000 {
		t.Fatalf("ConBaoLauThiChan = %d, muon 599000", con)
	}
	dMo := TinhDanhSachChan(b, DangChan(b, t0+1000), false, false)
	if len(dMo.Mien) != 0 || len(dMo.UrlChrome) != 0 || len(dMo.UrlCho) != 0 || dMo.DongTrinhDuyetKhac {
		t.Fatalf("dang choi khong gioi han phai xoa sach chan: %+v", dMo)
	}

	// Tam dung sau 125.4s => giu lai 474s, chan lai ngay
	qDung, doi := TamDungQuyChoi(*b.QuyChoi, t0+125400)
	if !doi || qDung.DangChoi || qDung.GiayCon != 474 {
		t.Fatalf("TamDungQuyChoi sai: %+v doi=%v", qDung, doi)
	}
	b.QuyChoi = &qDung
	if !DangChan(b, t0+125400) {
		t.Fatal("tam dung xong phai bat chan lai ngay")
	}

	// Choi tiep den het gio => tu chot 0 va bat chan lai
	q2, err := BatDauQuyChoi(*b.QuyChoi, t0+200000, false)
	if err != nil {
		t.Fatal(err)
	}
	qHet, doiHet, vuaHet := CapNhatQuyChoi(q2, t0+200000+474000, false)
	if !doiHet || !vuaHet || qHet.DangChoi || qHet.GiayCon != 0 {
		t.Fatalf("het gio sai: %+v doi=%v vuaHet=%v", qHet, doiHet, vuaHet)
	}
	b.QuyChoi = &qHet
	if !DangChan(b, t0+200000+474000) {
		t.Fatal("het gio phai bat chan lai")
	}
	if _, err := BatDauQuyChoi(qHet, t0+700000, false); err == nil {
		t.Fatal("het 00:00 khong duoc cho bat dau")
	}
}

func TestQuyChoiUuTienGioKhoaManHinh(t *testing.T) {
	b := &Ban{
		Bat:     true,
		GioKhoa: []Khung{{Tu: "22:00", Den: "06:00"}},
		QuyChoi: &QuyChoi{Bat: true, PhutNgay: 10, GiayCon: 600, NgayCong: "2026-12-10"},
	}
	tNgay := lucVNGo(t, "2026-12-10T21:55:00")
	tNgu := lucVNGo(t, "2026-12-10T22:05:00")
	t2200 := lucVNGo(t, "2026-12-10T22:00:00")

	if DangGioKhoa(b, tNgay) || !DangGioKhoa(b, tNgu) {
		t.Fatal("DangGioKhoa sai")
	}
	if _, err := BatDauQuyChoi(*b.QuyChoi, tNgu, DangGioKhoa(b, tNgu)); err == nil {
		t.Fatal("gio khoa man hinh khong duoc cho bat dau")
	}
	q, err := BatDauQuyChoi(*b.QuyChoi, tNgay, false)
	if err != nil {
		t.Fatal(err)
	}
	b.QuyChoi = &q
	if !DangChan(b, t2200) {
		t.Fatal("cham gio khoa phai chan ngay")
	}
	qPause, doi, _ := CapNhatQuyChoi(q, t2200, true)
	if !doi || qPause.DangChoi || qPause.GiayCon != 300 {
		t.Fatalf("cham gio khoa phai tu tam dung giu 300s: %+v", qPause)
	}
}

func TestDinhDangGiay(t *testing.T) {
	ca := map[int]string{0: "00:00", 5: "00:05", 60: "01:00", 582: "09:42", 600: "10:00", 3665: "1:01:05"}
	for s, muon := range ca {
		if got := DinhDangGiay(s); got != muon {
			t.Errorf("DinhDangGiay(%d) = %q, muon %q", s, got, muon)
		}
	}
}

func TestTacNhanQuyChoiLuuFileVaDongBoServer(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("QUANLYCON_DATA_DIR", dir)

	var hanhDongNhan []string
	sv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var body map[string]any
		_ = json.NewDecoder(r.Body).Decode(&body)
		hd, _ := body["hanh_dong"].(string)
		hanhDongNhan = append(hanhDongNhan, hd)
		now := time.Now().UnixMilli()
		q := QuyChoi{Bat: true, PhutNgay: 10, GiayCon: 600, NgayCong: NgayVN(now), CapNhatLuc: now}
		if hd == "bat_dau" {
			q.DangChoi = true
			q.HetLuc = now + 600*1000
		} else if hd == "tam_dung" {
			q.DangChoi = false
			q.GiayCon = 595
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"ok": true, "quy_choi": q, "now": now})
	}))
	defer sv.Close()

	now := time.Now().UnixMilli()
	tn := &TacNhan{
		ch:      CauHinhMay{Server: sv.URL, Token: "tok", ID: "mac-test"},
		ban:     &Ban{Now: now, Bat: true, QuyChoi: &QuyChoi{Bat: true, PhutNgay: 10, GiayCon: 600, NgayCong: NgayVN(now)}},
		gioSv:   now,
		gocDH:   time.Now(),
		coGioSv: true,
		kichNhip: make(chan struct{}, 1),
	}

	// Bat dau
	tt1, err := tn.BatDauQuyChoiLocal()
	if err != nil || !tt1.DangChoi {
		t.Fatalf("BatDauQuyChoiLocal sai: %+v err=%v", tt1, err)
	}
	// Kiem tra file quychoi.json da luu voi quyen 0600
	pFile := filepath.Join(dir, "quychoi.json")
	st, err := os.Stat(pFile)
	if err != nil {
		t.Fatalf("khong luu quychoi.json: %v", err)
	}
	if st.Mode().Perm() != 0600 {
		t.Fatalf("quyen quychoi.json = %o, muon 0600", st.Mode().Perm())
	}

	// Tam dung (hoac may ngu/khoa)
	tt2 := tn.TamDungQuyChoiLocal("Máy ngủ/khoá màn hình")
	if tt2.DangChoi || tt2.GiayCon <= 0 {
		t.Fatalf("TamDungQuyChoiLocal sai: %+v", tt2)
	}
	if len(hanhDongNhan) < 2 || hanhDongNhan[0] != "bat_dau" || hanhDongNhan[1] != "tam_dung" {
		t.Fatalf("server chua nhan dung hanh dong: %v", hanhDongNhan)
	}
}

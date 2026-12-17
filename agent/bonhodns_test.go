package main

import (
	"errors"
	"os"
	"strings"
	"testing"
	"time"
)

func doMB(fp uint64) BoNhoDNS {
	return BoNhoDNS{Pid: 1, RSS: 2 * fp * mb, Footprint: fp * mb, RAM: 8192 * mb}
}

func TestBoNhoDNSNguongBaLanLien(t *testing.T) {
	m := &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	// 450, 450 roi tut xuong => dem lai tu dau; dung bang nguong chua phai vuot.
	for i, v := range []uint64{193, 450, 450, 390, 450, 450, 400, 450, 450} {
		if _, ve := m.Nhan(doMB(v), nil, false); ve {
			t.Fatalf("lan %d (%d MB): chua du 3 lan lien ma da ve ban gon", i, v)
		}
	}
	ghi, ve := m.Nhan(doMB(450), nil, false)
	if !ve || !strings.Contains(ghi, "450 MB") || !strings.Contains(ghi, "400 MB") || !strings.Contains(ghi, "gọn") {
		t.Fatalf("lan thu 3 lien phai ve ban gon va noi ro ly do, nhan %v %q", ve, ghi)
	}
	// RSS cao ma footprint binh thuong (dung nhu may ao luc vua ghi lai hosts) thi khong tinh.
	m = &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	for i := 0; i < 10; i++ {
		if _, ve := m.Nhan(BoNhoDNS{RSS: 620 * mb, Footprint: 193 * mb, RAM: 8192 * mb}, nil, false); ve {
			t.Fatal("RSS khong duoc dung lam nguong")
		}
	}
}

func TestBoNhoDNSLoiDoKhongAnhHuong(t *testing.T) {
	m := &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	m.Nhan(doMB(450), nil, false)
	m.Nhan(doMB(450), nil, false)
	if ghi, ve := m.Nhan(BoNhoDNS{}, errors.New("hong"), false); ve || ghi == "" {
		t.Fatalf("loi do: ghi mot dong, khong lui; nhan %v %q", ve, ghi)
	}
	if ghi, ve := m.Nhan(BoNhoDNS{}, nil, false); ve || ghi != "" {
		t.Fatal("so do bang 0 cung la loi, va loi chi ghi nhat ky mot lan")
	}
	if _, ve := m.Nhan(doMB(450), nil, false); ve {
		t.Fatal("loi do chen giua thi khong con la 3 lan lien")
	}
	// Ham do no tung hoac loi: agent van song, bo loc van la danh sach day du.
	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	hostsGon.Store(false)
	tn := &TacNhan{locDangGhi: true}
	tn.doMotLan(m, func() (BoNhoDNS, error) { panic("no") })
	tn.doMotLan(m, func() (BoNhoDNS, error) { return BoNhoDNS{}, errors.New("hong") })
	if hostsGon.Load() || tn.ghiChuDNS != "" {
		t.Fatal("loi do khong duoc doi danh sach loc hay ghi chu")
	}
}

func TestBoNhoDNSNhatKyKhongDay(t *testing.T) {
	m := &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	dem := 0
	for i := 0; i < 48; i++ { // mot ngay, dao dong nho
		if ghi, _ := m.Nhan(doMB(190+uint64(i%9)), nil, false); ghi != "" {
			dem++
		}
	}
	if dem != 1 {
		t.Fatalf("mot ngay on dinh chi duoc 1 dong nhat ky, nhan %d", dem)
	}
	if ghi, _ := m.Nhan(doMB(310), nil, false); !strings.Contains(ghi, "310 MB") {
		t.Fatalf("tang hon 100 MB phai ghi, nhan %q", ghi)
	}
	if ghi, _ := m.Nhan(doMB(305), nil, false); ghi != "" {
		t.Fatal("khong ghi lai khi gan nhu cu")
	}
}

func TestBoNhoDNSNhipDo(t *testing.T) {
	m := &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	g := time.Unix(1_800_000_000, 0)
	for _, c := range []struct {
		ten   string
		nay   time.Duration
		lanDo time.Duration
		vuot  int
		muon  bool
	}{
		{"moi ghi, cho on dinh", 30 * time.Second, -time.Hour, 0, false},
		{"60 giay sau khi ghi", 61 * time.Second, -time.Hour, 0, true},
		{"vua do xong", 10 * time.Minute, 61 * time.Second, 0, false},
		{"30 phut sau", 32 * time.Minute, 61 * time.Second, 0, true},
		{"dang vuot thi do lai som", 7 * time.Minute, 61 * time.Second, 1, true},
	} {
		m.vuot = c.vuot
		if co := m.denLucDo(g.Add(c.nay), g, g.Add(c.lanDo)); co != c.muon {
			t.Errorf("%s: %v", c.ten, co)
		}
	}
}

// Ca doan duong: vuot nguong -> ve ban gon -> bo nho tut -> KHONG tu quay lai danh sach day du, ke ca khoi dong lai agent.
func TestBoNhoDNSVeGonRoiKhongNhayLai(t *testing.T) {
	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	hostsGon.Store(false)
	t.Cleanup(func() { hostsGon.Store(false) })
	now := lucVNGo(t, "2026-12-17T15:00:00")
	b := banLocXau(nil)
	tn := &TacNhan{}
	m := &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	doi, khoaCu := 0, ""
	nhip := func(fp uint64) DanhSachChan {
		d := TinhDanhSachChanVoiGio(b, now, false, false)
		if k := khoaDanhSachChan(d); k != khoaCu {
			khoaCu = k
			doi++
			tn.danhDauGhiLoc(d)
		}
		tn.doMotLan(m, func() (BoNhoDNS, error) { return doMB(fp), nil })
		return d
	}
	for i := 0; i < 3; i++ {
		if d := nhip(450); d.Loc.Nho {
			t.Fatal("chua du 3 lan ma da gon")
		}
	}
	if d := nhip(31); !d.Loc.Nho || !hostsGon.Load() {
		t.Fatal("sau 3 lan vuot phai ve ban gon")
	}
	// Bo nho thap lai, roi lai cao vi ly do khac: van dung yen o ban gon.
	for i := 0; i < 200; i++ {
		if d := nhip([]uint64{31, 500, 500, 500, 90}[i%5]); !d.Loc.Nho {
			t.Fatal("nhay lai danh sach day du")
		}
	}
	if doi != 2 {
		t.Fatalf("chi duoc ghi hosts 2 lan (day du, roi gon), nhan %d", doi)
	}
	ly, doiChieu := 0, 0
	for _, s := range tn.hang {
		if strings.Contains(s.NoiDung, "tự chuyển sang danh sách gọn") {
			ly++
		}
		if strings.Contains(s.NoiDung, "từ 450 MB còn 31 MB") {
			doiChieu++
		}
	}
	if ly != 1 || doiChieu != 1 {
		t.Fatalf("nhat ky phai co 1 dong ly do + 1 dong doi chieu, nhan %d/%d: %v", ly, doiChieu, tn.hang)
	}
	// Agent khoi dong lai cung phien ban: van gon. Phien ban khac: thu lai danh sach day du.
	if !napHostsGon() {
		t.Fatal("khoi dong lai phai nho la dang dung ban gon")
	}
	_ = ghiJSON(duongNhoGon(), nhoGon{PhienBan: "1.9.0"})
	if napHostsGon() {
		t.Fatal("phien ban moi phai duoc thu lai danh sach day du")
	}
	// Bo me tat cong tac loc => quen, file nho cung mat.
	boHostsGon()
	if _, err := os.Stat(duongNhoGon()); hostsGon.Load() || !os.IsNotExist(err) {
		t.Fatal("tat cong tac loc phai xoa trang thai ban gon")
	}
	if d := nhip(193); d.Loc.Nho {
		t.Fatal("bat lai phai dung danh sach day du")
	}
}

// Ghi chu may chi noi them phia sau, giu nguyen chuoi "Lọc web xấu ✓" ma bo me quen nhin.
func TestBoNhoDNSGhiChuMay(t *testing.T) {
	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	tn := &TacNhan{locDangGhi: true, ghiChuLoc: " · Lọc web xấu ✓"}
	tn.doMotLan(&TheoDoiBoNho{Nguong: nguongBoNhoDNS}, func() (BoNhoDNS, error) { return doMB(193), nil })
	if s := tn.ghiChuLoc + tn.ghiChuDNS; s != " · Lọc web xấu ✓ · bộ nhớ DNS 193 MB (RSS 386)" {
		t.Fatalf("ghi chu: %q", s)
	}
	tn.danhDauGhiLoc(DanhSachChan{})
	if tn.ghiChuDNS != "" {
		t.Fatal("tat loc thi bo so bo nho khoi ghi chu")
	}
}

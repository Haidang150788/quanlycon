package main

import (
	"encoding/json"
	"errors"
	"os"
	"strings"
	"testing"
	"time"
)

// moDuoc: trinh duyet co chinh sach (Chrome/Edge) va app khac (chi file hosts) co mo duoc ten mien khong.
// Luat Chrome (support.google.com/chrome/a/answer/9942583): muc khop DAI nhat thang, bang nhau thi "cho phep" thang.
func moDuoc(host string, d DanhSachChan) (chrome, app bool) {
	mien, _ := hostsVoiLoc(d, false)
	for _, m := range mien {
		if m == host {
			return false, false
		}
	}
	dai := func(ds []string) int {
		tot := -1
		for _, g := range ds {
			if g == "*" && tot < 0 {
				tot = 0
			} else if khopMienCon(host, g) && len(g) > tot {
				tot = len(g)
			}
		}
		return tot
	}
	chan_, cho := urlVoiLoc(d, d.UrlChrome)
	return dai(cho) >= dai(chan_), true
}

type mauLocXau struct {
	NguoiLon []string `json:"nguoi_lon"`
	CoBac    []string `json:"co_bac"`
	Mo       []string `json:"mo"`
}

func docMauLocXau(t *testing.T) mauLocXau {
	var m mauLocXau
	b, err := os.ReadFile("testdata/loc_xau_mau.json")
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(b, &m); err != nil {
		t.Fatal(err)
	}
	return m
}

func banLocXau(sua func(*Ban)) *Ban {
	b := &Ban{Bat: true, TenMien: []string{"facebook.com"}, UrlChan: []string{"facebook.com"}, LocXau: &LocXau{Bat: true}}
	if sua != nil {
		sua(b)
	}
	return b
}

// Yeu cau goc: chan LUON LUON — giai lao, gio choi thuong, mo tam, ca khi tat "Bat chan", lam bai, chi mo trang duoc phep.
func TestLocXauApTrongMoiTrangThai(t *testing.T) {
	now := lucVNGo(t, "2026-12-17T15:00:00")
	cacTT := map[string]func(*Ban){
		"gio chan":       nil,
		"giai lao":       func(b *Ban) { b.GiaiLao = []Khung{{Tu: "14:00", Den: "16:00"}} },
		"mo tam":         func(b *Ban) { b.MoTamDen = now + 60_000 },
		"gio choi":       func(b *Ban) { b.QuyChoi = &QuyChoi{Bat: true, DangChoi: true, HetLuc: now + 60_000} },
		"tat chan":       func(b *Ban) { b.Bat = false },
		"lam bai":        func(b *Ban) { b.CheDoLamBai = &CheDoLamBai{Bat: true, BatLuc: now, UrlHoc: "https://vi-du.win/hoc"} },
		"chi cho mo":     func(b *Ban) { b.UrlCho = []string{"google.com"} },
		"khong nen tang": func(b *Ban) { b.TenMien, b.UrlChan = nil, nil },
	}
	mau := docMauLocXau(t)
	for ten, sua := range cacTT {
		d := TinhDanhSachChanVoiGio(banLocXau(sua), now, false, false)
		if d.Loc == nil {
			t.Fatalf("%s: khong ap loc web xau", ten)
		}
		for _, m := range append(append([]string{}, mau.NguoiLon...), mau.CoBac...) {
			if c, _ := moDuoc(m, d); c {
				t.Errorf("%s: LOT %s", ten, m)
			}
		}
	}
	// Cac trang thai mo thi trang thuong phai mo duoc.
	for _, ten := range []string{"giai lao", "mo tam", "gio choi", "tat chan", "khong nen tang"} {
		d := TinhDanhSachChanVoiGio(banLocXau(cacTT[ten]), now, false, false)
		for _, m := range mau.Mo {
			if c, a := moDuoc(m, d); !c || !a {
				t.Errorf("%s: CHAN NHAM %s (chrome=%v app=%v)", ten, m, c, a)
			}
		}
	}
}

func TestLocXauTatHoacServerCuThiKhongDoiGi(t *testing.T) {
	now := lucVNGo(t, "2026-12-17T15:00:00")
	for ten, l := range map[string]*LocXau{"server cu": nil, "bo tat": {Bat: false}} {
		b := banLocXau(func(b *Ban) { b.LocXau = l })
		d := TinhDanhSachChanVoiGio(b, now, false, false)
		mien, anhXa := hostsVoiLoc(d, false)
		chan_, cho := urlVoiLoc(d, d.UrlChrome)
		if d.Loc != nil || len(mien) != 1 || anhXa != nil || len(chan_) != 1 || len(cho) != 0 {
			t.Fatalf("%s: phai y nhu 1.8.7, nhan loc=%v mien=%v url=%v", ten, d.Loc, mien, chan_)
		}
	}
	var b Ban
	if err := json.Unmarshal([]byte(`{"now":1,"bat":true}`), &b); err != nil || LocXauDangBat(&b) {
		t.Fatalf("JSON server cu phai doc duoc va khong loc: %v", err)
	}
}

func TestLocXauNgoaiLe(t *testing.T) {
	now := lucVNGo(t, "2026-12-17T15:00:00")
	b := banLocXau(func(b *Ban) {
		b.Bat = false
		b.LocXau.NgoaiLe = []string{"https://www.BET365.com/vi", "hoc-toan.bet", "vi.pornhub.com"}
	})
	d := TinhDanhSachChanVoiGio(b, now, false, false)
	for _, m := range []string{"bet365.com", "www.bet365.com", "hoc-toan.bet", "a.hoc-toan.bet", "vi.pornhub.com"} {
		if c, a := moDuoc(m, d); !c || !a {
			t.Errorf("ngoai le %s phai mo duoc (chrome=%v app=%v)", m, c, a)
		}
	}
	for _, m := range []string{"khac.bet", "pornhub.com", "www.pornhub.com"} {
		if c, _ := moDuoc(m, d); c {
			t.Errorf("%s phai van chan", m)
		}
	}
	// Ngoai le cua loc web xau khong duoc mo khoa danh sach chan thuong cua bo me.
	b = banLocXau(func(b *Ban) {
		b.UrlChan = []string{"facebook.com", "mang.bet"}
		b.LocXau.NgoaiLe = []string{"facebook.com", "mang.bet"}
	})
	d = TinhDanhSachChanVoiGio(b, now, false, false)
	for _, m := range []string{"facebook.com", "mang.bet"} {
		if c, _ := moDuoc(m, d); c {
			t.Errorf("%s bi chan o danh sach thuong, ngoai le khong duoc mo", m)
		}
	}
}

func TestLocXauThemTuServerVaGioiHanChrome(t *testing.T) {
	now := lucVNGo(t, "2026-12-17T15:00:00")
	b := banLocXau(func(b *Ban) {
		b.LocXau.Them = []string{"trang-moi-gap.com"}
		for i := 0; i < 700; i++ {
			b.UrlChan = append(b.UrlChan, "web"+strings.Repeat("a", i%50)+string(rune('a'+i%26))+".com")
		}
	})
	d := TinhDanhSachChanVoiGio(b, now, false, false)
	chan_, _ := urlVoiLoc(d, d.UrlChrome)
	if len(chan_) != toiDaURLChinhSach || chan_[0] != "facebook.com" {
		t.Fatalf("phai giu danh sach cua bo me truoc va khong qua %d muc, nhan %d", toiDaURLChinhSach, len(chan_))
	}
	if c, _ := moDuoc("sub.trang-moi-gap.com", d); c {
		t.Fatal("ten mien server bo sung phai bi chan ca ten mien con")
	}
}

func TestLocXauBingAnToan(t *testing.T) {
	goc := TinhBoLocXau(&LocXau{Bat: true})
	d := DanhSachChan{Loc: gheBing(goc, []string{"150.171.28.16", "2620:1ec:33::16"})}
	_, anhXa := hostsVoiLoc(d, false)
	if strings.Join(anhXa, "|") != "150.171.28.16 www.bing.com|2620:1ec:33::16 www.bing.com" {
		t.Fatalf("anh xa Bing sai: %v", anhXa)
	}
	if len(goc.Bing) != 0 || khoaDanhSachChan(d) == khoaDanhSachChan(DanhSachChan{Loc: goc}) {
		t.Fatal("co IP Bing thi khoa phai doi de ap lai, va khong duoc sua bo goc dung chung")
	}
	// Lam bai chan han Bing: khong duoc ghi de bang dong mo Bing.
	d.Mien = []string{"bing.com", "www.bing.com"}
	if _, anhXa := hostsVoiLoc(d, false); anhXa != nil {
		t.Fatalf("Bing dang bi chan thi khong duoc anh xa: %v", anhXa)
	}
}

func TestDanhSachXauHopLe(t *testing.T) {
	url, hosts := napDanhSachXau()
	if len(url) < 300 || len(url) > 700 || len(hosts) < 20000 || len(hosts) > 40000 {
		t.Fatalf("danh sach nhung bat thuong: url=%d hosts=%d", len(url), len(hosts))
	}
	for _, m := range hosts {
		if strings.ContainsAny(m, " \t*/:#") || !strings.Contains(m, ".") || m != strings.ToLower(m) {
			t.Fatalf("ten mien hong trong danh sach: %q", m)
		}
	}
	bd := time.Now()
	for i := 0; i < 100; i++ {
		_ = khoaDanhSachChan(TinhDanhSachChanVoiGio(banLocXau(nil), 1797490800000, false, false))
	}
	if moi := time.Since(bd) / 100; moi > 5*time.Millisecond {
		t.Fatalf("nhip moi giay ton %v, phai nho (khong tinh lai danh sach)", moi)
	}
}

func TestHostsLamHongDNS(t *testing.T) {
	loi := errors.New("het gio")
	chay := func(he, thang []error) (bool, int) {
		i, lan := 0, 0
		lay := func(ds []error) error { return ds[min(i, len(ds)-1)] }
		kq := hostsLamHongDNS(func() error { lan++; return lay(he) }, func() error { return lay(thang) }, func() { i++ }, func() bool { return i > 10 })
		return kq, lan
	}
	if kq, lan := chay([]error{nil}, []error{nil}); kq || lan != 1 {
		t.Fatal("tra duoc ngay thi giu danh sach day du")
	}
	if kq, _ := chay([]error{loi, loi, nil}, []error{nil}); kq {
		t.Fatal("cham hai nhip roi tra duoc thi khong ket luan hong")
	}
	if kq, lan := chay([]error{loi}, []error{nil}); !kq || lan != 3 {
		t.Fatal("he dieu hanh hong 3 lan ma DNS thang van song => phai ve danh sach gon")
	}
	if kq, _ := chay([]error{loi}, []error{loi}); kq {
		t.Fatal("mat mang that thi khong do loi cho file hosts")
	}
	goc := TinhBoLocXau(&LocXau{Bat: true})
	day, gon := DanhSachChan{Loc: goc}, DanhSachChan{Loc: gheGon(goc, true)}
	mien, _ := hostsVoiLoc(gon, false)
	if goc.Nho || len(mien) == 0 || len(mien) > 2*len(goc.URL) || khoaDanhSachChan(day) == khoaDanhSachChan(gon) {
		t.Fatalf("danh sach gon sai: %d ten", len(mien))
	}
}

// Ban 1.9.1: moi ten can hai nguon xac nhan. Vai ten bi 1.9.0 chan nham va vai ten xau that 1.9.0 bo lot (chon tu luc soat danh sach).
func TestDanhSachXau191(t *testing.T) {
	if cmp, err := SoSanhSemVer(PhienBan, "1.9.1"); err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.9.1", PhienBan)
	}
	d := TinhDanhSachChanVoiGio(banLocXau(func(b *Ban) { b.Bat = false }), lucVNGo(t, "2026-12-17T15:00:00"), false, false)
	for _, m := range []string{"fc2.com", "virginradio.fr", "hostiserver.com", "cruzswim.org", "treasureisland.com", "gaystarnews.com", "sexinfo101.com", "xyzprinting.com", "gamblersanonymous.org"} {
		if c, a := moDuoc(m, d); !c || !a {
			t.Errorf("chan nham %s", m)
		}
	}
	for _, m := range []string{"betpawa.co.ke", "pin-up.world", "wsop.com", "vavada.com", "nudeopal.com", "boyfriendnuts.com", "parimatch.ru"} {
		if c, a := moDuoc(m, d); c || a {
			t.Errorf("lot %s", m)
		}
	}
}

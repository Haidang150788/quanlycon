package main

import (
	"reflect"
	"testing"
)

// Che do "gio hoc chi mo trang trong danh sach" (09/12/2026): server gui url_cho => Chrome/Edge chan "*" + URLAllowlist.
func TestChiChoPhep(t *testing.T) {
	b := &Ban{TenMien: []string{"poki.com"}, UrlChan: []string{"poki.com"}, UrlCho: []string{"lms.truong.edu.vn", "google.com"}}
	d := TinhDanhSachChan(b, true, false, false)
	if !reflect.DeepEqual(d.UrlChrome, []string{"poki.com", "*"}) || !reflect.DeepEqual(d.UrlEdge, []string{"poki.com", "*"}) {
		t.Fatalf("phai chan them *: Chrome %v Edge %v", d.UrlChrome, d.UrlEdge)
	}
	if !reflect.DeepEqual(d.UrlCho, b.UrlCho) {
		t.Fatalf("URLAllowlist sai: %v", d.UrlCho)
	}
	if !d.DongTrinhDuyetKhac {
		t.Fatal("che do chi_cho_phep phai dong trinh duyet khong quan ly (Safari/Firefox/Brave/Arc...)")
	}
	if !reflect.DeepEqual(d.Mien, b.TenMien) {
		t.Fatalf("hosts giu nguyen danh sach game: %v", d.Mien)
	}
	// Ngoai gio chan: khong chan gi, khong cho gi
	if d := TinhDanhSachChan(b, false, false, false); len(d.UrlChrome)+len(d.UrlCho) != 0 {
		t.Fatalf("ngoai gio chan phai rong: %+v", d)
	}
	// Tat che do => nhu cu
	b.UrlCho = nil
	if d := TinhDanhSachChan(b, true, false, false); !reflect.DeepEqual(d.UrlChrome, []string{"poki.com"}) || d.UrlCho != nil {
		t.Fatalf("tat che do phai nhu cu: %+v", d)
	}
}

// Bat che do giua gio chan => dong trinh duyet mot lan (tab game dang mo cung bi dong).
func TestBatChiChoDongTrinhDuyet(t *testing.T) {
	truoc := danhSachTheoDoi(&Ban{TenMien: []string{"poki.com"}})
	nay := danhSachTheoDoi(&Ban{TenMien: []string{"poki.com"}, UrlCho: []string{"google.com"}})
	if len(mienMoiThem(truoc, nay)) == 0 {
		t.Fatal("bat che do chi cho phep phai tinh la them chan moi")
	}
}

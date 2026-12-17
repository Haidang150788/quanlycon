//go:build darwin

package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
	"testing"
	"time"
)

func banGioChoi(now int64) *Ban {
	return banLocXau(func(b *Ban) { b.QuyChoi = &QuyChoi{Bat: true, DangChoi: true, HetLuc: now + 60_000} })
}

func TestV190ChinhSachTrinhDuyetGioChoi(t *testing.T) {
	now := lucVNGo(t, "2026-12-17T15:00:00")
	d := TinhDanhSachChanVoiGio(banGioChoi(now), now, false, false)
	for _, td := range dsTrinhDuyetMac {
		p := chinhSachChoTrinhDuyet(td, d, []string{"ext"})
		if p.ChongLach || !p.TatDoH || !p.TimAnToan || len(p.UrlBlocklist) < 300 || len(p.ExtForcelist) != 0 {
			t.Fatalf("%s gio choi: chi duoc giu loc web xau, nhan %+v", td.bundleID, p)
		}
		if p.epBing() != (td.bundleID == "com.microsoft.edgemac") {
			t.Fatalf("%s: ForceBingSafeSearch chi danh cho Edge", td.bundleID)
		}
		xml, err := taoPlistChinhSach(p)
		if err != nil {
			t.Fatal(err)
		}
		if s := string(xml); !strings.Contains(s, "ForceGoogleSafeSearch") || strings.Contains(s, td.anDanhKey) {
			t.Fatalf("%s: plist gio choi sai", td.bundleID)
		}
	}
}

// Di qua CFPreferences that (nhu Chrome doc) tren mot domain gia: bat loc -> gio choi -> tat loc, khong sot khoa nao.
func TestV190CFPrefsBatVaTatSach(t *testing.T) {
	domain := fmt.Sprintf("vn.quanlycon.thu190.%d", time.Now().UnixNano())
	t.Cleanup(func() {
		_ = exec.Command("/usr/bin/defaults", "delete", domain).Run()
		home, _ := os.UserHomeDir()
		_ = os.Remove(home + "/Library/Preferences/" + domain + ".plist")
	})
	edge := trinhDuyetMac{bundleID: domain, anDanhKey: "InPrivateModeAvailability"}
	now := lucVNGo(t, "2026-12-17T15:00:00")
	ghi := func(b *Ban) {
		d := TinhDanhSachChanVoiGio(b, now, false, false)
		if err := ghiChinhSachCFPrefs(domain, chinhSachChoTrinhDuyet(edge, d, nil), false); err != nil {
			t.Fatal(err)
		}
	}
	ghi(banLocXau(nil))
	if v, ok := docCFPrefBoolMac(domain, "ForceGoogleSafeSearch"); !ok || !v {
		t.Fatal("gio chan: thieu ForceGoogleSafeSearch")
	}
	if v, ok := docCFPrefSoMac(domain, "ForceBingSafeSearch"); !ok || v != 2 {
		t.Fatal("gio chan: thieu ForceBingSafeSearch=2")
	}
	ghi(banGioChoi(now))
	if ds, ok := docCFPrefMangMac(domain, "URLBlocklist"); !ok || len(ds) < 300 {
		t.Fatalf("gio choi: URLBlocklist phai con danh sach xau, nhan %d", len(ds))
	}
	if v, _ := docCFPrefChuoiMac(domain, "DnsOverHttpsMode"); v != "off" {
		t.Fatal("gio choi: phai tat DoH, khong thi file hosts mat tac dung")
	}
	if docCFPrefTonTaiMac(domain, "InPrivateModeAvailability") || docCFPrefTonTaiMac(domain, "URLAllowlist") {
		t.Fatal("gio choi: con sot gioi han khac")
	}
	b := banGioChoi(now)
	b.LocXau.Bat = false
	ghi(b)
	for _, k := range khoaQuanLyTrinhDuyet {
		if docCFPrefTonTaiMac(domain, k) {
			t.Fatalf("tat loc trong gio choi phai sach moi khoa, con sot %s", k)
		}
	}
}

func TestV190HostsTraVeNhuCu(t *testing.T) {
	goc := "##\n# Host Database\n127.0.0.1\tlocalhost\n::1             localhost\n"
	now := lucVNGo(t, "2026-12-17T15:00:00")
	d := TinhDanhSachChanVoiGio(banGioChoi(now), now, false, false)
	d.Loc = gheBing(d.Loc, []string{"150.171.28.16"})
	mien, anhXa := hostsVoiLoc(d, false)
	co := noiDungHostsMac(goc, mien, anhXa...)
	for _, dong := range []string{"\n0.0.0.0 pornhub.com\n", "\n:: www.pornhub.com\n", "\n0.0.0.0 8xbet.com\n", "\n150.171.28.16 www.bing.com\n"} {
		if !strings.Contains(co, dong) {
			t.Fatalf("hosts thieu dong %q", strings.TrimSpace(dong))
		}
	}
	if noiDungHostsMac(co, mien, anhXa...) != co {
		t.Fatal("ghi lai lan hai phai y nguyen (khong ghi file, khong flush DNS thua)")
	}
	if noiDungHostsMac(co, nil) != goc {
		t.Fatal("go loc phai tra file hosts dung nhu cu")
	}
	t.Logf("hosts: %d ten, %d byte", len(mien), len(co))
}

func TestV190PhienBanVaGiuNguyenHelper181(t *testing.T) {
	if cmp, err := SoSanhSemVer(PhienBan, "1.9.0"); err != nil || cmp < 0 || PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBan=%q PhienBanHelper=%q (err=%v)", PhienBan, PhienBanHelper, err)
	}
}

//go:build darwin

package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"testing"
	"time"
)

// Ca kiem that tren macOS: tai hien dung loi con khong vao duoc LMS sau khi thoat che_do_lam_bai.
// Google Chrome doc chinh sach bang CFPreferencesAppSynchronize + CFPreferencesCopyAppValue.
// Khi ghi plist bang plutil + os.Rename, cfprefsd giu cache cu URLBlocklist=["*"] trong RAM
// ke ca sau khi file tren dia da sua va chay `defaults read` — Chrome van doc thay "*" tu cfprefsd!
func TestChinhSachChromeKhongBiKetCacheCfprefsd(t *testing.T) {
	home, err := os.UserHomeDir()
	if err != nil {
		t.Fatal(err)
	}
	bundleID := fmt.Sprintf("vn.quanlycon.testpolicy.%d.%d", os.Getpid(), time.Now().UnixNano())
	plistPath := filepath.Join(home, "Library", "Preferences", bundleID+".plist")
	t.Cleanup(func() {
		_ = exec.Command("/usr/bin/defaults", "delete", bundleID).Run()
		_ = os.Remove(plistPath)
	})

	// Buoc 1: Vao che_do_lam_bai -> URLBlocklist=["*"], URLAllowlist=[.../hoc]
	if err := ghiChinhSachVaoFile(plistPath, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: []string{"https://quanly.example.test/hoc", "https://quanly.example.test/api/hoc"},
		UrlBlocklist: []string{"*"},
	}); err != nil {
		t.Fatalf("buoc 1 ghi chinh sach lam bai loi: %v", err)
	}
	blk1, okBlk1 := docCFPrefMangMac(bundleID, "URLBlocklist")
	allow1, okAllow1 := docCFPrefMangMac(bundleID, "URLAllowlist")
	if !okBlk1 || !reflect.DeepEqual(blk1, []string{"*"}) {
		t.Fatalf("buoc 1 CFPreferences phai co URLBlocklist=['*'], nhan ok=%v val=%v", okBlk1, blk1)
	}
	if !okAllow1 || !reflect.DeepEqual(allow1, []string{"https://quanly.example.test/hoc", "https://quanly.example.test/api/hoc"}) {
		t.Fatalf("buoc 1 CFPreferences phai co URLAllowlist /hoc, nhan ok=%v val=%v", okAllow1, allow1)
	}

	// Buoc 2: Thoat che_do_lam_bai ve chan thuong (chi_cho_phep=false) -> LMS phai mo duoc!
	if err := ghiChinhSachVaoFile(plistPath, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: nil,
		UrlBlocklist: []string{"facebook.com", "roblox.com"},
	}); err != nil {
		t.Fatalf("buoc 2 ghi chinh sach chan thuong loi: %v", err)
	}
	blk2, okBlk2 := docCFPrefMangMac(bundleID, "URLBlocklist")
	if !okBlk2 || !reflect.DeepEqual(blk2, []string{"facebook.com", "roblox.com"}) {
		t.Fatalf("LOI KET CACHE CFPREFSD: sau khi thoat lam bai, CFPreferences van tra URLBlocklist cu ok=%v val=%v", okBlk2, blk2)
	}
	if allow2, okAllow2 := docCFPrefMangMac(bundleID, "URLAllowlist"); okAllow2 {
		t.Fatalf("LOI KET CACHE CFPREFSD: sau khi thoat lam bai, URLAllowlist phai bi xoa nhung CFPreferences van tra %v", allow2)
	}

	// Buoc 3: Bat quy choi (mo chan hoan toan) -> khong con URLBlocklist lan URLAllowlist
	if err := ghiChinhSachVaoFile(plistPath, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: nil,
		UrlBlocklist: nil,
	}); err != nil {
		t.Fatalf("buoc 3 mo chan loi: %v", err)
	}
	if blk3, okBlk3 := docCFPrefMangMac(bundleID, "URLBlocklist"); okBlk3 {
		t.Fatalf("LOI KET CACHE CFPREFSD: sau khi mo chan, URLBlocklist van con %v", blk3)
	}
	if allow3, okAllow3 := docCFPrefMangMac(bundleID, "URLAllowlist"); okAllow3 {
		t.Fatalf("LOI KET CACHE CFPREFSD: sau khi mo chan, URLAllowlist van con %v", allow3)
	}
	if doh, okDoh := docCFPrefChuoiMac(bundleID, "DnsOverHttpsMode"); !okDoh || doh != "off" {
		t.Fatalf("DnsOverHttpsMode phai giu 'off', nhan ok=%v val=%q", okDoh, doh)
	}

	// Buoc 4: Xoa khoa quan ly (boChinhSach / chong ghi de) cung phai cap nhat ngay qua cfprefsd
	daXoa, err := xoaKhoaQuanLyTrongFile(plistPath)
	if err != nil || !daXoa {
		t.Fatalf("xoaKhoaQuanLyTrongFile loi=%v daXoa=%v", err, daXoa)
	}
	if doh4, okDoh4 := docCFPrefChuoiMac(bundleID, "DnsOverHttpsMode"); okDoh4 {
		t.Fatalf("sau xoaKhoaQuanLyTrongFile, DnsOverHttpsMode khong duoc con trong cfprefsd: %q", doh4)
	}
}

func TestManagedPrefsKhongBoSotUserKhiManHinhKhoa(t *testing.T) {
	mpRoot := t.TempDir()
	childDir := filepath.Join(mpRoot, "hocsinh")
	if err := os.MkdirAll(childDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(childDir, "com.google.Chrome.plist"), []byte("x"), 0644); err != nil {
		t.Fatal(err)
	}
	otherDir := filepath.Join(mpRoot, "khach")
	if err := os.MkdirAll(otherDir, 0755); err != nil {
		t.Fatal(err)
	}

	gotLocked := dsNguoiDungManagedPrefs(mpRoot, "", "com.google.Chrome")
	if !reflect.DeepEqual(gotLocked, []string{"hocsinh"}) {
		t.Fatalf("khi man hinh khoa phai cap nhat user da co plist cu: got=%v, want=[hocsinh]", gotLocked)
	}

	gotSwitched := dsNguoiDungManagedPrefs(mpRoot, "phuhuynh", "com.google.Chrome")
	if !reflect.DeepEqual(gotSwitched, []string{"hocsinh", "phuhuynh"}) {
		t.Fatalf("khi doi user phai cap nhat ca user cu lan console user: got=%v, want=[hocsinh phuhuynh]", gotSwitched)
	}

	gotLogin := dsNguoiDungManagedPrefs(mpRoot, "loginwindow", "com.google.Chrome")
	if !reflect.DeepEqual(gotLogin, []string{"hocsinh"}) {
		t.Fatalf("loginwindow khong duoc them vao Managed Preferences: got=%v", gotLogin)
	}
}

func TestLenhLamMoiCfprefsdDungSIGTERMVaChamFile(t *testing.T) {
	bin, args := lenhLamMoiCfprefsd()
	if bin != "/usr/bin/killall" || !reflect.DeepEqual(args, []string{"cfprefsd"}) {
		t.Fatalf("lenh lam moi cfprefsd phai dung SIGTERM (/usr/bin/killall cfprefsd, KHONG dung -HUP): got %q %v", bin, args)
	}

	p := filepath.Join(t.TempDir(), "com.google.Chrome.plist")
	if err := os.WriteFile(p, []byte("test"), 0644); err != nil {
		t.Fatal(err)
	}
	cu := time.Now().Add(-5 * time.Minute)
	if err := os.Chtimes(p, cu, cu); err != nil {
		t.Fatal(err)
	}
	chamFileManagedPrefs([]string{p})
	st, err := os.Stat(p)
	if err != nil {
		t.Fatal(err)
	}
	if !st.ModTime().After(cu.Add(time.Minute)) {
		t.Fatalf("chamFileManagedPrefs phai cap nhat mtime de Chrome FilePathWatcher reload: cu=%v moi=%v", cu, st.ModTime())
	}
}

func TestOTA184GiuNguyenHelper181(t *testing.T) {
	cmp, err := SoSanhSemVer(PhienBan, "1.8.4")
	if err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.8.4 (err=%v)", PhienBan, err)
	}
	if PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBanHelper=%q, muon 1.8.1 de khong dong vao QuanLyCon.app va giu nguyen Screen Recording", PhienBanHelper)
	}
}

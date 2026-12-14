//go:build darwin

package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"time"
)

// Kiem chung THAT tren macOS qua CoreFoundation (CFPreferencesAppSynchronize + CFPreferencesCopyAppValue):
// 1. Tai hien loi goc cua v1.8.5: sau khi file plist bi sua ngoai user cfprefsd + `killall cfprefsd`,
//    tien trinh dang chay (Chrome) VAN doc thay URLBlocklist=["*"] tu cache in-process!
// 2. Sau khi goi `dongBoCfprefsdChoDomain(bundleID)` (giong `lamMoiCfprefsd` goi `launchctl asuser <uid> defaults write/delete`),
//    tien trinh dang chay LAP TUC xa cache in-process va doc ra ok=false (mo chan hoan toan, khong con "*")!
func TestV186XaCacheInProcessCfprefsdChoChromeDangChay(t *testing.T) {
	home, err := os.UserHomeDir()
	if err != nil {
		t.Fatal(err)
	}
	bundleID := fmt.Sprintf("vn.quanlycon.v186sync.%d.%d", os.Getpid(), time.Now().UnixNano())
	plistPath := filepath.Join(home, "Library", "Preferences", bundleID+".plist")
	t.Cleanup(func() {
		_ = exec.Command("/usr/bin/defaults", "delete", bundleID).Run()
		_ = os.Remove(plistPath)
	})

	// Buoc 1: Mo phong Chrome dang mo voi che do chi_cho_phep (URLBlocklist=["*"] + URLAllowlist=[26 trang])
	if err := ghiChinhSachVaoFile(plistPath, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: []string{"google.com", "lms.example.edu.vn"},
		UrlBlocklist: []string{"roblox.com", "*"},
	}); err != nil {
		t.Fatalf("buoc 1 ghi chinh sach loi: %v", err)
	}
	if blk, ok := docCFPrefMangMac(bundleID, "URLBlocklist"); !ok || !reflect.DeepEqual(blk, []string{"roblox.com", "*"}) {
		t.Fatalf("buoc 1 chua nap duoc URLBlocklist: ok=%v val=%v", ok, blk)
	}

	// Buoc 2: Sua file ngoai user cfprefsd (mo phong root sua /Library/Managed Preferences/<user>/) + killall cfprefsd
	if out, err := exec.Command("/usr/bin/plutil", "-remove", "URLBlocklist", plistPath).CombinedOutput(); err != nil {
		t.Fatalf("plutil -remove URLBlocklist loi: %v %s", err, out)
	}
	if out, err := exec.Command("/usr/bin/plutil", "-remove", "URLAllowlist", plistPath).CombinedOutput(); err != nil {
		t.Fatalf("plutil -remove URLAllowlist loi: %v %s", err, out)
	}
	_ = exec.Command("/usr/bin/killall", "cfprefsd").Run()
	time.Sleep(250 * time.Millisecond)

	// Xac nhan: chi killall cfprefsd chua du xa cache in-process cua tien trinh dang chay
	if blkStale, okStale := docCFPrefMangMac(bundleID, "URLBlocklist"); !okStale || len(blkStale) == 0 {
		t.Logf("luu y: OS nay tu xa cache sau killall (ok=%v val=%v)", okStale, blkStale)
	}

	// Buoc 3: Goi dongBoCfprefsdChoDomain(bundleID) -> PHAI lap tuc xoa sach cache in-process!
	if err := dongBoCfprefsdChoDomain(bundleID); err != nil {
		t.Fatalf("dongBoCfprefsdChoDomain loi: %v", err)
	}
	if blk, ok := docCFPrefMangMac(bundleID, "URLBlocklist"); ok {
		t.Fatalf("SAU dongBoCfprefsdChoDomain, tien trinh dang chay VAN doc thay URLBlocklist=%v!", blk)
	}
	if allow, ok := docCFPrefMangMac(bundleID, "URLAllowlist"); ok {
		t.Fatalf("SAU dongBoCfprefsdChoDomain, tien trinh dang chay VAN doc thay URLAllowlist=%v!", allow)
	}
	if docCFPrefTonTaiMac(bundleID, khoaDongBoPolicyMac) {
		t.Fatalf("khoa tam %s khong duoc sot lai sau dong bo", khoaDongBoPolicyMac)
	}
}

// Kiem chung da tai khoan (Admin + Con): du chi co `hocsinh` o /dev/console va `admin` chua tung co file
// trong /Library/Managed Preferences/, dsNguoiDungHeThongVaManagedPrefs VAN phai bao gom ca `admin` lan `hocsinh`!
func TestV186ManagedPrefsBaoGomTatCaUserAdminVaCon(t *testing.T) {
	usersRoot := t.TempDir()
	mpRoot := t.TempDir()

	for _, dir := range []string{"admin", "hocsinh", "Shared", "Guest", ".hidden"} {
		if err := os.MkdirAll(filepath.Join(usersRoot, dir), 0755); err != nil {
			t.Fatal(err)
		}
	}
	// Chi hocsinh tung co plist trong Managed Preferences; admin chua co
	if err := os.MkdirAll(filepath.Join(mpRoot, "hocsinh"), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(mpRoot, "hocsinh", "com.google.Chrome.plist"), []byte("x"), 0644); err != nil {
		t.Fatal(err)
	}

	got := dsNguoiDungHeThongVaManagedPrefs(usersRoot, mpRoot, "hocsinh", "com.google.Chrome")
	want := []string{"admin", "hocsinh"}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("dsNguoiDungHeThongVaManagedPrefs=%v, muon %v (phai gom ca Admin lan Con, bo Shared/Guest/.hidden)", got, want)
	}
}

// Kiem chung donFileTriggerManagedPrefs: xoa sach URLBlocklist=["*"] & URLAllowlist cu tu ban <=1.8.5,
// giu lai khoa rieng (neu co), dam bao plist hop le 0644 va chamFileManagedPrefs luon tang mtime nghiem ngat.
func TestV186DonFileTriggerManagedPrefsVaByHost(t *testing.T) {
	dir := t.TempDir()
	mpPlist := filepath.Join(dir, "Managed Preferences", "hocsinh", "com.google.Chrome.plist")
	if err := os.MkdirAll(filepath.Dir(mpPlist), 0755); err != nil {
		t.Fatal(err)
	}

	// Mo phong file cu cua v1.8.5 con sot URLBlocklist=["*"] va URLAllowlist
	if err := ghiChinhSachVaoFile(mpPlist, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: []string{"google.com"},
		UrlBlocklist: []string{"*"},
	}); err != nil {
		t.Fatal(err)
	}
	daXoa, err := donFileTriggerManagedPrefs(mpPlist)
	if err != nil || !daXoa {
		t.Fatalf("donFileTriggerManagedPrefs phai xoa sach khoa cu: daXoa=%v err=%v", daXoa, err)
	}
	raw, err := os.ReadFile(mpPlist)
	if err != nil {
		t.Fatal(err)
	}
	m := kiemTraPlutil(t, raw)
	for _, k := range khoaQuanLyTrinhDuyet {
		if _, ok := m[k]; ok {
			t.Fatalf("file trigger Managed Preferences van con khoa %q sau donFileTriggerManagedPrefs!", k)
		}
	}

	// chamFileManagedPrefs phai luon tang mtime ke ca khi mtime hien tai dang o tuong lai gan
	tuongLai := time.Now().Add(2 * time.Second)
	if err := os.Chtimes(mpPlist, tuongLai, tuongLai); err != nil {
		t.Fatal(err)
	}
	chamFileManagedPrefs([]string{mpPlist})
	st, err := os.Stat(mpPlist)
	if err != nil {
		t.Fatal(err)
	}
	if !st.ModTime().After(tuongLai) {
		t.Fatalf("chamFileManagedPrefs phai luon tang mtime nghiem ngat: truoc=%v sau=%v", tuongLai, st.ModTime())
	}

	// Kiem tra xoaKhoaChanByHost don sach file ByHost/com.google.Chrome.<UUID>.plist
	fakeHome := filepath.Join(dir, "Users", "hocsinh")
	byHostPlist := filepath.Join(fakeHome, "Library", "Preferences", "ByHost", "com.google.Chrome.1234-ABCD.plist")
	if err := ghiChinhSachVaoFile(byHostPlist, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlBlocklist: []string{"*"},
	}); err != nil {
		t.Fatal(err)
	}
	if !xoaKhoaChanByHost(fakeHome, "com.google.Chrome") {
		t.Fatal("xoaKhoaChanByHost phai phat hien va xoa khoa URLBlocklist trong ByHost/")
	}
	rawBH, _ := os.ReadFile(byHostPlist)
	mBH := kiemTraPlutil(t, rawBH)
	if _, ok := mBH["URLBlocklist"]; ok {
		t.Fatalf("ByHost plist van con URLBlocklist sau khi don: %v", mBH)
	}
}

func TestV186LenhDongBoCfprefsdAsUserVaOTA186GiuHelper181(t *testing.T) {
	cmds := lenhDongBoCfprefsdAsUser(502, "com.google.Chrome", "12345")
	want := [][]string{
		{"/bin/launchctl", "asuser", "502", "/usr/bin/sudo", "-n", "-u", "#502", "-H", "/usr/bin/defaults", "write", "com.google.Chrome", khoaDongBoPolicyMac, "-string", "12345"},
		{"/bin/launchctl", "asuser", "502", "/usr/bin/sudo", "-n", "-u", "#502", "-H", "/usr/bin/defaults", "delete", "com.google.Chrome", khoaDongBoPolicyMac},
	}
	if !reflect.DeepEqual(cmds, want) {
		t.Fatalf("lenhDongBoCfprefsdAsUser=%v, muon %v", cmds, want)
	}

	if cmp, err := SoSanhSemVer(PhienBan, "1.8.6"); err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.8.6 (err=%v)", PhienBan, err)
	}
	if PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBanHelper=%q, muon 1.8.1 de khong dong QuanLyCon.app va giu nguyen Screen Recording", PhienBanHelper)
	}
	hi := HelperInfo{HelperVersion: "1.8.1", HelperSHA256: strings.Repeat("c", 64)}
	if CanCapNhatHelper(hi, nil) {
		t.Fatal("manifest bo qua helper_app phai tra CanCapNhatHelper=false de giu nguyen Screen Recording")
	}
}

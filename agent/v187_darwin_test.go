//go:build darwin

package main

import (
	"bufio"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"syscall"
	"testing"
	"time"
)

// Helper mode cho test da tien trinh: mo phong Google Chrome dang chay san
// goi CFPreferencesAppSynchronize + CFPreferencesCopyAppValue lien tuc qua stdin/stdout.
func TestV187HelperDocCFPrefs(t *testing.T) {
	bundle := os.Getenv("QLC_TEST_CFPREFS_BUNDLE")
	if bundle == "" {
		return
	}
	sc := bufio.NewScanner(os.Stdin)
	for sc.Scan() {
		key := strings.TrimSpace(sc.Text())
		if key == "QUIT" {
			return
		}
		if arr, ok := docCFPrefMangMac(bundle, key); ok {
			fmt.Printf("ARR:%s\n", strings.Join(arr, ","))
		} else if s, ok := docCFPrefChuoiMac(bundle, key); ok {
			fmt.Printf("STR:%s\n", s)
		} else if docCFPrefTonTaiMac(bundle, key) {
			fmt.Printf("EXISTS\n")
		} else {
			fmt.Printf("NONE\n")
		}
	}
}

// 1. Kiem chung lenhDongBoCfprefsdAsUser PHAI ha quyen xuong dung UID nguoi dung (sudo -n -u #<uid> -H),
// KHONG duoc chay /usr/bin/defaults voi UID 0 (root) ben trong `launchctl asuser` (loi goc cua v1.8.6).
func TestV187LenhDongBoCfprefsdAsUserPhaiHaQuyenDungUID(t *testing.T) {
	cmds := lenhDongBoCfprefsdAsUser(502, "com.google.Chrome", "tok123")
	want := [][]string{
		{"/bin/launchctl", "asuser", "502", "/usr/bin/sudo", "-n", "-u", "#502", "-H", "/usr/bin/defaults", "write", "com.google.Chrome", khoaDongBoPolicyMac, "-string", "tok123"},
		{"/bin/launchctl", "asuser", "502", "/usr/bin/sudo", "-n", "-u", "#502", "-H", "/usr/bin/defaults", "delete", "com.google.Chrome", khoaDongBoPolicyMac},
	}
	if !reflect.DeepEqual(cmds, want) {
		t.Fatalf("lenhDongBoCfprefsdAsUser phai dung sudo -n -u #<uid> -H de ha quyen ve dung user cfprefsd:\ngot =%v\nwant=%v", cmds, want)
	}
}

// 2. Kiem chung THAT bang macOS kqueue (EVFILT_VNODE — dung co cua Chromium file_path_watcher_kqueue.cc):
// kichHoatTriggerManagedPrefs phai:
//   - Ghi in-place giu nguyen inode (KHONG tao NOTE_DELETE/NOTE_RENAME lam rach watch)
//   - Phat dong thoi ca NOTE_WRITE lan NOTE_ATTRIB tren kqueue
//   - Tang nghiem ngat st_mtime de AsyncPolicyLoader::LastModificationTime() nhan ra ngay
//   - Bao dam thu muc cha 0755 (Standard user mo duoc O_EVTONLY) va file plist 0644 hop le KHONG chua bat ky khoa chinh sach Chrome nao.
func TestV187TriggerManagedPrefsGhiInPlaceKichKQueueVaDonKhoaCu(t *testing.T) {
	root := t.TempDir()
	mpDir := filepath.Join(root, "Managed Preferences", "hocsinh")
	if err := os.MkdirAll(mpDir, 0700); err != nil {
		t.Fatal(err)
	}
	mpPlist := filepath.Join(mpDir, "com.google.Chrome.plist")

	// Mo phong file cu tu <=1.8.5 con sot URLBlocklist=["*"]
	if err := ghiChinhSachVaoFile(mpPlist, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: []string{"google.com"},
		UrlBlocklist: []string{"*"},
	}); err != nil {
		t.Fatal(err)
	}
	// Goi lan 1 de don sach khoa cu va dat trang thai on dinh (nhu luc Chrome vua khoi dong)
	daXoaCu, err := kichHoatTriggerManagedPrefs(mpPlist)
	if err != nil {
		t.Fatalf("lan 1 kichHoatTriggerManagedPrefs loi: %v", err)
	}
	if !daXoaCu {
		t.Fatalf("lan 1 phai phat hien va xoa khoa cu URLBlocklist/URLAllowlist trong Managed Preferences")
	}

	// Kiem tra quyen thu muc cha 0755 & file 0644
	if stDir, err := os.Stat(mpDir); err != nil || stDir.Mode().Perm() != 0755 {
		t.Fatalf("thu muc Managed Preferences/<user> phai la 0755 de Standard user mo O_EVTONLY, nhan %v (err=%v)", stDir.Mode().Perm(), err)
	}
	stBefore, err := os.Stat(mpPlist)
	if err != nil {
		t.Fatal(err)
	}
	inoBefore := stBefore.Sys().(*syscall.Stat_t).Ino
	mtimeBefore := stBefore.ModTime()

	// Mo kqueue EVFILT_VNODE voi dung tap co cua Chromium file_path_watcher_kqueue.cc
	kq, err := syscall.Kqueue()
	if err != nil {
		t.Fatalf("kqueue: %v", err)
	}
	defer syscall.Close(kq)
	const oEvtonly = 0x8000
	fd, err := syscall.Open(mpPlist, oEvtonly, 0)
	if err != nil {
		t.Fatalf("open O_EVTONLY: %v", err)
	}
	defer syscall.Close(fd)

	watchEv := syscall.Kevent_t{
		Ident:  uint64(fd),
		Filter: syscall.EVFILT_VNODE,
		Flags:  syscall.EV_ADD | syscall.EV_CLEAR,
		Fflags: syscall.NOTE_DELETE | syscall.NOTE_WRITE | syscall.NOTE_ATTRIB | syscall.NOTE_RENAME | syscall.NOTE_REVOKE | syscall.NOTE_EXTEND,
	}
	if _, err := syscall.Kevent(kq, []syscall.Kevent_t{watchEv}, nil, nil); err != nil {
		t.Fatalf("kevent register: %v", err)
	}

	// Goi kichHoatTriggerManagedPrefs lan 2 (mo phong luc go chan khi Chrome dang mo!)
	daXoaLan2, err := kichHoatTriggerManagedPrefs(mpPlist)
	if err != nil {
		t.Fatalf("lan 2 kichHoatTriggerManagedPrefs loi: %v", err)
	}
	if daXoaLan2 {
		t.Fatalf("lan 2 file trigger da sach tu truoc, khong duoc bao daXoaCu=true")
	}

	outEv := make([]syscall.Kevent_t, 4)
	ts := syscall.NsecToTimespec(int64(time.Second))
	n, err := syscall.Kevent(kq, nil, outEv, &ts)
	if err != nil || n == 0 {
		t.Fatalf("kqueue KHONG nhan duoc su kien nao sau kichHoatTriggerManagedPrefs (n=%d err=%v)", n, err)
	}
	var gotFlags uint32
	for i := 0; i < n; i++ {
		gotFlags |= outEv[i].Fflags
	}
	if gotFlags&syscall.NOTE_WRITE == 0 {
		t.Fatalf("kqueue PHAI nhan NOTE_WRITE (ghi in-place, khong chi Chtimes): gotFlags=0x%x", gotFlags)
	}
	if gotFlags&(syscall.NOTE_DELETE|syscall.NOTE_RENAME) != 0 {
		t.Fatalf("kichHoatTriggerManagedPrefs phai ghi in-place giu inode (khong rename/delete): gotFlags=0x%x", gotFlags)
	}

	stAfter, err := os.Stat(mpPlist)
	if err != nil {
		t.Fatal(err)
	}
	inoAfter := stAfter.Sys().(*syscall.Stat_t).Ino
	if inoAfter != inoBefore {
		t.Fatalf("inode cua file trigger bi doi (%d -> %d), Chrome kqueue co the mat watch", inoBefore, inoAfter)
	}
	if !stAfter.ModTime().After(mtimeBefore) {
		t.Fatalf("mtime cua file trigger PHAI tang nghiem ngat: before=%v after=%v", mtimeBefore, stAfter.ModTime())
	}

	raw, err := os.ReadFile(mpPlist)
	if err != nil {
		t.Fatal(err)
	}
	m := kiemTraPlutil(t, raw)
	for _, k := range khoaQuanLyTrinhDuyet {
		if _, ok := m[k]; ok {
			t.Fatalf("file trigger Managed Preferences khong duoc chua khoa chinh sach %q: %v", k, m)
		}
	}
	if _, ok := m[khoaTriggerManagedPrefs]; !ok {
		t.Fatalf("file trigger phai chua khoa %q de kich hoat NOTE_WRITE: %v", khoaTriggerManagedPrefs, m)
	}
}

// 3. Kiem chung DA TIEN TRINH THAT qua CoreFoundation (khong killall cfprefsd):
// Tien trinh con mo phong Chrome dang chay san doc CFPreferencesAppSynchronize + CFPreferencesCopyAppValue.
// Ghi chan -> go chan -> chan lai -> go chan bang ghiChinhSachCFPrefs native:
// Tien trinh con PHAI thay ket qua moi NGAY LAP TUC ma KHONG can khoi dong lai va KHONG killall cfprefsd!
func TestV187NativeCFPrefsDaTienTrinhKhongCanKillallCfprefsd(t *testing.T) {
	home, err := os.UserHomeDir()
	if err != nil {
		t.Fatal(err)
	}
	bundleID := fmt.Sprintf("vn.quanlycon.v187native.%d.%d", os.Getpid(), time.Now().UnixNano())
	plistPath := filepath.Join(home, "Library", "Preferences", bundleID+".plist")
	t.Cleanup(func() {
		_ = exec.Command("/usr/bin/defaults", "delete", bundleID).Run()
		_ = os.Remove(plistPath)
	})

	// Ghi san 1 khoa khong lien quan de kiem chung khong bi ghi de mat
	if out, err := exec.Command("/usr/bin/defaults", "write", bundleID, "UnrelatedUserPref", "-string", "giu-nguyen").CombinedOutput(); err != nil {
		t.Fatalf("defaults write UnrelatedUserPref: %v %s", err, out)
	}

	// Khoi chay tien trinh con doc CFPreferences (mo phong Chrome dang chay)
	cmd := exec.Command(os.Args[0], "-test.run=^TestV187HelperDocCFPrefs$")
	cmd.Env = append(os.Environ(), "QLC_TEST_CFPREFS_BUNDLE="+bundleID)
	stdin, err := cmd.StdinPipe()
	if err != nil {
		t.Fatal(err)
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		_, _ = fmt.Fprintln(stdin, "QUIT")
		_ = stdin.Close()
		_ = cmd.Wait()
	}()
	rd := bufio.NewReader(stdout)
	hoi := func(key string) string {
		t.Helper()
		if _, err := fmt.Fprintln(stdin, key); err != nil {
			t.Fatalf("gui key %s loi: %v", key, err)
		}
		line, err := rd.ReadString('\n')
		if err != nil {
			t.Fatalf("doc ket qua %s loi: %v", key, err)
		}
		return strings.TrimSpace(line)
	}

	// Vong 1: Bat chan (chi_cho_phep: URLBlocklist=["*"], URLAllowlist=[...])
	if err := ghiChinhSachCFPrefs(bundleID, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: []string{"google.com", "lms.example.edu.vn"},
		UrlBlocklist: []string{"roblox.com", "*"},
	}, false); err != nil {
		t.Fatalf("vong 1 ghiChinhSachCFPrefs loi: %v", err)
	}
	if got := hoi("URLBlocklist"); got != "ARR:roblox.com,*" {
		t.Fatalf("vong 1 tien trinh con phai doc thay URLBlocklist, nhan %q", got)
	}
	if got := hoi("URLAllowlist"); got != "ARR:google.com,lms.example.edu.vn" {
		t.Fatalf("vong 1 tien trinh con phai doc thay URLAllowlist, nhan %q", got)
	}
	if got := hoi("DnsOverHttpsMode"); got != "STR:off" {
		t.Fatalf("vong 1 DnsOverHttpsMode phai la off, nhan %q", got)
	}

	// Vong 2: Go chan (mo tam / tat chan) — KHONG killall cfprefsd, KHONG restart tien trinh con!
	if err := ghiChinhSachCFPrefs(bundleID, chinhSachTrinhDuyet{
		AnDanhKey:    "IncognitoModeAvailability",
		ChongLach:    true,
		UrlAllowlist: nil,
		UrlBlocklist: nil,
	}, false); err != nil {
		t.Fatalf("vong 2 ghiChinhSachCFPrefs (go chan) loi: %v", err)
	}
	if got := hoi("URLBlocklist"); got != "NONE" {
		t.Fatalf("vong 2 tien trinh con VAN bi ket URLBlocklist=%q sau khi go chan!", got)
	}
	if got := hoi("URLAllowlist"); got != "NONE" {
		t.Fatalf("vong 2 tien trinh con VAN bi ket URLAllowlist=%q sau khi go chan!", got)
	}
	if got := hoi("DnsOverHttpsMode"); got != "STR:off" {
		t.Fatalf("vong 2 DnsOverHttpsMode van phai la off khi mo tam, nhan %q", got)
	}

	// Vong 3: Gio choi khong gioi han (ChongLach=false) -> xoa het 9 khoa nhung giu UnrelatedUserPref
	if err := ghiChinhSachCFPrefs(bundleID, chinhSachTrinhDuyet{
		AnDanhKey: "IncognitoModeAvailability",
		ChongLach: false,
	}, false); err != nil {
		t.Fatalf("vong 3 ghiChinhSachCFPrefs (gio choi) loi: %v", err)
	}
	for _, k := range khoaQuanLyTrinhDuyet {
		if got := hoi(k); got != "NONE" {
			t.Fatalf("vong 3 gio choi khong duoc con khoa %s, nhan %q", k, got)
		}
	}
	if got := hoi("UnrelatedUserPref"); got != "STR:giu-nguyen" {
		t.Fatalf("khoa khong lien quan phai duoc giu nguyen, nhan %q", got)
	}
}

func TestV187PhienBanVaGiuNguyenHelper181(t *testing.T) {
	if cmp, err := SoSanhSemVer(PhienBan, "1.8.7"); err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.8.7 (err=%v)", PhienBan, err)
	}
	if PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBanHelper=%q, muon 1.8.1 de giu nguyen QuanLyCon.app va Screen Recording", PhienBanHelper)
	}
}

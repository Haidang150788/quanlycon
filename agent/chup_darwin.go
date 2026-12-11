//go:build darwin

package main

// Ban 4 + tro ly GUI tren macOS:
//   - CoreGraphics CGWindowListCopyWindowInfo: doc ung dung + tieu de cua so dang o tren cung (chi can quyen Screen Recording)
//   - IOKit IOHIDSystem HIDIdleTime: dem so giay khong cham chuot/ban phim
//   - /usr/sbin/screencapture -x -t jpg: chup man hinh im lang, thu nho 1600px JPEG chat luong 60
//   - login.framework SACLockScreenImmediate: khoa man hinh ngay lap tuc trong phien GUI
//   - Tro ly LaunchAgent (`quanlycon troly`): lang nghe Unix socket /tmp/quanlycon-gui-<uid>.sock (chmod 0600 + kiem LOCAL_PEERCRED chi nhan tu root hoac chinh user do).

/*
#cgo LDFLAGS: -framework CoreGraphics -framework CoreFoundation -framework IOKit
#include <CoreGraphics/CoreGraphics.h>
#include <CoreFoundation/CoreFoundation.h>
#include <IOKit/IOKitLib.h>
#include <dlfcn.h>
#include <stdint.h>
#include <string.h>

static int docCuaSoTrenCungMac(char *ownerBuf, int ownerCap, char *titleBuf, int titleCap) {
	ownerBuf[0] = '\0';
	titleBuf[0] = '\0';
	CFArrayRef list = CGWindowListCopyWindowInfo(
		kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements,
		kCGNullWindowID);
	if (!list) return 0;
	CFIndex n = CFArrayGetCount(list);
	int found = 0;
	for (CFIndex i = 0; i < n; i++) {
		CFDictionaryRef d = (CFDictionaryRef)CFArrayGetValueAtIndex(list, i);
		if (!d) continue;
		CFNumberRef layerNum = (CFNumberRef)CFDictionaryGetValue(d, kCGWindowLayer);
		int layer = -1;
		if (!layerNum || !CFNumberGetValue(layerNum, kCFNumberIntType, &layer) || layer != 0) {
			continue;
		}
		CFStringRef owner = (CFStringRef)CFDictionaryGetValue(d, kCGWindowOwnerName);
		if (!owner) continue;
		char tmpOwner[256];
		if (!CFStringGetCString(owner, tmpOwner, sizeof(tmpOwner), kCFStringEncodingUTF8)) continue;
		if (strcmp(tmpOwner, "Window Server") == 0 ||
			strcmp(tmpOwner, "Dock") == 0 ||
			strcmp(tmpOwner, "Control Center") == 0 ||
			strcmp(tmpOwner, "Notification Center") == 0 ||
			strcmp(tmpOwner, "SystemUIServer") == 0 ||
			strcmp(tmpOwner, "QuanLyCon") == 0 ||
			strcmp(tmpOwner, "Quản lý học tập") == 0) {
			continue;
		}
		strncpy(ownerBuf, tmpOwner, (size_t)ownerCap - 1);
		ownerBuf[ownerCap - 1] = '\0';
		CFStringRef title = (CFStringRef)CFDictionaryGetValue(d, kCGWindowName);
		if (title) {
			CFStringGetCString(title, titleBuf, titleCap, kCFStringEncodingUTF8);
		}
		found = 1;
		break;
	}
	CFRelease(list);
	return found;
}

static long long docGiayRanhMac(void) {
	io_service_t svc = IOServiceGetMatchingService(0, IOServiceMatching("IOHIDSystem"));
	if (!svc) return 0;
	CFTypeRef prop = IORegistryEntryCreateCFProperty(svc, CFSTR("HIDIdleTime"), kCFAllocatorDefault, 0);
	IOObjectRelease(svc);
	if (!prop) return 0;
	int64_t ns = 0;
	if (CFGetTypeID(prop) == CFNumberGetTypeID()) {
		CFNumberGetValue((CFNumberRef)prop, kCFNumberSInt64Type, &ns);
	} else if (CFGetTypeID(prop) == CFDataGetTypeID() && CFDataGetLength((CFDataRef)prop) >= (CFIndex)sizeof(int64_t)) {
		CFDataGetBytes((CFDataRef)prop, CFRangeMake(0, sizeof(int64_t)), (UInt8 *)&ns);
	}
	CFRelease(prop);
	if (ns < 0) return 0;
	return (long long)(ns / 1000000000LL);
}

static int goiKhoaManHinhMac(void) {
	void *h = dlopen("/System/Library/PrivateFrameworks/login.framework/Versions/Current/login", RTLD_LAZY);
	if (!h) return 0;
	void (*fn)(void) = (void (*)(void))dlsym(h, "SACLockScreenImmediate");
	if (!fn) {
		dlclose(h);
		return 0;
	}
	fn();
	dlclose(h);
	return 1;
}
*/
import "C"

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"image"
	"image/jpeg"
	"io"
	"net"
	"os"
	"os/exec"
	"strings"
	"time"

	"golang.org/x/sys/unix"
)

func cuaSoDangDungMac() (exe, tieuDe string) {
	var o [256]C.char
	var t [1024]C.char
	if C.docCuaSoTrenCungMac(&o[0], 256, &t[0], 1024) == 0 {
		return "", ""
	}
	return C.GoString(&o[0]), C.GoString(&t[0])
}

func giayRanhMac() int {
	return int(C.docGiayRanhMac())
}

func khoaManHinhTrucTiep() error {
	if C.goiKhoaManHinhMac() != 0 {
		return nil
	}
	if out, err := exec.Command("/usr/bin/pmset", "displaysleepnow").CombinedOutput(); err != nil {
		return fmt.Errorf("không khoá được màn hình: %v %s", err, strings.TrimSpace(string(out)))
	}
	return nil
}

func chupManHinhMac() (image.Image, error) {
	f, err := os.CreateTemp("", "qlc-scr-*.jpg")
	if err != nil {
		return nil, err
	}
	tmp := f.Name()
	f.Close()
	defer os.Remove(tmp)

	out, err := exec.Command("/usr/sbin/screencapture", "-x", "-t", "jpg", tmp).CombinedOutput()
	if err != nil {
		return nil, fmt.Errorf("screencapture: %v %s", err, strings.TrimSpace(string(out)))
	}
	raw, err := os.ReadFile(tmp)
	if err != nil {
		return nil, err
	}
	if len(raw) == 0 {
		return nil, fmt.Errorf("screencapture trả ảnh rỗng (chưa cấp quyền Screen Recording cho QuanLyCon.app?)")
	}
	return jpeg.Decode(bytes.NewReader(raw))
}

func nhinTrucTiepMac(coAnh bool) ([]byte, error) {
	exe, td := cuaSoDangDungMac()
	var out bytes.Buffer
	b, _ := json.Marshal(NhinThay{Exe: exe, TieuDe: td, Ranh: giayRanhMac()})
	out.Write(b)
	out.WriteByte('\n')
	if !coAnh {
		return out.Bytes(), nil
	}
	img, err := chupManHinhMac()
	if err != nil {
		return nil, err
	}
	if err := jpeg.Encode(&out, thuNho(img, 1600), &jpeg.Options{Quality: 60}); err != nil {
		return nil, err
	}
	return out.Bytes(), nil
}

func chayNhin(coAnh bool) error {
	raw, err := nhinTrucTiepMac(coAnh)
	if err != nil {
		return err
	}
	_, err = os.Stdout.Write(raw)
	return err
}

// ---------- IPC LaunchDaemon (root) <-> LaunchAgent (GUI session) ----------

func duongSocketTroLy(uid uint32) string {
	if v := os.Getenv("QUANLYCON_GUI_SOCK"); v != "" {
		return v
	}
	return fmt.Sprintf("/tmp/quanlycon-gui-%d.sock", uid)
}

func duongSocketDaemon() string {
	if v := os.Getenv("QUANLYCON_DAEMON_SOCK"); v != "" {
		return v
	}
	return "/tmp/quanlycon-daemon.sock"
}

func kiemQuyenKetNoiUnix(c *net.UnixConn) bool {
	raw, err := c.SyscallConn()
	if err != nil {
		return false
	}
	ok := false
	myUID := uint32(os.Getuid())
	_ = raw.Control(func(fd uintptr) {
		cred, err := unix.GetsockoptXucred(int(fd), unix.SOL_LOCAL, unix.LOCAL_PEERCRED)
		if err == nil && (cred.Uid == 0 || cred.Uid == myUID) {
			ok = true
		}
	})
	return ok
}

// Kiem LOCAL_PEERCRED cho socket cua LaunchDaemon: chi nhan ket noi tu root, chinh minh,
// hoac tai khoan dang ngoi man hinh (console user dang chay QuanLyCon.app).
func kiemQuyenKetNoiDaemonUnix(c *net.UnixConn) bool {
	raw, err := c.SyscallConn()
	if err != nil {
		return false
	}
	ok := false
	myUID := uint32(os.Getuid())
	_, consoleUID := nguoiDungManHinh()
	_ = raw.Control(func(fd uintptr) {
		cred, err := unix.GetsockoptXucred(int(fd), unix.SOL_LOCAL, unix.LOCAL_PEERCRED)
		if err == nil && (cred.Uid == 0 || cred.Uid == myUID || (consoleUID > 0 && cred.Uid == consoleUID)) {
			ok = true
		}
	})
	return ok
}

func (t *TacNhan) moSocketDaemon(dung <-chan struct{}) {
	go func() {
		if err := t.chaySocketDaemonTai(duongSocketDaemon(), dung); err != nil {
			t.suKien("loi", "Không mở được socket quỹ chơi: "+err.Error())
		}
	}()
}

func (t *TacNhan) chaySocketDaemonTai(sockPath string, dung <-chan struct{}) error {
	_ = os.Remove(sockPath)
	ln, err := net.Listen("unix", sockPath)
	if err != nil {
		return err
	}
	// Khi chay duoi root: cho phep user man hinh mo ket noi (quyen that su duoc kiem chat bang LOCAL_PEERCRED).
	if os.Geteuid() == 0 {
		_ = os.Chmod(sockPath, 0666)
	} else {
		_ = os.Chmod(sockPath, 0600)
	}
	defer func() {
		ln.Close()
		_ = os.Remove(sockPath)
	}()

	go func() {
		<-dung
		ln.Close()
	}()

	for {
		conn, err := ln.Accept()
		if err != nil {
			select {
			case <-dung:
				return nil
			default:
				return err
			}
		}
		go func(c net.Conn) {
			defer c.Close()
			_ = c.SetDeadline(time.Now().Add(10 * time.Second))
			uc, ok := c.(*net.UnixConn)
			if !ok || !kiemQuyenKetNoiDaemonUnix(uc) {
				return
			}
			dong, err := bufio.NewReader(io.LimitReader(c, 4096)).ReadString('\n')
			if err != nil && len(dong) == 0 {
				return
			}
			kq, err := t.xuLyLenhDaemon(strings.TrimSpace(dong))
			if err != nil {
				_, _ = fmt.Fprintf(c, "LOI: %v\n", err)
				return
			}
			_, _ = c.Write(kq)
		}(conn)
	}
}

func xuLyLenhTroLyMac(lenh string) ([]byte, error) {
	switch {
	case lenh == "nhin":
		return nhinTrucTiepMac(false)
	case lenh == "nhin anh":
		return nhinTrucTiepMac(true)
	case lenh == "khoa":
		if err := khoaManHinhTrucTiep(); err != nil {
			return nil, err
		}
		return []byte("OK\n"), nil
	case strings.HasPrefix(lenh, "bao "):
		var p struct {
			TieuDe  string `json:"tieu_de"`
			NoiDung string `json:"noi_dung"`
		}
		if err := json.Unmarshal([]byte(strings.TrimPrefix(lenh, "bao ")), &p); err != nil {
			return nil, err
		}
		hienThongBaoMac(p.TieuDe, p.NoiDung)
		return []byte("OK\n"), nil
	default:
		return nil, fmt.Errorf("lệnh không hợp lệ: %q", lenh)
	}
}

func chayTroLy(dung <-chan struct{}) error {
	return chayTroLyCoHUD(dung)
}

func chayTroLyTai(sockPath string, dung <-chan struct{}, xuLy func(string) ([]byte, error)) error {
	_ = os.Remove(sockPath)
	ln, err := net.Listen("unix", sockPath)
	if err != nil {
		return err
	}
	_ = os.Chmod(sockPath, 0600)
	defer func() {
		ln.Close()
		_ = os.Remove(sockPath)
	}()

	go func() {
		<-dung
		ln.Close()
	}()

	for {
		conn, err := ln.Accept()
		if err != nil {
			select {
			case <-dung:
				return nil
			default:
				return err
			}
		}
		go func(c net.Conn) {
			defer c.Close()
			_ = c.SetDeadline(time.Now().Add(30 * time.Second))
			uc, ok := c.(*net.UnixConn)
			if !ok || !kiemQuyenKetNoiUnix(uc) {
				return
			}
			dong, err := bufio.NewReader(io.LimitReader(c, 8192)).ReadString('\n')
			if err != nil && len(dong) == 0 {
				return
			}
			kq, err := xuLy(strings.TrimSpace(dong))
			if err != nil {
				_, _ = fmt.Fprintf(c, "LOI: %v\n", err)
				return
			}
			_, _ = c.Write(kq)
		}(conn)
	}
}

func guiLenhTroLy(sockPath, lenh string, gioiHan time.Duration) ([]byte, error) {
	conn, err := net.DialTimeout("unix", sockPath, gioiHan)
	if err != nil {
		return nil, err
	}
	defer conn.Close()
	_ = conn.SetDeadline(time.Now().Add(gioiHan))
	if _, err := conn.Write([]byte(lenh + "\n")); err != nil {
		return nil, err
	}
	if uc, ok := conn.(*net.UnixConn); ok {
		_ = uc.CloseWrite()
	}
	raw, err := io.ReadAll(io.LimitReader(conn, 8<<20))
	if err != nil {
		return nil, err
	}
	if bytes.HasPrefix(raw, []byte("LOI: ")) {
		return nil, fmt.Errorf("%s", strings.TrimSpace(string(raw[5:])))
	}
	return raw, nil
}

func chayTrongPhien(lenh string, gioiHan time.Duration) ([]byte, error) {
	if os.Geteuid() == 0 {
		_, uid := nguoiDungManHinh()
		if uid == 0 {
			return nil, fmt.Errorf("không có ai đang đăng nhập màn hình")
		}
		return guiLenhTroLy(duongSocketTroLy(uid), lenh, gioiHan)
	}
	return nhinTrucTiepMac(strings.HasSuffix(lenh, " anh"))
}

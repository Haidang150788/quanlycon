//go:build darwin

package main

// Ban 3 — khoa cai / chay phan mem la tren macOS (dung libproc).
// Tren macOS, tai khoan Standard KHONG ghi duoc vao /System, /usr, /Library, /Applications.
// Phan mem con tu tai ve (~/Downloads, ~/Desktop, ~/Applications, /tmp, /Volumes...) se bi tam dung (SIGSTOP),
// bam SHA-256, gui len server de bo me duyet tren dien thoai. Dong y => SIGCONT; tu choi / het han => SIGKILL.

/*
#include <libproc.h>
#include <stdlib.h>
#include <string.h>
#include <pwd.h>
#include <grp.h>

static int lietKePidMac(int *buf, int capBytes) {
	return proc_listallpids(buf, capBytes);
}

static int thongTinPidMac(int pid, int *ppid, unsigned int *uid, char *pathBuf, int pathCap, char *nameBuf, int nameCap) {
	struct proc_bsdinfo bi;
	int r = proc_pidinfo(pid, PROC_PIDTBSDINFO, 0, &bi, sizeof(bi));
	if (r <= 0) return 0;
	*ppid = (int)bi.pbi_ppid;
	*uid = bi.pbi_uid;
	const char *nm = bi.pbi_name[0] ? bi.pbi_name : bi.pbi_comm;
	strncpy(nameBuf, nm, (size_t)nameCap - 1);
	nameBuf[nameCap - 1] = '\0';
	int n = proc_pidpath(pid, pathBuf, (uint32_t)pathCap);
	if (n <= 0) pathBuf[0] = '\0';
	return 1;
}

static int laAdminUidMac(unsigned int uid) {
	if (uid == 0) return 1;
	struct passwd *pw = getpwuid(uid);
	if (!pw) return 0;
	struct group *gr = getgrnam("admin");
	if (!gr) return 0;
	if (pw->pw_gid == gr->gr_gid) return 1;
	for (char **m = gr->gr_mem; m && *m; m++) {
		if (strcmp(*m, pw->pw_name) == 0) return 1;
	}
	return 0;
}
*/
import "C"

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"
)

type thongTinTTMac struct {
	PID      uint32
	Cha      uint32
	UID      uint32
	Ten      string
	DuongDan string
}

func lietKeTienTrinhMac() []thongTinTTMac {
	n := int(C.lietKePidMac(nil, 0))
	if n <= 0 {
		return nil
	}
	pids := make([]C.int, n+64)
	got := int(C.lietKePidMac(&pids[0], C.int(len(pids)*int(unsafe.Sizeof(C.int(0))))))
	if got <= 0 {
		return nil
	}
	if got > len(pids) {
		got = len(pids)
	}
	var ds []thongTinTTMac
	var ppid C.int
	var uid C.uint
	var pbuf [4096]C.char
	var nbuf [256]C.char
	for i := 0; i < got; i++ {
		pid := int(pids[i])
		if pid <= 0 {
			continue
		}
		if C.thongTinPidMac(C.int(pid), &ppid, &uid, &pbuf[0], 4096, &nbuf[0], 256) == 0 {
			continue
		}
		ds = append(ds, thongTinTTMac{
			PID:      uint32(pid),
			Cha:      uint32(ppid),
			UID:      uint32(uid),
			Ten:      C.GoString(&nbuf[0]),
			DuongDan: C.GoString(&pbuf[0]),
		})
	}
	return ds
}

type ntDarwin struct{}

func nenTangThat() NenTang {
	if os.Geteuid() != 0 {
		return nil // chi bat khoa cai khi chay daemon root
	}
	return ntDarwin{}
}

func (ntDarwin) QuetTienTrinh() []TienTrinh {
	dsMac := lietKeTienTrinhMac()
	ds := make([]TienTrinh, 0, len(dsMac))
	for _, t := range dsMac {
		ds = append(ds, TienTrinh{PID: t.PID, Cha: t.Cha, Ten: t.Ten})
	}
	return ds
}

func (ntDarwin) ChiTiet(pid uint32) (ChiTietTT, error) {
	var ppid C.int
	var uid C.uint
	var pbuf [4096]C.char
	var nbuf [256]C.char
	if C.thongTinPidMac(C.int(pid), &ppid, &uid, &pbuf[0], 4096, &nbuf[0], 256) == 0 {
		return ChiTietTT{}, fmt.Errorf("không đọc được tiến trình %d", pid)
	}
	return ChiTietTT{
		DuongDan:  C.GoString(&pbuf[0]),
		Phien:     uint32(uid),
		NangQuyen: C.laAdminUidMac(uid) != 0,
	}, nil
}

func (ntDarwin) TamDung(pid uint32) error { return syscall.Kill(int(pid), syscall.SIGSTOP) }
func (ntDarwin) TiepTuc(pid uint32) error { return syscall.Kill(int(pid), syscall.SIGCONT) }
func (ntDarwin) Giet(pid uint32) error    { return syscall.Kill(int(pid), syscall.SIGKILL) }
func (ntDarwin) PhienManHinh() uint32 {
	_, uid := nguoiDungManHinh()
	return uid
}
func (ntDarwin) Bao(tieuDe, noiDung string) { baoNguoiDung(tieuDe, noiDung) }

// Cac thu muc he thong va /Applications (chi Admin/root ghi duoc tren macOS).
func thuMucHeThong() []string {
	return []string{
		"/system/",
		"/usr/",
		"/bin/",
		"/sbin/",
		"/library/",
		"/applications/",
		"/opt/homebrew/",
		"/private/var/db/",
	}
}

// Quet cac app co san trong ~/Applications/*.app va ~/Library/Application Support/*/ cua moi tai khoan
// luc lan dau bat KhoaCai, de app hoc tap da cai san chay binh thuong.
func quetNenApp() []string {
	var ds []string
	users, err := os.ReadDir("/Users")
	if err != nil {
		return nil
	}
	for _, u := range users {
		ten := strings.ToLower(u.Name())
		if !u.IsDir() || ten == "shared" || strings.HasPrefix(ten, ".") {
			continue
		}
		home := filepath.Join("/Users", u.Name())
		if apps, err := os.ReadDir(filepath.Join(home, "Applications")); err == nil {
			for _, a := range apps {
				if a.IsDir() && strings.HasSuffix(strings.ToLower(a.Name()), ".app") {
					ds = append(ds, strings.ToLower(filepath.Join(home, "Applications", a.Name()))+"/")
				}
			}
		}
		if sup, err := os.ReadDir(filepath.Join(home, "Library", "Application Support")); err == nil {
			for _, d := range sup {
				if !d.IsDir() || strings.HasPrefix(d.Name(), ".") {
					continue
				}
				ds = append(ds, strings.ToLower(filepath.Join(home, "Library", "Application Support", d.Name()))+"/")
			}
		}
	}
	return ds
}

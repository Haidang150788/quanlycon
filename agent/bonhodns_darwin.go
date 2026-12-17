//go:build darwin

package main

/*
#include <libproc.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/sysctl.h>

static int timPidDichVuDNS(void) {
	const char *duong = "/usr/sbin/mDNSResponder";
	pid_t ds[8192];
	int n = proc_listallpids(ds, sizeof(ds));
	char buf[PROC_PIDPATHINFO_MAXSIZE];
	for (int i = 0; i < n && i < 8192; i++) {
		if (ds[i] > 0 && proc_pidpath(ds[i], buf, sizeof(buf)) > 0 && strcmp(buf, duong) == 0) return ds[i];
	}
	return 0;
}

static int boNhoPid(int pid, unsigned long long *rss, unsigned long long *footprint) {
	struct rusage_info_v4 r;
	memset(&r, 0, sizeof(r));
	if (proc_pid_rusage(pid, RUSAGE_INFO_V4, (rusage_info_t *)&r) != 0) return 0;
	*rss = r.ri_resident_size;
	*footprint = r.ri_phys_footprint;
	return 1;
}

static unsigned long long ramMay(void) {
	unsigned long long v = 0;
	size_t n = sizeof(v);
	return sysctlbyname("hw.memsize", &v, &n, NULL, 0) == 0 ? v : 0;
}
*/
import "C"

import "fmt"

func boNhoTienTrinh(pid int) (rss, footprint uint64, err error) {
	var r, f C.ulonglong
	if pid <= 0 || C.boNhoPid(C.int(pid), &r, &f) == 0 {
		return 0, 0, fmt.Errorf("không đọc được bộ nhớ tiến trình %d", pid)
	}
	return uint64(r), uint64(f), nil
}

// doBoNhoDNS doc bo nho mDNSResponder tu nhan (proc_pid_rusage, can root) va tong RAM cua may.
func doBoNhoDNS() (BoNhoDNS, error) {
	pid := int(C.timPidDichVuDNS())
	if pid == 0 {
		return BoNhoDNS{}, fmt.Errorf("không thấy dịch vụ DNS đang chạy")
	}
	rss, fp, err := boNhoTienTrinh(pid)
	if err != nil {
		return BoNhoDNS{}, err
	}
	return BoNhoDNS{Pid: pid, RSS: rss, Footprint: fp, RAM: uint64(C.ramMay())}, nil
}

//go:build darwin

package main

import (
	"os"
	"testing"
)

func TestBoNhoTienTrinhDocThat(t *testing.T) {
	rss, fp, err := boNhoTienTrinh(os.Getpid())
	if err != nil || rss < mb || fp < mb || rss > 1<<40 {
		t.Fatalf("doc bo nho chinh minh: rss=%d footprint=%d err=%v", rss, fp, err)
	}
	if _, _, err := boNhoTienTrinh(1 << 30); err == nil {
		t.Fatal("tien trinh khong ton tai phai bao loi")
	}
	// Khong phai root: macOS khong cho doc tien trinh he thong => phai la loi, khong phai so 0.
	if b, err := doBoNhoDNS(); err == nil && (b.Footprint == 0 || b.RAM == 0) {
		t.Fatalf("so do rong ma khong bao loi: %+v", b)
	}
}

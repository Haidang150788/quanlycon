package main

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

// Ca that 18/12/2026: 1.9.1 khoi dong 21:24:22, ghi nhat ky "Đã cập nhật thành công" nhung lan POST /api/may/cap-nhat
// rieng bi mat vi may ngu ngay sau do; cho-xac-nhan.json da bi xoa nen khong bao gio bao lai => server ket o dang_cai.
func TestBaoThanhCongGuiLaiToiKhiServerNhan(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("QUANLYCON_DATA_DIR", dir)
	if err := ghiJSON(filepath.Join(dir, tenFileChoXacNhan), ChoXacNhan{OldVersion: "1.9.0", NewVersion: PhienBan, YeuCauLuc: 42}); err != nil {
		t.Fatal(err)
	}
	var mu sync.Mutex
	var daNhan []string
	hong := true
	cu := guiBaoCapNhatHam
	t.Cleanup(func() { guiBaoCapNhatHam = cu })
	guiBaoCapNhatHam = func(_ CauHinhMay, tt, pb, pbCu, _ string, yc int64) error {
		mu.Lock()
		defer mu.Unlock()
		if hong {
			return errors.New("mat mang (may ngu)")
		}
		daNhan = append(daNhan, tt+" "+pbCu+"->"+pb+" "+map[bool]string{true: "yc", false: "?"}[yc == 42])
		return nil
	}
	tn := &TacNhan{}
	tn.xuLyXacNhanSauHoiServer()
	time.Sleep(50 * time.Millisecond)
	if _, err := os.Stat(filepath.Join(dir, tenFileChoXacNhan)); !os.IsNotExist(err) {
		t.Fatal("phai xoa cho-xac-nhan.json ngay (khong de dem crash va tu rollback)")
	}
	// Nhieu nhip hoi thanh cong sau do; lan dau van mat mang.
	tn.xuLyXacNhanSauHoiServer()
	time.Sleep(50 * time.Millisecond)
	mu.Lock()
	hong = false
	mu.Unlock()
	for i := 0; i < 5; i++ {
		tn.xuLyXacNhanSauHoiServer()
		time.Sleep(30 * time.Millisecond)
	}
	mu.Lock()
	defer mu.Unlock()
	if len(daNhan) != 1 || daNhan[0] != "thanh_cong 1.9.0->"+PhienBan+" yc" {
		t.Fatalf("phai bao thanh_cong dung mot lan sau khi co mang, nhan %v", daNhan)
	}
	n := 0
	for _, s := range tn.hang {
		if strings.Contains(s.NoiDung, "thành công") {
			n++
		}
	}
	if n != 1 {
		t.Fatalf("nhat ky 'thanh cong' chi mot dong, nhan %d", n)
	}
}

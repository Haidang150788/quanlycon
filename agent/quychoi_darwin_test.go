//go:build darwin

package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestDaemonQuyChoiIPC(t *testing.T) {
	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	sock := filepath.Join(t.TempDir(), "daemon.sock")
	dung := make(chan struct{})

	now := time.Now().UnixMilli()
	tn := &TacNhan{
		ban:      &Ban{Now: now, Bat: true, QuyChoi: &QuyChoi{Bat: true, PhutNgay: 10, GiayCon: 600, NgayCong: NgayVN(now)}},
		gioSv:    now,
		gocDH:    time.Now(),
		coGioSv:  true,
		kichNhip: make(chan struct{}, 1),
	}

	errCh := make(chan error, 1)
	go func() {
		errCh <- tn.chaySocketDaemonTai(sock, dung)
	}()

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if _, err := os.Stat(sock); err == nil {
			break
		}
		time.Sleep(10 * time.Millisecond)
	}

	// 1. Lay trang thai
	raw, err := guiLenhTroLy(sock, "trang_thai", 2*time.Second)
	if err != nil {
		t.Fatalf("trang_thai loi: %v", err)
	}
	var tt TrangThaiQuyIPC
	if err := json.Unmarshal(raw, &tt); err != nil {
		t.Fatalf("json trang_thai loi: %v (%q)", err, string(raw))
	}
	if !tt.Bat || tt.DangChoi || tt.GiayCon != 600 {
		t.Fatalf("trang_thai ban dau sai: %+v", tt)
	}

	// 2. Bat dau choi qua IPC
	raw2, err := guiLenhTroLy(sock, "bat_dau", 2*time.Second)
	if err != nil {
		t.Fatalf("bat_dau loi: %v", err)
	}
	var tt2 TrangThaiQuyIPC
	_ = json.Unmarshal(raw2, &tt2)
	if !tt2.DangChoi || tt2.GiayCon <= 0 {
		t.Fatalf("bat_dau IPC sai: %+v", tt2)
	}

	// 3. May ngu / khoa man hinh => tu tam dung bao luu giay
	raw3, err := guiLenhTroLy(sock, "may_ngu_hoac_khoa", 2*time.Second)
	if err != nil {
		t.Fatalf("may_ngu_hoac_khoa loi: %v", err)
	}
	var tt3 TrangThaiQuyIPC
	_ = json.Unmarshal(raw3, &tt3)
	if tt3.DangChoi || tt3.GiayCon <= 0 {
		t.Fatalf("may_ngu_hoac_khoa IPC sai: %+v", tt3)
	}

	// 4. Bat dau lai roi tam dung
	if _, err := guiLenhTroLy(sock, "bat_dau", 2*time.Second); err != nil {
		t.Fatalf("bat_dau lan 2 loi: %v", err)
	}
	raw4, err := guiLenhTroLy(sock, "tam_dung", 2*time.Second)
	if err != nil {
		t.Fatalf("tam_dung loi: %v", err)
	}
	var tt4 TrangThaiQuyIPC
	_ = json.Unmarshal(raw4, &tt4)
	if tt4.DangChoi {
		t.Fatalf("tam_dung IPC van dang_choi=true: %+v", tt4)
	}

	close(dung)
	select {
	case err := <-errCh:
		if err != nil {
			t.Fatalf("chaySocketDaemonTai loi: %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("chaySocketDaemonTai khong dung kip")
	}
}

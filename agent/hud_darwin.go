//go:build darwin

package main

/*
#cgo LDFLAGS: -framework Cocoa -framework QuartzCore
#include <stdlib.h>
#include "hud_darwin.h"
*/
import "C"

import (
	"encoding/json"
	"log"
	"os"
	"runtime"
	"time"
	"unsafe"
)

// AppKit (NSApplication / NSStatusItem) bat buoc chay tren OS main thread (m=0).
// Phai goi runtime.LockOSThread() ngay trong init() truoc khi runtime.main() tha lock OS thread
// va truoc khi main() goi signal.Notify (co the chuyen goroutine 1 sang m!=0 gay SIGTRAP).
func init() {
	if len(os.Args) > 1 && os.Args[1] == "troly" {
		runtime.LockOSThread()
	}
}

func capNhatHUDTuTrangThai(tt TrangThaiQuyIPC) {
	bat := C.int(0)
	if tt.Bat {
		bat = 1
	}
	dangChoi := C.int(0)
	if tt.DangChoi {
		dangChoi = 1
	}
	dangKhoa := C.int(0)
	if tt.DangKhoa {
		dangKhoa = 1
	}
	var cLoi *C.char
	if tt.Loi != "" {
		cLoi = C.CString(tt.Loi)
		defer C.free(unsafe.Pointer(cLoi))
	}
	C.qlcCapNhatHUD(bat, dangChoi, dangKhoa, C.int(tt.GiayCon), C.int(tt.PhutNgay), C.int(tt.TranPhut), cLoi)
}

func goiDaemonQuyChoi(lenh string) (TrangThaiQuyIPC, error) {
	raw, err := guiLenhTroLy(duongSocketDaemon(), lenh, 5*time.Second)
	if err != nil {
		return TrangThaiQuyIPC{}, err
	}
	var tt TrangThaiQuyIPC
	if err := json.Unmarshal(raw, &tt); err != nil {
		return TrangThaiQuyIPC{}, err
	}
	return tt, nil
}

//export qlcOnBatDau
func qlcOnBatDau() {
	go func() {
		tt, err := goiDaemonQuyChoi("bat_dau")
		if err != nil {
			log.Printf("bat_dau loi: %v", err)
			if cur, e2 := goiDaemonQuyChoi("trang_thai"); e2 == nil {
				cur.Loi = err.Error()
				capNhatHUDTuTrangThai(cur)
			}
			return
		}
		capNhatHUDTuTrangThai(tt)
	}()
}

//export qlcOnTamDung
func qlcOnTamDung() {
	go func() {
		tt, err := goiDaemonQuyChoi("tam_dung")
		if err != nil {
			log.Printf("tam_dung loi: %v", err)
			return
		}
		capNhatHUDTuTrangThai(tt)
	}()
}

//export qlcOnMayNguHoacKhoa
func qlcOnMayNguHoacKhoa() {
	go func() {
		tt, err := goiDaemonQuyChoi("may_ngu_hoac_khoa")
		if err != nil {
			return
		}
		capNhatHUDTuTrangThai(tt)
	}()
}

// chayTroLyCoHUD: chay tren luong chinh macOS (AppKit NSApplication) + socket chup man hinh/khoa/bao o goroutine nen
// + poll trang thai quy choi tu LaunchDaemon moi 1 giay.
func chayTroLyCoHUD(dung <-chan struct{}) error {
	runtime.LockOSThread()

	sock := duongSocketTroLy(uint32(os.Getuid()))
	errCh := make(chan error, 1)
	go func() {
		if err := chayTroLyTai(sock, dung, xuLyLenhTroLyMac); err != nil {
			errCh <- err
			C.qlcDungUI()
		}
	}()

	go func() {
		<-dung
		C.qlcDungUI()
	}()

	// Poll daemon IPC moi 1 giay de cap nhat Menu Bar + Floating HUD real-time.
	go func() {
		tick := time.NewTicker(time.Second)
		defer tick.Stop()
		capNhat := func() {
			tt, err := goiDaemonQuyChoi("trang_thai")
			if err != nil {
				return
			}
			capNhatHUDTuTrangThai(tt)
		}
		// Cho NSAppDelegate khoi tao xong trong tich tac
		time.Sleep(300 * time.Millisecond)
		capNhat()
		for {
			select {
			case <-dung:
				return
			case <-tick.C:
				capNhat()
			}
		}
	}()

	C.qlcChayUI()
	select {
	case err := <-errCh:
		return err
	default:
		return nil
	}
}

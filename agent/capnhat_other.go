//go:build !darwin

package main

import "path/filepath"

func swapConfigMacDinh() SwapConfig {
	dl := thuMuc()
	return SwapConfig{
		DataDir:    dl,
		DaemonPath: filepath.Join(dl, "quanlycon"),
		BackupDir:  filepath.Join(dl, "backup"),
	}
}

func kiemTraRollbackKhiKhoiDong() {}

func ghiHelperInfoSauCai(exeGoc, dataDir string) {}

func (t *TacNhan) kiemTraVaChayCapNhatOTA(cmd *LenhCapNhat) {}

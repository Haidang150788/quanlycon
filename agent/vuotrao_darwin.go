//go:build darwin

package main

import (
	"os"
	"path/filepath"
	"time"
)

func quetTienTrinhLenhOS() []TienTrinhLenh {
	out := chayLenhMangNgan(2*time.Second, "/bin/ps", "-axo", "pid=,ruid=,args=")
	return PhanTichDongPS(out)
}

func dsFileBaoVeToanVen() []string {
	if os.Geteuid() != 0 {
		return nil
	}
	return []string{
		duongHostsMac,
		filepath.Join("/Library/LaunchDaemons", nhanLaunchDaemon+".plist"),
		filepath.Join("/Library/LaunchAgents", nhanLaunchAgent+".plist"),
	}
}

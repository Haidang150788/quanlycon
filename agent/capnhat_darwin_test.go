//go:build darwin

package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"
)

func TestPreFlightMacCodesignVaVersion(t *testing.T) {
	tmp := t.TempDir()
	src := filepath.Join(tmp, "dummy.go")
	bin := filepath.Join(tmp, "quanlycon")
	if err := os.WriteFile(src, []byte("package main\nimport \"fmt\"\nfunc main() { fmt.Println(\"quanlycon 1.8.1\") }\n"), 0644); err != nil {
		t.Fatal(err)
	}
	if out, err := exec.Command("go", "build", "-o", bin, src).CombinedOutput(); err != nil {
		t.Fatalf("build dummy bin: %v %s", err, out)
	}
	if out, err := exec.Command("/usr/bin/codesign", "--force", "--sign", "-", bin).CombinedOutput(); err != nil {
		t.Fatalf("codesign dummy bin: %v %s", err, out)
	}

	// 1. Dung chu ky + dung phien ban => PASS
	if err := kiemTraPreFlightDaemonMac(bin, "1.8.1"); err != nil {
		t.Fatalf("pre-flight daemon hop le that bai: %v", err)
	}

	// 2. Sai phien ban => FAIL
	if err := kiemTraPreFlightDaemonMac(bin, "1.8.2"); err == nil {
		t.Fatal("pre-flight phai tu choi khi --version khong khop")
	}

	// 3. Tao bundle .app gia va kiem pre-flight .app
	appDir := filepath.Join(tmp, "QuanLyCon.app")
	appExe := filepath.Join(appDir, "Contents/MacOS/quanlycon")
	if err := os.MkdirAll(filepath.Dir(appExe), 0755); err != nil {
		t.Fatal(err)
	}
	if err := chepFile(bin, appExe); err != nil {
		t.Fatal(err)
	}
	_ = os.Chmod(appExe, 0755)
	_ = os.WriteFile(filepath.Join(appDir, "Contents/Info.plist"), taoInfoPlistApp(), 0644)
	if out, err := exec.Command("/usr/bin/codesign", "--force", "--deep", "--sign", "-", "--identifier", nhanLaunchAgent, appDir).CombinedOutput(); err != nil {
		t.Fatalf("codesign dummy app: %v %s", err, out)
	}
	if err := kiemTraPreFlightAppMac(appDir, "1.8.1"); err != nil {
		t.Fatalf("pre-flight app hop le that bai: %v", err)
	}

	// 4. Sua 1 byte trong vung code/data cua binary lam vo chu ky codesign => PHAI bi chan!
	raw, err := os.ReadFile(bin)
	if err != nil {
		t.Fatal(err)
	}
	raw[len(raw)/2] ^= 0xFF
	if err := os.WriteFile(bin, raw, 0755); err != nil {
		t.Fatal(err)
	}
	if err := kiemTraPreFlightDaemonMac(bin, "1.8.1"); err == nil {
		t.Fatal("pre-flight PHAI tu choi binary bi vo chu ky codesign")
	}
}

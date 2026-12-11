//go:build darwin

package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync/atomic"
	"time"
)

func swapConfigMacDinh() SwapConfig {
	dl := thuMuc()
	return SwapConfig{
		DataDir:    dl,
		DaemonPath: filepath.Join(dl, "quanlycon"),
		AppPath:    duongAppHelper,
		BackupDir:  filepath.Join(dl, "backup"),
	}
}

// Pre-flight cho binary daemon moi: codesign --verify --strict va chay --version khop phien_ban.
func kiemTraPreFlightDaemonMac(binPath, expectedVersion string) error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if out, err := exec.CommandContext(ctx, "/usr/bin/codesign", "--verify", "--strict", binPath).CombinedOutput(); err != nil {
		return fmt.Errorf("codesign daemon lỗi: %v %s", err, strings.TrimSpace(string(out)))
	}
	out, err := exec.CommandContext(ctx, binPath, "--version").CombinedOutput()
	if err != nil {
		return fmt.Errorf("chạy thử --version lỗi: %v %s", err, strings.TrimSpace(string(out)))
	}
	got := strings.TrimSpace(string(out))
	want := "quanlycon " + strings.TrimPrefix(strings.TrimSpace(expectedVersion), "v")
	if got != want {
		return fmt.Errorf("--version không khớp: nhận %q, mong đợi %q", got, want)
	}
	return nil
}

// Pre-flight cho bundle QuanLyCon.app moi: codesign --verify --deep --strict va chay --version khop.
func kiemTraPreFlightAppMac(appPath, expectedVersion string) error {
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	if out, err := exec.CommandContext(ctx, "/usr/bin/codesign", "--verify", "--deep", "--strict", appPath).CombinedOutput(); err != nil {
		return fmt.Errorf("codesign QuanLyCon.app lỗi: %v %s", err, strings.TrimSpace(string(out)))
	}
	appExe := filepath.Join(appPath, "Contents/MacOS/quanlycon")
	out, err := exec.CommandContext(ctx, appExe, "--version").CombinedOutput()
	if err != nil {
		return fmt.Errorf("chạy thử QuanLyCon.app --version lỗi: %v %s", err, strings.TrimSpace(string(out)))
	}
	got := strings.TrimSpace(string(out))
	want := "quanlycon " + strings.TrimPrefix(strings.TrimSpace(expectedVersion), "v")
	if got != want {
		return fmt.Errorf("QuanLyCon.app --version không khớp: nhận %q, mong đợi %q", got, want)
	}
	return nil
}

func reloadLaunchAgentMac() {
	if _, uid := nguoiDungManHinh(); uid > 0 {
		agentPlist := filepath.Join("/Library/LaunchAgents", nhanLaunchAgent+".plist")
		_ = exec.Command("/bin/launchctl", "bootout", fmt.Sprintf("gui/%d", uid), agentPlist).Run()
		time.Sleep(300 * time.Millisecond)
		_ = exec.Command("/bin/launchctl", "bootstrap", fmt.Sprintf("gui/%d", uid), agentPlist).Run()
		_ = exec.Command("/bin/launchctl", "kickstart", "-k", fmt.Sprintf("gui/%d/%s", uid, nhanLaunchAgent)).Run()
	}
}

// Ghi helper-info.json khi cai dat / nang cap tay qua cai-dat.sh (de OTA sau biet hash hien tai cua .app).
func ghiHelperInfoSauCai(exeGoc, dataDir string) {
	hi := HelperInfo{HelperVersion: PhienBanHelper}
	if exeGoc != "" {
		shaPath := filepath.Join(filepath.Dir(exeGoc), tenFileHelperSha)
		if b, err := os.ReadFile(shaPath); err == nil {
			s := strings.TrimSpace(string(b))
			if kiemTraSHA256Hex(s) {
				hi.HelperSHA256 = strings.ToLower(s)
			}
		}
	}
	if err := ghiHelperInfo(dataDir, hi); err != nil {
		log.Printf("canh bao: khong ghi duoc helper-info.json: %v", err)
	}
	if os.Geteuid() == 0 {
		p := filepath.Join(dataDir, tenFileHelperInfo)
		_ = os.Chown(p, 0, 0)
		_ = os.Chmod(p, 0600)
	}
}

// Goi ngay luc khoi dong `dichvu`: neu ban moi crash > 2 lan truoc khi xac nhan => tu dong rollback & thoat de launchd chay lai ban cu.
func kiemTraRollbackKhiKhoiDong() {
	if os.Geteuid() != 0 {
		return
	}
	cfg := swapConfigMacDinh()
	daRollback, info, err := KiemTraChoXacNhanKhiKhoiDong(cfg)
	if err != nil {
		log.Printf("kiem tra cho-xac-nhan loi: %v", err)
		return
	}
	if !daRollback {
		return
	}
	log.Printf("TU ROLLBACK: ban %s khoi dong loi qua %d lan — da khoi phuc ban %s", info.NewVersion, MaxLanCrashTruocRollback, info.OldVersion)
	if info.UpdatedHelper {
		_ = exec.Command("/usr/sbin/chown", "-R", "root:wheel", cfg.AppPath).Run()
		reloadLaunchAgentMac()
	}
	// Danh dau dang_cai de qua trinh chuyen lai ban cu khong bao dung_tay.
	_ = os.WriteFile(filepath.Join(cfg.DataDir, "dang_cai"), []byte(time.Now().String()), 0600)
	if ch, err := napCauHinh(); err == nil {
		msg := fmt.Sprintf("Bản %s khởi động lỗi quá %d lần — đã tự khôi phục bản %s", info.NewVersion, MaxLanCrashTruocRollback, info.OldVersion)
		if err := guiBaoCapNhat(ch, "da_rollback", info.NewVersion, info.OldVersion, msg, info.YeuCauLuc); err == nil {
			_ = os.Remove(filepath.Join(cfg.DataDir, tenFileDaRollback))
		}
	}
	os.Exit(0)
}

func (t *TacNhan) kiemTraVaChayCapNhatOTA(cmd *LenhCapNhat) {
	if cmd == nil || os.Geteuid() != 0 {
		return
	}
	if !atomic.CompareAndSwapInt32(&t.dangCapNhat, 0, 1) {
		return
	}
	// Khong lap lai cung 1 yeu_cau_luc da thu trong phien nay
	t.mu.Lock()
	trung := cmd.YeuCauLuc > 0 && t.daThuOTAYeuCau == cmd.YeuCauLuc
	if !trung {
		t.daThuOTAYeuCau = cmd.YeuCauLuc
	}
	t.mu.Unlock()
	if trung {
		atomic.StoreInt32(&t.dangCapNhat, 0)
		return
	}
	go func(c LenhCapNhat) {
		defer atomic.StoreInt32(&t.dangCapNhat, 0)
		t.thucHienCapNhatOTA(c)
	}(*cmd)
}

func (t *TacNhan) thucHienCapNhatOTA(cmd LenhCapNhat) {
	cfg := swapConfigMacDinh()
	baoLoi := func(pbDich string, err error) {
		msg := fmt.Sprintf("Cập nhật thất bại (giữ bản %s): %v", PhienBan, err)
		t.suKien("cap_nhat", msg)
		t.baoTrangThaiCapNhat("that_bai", pbDich, PhienBan, msg, cmd.YeuCauLuc)
	}

	pub, err := layKhoaCongKhaiCapNhat()
	if err != nil {
		baoLoi(cmd.PhienBanDich, err)
		return
	}

	var ms ManifestSigned
	if cmd.ManifestSigned != nil && cmd.ManifestSigned.Manifest != "" {
		ms = *cmd.ManifestSigned
	} else {
		ms, err = taiManifestTuURL(nil, cmd.ManifestURL, t.ch.Server)
		if err != nil {
			baoLoi(cmd.PhienBanDich, err)
			return
		}
	}

	// 1. Xac minh chu ky Ed25519 TRUOC MOI HANH DONG
	m, err := XacMinhManifest(ms, pub)
	if err != nil {
		baoLoi(cmd.PhienBanDich, err)
		return
	}
	// 2. Chong downgrade SemVer
	if err := KiemTraPhienBanMoi(m.PhienBan, PhienBan); err != nil {
		baoLoi(m.PhienBan, err)
		return
	}

	t.baoTrangThaiCapNhat("dang_tai", m.PhienBan, PhienBan, fmt.Sprintf("Đang tải bản %s và kiểm tra SHA-256…", m.PhienBan), cmd.YeuCauLuc)

	stagingDir := filepath.Join(cfg.DataDir, fmt.Sprintf("staging-%d", time.Now().UnixMilli()))
	if err := os.MkdirAll(stagingDir, 0700); err != nil {
		baoLoi(m.PhienBan, err)
		return
	}
	defer os.RemoveAll(stagingDir)

	// 3. Tai binary daemon + xac minh URL + SHA-256 + kich thuoc
	stagingDaemon := filepath.Join(stagingDir, "quanlycon")
	if err := TaiFileAnToan(nil, m.MacOS.Daemon.URL, t.ch.Server, stagingDaemon, m.MacOS.Daemon.SHA256, m.MacOS.Daemon.Size); err != nil {
		baoLoi(m.PhienBan, fmt.Errorf("tải daemon: %w", err))
		return
	}
	if err := os.Chmod(stagingDaemon, 0755); err != nil {
		baoLoi(m.PhienBan, err)
		return
	}
	// 4. Pre-flight test daemon (codesign + --version)
	if err := kiemTraPreFlightDaemonMac(stagingDaemon, m.PhienBan); err != nil {
		baoLoi(m.PhienBan, fmt.Errorf("kiểm thử daemon mới: %w", err))
		return
	}

	// 5. Tach 2 lop: chi tai & cap nhat QuanLyCon.app khi helper_sha256 / helper_version THUC SU doi
	stagingApp := ""
	var newHelper HelperInfo
	hienTaiHelper := docHelperInfo(cfg.DataDir)
	if CanCapNhatHelper(hienTaiHelper, m.MacOS.HelperApp) {
		tarPath := filepath.Join(stagingDir, "QuanLyCon.app.tar.gz")
		if err := TaiFileAnToan(nil, m.MacOS.HelperApp.URL, t.ch.Server, tarPath, m.MacOS.HelperApp.SHA256, m.MacOS.HelperApp.Size); err != nil {
			baoLoi(m.PhienBan, fmt.Errorf("tải QuanLyCon.app: %w", err))
			return
		}
		extractDir := filepath.Join(stagingDir, "app-extract")
		if err := GiaiNenTarGzAnToan(tarPath, extractDir, MaxKichThuocGiaiNen); err != nil {
			baoLoi(m.PhienBan, fmt.Errorf("giải nén QuanLyCon.app: %w", err))
			return
		}
		stagingApp = filepath.Join(extractDir, "QuanLyCon.app")
		expectedAppVer := m.PhienBan
		if strings.TrimSpace(m.MacOS.HelperApp.HelperVersion) != "" {
			expectedAppVer = m.MacOS.HelperApp.HelperVersion
		}
		if err := kiemTraPreFlightAppMac(stagingApp, expectedAppVer); err != nil {
			baoLoi(m.PhienBan, fmt.Errorf("kiểm thử QuanLyCon.app mới: %w", err))
			return
		}
		newHelper = HelperInfo{
			HelperVersion: expectedAppVer,
			HelperSHA256:  strings.ToLower(m.MacOS.HelperApp.SHA256),
		}
	}

	// 6. Sao luu + Atomic Swap (giu nguyen may.json va quychoi.json)
	if err := SaoLuuVaThayThe(cfg, stagingDaemon, stagingApp, PhienBan, m.PhienBan, newHelper, cmd.YeuCauLuc); err != nil {
		baoLoi(m.PhienBan, err)
		return
	}
	if stagingApp != "" {
		_ = exec.Command("/usr/sbin/chown", "-R", "root:wheel", cfg.AppPath).Run()
		_ = os.Chown(filepath.Join(cfg.DataDir, tenFileHelperInfo), 0, 0)
		_ = os.Chmod(filepath.Join(cfg.DataDir, tenFileHelperInfo), 0600)
	}

	// 7. Bao dang_cai + danh dau dang_cai + reload helper (chi khi doi .app) + thoat sach de launchd KeepAlive nap ban moi
	msgCai := fmt.Sprintf("Đã thay thế bản %s (%s), đang khởi động lại dịch vụ…",
		m.PhienBan,
		map[bool]string{true: "có cập nhật QuanLyCon.app", false: "chỉ cập nhật daemon, giữ nguyên QuanLyCon.app"}[stagingApp != ""])
	t.suKien("cap_nhat", msgCai)
	t.baoTrangThaiCapNhat("dang_cai", m.PhienBan, PhienBan, msgCai, cmd.YeuCauLuc)
	_ = os.WriteFile(filepath.Join(cfg.DataDir, "dang_cai"), []byte(time.Now().String()), 0600)
	if stagingApp != "" {
		reloadLaunchAgentMac()
	}
	_ = os.RemoveAll(stagingDir)
	time.Sleep(300 * time.Millisecond)
	os.Exit(0)
}

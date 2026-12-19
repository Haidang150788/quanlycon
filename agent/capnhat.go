package main

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync/atomic"
	"time"
)

const (
	// PhienBanHelper chi tang khi QuanLyCon.app (troly / HUD / chup man hinh) thuc su thay doi.
	PhienBanHelper = "1.8.1"

	MaxKichThuocTai          int64 = 100 << 20 // 100 MB
	MaxKichThuocGiaiNen      int64 = 250 << 20 // 250 MB
	MaxLanCrashTruocRollback       = 2

	tenFileHelperInfo = "helper-info.json"
	tenFileChoXacNhan = "cho-xac-nhan.json"
	tenFileDaRollback = "da-rollback.json"
	tenFileHelperSha  = "helper-sha256.txt"
)

var domainTinCayOTA = map[string]bool{
	"github.com":                           true,
	"objects.githubusercontent.com":        true,
	"release-assets.githubusercontent.com": true,
}

type LenhCapNhat struct {
	YeuCauLuc      int64           `json:"yeu_cau_luc"`
	PhienBanDich   string          `json:"phien_ban_dich"`
	ManifestURL    string          `json:"manifest_url"`
	ManifestSigned *ManifestSigned `json:"manifest_signed,omitempty"`
	TuDong         bool            `json:"tu_dong"`
}

type ManifestSigned struct {
	Manifest string `json:"manifest"`
	Sig      string `json:"sig"`
}

type ArtifactFile struct {
	URL    string `json:"url"`
	SHA256 string `json:"sha256"`
	Size   int64  `json:"size"`
}

type ArtifactHelper struct {
	URL           string `json:"url"`
	SHA256        string `json:"sha256"`
	Size          int64  `json:"size"`
	HelperVersion string `json:"helper_version"`
}

type ManifestMacOS struct {
	Daemon    *ArtifactFile   `json:"daemon"`
	HelperApp *ArtifactHelper `json:"helper_app,omitempty"`
}

type ManifestOTA struct {
	PhienBan string         `json:"phien_ban"`
	Ngay     string         `json:"ngay"`
	GhiChu   string         `json:"ghi_chu"`
	MacOS    *ManifestMacOS `json:"macos"`
}

type HelperInfo struct {
	HelperVersion string `json:"helper_version"`
	HelperSHA256  string `json:"helper_sha256"`
}

type ChoXacNhan struct {
	OldVersion    string     `json:"old_version"`
	NewVersion    string     `json:"new_version"`
	StartedAt     int64      `json:"started_at"`
	CrashCount    int        `json:"crash_count"`
	UpdatedHelper bool       `json:"updated_helper"`
	OldHelperInfo HelperInfo `json:"old_helper_info,omitempty"`
	YeuCauLuc     int64      `json:"yeu_cau_luc,omitempty"`
}

type ThongTinRollback struct {
	OldVersion string `json:"old_version"`
	NewVersion string `json:"new_version"`
	Luc        int64  `json:"luc"`
	LyDo       string `json:"ly_do"`
	YeuCauLuc  int64  `json:"yeu_cau_luc,omitempty"`
}

type SwapConfig struct {
	DataDir    string
	DaemonPath string
	AppPath    string
	BackupDir  string
}

// ---------- SemVer ----------

func PhanTichSemVer(v string) ([3]int, error) {
	s := strings.TrimSpace(v)
	s = strings.TrimPrefix(s, "v")
	parts := strings.Split(s, ".")
	if len(parts) != 3 {
		return [3]int{}, fmt.Errorf("phiên bản SemVer không hợp lệ: %q", v)
	}
	var out [3]int
	for i, p := range parts {
		if p == "" {
			return [3]int{}, fmt.Errorf("phiên bản SemVer không hợp lệ: %q", v)
		}
		for j := 0; j < len(p); j++ {
			if p[j] < '0' || p[j] > '9' {
				return [3]int{}, fmt.Errorf("phiên bản SemVer không hợp lệ: %q", v)
			}
		}
		n, err := strconv.Atoi(p)
		if err != nil || n < 0 {
			return [3]int{}, fmt.Errorf("phiên bản SemVer không hợp lệ: %q", v)
		}
		out[i] = n
	}
	return out, nil
}

func SoSanhSemVer(a, b string) (int, error) {
	pa, err := PhanTichSemVer(a)
	if err != nil {
		return 0, err
	}
	pb, err := PhanTichSemVer(b)
	if err != nil {
		return 0, err
	}
	for i := 0; i < 3; i++ {
		if pa[i] > pb[i] {
			return 1, nil
		}
		if pa[i] < pb[i] {
			return -1, nil
		}
	}
	return 0, nil
}

func KiemTraPhienBanMoi(moi, hienTai string) error {
	cmp, err := SoSanhSemVer(moi, hienTai)
	if err != nil {
		return err
	}
	if cmp <= 0 {
		return fmt.Errorf("chặn hạ cấp / trùng phiên bản: bản mới %s không lớn hơn bản hiện tại %s", moi, hienTai)
	}
	return nil
}

// ---------- Ed25519 Manifest ----------

func KyManifest(manifestJSON string, priv ed25519.PrivateKey) (ManifestSigned, error) {
	if len(priv) != ed25519.PrivateKeySize {
		return ManifestSigned{}, fmt.Errorf("khoá bí mật Ed25519 sai độ dài")
	}
	if strings.TrimSpace(manifestJSON) == "" {
		return ManifestSigned{}, fmt.Errorf("manifest rỗng")
	}
	sig := ed25519.Sign(priv, []byte(manifestJSON))
	return ManifestSigned{
		Manifest: manifestJSON,
		Sig:      base64.StdEncoding.EncodeToString(sig),
	}, nil
}

func kiemTraSHA256Hex(s string) bool {
	if len(s) != 64 {
		return false
	}
	for i := 0; i < len(s); i++ {
		c := s[i]
		if !((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F')) {
			return false
		}
	}
	return true
}

// XacMinhManifest kiem tra chu ky Ed25519 TRUC TIEP tren chuoi manifest truoc moi thao tac parse.
func XacMinhManifest(ms ManifestSigned, pub ed25519.PublicKey) (ManifestOTA, error) {
	if len(pub) != ed25519.PublicKeySize {
		return ManifestOTA{}, fmt.Errorf("khoá công khai Ed25519 không hợp lệ")
	}
	if ms.Manifest == "" || strings.TrimSpace(ms.Sig) == "" {
		return ManifestOTA{}, fmt.Errorf("manifest-signed thiếu nội dung hoặc chữ ký")
	}
	sig, err := base64.StdEncoding.DecodeString(strings.TrimSpace(ms.Sig))
	if err != nil || len(sig) != ed25519.SignatureSize {
		return ManifestOTA{}, fmt.Errorf("chữ ký Ed25519 không đúng định dạng")
	}
	if !ed25519.Verify(pub, []byte(ms.Manifest), sig) {
		return ManifestOTA{}, fmt.Errorf("chữ ký Ed25519 KHÔNG HỢP LỆ — huỷ cập nhật")
	}
	var m ManifestOTA
	if err := json.Unmarshal([]byte(ms.Manifest), &m); err != nil {
		return ManifestOTA{}, fmt.Errorf("nội dung manifest sai khuôn JSON: %w", err)
	}
	if _, err := PhanTichSemVer(m.PhienBan); err != nil {
		return ManifestOTA{}, err
	}
	if m.MacOS == nil || m.MacOS.Daemon == nil {
		return ManifestOTA{}, fmt.Errorf("manifest thiếu thông tin macos.daemon")
	}
	d := m.MacOS.Daemon
	if d.URL == "" || !kiemTraSHA256Hex(d.SHA256) || d.Size <= 0 || d.Size > MaxKichThuocTai {
		return ManifestOTA{}, fmt.Errorf("thông tin macos.daemon không hợp lệ (url/sha256/size)")
	}
	if h := m.MacOS.HelperApp; h != nil {
		if h.URL == "" || !kiemTraSHA256Hex(h.SHA256) || h.Size <= 0 || h.Size > MaxKichThuocTai {
			return ManifestOTA{}, fmt.Errorf("thông tin macos.helper_app không hợp lệ (url/sha256/size)")
		}
	}
	return m, nil
}

// ---------- Chong URL gia mao & tai file an toan ----------

func KiemTraURLTai(rawURL, serverURL string) error {
	rawURL = strings.TrimSpace(rawURL)
	if rawURL == "" {
		return fmt.Errorf("URL tải rỗng")
	}
	u, err := url.Parse(rawURL)
	if err != nil {
		return fmt.Errorf("URL không hợp lệ: %w", err)
	}
	if !strings.EqualFold(u.Scheme, "https") {
		return fmt.Errorf("chỉ cho phép tải qua HTTPS (nhận %q)", u.Scheme)
	}
	if u.User != nil {
		return fmt.Errorf("URL không được chứa thông tin đăng nhập")
	}
	host := strings.ToLower(u.Hostname())
	if host == "" {
		return fmt.Errorf("URL thiếu tên miền")
	}
	if domainTinCayOTA[host] {
		return nil
	}
	if strings.TrimSpace(serverURL) != "" {
		if su, err := url.Parse(strings.TrimSpace(serverURL)); err == nil && strings.EqualFold(su.Scheme, "https") {
			if strings.EqualFold(u.Host, su.Host) {
				return nil
			}
		}
	}
	return fmt.Errorf("tên miền %q không nằm trong danh sách tin cậy", host)
}

func taoHTTPClientOTA(base *http.Client, serverURL string, timeout time.Duration) *http.Client {
	var transport http.RoundTripper
	if base != nil {
		transport = base.Transport
	}
	return &http.Client{
		Transport: transport,
		Timeout:   timeout,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= 5 {
				return fmt.Errorf("quá nhiều chuyển hướng HTTP")
			}
			if err := KiemTraURLTai(req.URL.String(), serverURL); err != nil {
				return fmt.Errorf("chặn chuyển hướng tới URL không tin cậy: %w", err)
			}
			return nil
		},
	}
}

func taiManifestTuURL(baseClient *http.Client, manifestURL, serverURL string) (ManifestSigned, error) {
	if err := KiemTraURLTai(manifestURL, serverURL); err != nil {
		return ManifestSigned{}, err
	}
	client := taoHTTPClientOTA(baseClient, serverURL, 30*time.Second)
	req, err := http.NewRequest("GET", manifestURL, nil)
	if err != nil {
		return ManifestSigned{}, err
	}
	req.Header.Set("user-agent", "QuanLyCon/"+PhienBan)
	resp, err := client.Do(req)
	if err != nil {
		return ManifestSigned{}, fmt.Errorf("tải manifest lỗi: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return ManifestSigned{}, fmt.Errorf("tải manifest trả mã %d", resp.StatusCode)
	}
	raw, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return ManifestSigned{}, err
	}
	var ms ManifestSigned
	if err := json.Unmarshal(raw, &ms); err != nil {
		return ManifestSigned{}, fmt.Errorf("manifest-signed.json sai khuôn: %w", err)
	}
	return ms, nil
}

func TaiFileAnToan(baseClient *http.Client, rawURL, serverURL, destPath, expectedSHA256 string, expectedSize int64) error {
	return taiFileAnToanGioiHan(baseClient, rawURL, serverURL, destPath, expectedSHA256, expectedSize, MaxKichThuocTai)
}

func taiFileAnToanGioiHan(baseClient *http.Client, rawURL, serverURL, destPath, expectedSHA256 string, expectedSize, maxBytes int64) error {
	if err := KiemTraURLTai(rawURL, serverURL); err != nil {
		return err
	}
	if !kiemTraSHA256Hex(expectedSHA256) {
		return fmt.Errorf("sha256 mong đợi không hợp lệ")
	}
	if expectedSize <= 0 || expectedSize > maxBytes {
		return fmt.Errorf("kích thước file %d vượt giới hạn cho phép (%d)", expectedSize, maxBytes)
	}
	client := taoHTTPClientOTA(baseClient, serverURL, 5*time.Minute)
	req, err := http.NewRequest("GET", rawURL, nil)
	if err != nil {
		return err
	}
	req.Header.Set("user-agent", "QuanLyCon/"+PhienBan)
	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("tải file lỗi: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return fmt.Errorf("tải file trả mã %d", resp.StatusCode)
	}
	if err := os.MkdirAll(filepath.Dir(destPath), 0700); err != nil {
		return err
	}
	f, err := os.OpenFile(destPath, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0600)
	if err != nil {
		return err
	}
	h := sha256.New()
	n, copyErr := io.Copy(io.MultiWriter(f, h), io.LimitReader(resp.Body, maxBytes+1))
	closeErr := f.Close()
	if copyErr != nil {
		_ = os.Remove(destPath)
		return fmt.Errorf("lỗi ghi file tải về: %w", copyErr)
	}
	if closeErr != nil {
		_ = os.Remove(destPath)
		return closeErr
	}
	if n > maxBytes {
		_ = os.Remove(destPath)
		return fmt.Errorf("file tải về vượt giới hạn %d byte", maxBytes)
	}
	if n != expectedSize {
		_ = os.Remove(destPath)
		return fmt.Errorf("kích thước tải về (%d) không khớp manifest (%d)", n, expectedSize)
	}
	gotHash := hex.EncodeToString(h.Sum(nil))
	if !strings.EqualFold(gotHash, expectedSHA256) {
		_ = os.Remove(destPath)
		return fmt.Errorf("SHA-256 không khớp: nhận %s, mong đợi %s", gotHash, expectedSHA256)
	}
	return nil
}

// ---------- Giai nen tar.gz an toan (chong path traversal & symlink escape) ----------

func trongThuMuc(goc, dich string) bool {
	gocAbs, err1 := filepath.Abs(goc)
	dichAbs, err2 := filepath.Abs(dich)
	if err1 != nil || err2 != nil {
		return false
	}
	rel, err := filepath.Rel(gocAbs, dichAbs)
	if err != nil {
		return false
	}
	return rel != ".." && !strings.HasPrefix(rel, ".."+string(filepath.Separator))
}

func GiaiNenTarGzAnToan(tarGzPath, destDir string, maxTotalBytes int64) error {
	if maxTotalBytes <= 0 {
		maxTotalBytes = MaxKichThuocGiaiNen
	}
	if err := os.MkdirAll(destDir, 0700); err != nil {
		return err
	}
	f, err := os.Open(tarGzPath)
	if err != nil {
		return err
	}
	defer f.Close()
	gr, err := gzip.NewReader(f)
	if err != nil {
		return fmt.Errorf("mở gzip lỗi: %w", err)
	}
	defer gr.Close()
	tr := tar.NewReader(gr)

	var total int64
	for {
		hdr, err := tr.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("đọc tar lỗi: %w", err)
		}
		rawName := hdr.Name
		if strings.HasPrefix(rawName, "/") || strings.HasPrefix(rawName, "\\") {
			return fmt.Errorf("chặn đường dẫn tuyệt đối trong tar: %q", rawName)
		}
		// Kiem tra tung doan ten truoc khi clean de bat chac chan "../"
		for _, seg := range strings.Split(strings.ReplaceAll(rawName, "\\", "/"), "/") {
			if seg == ".." {
				return fmt.Errorf("chặn path traversal trong tar: %q", rawName)
			}
		}
		cleanRel := filepath.Clean(filepath.FromSlash(rawName))
		if cleanRel == "." || cleanRel == "" || cleanRel == ".." || strings.HasPrefix(cleanRel, ".."+string(filepath.Separator)) {
			if cleanRel == "." {
				continue
			}
			return fmt.Errorf("đường dẫn tar không hợp lệ: %q", rawName)
		}
		target := filepath.Join(destDir, cleanRel)
		if !trongThuMuc(destDir, target) {
			return fmt.Errorf("chặn thoát thư mục đích: %q", rawName)
		}

		switch hdr.Typeflag {
		case tar.TypeDir:
			mode := os.FileMode(hdr.Mode) & 0755
			if mode == 0 {
				mode = 0755
			}
			if err := os.MkdirAll(target, mode); err != nil {
				return err
			}
		case tar.TypeReg, tar.TypeRegA:
			if hdr.Size < 0 || total+hdr.Size > maxTotalBytes {
				return fmt.Errorf("tổng dung lượng giải nén vượt giới hạn (%d byte)", maxTotalBytes)
			}
			if err := os.MkdirAll(filepath.Dir(target), 0755); err != nil {
				return err
			}
			mode := os.FileMode(hdr.Mode) & 0755
			if mode == 0 {
				mode = 0644
			}
			out, err := os.OpenFile(target, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, mode)
			if err != nil {
				return err
			}
			n, copyErr := io.Copy(out, io.LimitReader(tr, maxTotalBytes-total+1))
			closeErr := out.Close()
			if copyErr != nil {
				return copyErr
			}
			if closeErr != nil {
				return closeErr
			}
			total += n
			if total > maxTotalBytes {
				return fmt.Errorf("tổng dung lượng giải nén vượt giới hạn (%d byte)", maxTotalBytes)
			}
		case tar.TypeSymlink:
			if strings.HasPrefix(hdr.Linkname, "/") || strings.HasPrefix(hdr.Linkname, "\\") {
				return fmt.Errorf("chặn symlink tuyệt đối trong tar: %q -> %q", rawName, hdr.Linkname)
			}
			resolved := filepath.Clean(filepath.Join(filepath.Dir(target), filepath.FromSlash(hdr.Linkname)))
			if !trongThuMuc(destDir, resolved) {
				return fmt.Errorf("chặn symlink thoát thư mục đích: %q -> %q", rawName, hdr.Linkname)
			}
			if err := os.MkdirAll(filepath.Dir(target), 0755); err != nil {
				return err
			}
			_ = os.Remove(target)
			if err := os.Symlink(hdr.Linkname, target); err != nil {
				return err
			}
		case tar.TypeXHeader, tar.TypeXGlobalHeader:
			continue
		default:
			return fmt.Errorf("chặn loại mục tar không hỗ trợ (%d): %q", hdr.Typeflag, rawName)
		}
	}
	return nil
}

// ---------- Tach 2 lop daemon/helper ----------

func docHelperInfo(dataDir string) HelperInfo {
	var hi HelperInfo
	_ = docJSON(filepath.Join(dataDir, tenFileHelperInfo), &hi)
	return hi
}

func ghiHelperInfo(dataDir string, hi HelperInfo) error {
	if err := os.MkdirAll(dataDir, 0700); err != nil {
		return err
	}
	return ghiJSON(filepath.Join(dataDir, tenFileHelperInfo), hi)
}

// CanCapNhatHelper quyet dinh co can dong toi /Applications/QuanLyCon.app hay khong.
// Chi tra true khi helper_app.sha256 hoac helper_version thuc su thay doi.
func CanCapNhatHelper(hienTai HelperInfo, moi *ArtifactHelper) bool {
	if moi == nil || strings.TrimSpace(moi.URL) == "" {
		return false
	}
	if hienTai.HelperSHA256 != "" && moi.SHA256 != "" {
		sameHash := strings.EqualFold(strings.TrimSpace(hienTai.HelperSHA256), strings.TrimSpace(moi.SHA256))
		sameVer := moi.HelperVersion == "" || hienTai.HelperVersion == "" || hienTai.HelperVersion == moi.HelperVersion
		return !(sameHash && sameVer)
	}
	if hienTai.HelperVersion != "" && moi.HelperVersion != "" {
		return hienTai.HelperVersion != moi.HelperVersion
	}
	return true
}

// ---------- Sao luu, Atomic Swap & Tu Rollback ----------

func chepFileCheDo(tu, den string, mode os.FileMode) error {
	a, err := os.Open(tu)
	if err != nil {
		return err
	}
	defer a.Close()
	if err := os.MkdirAll(filepath.Dir(den), 0755); err != nil {
		return err
	}
	b, err := os.OpenFile(den, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, mode)
	if err != nil {
		return err
	}
	if _, err := io.Copy(b, a); err != nil {
		b.Close()
		return err
	}
	return b.Close()
}

func chepThuMuc(src, dst string) error {
	if err := os.RemoveAll(dst); err != nil {
		return err
	}
	return filepath.Walk(src, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel(src, path)
		if err != nil {
			return err
		}
		target := filepath.Join(dst, rel)
		if info.Mode()&os.ModeSymlink != 0 {
			link, err := os.Readlink(path)
			if err != nil {
				return err
			}
			if err := os.MkdirAll(filepath.Dir(target), 0755); err != nil {
				return err
			}
			return os.Symlink(link, target)
		}
		if info.IsDir() {
			return os.MkdirAll(target, info.Mode().Perm())
		}
		return chepFileCheDo(path, target, info.Mode().Perm())
	})
}

// thayFileNguyenTu thay the file dich bang os.Rename cung volume.
func thayFileNguyenTu(src, dst string, mode os.FileMode) error {
	tmp := dst + ".ota.tmp"
	_ = os.Remove(tmp)
	if err := chepFileCheDo(src, tmp, mode); err != nil {
		return err
	}
	if os.Geteuid() == 0 {
		_ = os.Chown(tmp, 0, 0)
	}
	if err := os.Chmod(tmp, mode); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	if err := os.Rename(tmp, dst); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return nil
}

// thayThuMucNguyenTu thay the bundle .app cung volume bang cap os.Rename (co hoan tac neu loi giua chung).
func thayThuMucNguyenTu(srcDir, dstDir string) error {
	newDir := dstDir + ".ota.new"
	oldDir := dstDir + ".ota.old"
	_ = os.RemoveAll(newDir)
	_ = os.RemoveAll(oldDir)
	if err := chepThuMuc(srcDir, newDir); err != nil {
		_ = os.RemoveAll(newDir)
		return err
	}
	coCu := false
	if _, err := os.Stat(dstDir); err == nil {
		coCu = true
		if err := os.Rename(dstDir, oldDir); err != nil {
			_ = os.RemoveAll(newDir)
			return err
		}
	}
	if err := os.Rename(newDir, dstDir); err != nil {
		if coCu {
			_ = os.Rename(oldDir, dstDir)
		}
		_ = os.RemoveAll(newDir)
		return err
	}
	_ = os.RemoveAll(oldDir)
	return nil
}

// SaoLuuVaThayThe sao luu ban hien tai, ghi cho-xac-nhan.json roi thay the nguyen tu.
// Khong bao gio dung toi may.json hay quychoi.json.
func SaoLuuVaThayThe(cfg SwapConfig, stagingDaemon, stagingApp, oldVer, newVer string, newHelper HelperInfo, yeuCauLuc int64) error {
	if err := os.MkdirAll(cfg.BackupDir, 0700); err != nil {
		return err
	}
	oldHelper := docHelperInfo(cfg.DataDir)
	updatedHelper := stagingApp != ""

	// 1. Sao luu daemon hien tai
	backupDaemon := filepath.Join(cfg.BackupDir, "quanlycon")
	if err := chepFileCheDo(cfg.DaemonPath, backupDaemon, 0755); err != nil {
		return fmt.Errorf("sao lưu daemon cũ: %w", err)
	}
	// 2. Sao luu .app neu co thay doi helper
	backupApp := filepath.Join(cfg.BackupDir, "QuanLyCon.app")
	if updatedHelper {
		if _, err := os.Stat(cfg.AppPath); err == nil {
			if err := chepThuMuc(cfg.AppPath, backupApp); err != nil {
				return fmt.Errorf("sao lưu QuanLyCon.app cũ: %w", err)
			}
		}
	}
	// 3. Ghi cho-xac-nhan.json truoc khi swap
	cho := ChoXacNhan{
		OldVersion:    oldVer,
		NewVersion:    newVer,
		StartedAt:     time.Now().UnixMilli(),
		CrashCount:    0,
		UpdatedHelper: updatedHelper,
		OldHelperInfo: oldHelper,
		YeuCauLuc:     yeuCauLuc,
	}
	if err := ghiJSON(filepath.Join(cfg.DataDir, tenFileChoXacNhan), cho); err != nil {
		return fmt.Errorf("ghi cho-xac-nhan.json: %w", err)
	}
	// 4. Thay the nguyen tu binary daemon
	if err := thayFileNguyenTu(stagingDaemon, cfg.DaemonPath, 0755); err != nil {
		_ = os.Remove(filepath.Join(cfg.DataDir, tenFileChoXacNhan))
		return fmt.Errorf("thay thế daemon mới: %w", err)
	}
	// 5. Chi thay the QuanLyCon.app khi helper thuc su doi
	if updatedHelper {
		if err := thayThuMucNguyenTu(stagingApp, cfg.AppPath); err != nil {
			// Hoan tac daemon ngay neu thay .app loi
			_ = thayFileNguyenTu(backupDaemon, cfg.DaemonPath, 0755)
			_ = os.Remove(filepath.Join(cfg.DataDir, tenFileChoXacNhan))
			return fmt.Errorf("thay thế QuanLyCon.app mới: %w", err)
		}
		_ = ghiHelperInfo(cfg.DataDir, newHelper)
	}
	return nil
}

func KhoiPhucTuBackup(cfg SwapConfig, info ChoXacNhan) error {
	backupDaemon := filepath.Join(cfg.BackupDir, "quanlycon")
	if err := thayFileNguyenTu(backupDaemon, cfg.DaemonPath, 0755); err != nil {
		return fmt.Errorf("khôi phục daemon cũ: %w", err)
	}
	if info.UpdatedHelper {
		backupApp := filepath.Join(cfg.BackupDir, "QuanLyCon.app")
		if _, err := os.Stat(backupApp); err == nil {
			if err := thayThuMucNguyenTu(backupApp, cfg.AppPath); err != nil {
				return fmt.Errorf("khôi phục QuanLyCon.app cũ: %w", err)
			}
		}
		if info.OldHelperInfo.HelperVersion != "" || info.OldHelperInfo.HelperSHA256 != "" {
			_ = ghiHelperInfo(cfg.DataDir, info.OldHelperInfo)
		}
	}
	return nil
}

// KiemTraChoXacNhanKhiKhoiDong tang crash_count moi lan daemon moi khoi dong khi chua duoc xac nhan.
// Neu crash_count > 2 => tu dong rollback tu backup/, xoa cho-xac-nhan.json, ghi da-rollback.json.
func KiemTraChoXacNhanKhiKhoiDong(cfg SwapConfig) (daRollback bool, info *ChoXacNhan, err error) {
	p := filepath.Join(cfg.DataDir, tenFileChoXacNhan)
	var cho ChoXacNhan
	if err := docJSON(p, &cho); err != nil {
		if os.IsNotExist(err) {
			return false, nil, nil
		}
		return false, nil, err
	}
	cho.CrashCount++
	if err := ghiJSON(p, cho); err != nil {
		return false, &cho, err
	}
	if cho.CrashCount > MaxLanCrashTruocRollback {
		if err := KhoiPhucTuBackup(cfg, cho); err != nil {
			return false, &cho, err
		}
		_ = os.Remove(p)
		rb := ThongTinRollback{
			OldVersion: cho.OldVersion,
			NewVersion: cho.NewVersion,
			Luc:        time.Now().UnixMilli(),
			LyDo:       fmt.Sprintf("Bản %s khởi động lỗi quá %d lần — đã tự khôi phục về bản %s", cho.NewVersion, MaxLanCrashTruocRollback, cho.OldVersion),
			YeuCauLuc:  cho.YeuCauLuc,
		}
		_ = ghiJSON(filepath.Join(cfg.DataDir, tenFileDaRollback), rb)
		return true, &cho, nil
	}
	return false, &cho, nil
}

func XacNhanCapNhatThanhCong(cfg SwapConfig) (*ChoXacNhan, error) {
	p := filepath.Join(cfg.DataDir, tenFileChoXacNhan)
	var cho ChoXacNhan
	if err := docJSON(p, &cho); err != nil {
		if os.IsNotExist(err) {
			return nil, nil
		}
		return nil, err
	}
	if err := os.Remove(p); err != nil && !os.IsNotExist(err) {
		return &cho, err
	}
	return &cho, nil
}

// ---------- Bao cao trang thai OTA ve server ----------

func guiBaoCapNhat(ch CauHinhMay, trangThai, phienBan, phienBanCu, thongDiep string, yeuCauLuc int64) error {
	if ch.Server == "" || ch.Token == "" {
		return fmt.Errorf("thiếu cấu hình server/token")
	}
	body, _ := json.Marshal(map[string]any{
		"may":          ch.ID,
		"trang_thai":   trangThai,
		"phien_ban":    phienBan,
		"phien_ban_cu": phienBanCu,
		"thong_diep":   thongDiep,
		"yeu_cau_luc":  yeuCauLuc,
	})
	req, err := http.NewRequest("POST", strings.TrimRight(ch.Server, "/")+"/api/may/cap-nhat", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("content-type", "application/json")
	req.Header.Set("authorization", "Bearer "+ch.Token)
	res, err := http15.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 4096))
	if res.StatusCode != 200 {
		return fmt.Errorf("server /api/may/cap-nhat trả %d", res.StatusCode)
	}
	return nil
}

var guiBaoCapNhatHam = guiBaoCapNhat

func (t *TacNhan) baoTrangThaiCapNhat(trangThai, phienBan, phienBanCu, thongDiep string, yeuCauLuc int64) {
	if err := guiBaoCapNhatHam(t.ch, trangThai, phienBan, phienBanCu, thongDiep, yeuCauLuc); err != nil {
		log.Printf("bao trang thai cap nhat (%s) loi: %v", trangThai, err)
	}
}

// Bao thanh_cong / da_rollback: ghi vao hang cho truoc, xoa khi server da nhan. Truoc 1.9.2 chi gui mot lan,
// may ngu ngay sau khi khoi dong ban moi (18/12/2026) la mat han, server ket o dang_cai.
const tenFileHangBaoCapNhat = "cho-bao-cap-nhat.json"

type baoCapNhatCho struct {
	TrangThai  string `json:"trang_thai"`
	PhienBan   string `json:"phien_ban"`
	PhienBanCu string `json:"phien_ban_cu"`
	ThongDiep  string `json:"thong_diep"`
	YeuCauLuc  int64  `json:"yeu_cau_luc"`
}

var dangGuiHangBao atomic.Bool

func (t *TacNhan) guiHangBaoCapNhat(dir string) {
	if !dangGuiHangBao.CompareAndSwap(false, true) {
		return
	}
	defer dangGuiHangBao.Store(false)
	p := filepath.Join(dir, tenFileHangBaoCapNhat)
	var b baoCapNhatCho
	if docJSON(p, &b) != nil || b.TrangThai == "" {
		return
	}
	if err := guiBaoCapNhatHam(t.ch, b.TrangThai, b.PhienBan, b.PhienBanCu, b.ThongDiep, b.YeuCauLuc); err != nil {
		log.Printf("bao trang thai cap nhat (%s) loi, se gui lai o nhip sau: %v", b.TrangThai, err)
		return
	}
	_ = os.Remove(p)
}

func (t *TacNhan) xuLyXacNhanSauHoiServer() {
	cfg := swapConfigMacDinh()
	hang := filepath.Join(cfg.DataDir, tenFileHangBaoCapNhat)
	if info, err := XacNhanCapNhatThanhCong(cfg); err == nil && info != nil {
		msg := fmt.Sprintf("Đã cập nhật thành công từ %s lên %s (giữ nguyên cấu hình%s)",
			info.OldVersion, PhienBan,
			map[bool]string{true: ", có cập nhật QuanLyCon.app", false: ", giữ nguyên QuanLyCon.app & quyền Screen Recording"}[info.UpdatedHelper])
		t.suKien("cap_nhat", msg)
		if err := ghiJSON(hang, baoCapNhatCho{"thanh_cong", PhienBan, info.OldVersion, msg, info.YeuCauLuc}); err != nil {
			log.Printf("khong ghi duoc hang bao cap nhat: %v", err)
		}
	}
	// Neu vua duoc rollback truoc khi khoi dong ban cu nay => bao da_rollback ve server.
	rbPath := filepath.Join(cfg.DataDir, tenFileDaRollback)
	var rb ThongTinRollback
	if err := docJSON(rbPath, &rb); err == nil && rb.NewVersion != "" {
		_ = os.Remove(rbPath)
		t.suKien("cap_nhat", rb.LyDo)
		if err := ghiJSON(hang, baoCapNhatCho{"da_rollback", rb.NewVersion, rb.OldVersion, rb.LyDo, rb.YeuCauLuc}); err != nil {
			log.Printf("khong ghi duoc hang bao cap nhat: %v", err)
		}
	}
	go t.guiHangBaoCapNhat(cfg.DataDir)
}

// Lenh CLI: quanlycon kiem-manifest <file> — xac minh manifest-signed.json bang chinh khoa cong khai nhung trong binary.
func kiemManifestCLI(path string) error {
	pub, err := layKhoaCongKhaiCapNhat()
	if err != nil {
		return err
	}
	b, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	var ms ManifestSigned
	if err := json.Unmarshal(b, &ms); err != nil {
		return fmt.Errorf("parse JSON manifest-signed: %w", err)
	}
	m, err := XacMinhManifest(ms, pub)
	if err != nil {
		return err
	}
	fmt.Printf("CHU KY HOP LE: phien_ban=%s ngay=%s daemon_sha256=%s size=%d\n", m.PhienBan, m.Ngay, m.MacOS.Daemon.SHA256, m.MacOS.Daemon.Size)
	if m.MacOS.HelperApp != nil {
		fmt.Printf("  helper_app: version=%s sha256=%s size=%d\n", m.MacOS.HelperApp.HelperVersion, m.MacOS.HelperApp.SHA256, m.MacOS.HelperApp.Size)
	}
	return nil
}

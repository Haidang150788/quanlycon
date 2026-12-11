package main

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func taoManifestMau(ver, daemonURL, daemonSHA string, daemonSize int64, helper *ArtifactHelper) string {
	m := ManifestOTA{
		PhienBan: ver,
		Ngay:     "2026-12-12",
		GhiChu:   "Cap nhat thu nghiem",
		MacOS: &ManifestMacOS{
			Daemon: &ArtifactFile{
				URL:    daemonURL,
				SHA256: daemonSHA,
				Size:   daemonSize,
			},
			HelperApp: helper,
		},
	}
	b, _ := json.Marshal(m)
	return string(b)
}

func TestKhoaCongKhaiNhungHopLe(t *testing.T) {
	pub, err := layKhoaCongKhaiCapNhat()
	if err != nil {
		t.Fatalf("khoa cong khai nhung khong hop le: %v", err)
	}
	if len(pub) != ed25519.PublicKeySize {
		t.Fatalf("do dai khoa cong khai = %d, muon %d", len(pub), ed25519.PublicKeySize)
	}
}

func TestKyVaXacMinhManifestEd25519(t *testing.T) {
	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	pubKhac, _, _ := ed25519.GenerateKey(rand.Reader)

	rawManifest := taoManifestMau(
		"1.8.1",
		"https://github.com/Haidang150788/quanlycon/releases/download/v1.8.1/quanlycon-darwin-universal",
		"a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
		1048576,
		&ArtifactHelper{
			URL:           "https://github.com/Haidang150788/quanlycon/releases/download/v1.8.1/QuanLyCon.app.tar.gz",
			SHA256:        "b1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6b1b2",
			Size:          2097152,
			HelperVersion: "1.8.0",
		},
	)
	signed, err := KyManifest(rawManifest, priv)
	if err != nil {
		t.Fatalf("KyManifest loi: %v", err)
	}

	// 1. Chu ky that hop le
	m, err := XacMinhManifest(signed, pub)
	if err != nil {
		t.Fatalf("XacMinhManifest that bai voi chu ky dung: %v", err)
	}
	if m.PhienBan != "1.8.1" || m.MacOS == nil || m.MacOS.Daemon == nil || m.MacOS.HelperApp == nil {
		t.Fatalf("manifest giai ma sai: %+v", m)
	}

	// 2. Gia mao 1 byte trong manifest => PHAI bi chan
	tampered := signed
	b := []byte(tampered.Manifest)
	b[len(b)-2] ^= 0x01
	tampered.Manifest = string(b)
	if _, err := XacMinhManifest(tampered, pub); err == nil {
		t.Fatal("cho qua manifest bi sua 1 byte!")
	}

	// 3. Gia mao 1 byte trong chu ky => PHAI bi chan
	sigBytes, _ := base64.StdEncoding.DecodeString(signed.Sig)
	sigBytes[0] ^= 0x80
	badSig := signed
	badSig.Sig = base64.StdEncoding.EncodeToString(sigBytes)
	if _, err := XacMinhManifest(badSig, pub); err == nil {
		t.Fatal("cho qua chu ky bi sua 1 byte!")
	}

	// 4. Khoa cong khai khac => PHAI bi chan
	if _, err := XacMinhManifest(signed, pubKhac); err == nil {
		t.Fatal("cho qua manifest ky bang khoa khac!")
	}
}

func TestChongDowngradeSemVer(t *testing.T) {
	if err := KiemTraPhienBanMoi("1.8.1", "1.8.0"); err != nil {
		t.Fatalf("1.8.1 > 1.8.0 phai hop le: %v", err)
	}
	if err := KiemTraPhienBanMoi("1.10.0", "1.9.9"); err != nil {
		t.Fatalf("1.10.0 > 1.9.9 phai hop le: %v", err)
	}
	if err := KiemTraPhienBanMoi("2.0.0", "1.99.99"); err != nil {
		t.Fatalf("2.0.0 > 1.99.99 phai hop le: %v", err)
	}
	for _, tc := range [][2]string{
		{"1.8.0", "1.8.0"},
		{"1.7.9", "1.8.0"},
		{"0.9.9", "1.8.0"},
		{"1.8", "1.8.0"},
		{"", "1.8.0"},
		{"1.8.1-evil", "1.8.0"},
	} {
		if err := KiemTraPhienBanMoi(tc[0], tc[1]); err == nil {
			t.Fatalf("phai tu choi nang tu %q len %q", tc[1], tc[0])
		}
	}
}

func TestKiemTraURLTai(t *testing.T) {
	server := "https://quanlycon.example.com"
	hopLe := []string{
		"https://github.com/Haidang150788/quanlycon/releases/download/v1.8.1/quanlycon-darwin-universal",
		"https://objects.githubusercontent.com/github-production-release-asset-123/bin",
		"https://release-assets.githubusercontent.com/github-production-release-asset-123/bin",
		"https://quanlycon.example.com/ota/quanlycon-darwin-universal",
	}
	for _, u := range hopLe {
		if err := KiemTraURLTai(u, server); err != nil {
			t.Fatalf("URL hop le bi tu choi (%s): %v", u, err)
		}
	}

	cam := []string{
		"http://github.com/Haidang150788/quanlycon/releases/download/v1.8.1/bin",
		"file:///etc/passwd",
		"https://evil.com/quanlycon",
		"https://github.com.evil.com/quanlycon",
		"https://user:pass@github.com/a/b",
		"https://other.example.com/ota/bin",
		"ftp://github.com/a",
		"",
	}
	for _, u := range cam {
		if err := KiemTraURLTai(u, server); err == nil {
			t.Fatalf("URL gia mao PHAI bi chan nhung lai qua: %s", u)
		}
	}
}

func TestTaiFileAnToan(t *testing.T) {
	payload := bytes.Repeat([]byte("quanlycon-ota-binary-content-"), 200)
	sum := sha256.Sum256(payload)
	wantHash := hex.EncodeToString(sum[:])

	var srv *httptest.Server
	srv = httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/ok":
			_, _ = w.Write(payload)
		case "/bad-redirect":
			http.Redirect(w, r, "https://evil.example.invalid/bin", http.StatusFound)
		case "/big":
			_, _ = w.Write(bytes.Repeat([]byte("X"), 4096))
		default:
			http.NotFound(w, r)
		}
	}))
	defer srv.Close()

	client := srv.Client()
	tmp := t.TempDir()

	// 1. Tai dung hash & kich thuoc => PASS
	dstOK := filepath.Join(tmp, "ok.bin")
	if err := taiFileAnToanGioiHan(client, srv.URL+"/ok", srv.URL, dstOK, wantHash, int64(len(payload)), MaxKichThuocTai); err != nil {
		t.Fatalf("tai file hop le that bai: %v", err)
	}
	got, err := os.ReadFile(dstOK)
	if err != nil || !bytes.Equal(got, payload) {
		t.Fatalf("noi dung file tai ve khong khop")
	}

	// 2. Sai SHA-256 => FAIL va xoa file tam
	dstBadHash := filepath.Join(tmp, "badhash.bin")
	if err := taiFileAnToanGioiHan(client, srv.URL+"/ok", srv.URL, dstBadHash, "0000000000000000000000000000000000000000000000000000000000000000", int64(len(payload)), MaxKichThuocTai); err == nil {
		t.Fatal("sai SHA-256 phai bi tu choi")
	}
	if _, err := os.Stat(dstBadHash); !os.IsNotExist(err) {
		t.Fatal("file sai SHA-256 phai bi xoa")
	}

	// 3. Vuot gioi han dung luong => FAIL
	dstBig := filepath.Join(tmp, "big.bin")
	bigSum := sha256.Sum256(bytes.Repeat([]byte("X"), 4096))
	if err := taiFileAnToanGioiHan(client, srv.URL+"/big", srv.URL, dstBig, hex.EncodeToString(bigSum[:]), 4096, 1024); err == nil {
		t.Fatal("file vuot gioi han dung luong phai bi tu choi")
	}

	// 4. Redirect sang domain la => FAIL
	dstRedir := filepath.Join(tmp, "redir.bin")
	if err := taiFileAnToanGioiHan(client, srv.URL+"/bad-redirect", srv.URL, dstRedir, wantHash, int64(len(payload)), MaxKichThuocTai); err == nil {
		t.Fatal("redirect sang domain khong tin cay phai bi chan")
	}
}

func taoTarGz(t *testing.T, entries []struct {
	name     string
	body     string
	mode     int64
	typeflag byte
	linkname string
}) string {
	t.Helper()
	p := filepath.Join(t.TempDir(), "test.tar.gz")
	f, err := os.Create(p)
	if err != nil {
		t.Fatal(err)
	}
	gw := gzip.NewWriter(f)
	tw := tar.NewWriter(gw)
	for _, e := range entries {
		tf := e.typeflag
		if tf == 0 {
			tf = tar.TypeReg
		}
		mode := e.mode
		if mode == 0 {
			mode = 0644
		}
		hdr := &tar.Header{
			Name:     e.name,
			Mode:     mode,
			Size:     int64(len(e.body)),
			Typeflag: tf,
			Linkname: e.linkname,
		}
		if tf == tar.TypeDir || tf == tar.TypeSymlink {
			hdr.Size = 0
		}
		if err := tw.WriteHeader(hdr); err != nil {
			t.Fatal(err)
		}
		if tf == tar.TypeReg {
			if _, err := tw.Write([]byte(e.body)); err != nil {
				t.Fatal(err)
			}
		}
	}
	_ = tw.Close()
	_ = gw.Close()
	_ = f.Close()
	return p
}

func TestGiaiNenTarGzAnToan(t *testing.T) {
	// 1. Archive hop le
	good := taoTarGz(t, []struct {
		name     string
		body     string
		mode     int64
		typeflag byte
		linkname string
	}{
		{name: "QuanLyCon.app/", mode: 0755, typeflag: tar.TypeDir},
		{name: "QuanLyCon.app/Contents/MacOS/quanlycon", body: "binary-data", mode: 0755},
		{name: "QuanLyCon.app/Contents/Info.plist", body: "<plist/>", mode: 0644},
		{name: "QuanLyCon.app/Contents/Current", typeflag: tar.TypeSymlink, linkname: "Info.plist"},
	})
	dst := filepath.Join(t.TempDir(), "out")
	if err := GiaiNenTarGzAnToan(good, dst, 10<<20); err != nil {
		t.Fatalf("giai nen archive hop le that bai: %v", err)
	}
	b, err := os.ReadFile(filepath.Join(dst, "QuanLyCon.app/Contents/MacOS/quanlycon"))
	if err != nil || string(b) != "binary-data" {
		t.Fatalf("file giai nen sai: %v %q", err, string(b))
	}

	// 2. Path traversal ../ => CHAN
	evil1 := taoTarGz(t, []struct {
		name     string
		body     string
		mode     int64
		typeflag byte
		linkname string
	}{
		{name: "../pwn.txt", body: "evil"},
	})
	if err := GiaiNenTarGzAnToan(evil1, filepath.Join(t.TempDir(), "out"), 10<<20); err == nil {
		t.Fatal("PHAI chan path traversal ../")
	}

	// 3. Nested traversal => CHAN
	evil2 := taoTarGz(t, []struct {
		name     string
		body     string
		mode     int64
		typeflag byte
		linkname string
	}{
		{name: "QuanLyCon.app/../../pwn.txt", body: "evil"},
	})
	if err := GiaiNenTarGzAnToan(evil2, filepath.Join(t.TempDir(), "out"), 10<<20); err == nil {
		t.Fatal("PHAI chan nested path traversal")
	}

	// 4. Duong dan tuyet doi => CHAN
	evil3 := taoTarGz(t, []struct {
		name     string
		body     string
		mode     int64
		typeflag byte
		linkname string
	}{
		{name: "/tmp/pwn.txt", body: "evil"},
	})
	if err := GiaiNenTarGzAnToan(evil3, filepath.Join(t.TempDir(), "out"), 10<<20); err == nil {
		t.Fatal("PHAI chan duong dan tuyet doi")
	}

	// 5. Symlink thoat ra ngoai => CHAN
	evil4 := taoTarGz(t, []struct {
		name     string
		body     string
		mode     int64
		typeflag byte
		linkname string
	}{
		{name: "QuanLyCon.app/evil-link", typeflag: tar.TypeSymlink, linkname: "/etc/passwd"},
	})
	if err := GiaiNenTarGzAnToan(evil4, filepath.Join(t.TempDir(), "out"), 10<<20); err == nil {
		t.Fatal("PHAI chan symlink tro ra ngoai destDir")
	}

	// 6. Vuot gioi han dung luong giai nen => CHAN
	if err := GiaiNenTarGzAnToan(good, filepath.Join(t.TempDir(), "out"), 5); err == nil {
		t.Fatal("PHAI chan tar bomb vuot maxTotalBytes")
	}
}

func TestCanCapNhatHelperTach2Lop(t *testing.T) {
	cu := HelperInfo{HelperVersion: "1.8.0", HelperSHA256: "aaaa"}
	// Khong co helper_app trong manifest => bo qua .app
	if CanCapNhatHelper(cu, nil) {
		t.Fatal("helper_app nil phai tra false")
	}
	// Hash + version khong doi => bo qua .app (giu nguyen quyen Screen Recording!)
	if CanCapNhatHelper(cu, &ArtifactHelper{URL: "https://github.com/a/b", SHA256: "AAAA", HelperVersion: "1.8.0"}) {
		t.Fatal("hash va helper_version khong doi phai tra false")
	}
	// Hash doi => cap nhat .app
	if !CanCapNhatHelper(cu, &ArtifactHelper{URL: "https://github.com/a/b", SHA256: "bbbb", HelperVersion: "1.8.0"}) {
		t.Fatal("hash doi phai tra true")
	}
	// HelperVersion doi => cap nhat .app
	if !CanCapNhatHelper(cu, &ArtifactHelper{URL: "https://github.com/a/b", SHA256: "aaaa", HelperVersion: "1.8.1"}) {
		t.Fatal("helper_version doi phai tra true")
	}
	// Chua tung luu helper-info => cap nhat .app
	if !CanCapNhatHelper(HelperInfo{}, &ArtifactHelper{URL: "https://github.com/a/b", SHA256: "aaaa", HelperVersion: "1.8.0"}) {
		t.Fatal("chua co helper-info phai tra true")
	}
}

func TestAtomicSwapVaTuRollback(t *testing.T) {
	root := t.TempDir()
	dataDir := filepath.Join(root, "data")
	daemonPath := filepath.Join(dataDir, "quanlycon")
	appPath := filepath.Join(root, "QuanLyCon.app")
	appExe := filepath.Join(appPath, "Contents/MacOS/quanlycon")
	backupDir := filepath.Join(dataDir, "backup")

	if err := os.MkdirAll(filepath.Dir(appExe), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(dataDir, 0700); err != nil {
		t.Fatal(err)
	}
	_ = os.WriteFile(daemonPath, []byte("DAEMON-V1.8.0"), 0755)
	_ = os.WriteFile(appExe, []byte("HELPER-V1.8.0"), 0755)
	_ = os.WriteFile(filepath.Join(dataDir, "may.json"), []byte(`{"server":"https://example.test","token":"secret","id":"mac1"}`), 0600)
	_ = os.WriteFile(filepath.Join(dataDir, "quychoi.json"), []byte(`{"bat":true,"giay_con":600}`), 0600)
	_ = ghiHelperInfo(dataDir, HelperInfo{HelperVersion: "1.8.0", HelperSHA256: "hash180"})

	oldAppMtime := time.Now().Add(-2 * time.Hour).Truncate(time.Second)
	_ = os.Chtimes(appExe, oldAppMtime, oldAppMtime)

	cfg := SwapConfig{
		DataDir:    dataDir,
		DaemonPath: daemonPath,
		AppPath:    appPath,
		BackupDir:  backupDir,
	}

	// --- Kich ban 1: Chi cap nhat daemon (giu nguyen .app) ---
	stagingDaemon1 := filepath.Join(root, "stage1-daemon")
	_ = os.WriteFile(stagingDaemon1, []byte("DAEMON-V1.8.1"), 0755)
	if err := SaoLuuVaThayThe(cfg, stagingDaemon1, "", "1.8.0", "1.8.1", HelperInfo{}, 1001); err != nil {
		t.Fatalf("SaoLuuVaThayThe daemon-only loi: %v", err)
	}
	if b, _ := os.ReadFile(daemonPath); string(b) != "DAEMON-V1.8.1" {
		t.Fatalf("daemon chua doi: %q", string(b))
	}
	stApp, err := os.Stat(appExe)
	if err != nil || !stApp.ModTime().Equal(oldAppMtime) {
		t.Fatalf(".app bi dung vao khi daemon-only OTA! mtime=%v want=%v", stApp.ModTime(), oldAppMtime)
	}
	// may.json va quychoi.json phai con nguyen
	if b, _ := os.ReadFile(filepath.Join(dataDir, "may.json")); !bytes.Contains(b, []byte(`"secret"`)) {
		t.Fatal("may.json bi mat sau swap!")
	}
	if b, _ := os.ReadFile(filepath.Join(dataDir, "quychoi.json")); !bytes.Contains(b, []byte(`600`)) {
		t.Fatal("quychoi.json bi mat sau swap!")
	}

	// Xac nhan khoi dong thanh cong => xoa cho-xac-nhan.json
	infoOK, err := XacNhanCapNhatThanhCong(cfg)
	if err != nil || infoOK == nil || infoOK.NewVersion != "1.8.1" {
		t.Fatalf("XacNhanCapNhatThanhCong loi: info=%+v err=%v", infoOK, err)
	}
	if _, err := os.Stat(filepath.Join(dataDir, "cho-xac-nhan.json")); !os.IsNotExist(err) {
		t.Fatal("cho-xac-nhan.json phai bi xoa sau khi xac nhan thanh cong")
	}

	// --- Kich ban 2: Cap nhat ca daemon + helper, roi ban moi crash lien tiep => TU ROLLBACK ---
	stagingDaemon2 := filepath.Join(root, "stage2-daemon")
	_ = os.WriteFile(stagingDaemon2, []byte("DAEMON-V1.8.2-BROKEN"), 0755)
	stagingApp2 := filepath.Join(root, "stage2-app/QuanLyCon.app")
	_ = os.MkdirAll(filepath.Join(stagingApp2, "Contents/MacOS"), 0755)
	_ = os.WriteFile(filepath.Join(stagingApp2, "Contents/MacOS/quanlycon"), []byte("HELPER-V1.8.2-BROKEN"), 0755)

	if err := SaoLuuVaThayThe(cfg, stagingDaemon2, stagingApp2, "1.8.1", "1.8.2", HelperInfo{HelperVersion: "1.8.2", HelperSHA256: "hash182"}, 1002); err != nil {
		t.Fatalf("SaoLuuVaThayThe full loi: %v", err)
	}
	if b, _ := os.ReadFile(daemonPath); string(b) != "DAEMON-V1.8.2-BROKEN" {
		t.Fatalf("daemon v1.8.2 chua duoc thay")
	}
	if b, _ := os.ReadFile(appExe); string(b) != "HELPER-V1.8.2-BROKEN" {
		t.Fatalf("helper v1.8.2 chua duoc thay")
	}

	// Lan khoi dong 1 (crash_count=1) => chua rollback
	rb1, info1, err := KiemTraChoXacNhanKhiKhoiDong(cfg)
	if err != nil || rb1 || info1 == nil || info1.CrashCount != 1 {
		t.Fatalf("lan 1 sai: rb=%v info=%+v err=%v", rb1, info1, err)
	}
	// Lan khoi dong 2 (crash_count=2) => chua rollback
	rb2, info2, err := KiemTraChoXacNhanKhiKhoiDong(cfg)
	if err != nil || rb2 || info2 == nil || info2.CrashCount != 2 {
		t.Fatalf("lan 2 sai: rb=%v info=%+v err=%v", rb2, info2, err)
	}
	// Lan khoi dong 3 (crash_count=3 > 2) => TU ROLLBACK ve 1.8.1 + helper 1.8.0!
	rb3, info3, err := KiemTraChoXacNhanKhiKhoiDong(cfg)
	if err != nil || !rb3 || info3 == nil {
		t.Fatalf("lan 3 PHAI tu rollback: rb=%v info=%+v err=%v", rb3, info3, err)
	}
	if b, _ := os.ReadFile(daemonPath); string(b) != "DAEMON-V1.8.1" {
		t.Fatalf("sau rollback daemon = %q, muon DAEMON-V1.8.1", string(b))
	}
	if b, _ := os.ReadFile(appExe); string(b) != "HELPER-V1.8.0" {
		t.Fatalf("sau rollback helper = %q, muon HELPER-V1.8.0", string(b))
	}
	hi := docHelperInfo(dataDir)
	if hi.HelperVersion != "1.8.0" || hi.HelperSHA256 != "hash180" {
		t.Fatalf("sau rollback helper-info = %+v, muon 1.8.0/hash180", hi)
	}
	if b, _ := os.ReadFile(filepath.Join(dataDir, "may.json")); !bytes.Contains(b, []byte(`"secret"`)) {
		t.Fatal("may.json bi mat sau rollback!")
	}
	if _, err := os.Stat(filepath.Join(dataDir, "cho-xac-nhan.json")); !os.IsNotExist(err) {
		t.Fatal("cho-xac-nhan.json phai bi xoa sau rollback")
	}
	if _, err := os.Stat(filepath.Join(dataDir, "da-rollback.json")); err != nil {
		t.Fatalf("da-rollback.json phai duoc tao sau rollback: %v", err)
	}
}

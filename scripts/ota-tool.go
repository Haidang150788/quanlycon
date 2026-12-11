// Cong cu dong goi & ky so OTA (Ed25519 + SHA-256) dung thu vien chuan Go.
// Cach dung:
//
//	go run scripts/ota-tool.go genkey -priv khoa-cap-nhat.key -pub-go agent/capnhat_khoa.go [-force]
//	go run scripts/ota-tool.go sign -priv khoa-cap-nhat.key -version 1.8.0 -daemon <bin> -daemon-url <url> [-helper <tar.gz> -helper-url <url> -helper-version <hv>] [-ngay YYYY-MM-DD] [-ghi-chu "..."] -out manifest-signed.json
//	go run scripts/ota-tool.go verify -pub-go agent/capnhat_khoa.go -manifest manifest-signed.json
package main

import (
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

type artifactFile struct {
	URL    string `json:"url"`
	SHA256 string `json:"sha256"`
	Size   int64  `json:"size"`
}

type artifactHelper struct {
	URL           string `json:"url"`
	SHA256        string `json:"sha256"`
	Size          int64  `json:"size"`
	HelperVersion string `json:"helper_version"`
}

type manifestMacOS struct {
	Daemon    *artifactFile   `json:"daemon"`
	HelperApp *artifactHelper `json:"helper_app,omitempty"`
}

type manifestOTA struct {
	PhienBan string         `json:"phien_ban"`
	Ngay     string         `json:"ngay"`
	GhiChu   string         `json:"ghi_chu"`
	MacOS    *manifestMacOS `json:"macos"`
}

type manifestSigned struct {
	Manifest string `json:"manifest"`
	Sig      string `json:"sig"`
}

func sha256VaSize(path string) (string, int64, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", 0, err
	}
	defer f.Close()
	h := sha256.New()
	n, err := io.Copy(h, f)
	if err != nil {
		return "", 0, err
	}
	return hex.EncodeToString(h.Sum(nil)), n, nil
}

func cmdGenKey(args []string) error {
	fs := flag.NewFlagSet("genkey", flag.ExitOnError)
	privPath := fs.String("priv", "khoa-cap-nhat.key", "duong dan luu private key (gitignored)")
	pubGoPath := fs.String("pub-go", "agent/capnhat_khoa.go", "duong dan file Go nhung public key")
	force := fs.Bool("force", false, "ghi de private key da ton tai")
	_ = fs.Parse(args)

	if !*force {
		if _, err := os.Stat(*privPath); err == nil {
			return fmt.Errorf("file khoa bi mat %s da ton tai (dung -force neu thuc su muon tao khoa moi va thay the)", *privPath)
		}
	}
	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		return fmt.Errorf("sinh khoa Ed25519: %w", err)
	}
	privB64 := base64.StdEncoding.EncodeToString(priv)
	pubB64 := base64.StdEncoding.EncodeToString(pub)

	if err := os.MkdirAll(filepath.Dir(*privPath), 0700); err != nil {
		return err
	}
	if err := os.WriteFile(*privPath, []byte(privB64+"\n"), 0600); err != nil {
		return fmt.Errorf("ghi private key: %w", err)
	}
	if err := os.Chmod(*privPath, 0600); err != nil {
		return err
	}

	goSrc := fmt.Sprintf(`package main

import (
	"crypto/ed25519"
	"encoding/base64"
	"fmt"
	"strings"
)

// Khoa cong khai Ed25519 dung de xac minh chu ky manifest-signed.json khi tu cap nhat tu xa (OTA).
// Sinh tu scripts/tao-khoa-cap-nhat.sh; khoa bi mat tuong ung nam o file gitignored khoa-cap-nhat.key.
// Khai bao var (khong const) de unit test co the ghi de bang cap khoa tam.
var KhoaCongKhaiCapNhatBase64 = %q

func layKhoaCongKhaiCapNhat() (ed25519.PublicKey, error) {
	s := strings.TrimSpace(KhoaCongKhaiCapNhatBase64)
	if s == "" {
		return nil, fmt.Errorf("chưa cấu hình khoá công khai cập nhật")
	}
	raw, err := base64.StdEncoding.DecodeString(s)
	if err != nil {
		return nil, fmt.Errorf("khoá công khai cập nhật không hợp lệ: %%w", err)
	}
	if len(raw) != ed25519.PublicKeySize {
		return nil, fmt.Errorf("khoá công khai cập nhật sai độ dài (%%d byte)", len(raw))
	}
	return ed25519.PublicKey(raw), nil
}
`, pubB64)

	if err := os.WriteFile(*pubGoPath, []byte(goSrc), 0644); err != nil {
		return fmt.Errorf("ghi %s: %w", *pubGoPath, err)
	}
	fmt.Printf("Da sinh cap khoa Ed25519:\n  Private key (0600, gitignored): %s\n  Public key (%s): %s\n", *privPath, *pubGoPath, pubB64)
	return nil
}

func docPrivateKey(path string) (ed25519.PrivateKey, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	raw, err := base64.StdEncoding.DecodeString(strings.TrimSpace(string(b)))
	if err != nil {
		return nil, fmt.Errorf("giai ma base64 private key: %w", err)
	}
	if len(raw) == ed25519.SeedSize {
		return ed25519.NewKeyFromSeed(raw), nil
	}
	if len(raw) != ed25519.PrivateKeySize {
		return nil, fmt.Errorf("private key sai do dai (%d byte)", len(raw))
	}
	return ed25519.PrivateKey(raw), nil
}

func cmdSign(args []string) error {
	fs := flag.NewFlagSet("sign", flag.ExitOnError)
	privPath := fs.String("priv", "khoa-cap-nhat.key", "duong dan private key")
	version := fs.String("version", "", "phien ban SemVer, vd 1.8.0")
	ngay := fs.String("ngay", time.Now().Format("2006-01-02"), "ngay phat hanh YYYY-MM-DD")
	ghiChu := fs.String("ghi-chu", "", "ghi chu phien ban")
	daemonPath := fs.String("daemon", "", "duong dan file binary daemon universal")
	daemonURL := fs.String("daemon-url", "", "URL HTTPS tai binary daemon")
	helperPath := fs.String("helper", "", "duong dan file QuanLyCon.app.tar.gz (tuy chon)")
	helperURL := fs.String("helper-url", "", "URL HTTPS tai QuanLyCon.app.tar.gz")
	helperVer := fs.String("helper-version", "", "phien ban helper_app (mac dinh = version)")
	outPath := fs.String("out", "manifest-signed.json", "duong dan file manifest-signed.json dau ra")
	_ = fs.Parse(args)

	if *version == "" || *daemonPath == "" || *daemonURL == "" {
		return fmt.Errorf("can truyen -version, -daemon va -daemon-url")
	}
	priv, err := docPrivateKey(*privPath)
	if err != nil {
		return fmt.Errorf("doc private key: %w", err)
	}
	dHash, dSize, err := sha256VaSize(*daemonPath)
	if err != nil {
		return fmt.Errorf("tinh sha256 daemon: %w", err)
	}
	m := manifestOTA{
		PhienBan: *version,
		Ngay:     *ngay,
		GhiChu:   *ghiChu,
		MacOS: &manifestMacOS{
			Daemon: &artifactFile{
				URL:    *daemonURL,
				SHA256: dHash,
				Size:   dSize,
			},
		},
	}
	if *helperPath != "" {
		if *helperURL == "" {
			return fmt.Errorf("co -helper thi phai truyen -helper-url")
		}
		hHash, hSize, err := sha256VaSize(*helperPath)
		if err != nil {
			return fmt.Errorf("tinh sha256 helper: %w", err)
		}
		hv := *helperVer
		if hv == "" {
			hv = *version
		}
		m.MacOS.HelperApp = &artifactHelper{
			URL:           *helperURL,
			SHA256:        hHash,
			Size:          hSize,
			HelperVersion: hv,
		}
	}

	canonicalBytes, err := json.Marshal(m)
	if err != nil {
		return err
	}
	sig := ed25519.Sign(priv, canonicalBytes)
	signed := manifestSigned{
		Manifest: string(canonicalBytes),
		Sig:      base64.StdEncoding.EncodeToString(sig),
	}
	outBytes, err := json.MarshalIndent(signed, "", "  ")
	if err != nil {
		return err
	}
	outBytes = append(outBytes, '\n')
	if err := os.MkdirAll(filepath.Dir(*outPath), 0755); err != nil {
		return err
	}
	if err := os.WriteFile(*outPath, outBytes, 0644); err != nil {
		return err
	}
	fmt.Printf("Da ky manifest %s -> %s\n", *version, *outPath)
	return nil
}

func docPublicKeyTuGo(path string) (ed25519.PublicKey, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	re := regexp.MustCompile(`KhoaCongKhaiCapNhatBase64\s*=\s*"([^"]+)"`)
	m := re.FindSubmatch(b)
	if len(m) < 2 {
		return nil, fmt.Errorf("khong tim thay KhoaCongKhaiCapNhatBase64 trong %s", path)
	}
	raw, err := base64.StdEncoding.DecodeString(string(m[1]))
	if err != nil || len(raw) != ed25519.PublicKeySize {
		return nil, fmt.Errorf("public key trong %s khong hop le", path)
	}
	return ed25519.PublicKey(raw), nil
}

func cmdVerify(args []string) error {
	fs := flag.NewFlagSet("verify", flag.ExitOnError)
	pubGoPath := fs.String("pub-go", "agent/capnhat_khoa.go", "duong dan file Go chua public key")
	manifestPath := fs.String("manifest", "manifest-signed.json", "duong dan file manifest-signed.json")
	_ = fs.Parse(args)

	pub, err := docPublicKeyTuGo(*pubGoPath)
	if err != nil {
		return err
	}
	b, err := os.ReadFile(*manifestPath)
	if err != nil {
		return err
	}
	var ms manifestSigned
	if err := json.Unmarshal(b, &ms); err != nil {
		return fmt.Errorf("parse JSON manifest-signed: %w", err)
	}
	sig, err := base64.StdEncoding.DecodeString(strings.TrimSpace(ms.Sig))
	if err != nil || len(sig) != ed25519.SignatureSize {
		return fmt.Errorf("chu ky base64 khong hop le")
	}
	if !ed25519.Verify(pub, []byte(ms.Manifest), sig) {
		return fmt.Errorf("XAC MINH CHU KY ED25519 THAT BAI")
	}
	var m manifestOTA
	if err := json.Unmarshal([]byte(ms.Manifest), &m); err != nil {
		return fmt.Errorf("parse noi dung manifest: %w", err)
	}
	fmt.Printf("CHU KY HOP LE: phien_ban=%s ngay=%s daemon_sha256=%s\n", m.PhienBan, m.Ngay, m.MacOS.Daemon.SHA256)
	return nil
}

func main() {
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "Cach dung: go run scripts/ota-tool.go <genkey|sign|verify> [flags]")
		os.Exit(2)
	}
	var err error
	switch os.Args[1] {
	case "genkey":
		err = cmdGenKey(os.Args[2:])
	case "sign":
		err = cmdSign(os.Args[2:])
	case "verify":
		err = cmdVerify(os.Args[2:])
	default:
		err = fmt.Errorf("lenh khong hop le: %s", os.Args[1])
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, "LOI:", err)
		os.Exit(1)
	}
}

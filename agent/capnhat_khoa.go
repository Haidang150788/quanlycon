package main

import (
	"crypto/ed25519"
	"encoding/base64"
	"fmt"
	"strings"
)

// Khoa cong khai Ed25519 dung de xac minh chu ky manifest-signed.json khi tu cap nhat tu xa (OTA).
// Sinh tu scripts/tao-khoa-cap-nhat.sh; khoa bi mat tuong ung nam o file gitignored khoa-cap-nhat.key.
// Khai bao var (khong const) de unit test co the ghi de bang cap khoa tam.
var KhoaCongKhaiCapNhatBase64 = "MOuYywD75jtSVSbWHsvUv4YAQi6QpSnHsxx5rbHgDYg="

func layKhoaCongKhaiCapNhat() (ed25519.PublicKey, error) {
	s := strings.TrimSpace(KhoaCongKhaiCapNhatBase64)
	if s == "" {
		return nil, fmt.Errorf("chưa cấu hình khoá công khai cập nhật")
	}
	raw, err := base64.StdEncoding.DecodeString(s)
	if err != nil {
		return nil, fmt.Errorf("khoá công khai cập nhật không hợp lệ: %w", err)
	}
	if len(raw) != ed25519.PublicKeySize {
		return nil, fmt.Errorf("khoá công khai cập nhật sai độ dài (%d byte)", len(raw))
	}
	return ed25519.PublicKey(raw), nil
}

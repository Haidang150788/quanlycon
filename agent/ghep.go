package main

// Cai bang ma moi + ma QR ghep dien thoai (server: worker/src/giadinh.js, /api/dang-ky, /api/may/ma-ghep).
//
//	Bo me go ma moi luc cai => server tao gia dinh + khoa rieng cho may nay + ma ghep dung 1 lan (15 phut).
//	Cua so cai (quyen Admin) in QR dan toi <server>/#ghep=<ma>; quet bang dien thoai => dat PIN => dieu khien.
//	QR KHONG hien o trang 127.0.0.1:47123 vi tai khoan cua con mo duoc trang do.

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"rsc.io/qr"
)

// Cung bo chu voi worker/src/giadinh.js CHU_MOI (bo 0/O, 1/I/L).
const chuMoi = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"

// "k7q2 9xpa" => "K7Q2-9XPA"; sai khuon => "".
func chuanHoaMaMoi(s string) string {
	var b strings.Builder
	for _, c := range strings.ToUpper(s) {
		if (c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') {
			b.WriteRune(c)
		}
	}
	t := b.String()
	if len(t) != 8 {
		return ""
	}
	for _, c := range t {
		if !strings.ContainsRune(chuMoi, c) {
			return ""
		}
	}
	return t[:4] + "-" + t[4:]
}

type ketQuaDangKy struct {
	Token  string `json:"token"`
	May    string `json:"may"`
	MaGhep string `json:"ma_ghep"`
	MaGd   string `json:"ma_gd"`
	Loi    string `json:"loi"`
}

func goiServer(server, duong, token string, body any, kq any) error {
	raw, _ := json.Marshal(body)
	req, _ := http.NewRequest("POST", strings.TrimRight(server, "/")+duong, bytes.NewReader(raw))
	req.Header.Set("content-type", "application/json")
	if token != "" {
		req.Header.Set("authorization", "Bearer "+token)
	}
	res, err := (&http.Client{Timeout: 20 * time.Second}).Do(req)
	if err != nil {
		return fmt.Errorf("không kết nối được %s: %w", server, err)
	}
	defer res.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(res.Body, 1<<16))
	var l struct {
		Loi string `json:"loi"`
	}
	_ = json.Unmarshal(b, &l)
	if res.StatusCode != 200 {
		if l.Loi == "" {
			l.Loi = fmt.Sprintf("server trả %d", res.StatusCode)
		}
		return fmt.Errorf("%s", l.Loi)
	}
	return json.Unmarshal(b, kq)
}

func dangKyBangMaMoi(server, ma, ten string) (ketQuaDangKy, error) {
	var kq ketQuaDangKy
	err := goiServer(server, "/api/dang-ky", "", map[string]string{"ma_moi": ma, "ten": ten, "phien_ban": PhienBan}, &kq)
	if err == nil && (kq.Token == "" || kq.May == "") {
		err = fmt.Errorf("server không trả khoá máy")
	}
	return kq, err
}

func layMaGhep(ch CauHinhMay) (string, error) {
	var kq struct {
		MaGhep string `json:"ma_ghep"`
	}
	if err := goiServer(ch.Server, "/api/may/ma-ghep", ch.Token, map[string]string{}, &kq); err != nil {
		return "", err
	}
	return kq.MaGhep, nil
}

func linkGhep(server, ma string) string { return strings.TrimRight(server, "/") + "/#ghep=" + ma }

// Ve QR bang ky tu nua o (moi o chu = 2 hang diem). Nen console den, chu trang => in nguoc:
// diem SANG cua QR la ky tu sang, diem TOI la khoang trang. Vien sang 2 o de camera bat duoc.
func veQR(noiDung string) (string, error) {
	c, err := qr.Encode(noiDung, qr.M)
	if err != nil {
		return "", err
	}
	const vien = 2
	sang := func(x, y int) bool { return !c.Black(x-vien, y-vien) }
	n := c.Size + 2*vien
	var b strings.Builder
	for y := 0; y < n; y += 2 {
		b.WriteString("  ")
		for x := 0; x < n; x++ {
			tren, duoi := sang(x, y), y+1 >= n || sang(x, y+1)
			switch {
			case tren && duoi:
				b.WriteString("█")
			case tren:
				b.WriteString("▀")
			case duoi:
				b.WriteString("▄")
			default:
				b.WriteString(" ")
			}
		}
		b.WriteString("\n")
	}
	return b.String(), nil
}

func inGhep(server, ma string) {
	link := linkGhep(server, ma)
	fmt.Println()
	fmt.Println("=== GHÉP ĐIỆN THOẠI CỦA BỐ MẸ ===")
	fmt.Println("Mở camera điện thoại, quét mã dưới đây rồi đặt PIN (mã dùng 1 lần, trong 15 phút):")
	fmt.Println()
	if q, err := veQR(link); err == nil {
		fmt.Print(q)
	}
	fmt.Println()
	fmt.Println("Không quét được thì gõ địa chỉ này vào trình duyệt điện thoại:")
	fmt.Println("  " + link)
	fmt.Println("Đừng để con thấy mã này. Cần mã mới: chạy \"quanlycon.exe ghep\" bằng quyền Administrator.")
}

// Lenh `ghep`: in QR moi cho may da cai (can quyen doc may.json = Admin).
func ghepLai() error {
	ch, err := napCauHinh()
	if err != nil {
		return fmt.Errorf("máy này chưa cài (hoặc chưa chạy bằng quyền Administrator): %w", err)
	}
	ma, err := layMaGhep(ch)
	if err != nil {
		return err
	}
	inGhep(ch.Server, ma)
	return nil
}

// Phan mem chay nen tren may Windows cua con. Moi 30 giay hoi server (Cloudflare Worker o ../worker),
// moi 2 giay tu tinh "co chan khong" theo gio server roi ap dung:
//   - file hosts + chinh sach Chrome/Edge (URLBlocklist, tat DNS-over-HTTPS, tat an danh)
//   - dong cac tien trinh game/app bi chan
//   - bao truoc 5 & 1 phut, dong trinh duyet khi het gio giai lao
//   - khoa man hinh khi Sep bam tren dien thoai
//
// Lenh (chay bang quyen Administrator):
//
//	quanlycon.exe cai <AGENT_TOKEN|ma moi> [server]   cai dich vu chay nen
//	quanlycon.exe ghep                          in ma QR moi de ghep dien thoai bo me
//	quanlycon.exe go                            go dich vu + tra hosts/chinh sach ve nhu cu
//	quanlycon.exe thu                           chay o cua so (go loi), Ctrl+C de dung
//	quanlycon.exe xem                           in trang thai dang ap dung
package main

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

const PhienBan = "1.9.1"

// Gan luc build (scripts/build-exe.sh): -X main.ServerMacDinh=https://... -X main.CauHoiBo=...
// Bo trong thi luc cai se hoi dia chi server.
var ServerMacDinh = ""

// Hien cho con moi khi mo game/app bi chan (toi da 1 lan/5 phut moi app).
var CauHoiBo = "Hỏi bố mẹ nếu muốn chơi."

// Trinh duyet bi dong khi het gio giai lao (neu bo me bat "tu dong trinh duyet").
var trinhDuyet = []string{
	// Windows
	"chrome.exe", "msedge.exe", "firefox.exe", "opera.exe", "brave.exe", "browser.exe", "coccoc.exe",
	// macOS
	"google chrome", "microsoft edge", "safari", "firefox", "brave browser", "arc", "opera", "vivaldi",
	"orion", "duckduckgo", "tor browser", "zen", "chromium", "waterfox", "librewolf", "floorp", "thorium",
	"yandex", "coccoc", "dia", "comet",
}

type CauHinhMay struct {
	Server string `json:"server"`
	Token  string `json:"token"`
	ID     string `json:"id"`
}

type SuKien struct {
	Ts      int64  `json:"ts"`
	Loai    string `json:"loai"`
	NoiDung string `json:"noi_dung"`
}

// Luu xuong dia de mat mang / khoi dong lai van chan theo lan cuoi.
type BoNho struct {
	Ban    *Ban  `json:"ban"`
	DaKhoa int64 `json:"da_khoa"`
	DaChup int64 `json:"da_chup"`
}

type TacNhan struct {
	ch      CauHinhMay
	mu      sync.Mutex
	ban     *Ban
	gioSv   int64     // gio server lan hoi cuoi (ms)
	gocDH   time.Time // thoi diem may nhan gio do (monotonic, doi gio Windows khong anh huong)
	coGioSv bool
	daKhoa  int64
	hang    []SuKien
	ghiChu  string

	daApDung   string // khoa cua bo hosts/chinh sach dang ap
	chanTruoc  bool
	mienDaChan []string // danh sach ten mien server gui o nhip chan truoc (nil = chua co moc)
	daBao      map[int]bool
	lanBaoDong map[string]time.Time

	// Ban 2 + 3
	kc       *KhoaCai
	xinGio   trangXin
	lanHoiOK time.Time
	daQD     map[string]bool
	dangHoi  int32
	daThuNen bool

	// Ban 4
	gs     *GiamSat
	daChup int64

	// Ban 5
	extLuc map[string]time.Time // "chrome"|"edge" => lan cuoi extension bao ve
	daExt  string

	// Ban 9 — quy phut choi tich luy
	kichNhip      chan struct{}
	quyChoDongBo  bool
	quyLyDoDongBo string
	lanKhoaGio    time.Time

	// Ban 10 — tu cap nhat tu xa (OTA)
	dangCapNhat    int32
	daThuOTAYeuCau int64

	// Ban 12 — che do khoa web tuyet doi khi lam bai Toan (chong dung AI)
	daKhoaLamBai     bool
	khoaLamBaiBatLuc int64
	lamBaiTruoc      bool
	lanKichHoi       time.Time

	// Ban 17 (1.8.5) — theo doi dau hieu vuot rao / chiem quyen thiet bi (chay ca trong gio choi)
	vr *GiamSatVuotRao

	// Ban 19 (1.8.7) — nhan biet bo me bam Mo tam / Tat chan lan nua khi da mo chan de kich reload Chrome
	coMocBoMo  bool
	batTruoc   bool
	moTamTruoc int64

	// Ban 30 (1.9.0) — ket qua doc lai tu may sau khi ap loc web xau, hien canh ten may tren dien thoai
	ghiChuLoc string

	// Ban 31 (1.9.1) — canh bo nho dich vu DNS (bonhodns.go), giu boi mu
	ghiChuDNS  string
	locLanGhi  time.Time
	locDangGhi bool
	locGon     bool
}

type trangXin struct {
	ID        string
	TrangThai string
	Phut      int
	Luc       int64
}

type ketQuaXin struct {
	ID        string `json:"id"`
	TrangThai string `json:"trang_thai"`
	GhiChu    string `json:"ghi_chu"`
	Loi       string `json:"loi"`
}

// Ly do dich vu dung: "tay" (ai do bam Stop) | "tat_may". Dat boi may_windows.go truoc khi dong kenh dung.
var lyDoDung atomic.Value

func thuMuc() string { return thuMucDuLieu() }

func (t *TacNhan) gioHienTai() int64 {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.coGioSv {
		return t.gioSv + time.Since(t.gocDH).Milliseconds()
	}
	return time.Now().UnixMilli()
}

func (t *TacNhan) suKien(loai, noiDung string) {
	log.Printf("[%s] %s", loai, noiDung)
	t.mu.Lock()
	defer t.mu.Unlock()
	if len(t.hang) < 200 {
		t.hang = append(t.hang, SuKien{Ts: time.Now().UnixMilli(), Loai: loai, NoiDung: noiDung})
	}
}

func docJSON(p string, v any) error {
	b, err := os.ReadFile(p)
	if err != nil {
		return err
	}
	return json.Unmarshal(b, v)
}

func ghiJSON(p string, v any) error {
	b, _ := json.MarshalIndent(v, "", "  ")
	tmp := p + ".tmp"
	if err := os.WriteFile(tmp, b, 0600); err != nil {
		return err
	}
	return os.Rename(tmp, p)
}

func (t *TacNhan) luuBoNho() {
	t.mu.Lock()
	bn := BoNho{Ban: t.ban, DaKhoa: t.daKhoa, DaChup: t.daChup}
	t.mu.Unlock()
	if err := ghiJSON(filepath.Join(thuMuc(), "bonho.json"), bn); err != nil {
		log.Printf("khong luu duoc bonho.json: %v", err)
	}
}

var http15 = &http.Client{Timeout: 15 * time.Second}

func (t *TacNhan) hoiServer() error {
	t.mu.Lock()
	gui := t.hang
	t.hang = nil
	ghiChu := t.ghiChu
	daKhoaLB := t.daKhoaLamBai
	batLucLB := t.khoaLamBaiBatLuc
	t.mu.Unlock()
	ten, _ := os.Hostname()
	var hd []HoatDong
	if t.gs != nil {
		hd = t.gs.layHang()
	}
	mang := layThongTinMangCoCache(time.Now())
	payload := map[string]any{
		"id":              t.ch.ID,
		"ten":             ten,
		"phien_ban":       PhienBan,
		"su_kien":         gui,
		"ghi_chu":         ghiChu,
		"hoat_dong":       hd,
		"da_khoa_lam_bai": daKhoaLB,
		"wifi_ssid":       mang.WifiSSID,
		"gateway_mac":     mang.GatewayMAC,
	}
	if daKhoaLB && batLucLB > 0 {
		payload["lam_bai_bat_luc"] = batLucLB
	}
	body, _ := json.Marshal(payload)
	req, _ := http.NewRequest("POST", strings.TrimRight(t.ch.Server, "/")+"/api/may/hoi", bytes.NewReader(body))
	req.Header.Set("content-type", "application/json")
	req.Header.Set("authorization", "Bearer "+t.ch.Token)
	gocGui := time.Now()
	res, err := http15.Do(req)
	traLai := func() { // gui hong => giu su kien de lan sau gui lai
		t.mu.Lock()
		t.hang = append(gui, t.hang...)
		t.mu.Unlock()
		if t.gs != nil {
			t.gs.traHang(hd)
		}
	}
	if err != nil {
		traLai()
		return err
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if res.StatusCode != 200 {
		traLai()
		return fmt.Errorf("server tra %d: %s", res.StatusCode, strings.TrimSpace(string(raw)))
	}
	var b Ban
	if err := json.Unmarshal(raw, &b); err != nil || b.Now == 0 {
		traLai()
		return fmt.Errorf("server tra sai khuon: %v", err)
	}
	// Gio server o giua luc gui va luc nhan.
	tre := time.Since(gocGui) / 2
	t.hopNhatQuyChoiTuServer(&b, b.Now)
	t.mu.Lock()
	t.ban = &b
	t.gioSv = b.Now
	t.gocDH = gocGui.Add(tre)
	t.coGioSv = true
	t.lanHoiOK = time.Now()
	t.mu.Unlock()
	t.luuBoNho()
	t.xuLyXacNhanSauHoiServer()
	t.kichHoatNhip()
	t.xuLyQuyetDinh(b.QuyetDinh)
	if b.CapNhat != nil {
		t.kiemTraVaChayCapNhatOTA(b.CapNhat)
	}
	return nil
}

// Gui yeu cau len server (xin them gio / xin chay phan mem la).
func (t *TacNhan) xinServer(body map[string]any) (ketQuaXin, error) {
	body["may"] = t.ch.ID
	raw, _ := json.Marshal(body)
	req, _ := http.NewRequest("POST", strings.TrimRight(t.ch.Server, "/")+"/api/may/xin", bytes.NewReader(raw))
	req.Header.Set("content-type", "application/json")
	req.Header.Set("authorization", "Bearer "+t.ch.Token)
	c := &http.Client{Timeout: 10 * time.Second}
	res, err := c.Do(req)
	if err != nil {
		return ketQuaXin{}, fmt.Errorf("không kết nối được: %w", err)
	}
	defer res.Body.Close()
	var kq ketQuaXin
	_ = json.NewDecoder(io.LimitReader(res.Body, 1<<16)).Decode(&kq)
	if res.StatusCode != 200 {
		if kq.Loi == "" {
			kq.Loi = fmt.Sprintf("server trả %d", res.StatusCode)
		}
		return kq, fmt.Errorf("%s", kq.Loi)
	}
	if kq.ID == "" {
		return kq, fmt.Errorf("server không trả mã yêu cầu")
	}
	return kq, nil
}

func (t *TacNhan) xuLyQuyetDinh(ds []QuyetDinh) {
	for _, qd := range ds {
		t.mu.Lock()
		if t.daQD == nil || len(t.daQD) > 500 {
			t.daQD = map[string]bool{}
		}
		thay := t.daQD[qd.ID]
		t.daQD[qd.ID] = true
		laXinCuaCon := qd.Loai == "gio" && qd.ID == t.xinGio.ID
		if laXinCuaCon {
			t.xinGio.TrangThai = qd.TrangThai
		}
		t.mu.Unlock()
		if thay {
			continue
		}
		switch {
		case qd.Loai == "chay" && t.kc != nil:
			t.kc.XuLyQuyetDinh(qd)
		case laXinCuaCon && qd.TrangThai == "dong_y":
			baoNguoiDung("Bố mẹ đã đồng ý", fmt.Sprintf("Con được thêm %d phút. Chơi vui nhé!", qd.Phut))
		case laXinCuaCon && qd.TrangThai == "tu_choi":
			baoNguoiDung("Bố mẹ chưa đồng ý", "Lần này bố mẹ chưa cho thêm giờ.")
		}
	}
}

func coKhong(b bool) string {
	if b {
		return "xem theo kênh"
	}
	return "chặn hẳn"
}

// Hien tren dien thoai canh ten may: extension YouTube co dang chay khong.
func ghiChuExt(b *Ban, chrome, edge bool) string {
	if b == nil || (b.ExtChrome == "" && b.ExtEdge == "") {
		return ""
	}
	p := []string{}
	if b.ExtChrome != "" {
		p = append(p, "Chrome "+map[bool]string{true: "✓", false: "✗"}[chrome])
	}
	if b.ExtEdge != "" {
		p = append(p, "Edge "+map[bool]string{true: "✓", false: "✗"}[edge])
	}
	return "Extension YouTube: " + strings.Join(p, ", ")
}

func khoaDanhSach(a, b []string) string {
	x := append([]string{}, a...)
	y := append([]string{}, b...)
	sort.Strings(x)
	sort.Strings(y)
	return strings.Join(x, ",") + "|" + strings.Join(y, ",")
}

func khoaDanhSachChan(d DanhSachChan) string {
	loc := ""
	if d.Loc != nil {
		loc = "|loc=" + d.Loc.Khoa
	}
	return khoaDanhSach(d.Mien, d.UrlChrome) + "|" +
		khoaDanhSach(nil, d.UrlEdge) + "|" +
		khoaDanhSach(nil, d.UrlCho) + "|" +
		fmt.Sprintf("lb=%t|kgh=%t", d.CheDoLamBai, d.KhongGioiHan) + loc
}

func locGhi(l *BoLocXau) string {
	if l.Nho {
		return fmt.Sprintf(" (danh sách gọn %d tên miền)", len(l.URL))
	}
	return fmt.Sprintf(" (%d tên miền)", len(l.Hosts))
}

// baoLocXau: doc lai tu may xem loc web xau da vao that chua, ghi nhat ky khi ket qua doi.
func (t *TacNhan) baoLocXau(d DanhSachChan) {
	moi := ""
	if d.Loc != nil {
		if thieu := kiemLocXau(d); len(thieu) > 0 {
			moi = " · Lọc web xấu ✗ thiếu " + strings.Join(thieu, ", ")
		} else {
			moi = " · Lọc web xấu ✓"
			if d.Loc.Nho {
				moi += " (bản gọn)"
			}
		}
	}
	if moi == t.ghiChuLoc {
		return
	}
	t.ghiChuLoc = moi
	switch {
	case moi == "":
		t.suKien("ap_dung", "Đã tắt lọc web người lớn & cờ bạc")
	case strings.Contains(moi, "✓"):
		t.suKien("ap_dung", "Đã bật lọc web người lớn & cờ bạc"+locGhi(d.Loc)+" + tìm kiếm an toàn — đọc lại trên máy thấy đủ")
	default:
		t.suKien("loi", "Lọc web người lớn & cờ bạc chưa vào đủ:"+strings.TrimPrefix(moi, " · Lọc web xấu ✗"))
	}
}

func (t *TacNhan) nhip() {
	now := t.gioHienTai()
	t.mu.Lock()
	b := t.ban
	t.mu.Unlock()
	if b == nil {
		return // chua tung nhan cau hinh => khong lam gi (khong doan)
	}
	if b.LocXau != nil && !LocXauDangBat(b) {
		boHostsGon()
	}

	// Cap nhat trang thai quy phut choi theo dong ho server (het gio -> chan lai ngay; cham gio khoa -> tu tam dung & khoa man hinh).
	dangKhoa := DangGioKhoa(b, now)
	if b.QuyChoi != nil {
		t.mu.Lock()
		qTruoc := *b.QuyChoi
		qMoi, doi, vuaHetGio := CapNhatQuyChoi(qTruoc, now, dangKhoa)
		if doi {
			qMoi.CapNhatLuc = now
			qCopy := qMoi
			b.QuyChoi = &qCopy
			if vuaHetGio || (dangKhoa && qTruoc.DangChoi && !qMoi.DangChoi) {
				t.quyChoDongBo = true
			}
		}
		t.mu.Unlock()
		if doi {
			t.luuQuyChoi(&qMoi)
			if vuaHetGio {
				t.suKien("quy_choi", "Hết quỹ phút chơi (00:00) — bật chặn lại ngay")
				baoNguoiDung("Hết giờ chơi rồi!", "Quỹ phút chơi đã về 00:00. Chế độ chặn đã bật lại.")
				go func(q QuyChoi) { _ = t.guiQuyChoiServer("dong_bo", "Hết quỹ phút chơi (00:00)", q) }(qMoi)
			} else if dangKhoa && qTruoc.DangChoi && !qMoi.DangChoi {
				t.suKien("quy_choi", fmt.Sprintf("Chạm giờ khoá màn hình — tự tạm dừng quỹ chơi (giữ lại %s)", DinhDangGiay(qMoi.GiayCon)))
				go func(q QuyChoi) {
					_ = t.guiQuyChoiServer("tam_dung", "Chạm giờ khoá màn hình — tự tạm dừng quỹ chơi", q)
				}(qMoi)
				t.lanKhoaGio = time.Now()
				_ = khoaManHinh()
			}
		}
	}
	if dangKhoa && time.Since(t.lanKhoaGio) >= time.Minute {
		t.lanKhoaGio = time.Now()
		_ = khoaManHinh()
	}

	biChan := DangChan(b, now)
	lamBai := DangLamBai(b, now)
	if b.CheDoLamBai != nil && b.CheDoLamBai.Bat && !lamBai {
		// Tu dong tat local khi qua han 45 phut (offline) hoac khi bat dau gio choi.
		b.CheDoLamBai.Bat = false
	}
	if lamBai && b.CheDoLamBai != nil && strings.TrimSpace(b.CheDoLamBai.UrlHoc) == "" && strings.TrimSpace(t.ch.Server) != "" {
		b.CheDoLamBai.UrlHoc = strings.TrimRight(strings.TrimSpace(t.ch.Server), "/") + "/hoc"
	}

	extChrome, extEdge := t.extDangSong()
	d := TinhDanhSachChanVoiGio(b, now, extChrome, extEdge)
	mien := d.Mien

	// Ep cai extension YouTube theo kenh khi server co ma extension (trong gio choi khong gioi han -> go bo het).
	extC, extE := b.ExtChrome, b.ExtEdge
	if d.KhongGioiHan {
		extC, extE = "", ""
	}
	if ke := extC + "|" + extE; ke != t.daExt {
		if err := datExtension(dongForcelist(extC, khoChrome), dongForcelist(extE, khoEdge)); err != nil {
			t.suKien("loi", "Không đặt được chính sách cài extension: "+err.Error())
		} else {
			t.daExt = ke
		}
	}

	k := khoaDanhSachChan(d)
	apDungOK := true
	kichLaiMoChan := t.coMocBoMo && !biChan && !lamBai && k == t.daApDung &&
		((t.batTruoc && !b.Bat) || (b.MoTamDen > t.moTamTruoc && b.MoTamDen > now))
	t.coMocBoMo = true
	t.batTruoc = b.Bat
	t.moTamTruoc = b.MoTamDen
	if k != t.daApDung {
		if err := apDungChan(d); err != nil {
			apDungOK = false
			t.suKien("loi", "Không áp dụng được danh sách chặn: "+err.Error())
		} else {
			t.daApDung = k
			if d.CheDoLamBai {
				t.suKien("ap_dung", fmt.Sprintf("Chế độ làm bài Toán: khoá toàn bộ web khác (chỉ mở /hoc), chặn %d tên miền AI/giải bài", len(mien)))
			} else if d.KhongGioiHan {
				if d.Loc != nil {
					t.suKien("ap_dung", "Đang trong thời gian chơi — gỡ mọi giới hạn, chỉ giữ chặn web người lớn & cờ bạc")
				} else {
					t.suKien("ap_dung", "Đang trong thời gian chơi — gỡ bỏ 100% mọi giới hạn")
				}
			} else if biChan {
				ghi := ""
				if len(d.UrlCho) > 0 {
					n := 0
					for _, u := range d.UrlCho {
						if !strings.Contains(u, "://") {
							n++
						}
					}
					ghi = fmt.Sprintf(" · CHỈ mở %d trang được phép", n)
				} else if len(b.KenhCho) > 0 && len(b.MienTheoKenh) > 0 {
					ghi = fmt.Sprintf(" · YouTube theo %d kênh: Chrome %s, Edge %s", len(b.KenhCho), coKhong(len(d.UrlChrome) < len(b.UrlChan)), coKhong(len(d.UrlEdge) < len(b.UrlChan)))
				}
				t.suKien("ap_dung", fmt.Sprintf("Bắt đầu chặn %d tên miền, %d ứng dụng%s", len(mien), len(b.TienTrinh), ghi))
			} else {
				ghi := ""
				if d.Loc != nil {
					ghi = " — vẫn chặn web người lớn & cờ bạc"
				}
				t.suKien("ap_dung", "Mở chặn (giờ giải lao / cho chơi tạm / tắt chặn)"+ghi)
			}
			t.baoLocXau(d)
			t.danhDauGhiLoc(d)
			if runtime.GOOS == "darwin" && d.Loc != nil && !d.Loc.Nho {
				if u, err := url.Parse(t.ch.Server); err == nil {
					doDNSSauGhiHosts(u.Hostname())
				}
			}
		}
	} else if kichLaiMoChan {
		// Bo me bam "Mo tam" hoac "Tat chan" them lan nua luc dang mo chan -> kich lai trigger policy & hosts (khong spam nhat ky).
		if err := apDungChan(d); err != nil {
			log.Printf("kich lai mo chan loi: %v", err)
		}
	}

	t.mu.Lock()
	t.ghiChu = strings.TrimPrefix(ghiChuExt(b, extChrome, extEdge)+t.ghiChuLoc+t.ghiChuDNS, " · ")
	t.mu.Unlock()

	if lamBai {
		baoVeChinhSachNhanh(3 * time.Second)
		ds := dsTienTrinhChanLamBai(b)
		for _, ten := range dongTienTrinh(ds) {
			if lan, ok := t.lanBaoDong[ten]; !ok || time.Since(lan) > 5*time.Minute {
				t.lanBaoDong[ten] = time.Now()
				t.suKien("dong", "Đã đóng "+ten+" (đang chế độ làm bài Toán)")
			}
		}
		t.mienDaChan = nil
		if !apDungOK {
			t.mu.Lock()
			t.daKhoaLamBai = false
			t.mu.Unlock()
		} else {
			batLuc := int64(0)
			urlHoc := ""
			if b.CheDoLamBai != nil {
				batLuc = b.CheDoLamBai.BatLuc
				urlHoc = b.CheDoLamBai.UrlHoc
			}
			t.mu.Lock()
			laPhienMoi := !t.daKhoaLamBai || t.khoaLamBaiBatLuc != batLuc
			if laPhienMoi {
				t.daKhoaLamBai = true
				t.khoaLamBaiBatLuc = batLuc
			}
			t.mu.Unlock()
			if laPhienMoi {
				if urlHoc == "" && strings.TrimSpace(t.ch.Server) != "" {
					urlHoc = strings.TrimRight(strings.TrimSpace(t.ch.Server), "/") + "/hoc"
				}
				t.suKien("lam_bai", "Đã khoá web chế độ làm bài Toán — đóng tab cũ & mở lại đúng trang /hoc")
				if urlHoc != "" {
					go khoiDongLaiChromeVaoHoc(urlHoc)
				}
				go t.hoiNgay()
			}
		}
		t.daBao = map[int]bool{}
	} else {
		if t.lamBaiTruoc {
			t.mu.Lock()
			t.daKhoaLamBai = false
			t.khoaLamBaiBatLuc = 0
			t.mu.Unlock()
			t.mienDaChan = nil
			t.suKien("lam_bai", "Thoát chế độ khoá web làm bài — đã khôi phục chế độ bình thường")
		}
		if biChan {
			baoVeChinhSach()
			ds := map[string]bool{}
			for _, e := range b.TienTrinh {
				ds[strings.ToLower(e)] = true
			}
			if d.DongTrinhDuyetKhac {
				for _, e := range trinhDuyetKhongExt {
					ds[e] = true
				}
			}
			// Them ten mien giua gio chan (vd. bo me them game web moi): tab dang mo trang do khong tu
			// chet vi URLBlocklist chi chan lan mo trang moi => dong trinh duyet mot lan (04/12/2026).
			themMoi := false
			theoDoi := danhSachTheoDoi(b)
			if moi := mienMoiThem(t.mienDaChan, theoDoi); len(moi) > 0 && b.DongTrinhDuyet {
				themMoi = true
				t.suKien("ap_dung", fmt.Sprintf("Thêm %d mục chặn giữa giờ chặn (%s) — đóng trình duyệt để tab đang mở cũng bị chặn", len(moi), strings.Join(moi, ", ")))
			}
			t.mienDaChan = theoDoi
			if (!t.chanTruoc || themMoi) && b.DongTrinhDuyet {
				for _, e := range trinhDuyet {
					ds[e] = true
				}
			}
			for _, ten := range dongTienTrinh(ds) {
				if lan, ok := t.lanBaoDong[ten]; !ok || time.Since(lan) > 5*time.Minute {
					t.lanBaoDong[ten] = time.Now()
					t.suKien("dong", "Đã đóng "+ten)
					if !laTrinhDuyet(ten) {
						baoNguoiDung("Đang bị chặn", ten+" đang bị chặn trong giờ này nên đã bị đóng.\n\n"+CauHoiBo)
					}
				}
				if t.gs != nil && !laTrinhDuyet(ten) {
					go t.gs.Chup("Con mở "+ten+" (đang bị chặn)", true)
				}
			}
			t.daBao = map[int]bool{}
		} else {
			t.mienDaChan = nil
			if d.Loc != nil {
				baoVeChinhSach() // con ghi de URLAllowlist/SafeSearch trong gio choi cung bi don
			}
		}
	}
	t.lamBaiTruoc = lamBai
	if !biChan && !lamBai && b.DongTrinhDuyet {
		con := ConBaoLauThiChan(b, now)
		dangQuy := QuyChoiDangMo(b.QuyChoi, now, dangKhoa)
		for _, moc := range []int{5, 1} {
			if con > 0 && con <= int64(moc)*60000 && !t.daBao[moc] {
				t.daBao[moc] = true
				if dangQuy {
					if moc == 1 {
						baoNguoiDung("Sắp hết giờ chơi!", "Còn 1 phút nữa là hết quỹ phút chơi. Con lưu lại nhé — trình duyệt và game sẽ tự đóng khi về 00:00.")
					}
				} else {
					baoNguoiDung("Sắp hết giờ giải lao", fmt.Sprintf("Còn %d phút nữa là hết giờ giải lao. Con lưu bài lại nhé — trình duyệt và game sẽ tự đóng.\n\nMuốn xin thêm giờ: bấm biểu tượng \"Xin thêm giờ\" ngoài màn hình.", moc))
				}
			}
		}
	}
	t.chanTruoc = biChan

	// Ban 3: khoa cai phan mem (truyen gio server de mien kiem Roblox trong gio thuong quy_choi)
	if t.kc != nil {
		if b.KhoaCai && !t.daThuNen {
			t.daThuNen = true
			t.lapNen()
		}
		t.kc.NhipVoiGio(b, time.Now(), now)
	}

	t.mu.Lock()
	canChup := b.ChupLuc > t.daChup
	if canChup {
		t.daChup = b.ChupLuc
	}
	t.mu.Unlock()
	if canChup {
		t.luuBoNho()
		if now-b.ChupLuc < 5*60000 && t.gs != nil {
			go t.gs.Chup("Bố mẹ bấm chụp ngay", false)
		}
	}

	t.mu.Lock()
	can := b.KhoaLuc > t.daKhoa
	khoaLuc := b.KhoaLuc
	t.mu.Unlock()
	if can {
		t.mu.Lock()
		t.daKhoa = khoaLuc
		t.mu.Unlock()
		t.luuBoNho()
		if now-khoaLuc < 10*60000 { // lenh qua cu (may tat luc Sep bam) thi bo qua
			if err := khoaManHinh(); err != nil {
				t.suKien("loi", "Không khoá được màn hình: "+err.Error())
			} else {
				t.suKien("khoa", "Đã khoá màn hình theo lệnh")
			}
		}
	}
}

func (t *TacNhan) chay(dung <-chan struct{}) {
	t.daBao = map[int]bool{}
	t.lanBaoDong = map[string]time.Time{}
	t.kichNhip = make(chan struct{}, 1)
	// Coi nhu "vua chan" luc khoi dong: khoi dong lai dich vu giua gio chan khong duoc dong trinh duyet cua con.
	t.chanTruoc = true
	var bn BoNho
	if docJSON(filepath.Join(thuMuc(), "bonho.json"), &bn) == nil {
		t.ban = bn.Ban
		t.daKhoa = bn.DaKhoa
		t.daChup = bn.DaChup
	}
	if qFile := t.napQuyChoi(); qFile != nil && t.ban != nil {
		if t.ban.QuyChoi == nil || qFile.CapNhatLuc > t.ban.QuyChoi.CapNhatLuc {
			t.ban.QuyChoi = qFile
		}
	}
	if !(t.ban != nil && QuyChoiDangMo(t.ban.QuyChoi, t.gioHienTai(), DangGioKhoa(t.ban, t.gioHienTai()))) {
		if err := datChongLach(); err != nil {
			t.suKien("loi", "Không đặt được chính sách trình duyệt: "+err.Error())
		}
	}
	t.suKien("khoi_dong", "Phần mềm khởi động, phiên bản "+PhienBan)
	t.moSocketDaemon(dung)

	if nt := nenTangThat(); nt != nil {
		var nen DanhSachNen
		_ = docJSON(filepath.Join(thuMuc(), "nen.json"), &nen)
		t.daThuNen = len(nen.ThuMuc) > 0
		t.kc = MoiKhoaCai(nt, thuMucHeThong(), nen.ThuMuc, func(ten, duong, sha string, kt int64) (string, error) {
			kq, err := t.xinServer(map[string]any{"loai": "chay", "ten": ten, "duong_dan": duong, "sha256": sha, "kich_thuoc": kt})
			if err == nil {
				go t.hoiNgay() // bat dau hoi nhanh de nhan quyet dinh
				if t.gs != nil {
					go t.gs.Chup("Con mở phần mềm lạ "+ten, true)
				}
			}
			return kq.ID, err
		}, t.suKien)
	}
	t.moTrangCon()
	t.gs = &GiamSat{t: t}
	t.vr = MoiGiamSatVuotRao()
	datGiamSatVuotRaoToanCuc(t.vr)
	for _, p := range dsFileBaoVeToanVen() {
		t.vr.GhiNhanHashFile(p)
	}

	go giuBingAnToan(dung)
	if runtime.GOOS == "darwin" {
		hostsGon.Store(napHostsGon())
		go t.canhBoNhoDNS(dung, doBoNhoDNS)
	}
	t.hoiNgay()
	nhip := time.NewTicker(time.Second)
	hoiLai := time.NewTicker(30 * time.Second)
	nhanh := time.NewTicker(2 * time.Second)
	nhinTick := time.NewTicker(30 * time.Second)
	vuotRaoTick := time.NewTicker(5 * time.Second)
	defer nhinTick.Stop()
	defer vuotRaoTick.Stop()
	defer nhip.Stop()
	defer hoiLai.Stop()
	defer nhanh.Stop()
	for {
		t.nhip()
		select {
		case <-dung:
			ly, _ := lyDoDung.Load().(string)
			if ly == "tay" && !dangCaiLai() {
				t.suKien("dung_tay", "Dịch vụ QuanLyCon bị dừng lúc "+time.Now().Format("15:04 02/01"))
			} else {
				t.suKien("tat", "Phần mềm dừng (tắt máy / cài lại)")
			}
			_ = t.hoiServer() // co gang bao len lan cuoi
			return
		case <-nhip.C:
		case <-t.kichNhip:
		case <-hoiLai.C:
			go t.hoiNgay()
		case <-nhinTick.C:
			go t.gs.ghiCuaSo()
		case <-vuotRaoTick.C:
			go t.kiemTraVuotRao()
		case <-nhanh.C:
			nowFast := t.gioHienTai()
			t.mu.Lock()
			cho := t.xinGio.TrangThai == "cho"
			dangChoiQuy := t.ban != nil && t.ban.QuyChoi != nil && t.ban.QuyChoi.Bat && t.ban.QuyChoi.DangChoi
			dangLamBai := t.ban != nil && DangLamBai(t.ban, nowFast)
			t.mu.Unlock()
			if cho || dangChoiQuy || dangLamBai || (t.kc != nil && t.kc.ConCho() > 0) {
				go t.hoiNgay()
			}
		}
	}
}

// Hoi server, khong chong cheo nhau.
func (t *TacNhan) hoiNgay() {
	if !atomic.CompareAndSwapInt32(&t.dangHoi, 0, 1) {
		return
	}
	defer atomic.StoreInt32(&t.dangHoi, 0)
	if err := t.hoiServer(); err != nil {
		log.Printf("hoi server loi: %v", err)
	}
}

// Kiem tra dinh ky (moi 5s) cac dau hieu vuot rao / chiem quyen qua danh sach tien trinh va toan ven file bao ve.
// Chay ca trong gio choi (dang_choi == true) lan ngoai gio choi; CHI ghi nhan & canh bao, KHONG dong app.
func (t *TacNhan) kiemTraVuotRao() {
	if t.vr == nil {
		return
	}
	ds := PhatHienVuotRaoTienTrinh(quetTienTrinhLenhOS(), os.Getpid())
	ds = append(ds, t.vr.KiemTraToanVenFile(dsFileBaoVeToanVen())...)
	t.xuLyCanhBaoVuotRao(ds)
}

func (t *TacNhan) xuLyCanhBaoVuotRao(ds []CanhBaoVuotRao) {
	if t.vr == nil || len(ds) == 0 {
		return
	}
	now := time.Now()
	moi := t.vr.LocMoi(ds, now)
	if len(moi) == 0 {
		return
	}
	nowMs := t.gioHienTai()
	t.mu.Lock()
	var bSnap *Ban
	if t.ban != nil {
		c := *t.ban
		if t.ban.QuyChoi != nil {
			q := *t.ban.QuyChoi
			c.QuyChoi = &q
		}
		bSnap = &c
	}
	t.mu.Unlock()
	nguCanh := NguCanhGio(bSnap, nowMs)
	for _, cb := range moi {
		t.suKien("canh_bao_vuot_rao", DinhDangCanhBaoVuotRao(cb, nguCanh))
		if t.gs != nil && t.vr.NenChup(cb, now) {
			go t.gs.Chup("🚨 Cảnh báo vượt rào ("+nguCanh+"): "+cb.ChiTiet, false)
		}
	}
	go t.hoiNgay()
}

type DanhSachNen struct {
	TaoLuc int64    `json:"tao_luc"`
	ThuMuc []string `json:"thu_muc"`
}

// Lan dau bat khoa cai: ghi lai cac thu muc app dang co tren may de khong hoi lai (Zoom, app hoc...).
func (t *TacNhan) lapNen() {
	ds := quetNenApp()
	nen := DanhSachNen{TaoLuc: time.Now().UnixMilli(), ThuMuc: ds}
	if len(ds) == 0 {
		nen.ThuMuc = []string{"(trong)"}
	}
	if err := ghiJSON(filepath.Join(thuMuc(), "nen.json"), nen); err != nil {
		t.suKien("loi", "Không lưu được danh sách app có sẵn: "+err.Error())
	}
	t.kc.DatNen(ds)
	t.suKien("nen", fmt.Sprintf("Bật khoá cài: ghi nhận %d thư mục app có sẵn trên máy, các app này chạy bình thường", len(ds)))
}

// File danh dau "dang cai lai" do lenh `cai` ghi truoc khi dung dich vu => khong bao Sep la bi dung trai phep.
func dangCaiLai() bool {
	st, err := os.Stat(filepath.Join(thuMuc(), "dang_cai"))
	return err == nil && time.Since(st.ModTime()) < 5*time.Minute
}

func moNhatKy() {
	_ = os.MkdirAll(thuMuc(), 0700)
	p := filepath.Join(thuMuc(), "nhatky.log")
	if st, err := os.Stat(p); err == nil && st.Size() > 2<<20 {
		_ = os.Rename(p, p+".1")
	}
	if f, err := os.OpenFile(p, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0600); err == nil {
		log.SetOutput(io.MultiWriter(f, os.Stderr))
	}
}

func napCauHinh() (CauHinhMay, error) {
	var ch CauHinhMay
	err := docJSON(filepath.Join(thuMuc(), "may.json"), &ch)
	if err == nil && (ch.Token == "" || ch.Server == "") {
		err = fmt.Errorf("may.json thieu token/server")
	}
	return ch, err
}

func main() {
	if laDichVu() {
		moNhatKy()
		chayDichVu(func(dung <-chan struct{}) {
			ch, err := napCauHinh()
			if err != nil {
				log.Printf("khong doc duoc cau hinh: %v", err)
				<-dung
				return
			}
			(&TacNhan{ch: ch}).chay(dung)
		})
		return
	}
	lenh := ""
	if len(os.Args) > 1 {
		lenh = os.Args[1]
	}
	switch lenh {
	case "--version", "-v", "version":
		fmt.Printf("quanlycon %s\n", PhienBan)
		return
	case "kiem-manifest":
		if len(os.Args) < 3 {
			fmt.Println("Cách dùng: quanlycon kiem-manifest <manifest-signed.json>")
			os.Exit(2)
		}
		ketThucNeuLoi(kiemManifestCLI(os.Args[2]))
		return
	case "dichvu":
		moNhatKy()
		kiemTraRollbackKhiKhoiDong()
		chayDichVu(func(dung <-chan struct{}) {
			ch, err := napCauHinh()
			if err != nil {
				log.Printf("khong doc duoc cau hinh: %v", err)
				// Neu dang trong trang thai cho xac nhan OTA ma khong doc duoc may.json => thoat loi de launchd khoi dong lai va rollback.
				if _, stErr := os.Stat(filepath.Join(thuMuc(), tenFileChoXacNhan)); stErr == nil {
					os.Exit(1)
				}
				<-dung
				return
			}
			(&TacNhan{ch: ch}).chay(dung)
		})
		return
	case "troly":
		dung := make(chan struct{})
		choCtrlC(dung)
		ketThucNeuLoi(chayTroLy(dung))
		return
	case "mobileconfig":
		ketThucNeuLoi(inMobileConfig())
		return
	case "cai":
		if len(os.Args) < 3 {
			fmt.Println("Cách dùng: quanlycon.exe cai <AGENT_TOKEN hoặc mã mời> [server]")
			os.Exit(2)
		}
		server := ServerMacDinh
		if len(os.Args) > 3 {
			server = os.Args[3]
		}
		if server == "" {
			fmt.Println("Cách dùng: quanlycon.exe cai <AGENT_TOKEN hoặc mã mời> <https://địa-chỉ-server>")
			os.Exit(2)
		}
		ketThucNeuLoi(caiVaGhep(os.Args[2], server))
		fmt.Println("Xong.")
	case "ghep":
		ketThucNeuLoi(ghepLai())
	case "go":
		ketThuc(goCaiDat())
	case "thu":
		moNhatKy()
		ch, err := napCauHinh()
		ketThucNeuLoi(err)
		dung := make(chan struct{})
		choCtrlC(dung)
		(&TacNhan{ch: ch}).chay(dung)
	case "nhin":
		// Chay trong phien cua con (do dich vu goi): in JSON + anh ra stdout.
		ketThucNeuLoi(chayNhin(len(os.Args) > 2 && os.Args[2] == "anh"))
	case "xem":
		var bn BoNho
		_ = docJSON(filepath.Join(thuMuc(), "bonho.json"), &bn)
		now := time.Now().UnixMilli()
		fmt.Printf("Phiên bản %s, thư mục %s\n", PhienBan, thuMuc())
		if bn.Ban == nil {
			fmt.Println("Chưa nhận cấu hình nào từ server.")
			return
		}
		fmt.Printf("Theo giờ máy: %s\n", map[bool]string{true: "ĐANG CHẶN", false: "đang mở"}[DangChan(bn.Ban, now)])
		fmt.Printf("%d tên miền, %d ứng dụng, giải lao %v\n", len(bn.Ban.TenMien), len(bn.Ban.TienTrinh), bn.Ban.GiaiLao)
		if bn.Ban.QuyChoi != nil {
			q, _, _ := CapNhatQuyChoi(*bn.Ban.QuyChoi, now, DangGioKhoa(bn.Ban, now))
			fmt.Printf("Quỹ phút chơi: %s, số dư %s (+%dp/ngày, trần %dp), %s\n",
				map[bool]string{true: "BẬT", false: "tắt"}[q.Bat], DinhDangGiay(GiayConLive(&q, now)),
				q.PhutNgay, q.TranPhut, map[bool]string{true: "ĐANG CHƠI", false: "đang dừng"}[q.DangChoi])
		}
	case "":
		// Bam dup vao file .exe: tu xin quyen Admin roi cai, giu cua so cho doc ket qua.
		caiTay()
	case "caitay":
		caiTayDaAdmin()
	default:
		fmt.Println("Quản lý máy tính của con", PhienBan)
		fmt.Println("  cai <token|mã mời> [server]   cài dịch vụ (chạy bằng quyền Administrator)")
		fmt.Println("  ghep                   in mã QR mới để ghép điện thoại bố mẹ (quyền Administrator)")
		fmt.Println("  go                     gỡ dịch vụ, trả máy về như cũ")
		fmt.Println("  thu                    chạy thử trong cửa sổ này")
		fmt.Println("  xem                    xem trạng thái")
	}
}

func laTrinhDuyet(ten string) bool {
	t := strings.ToLower(strings.TrimSpace(ten))
	for _, e := range trinhDuyet {
		if e == t {
			return true
		}
	}
	return false
}

// Gan luc build file cai: -ldflags "-X main.tokenNhung=QLCTOKEN=<AGENT_TOKEN>".
// Ban chep vao Program Files bi xoa doan nay (xoaTokenTrongFile) de con khong doc duoc tu exe.
var tokenNhung string

const dauToken = "QLCTOKEN="

func layTokenNhung() string {
	if strings.HasPrefix(tokenNhung, dauToken) && len(tokenNhung) > len(dauToken) {
		return tokenNhung[len(dauToken):]
	}
	return ""
}

func xoaTokenTrongFile(p string) error {
	if layTokenNhung() == "" {
		return nil
	}
	b, err := os.ReadFile(p)
	if err != nil {
		return err
	}
	k := []byte(tokenNhung)
	if !bytes.Contains(b, k) {
		return nil
	}
	tmp := p + ".notoken.tmp"
	if err := os.WriteFile(tmp, bytes.ReplaceAll(b, k, make([]byte, len(k))), 0755); err != nil {
		return err
	}
	if err := os.Rename(tmp, p); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return nil
}

// Cai bang tay (da co quyen Admin): token nhung san > may da cai truoc day (cai lai/nang cap) > hoi ma moi/token.
func caiTayDaAdmin() {
	fmt.Println("=== Cài phần mềm Quản lý máy tính của con", PhienBan, "===")
	doc := bufio.NewReader(os.Stdin)
	hoi := func(cau string) string {
		fmt.Print(cau)
		dong, _ := doc.ReadString('\n')
		return strings.TrimSpace(dong)
	}
	server := ServerMacDinh
	nhap := layTokenNhung()
	// Cai lai / nang cap: giu may.json cu (token + server + ID), khong ton them luot ma moi va khong doi ID may.
	if cu, err := napCauHinh(); err == nil && (server == "" || strings.EqualFold(strings.TrimRight(cu.Server, "/"), strings.TrimRight(server, "/"))) {
		fmt.Println("Máy này đã cài trước đây — nâng cấp mượt lên bản", PhienBan, ", giữ nguyên kết nối với", cu.Server)
		err := caiDat(cu.Token, cu.Server, cu.ID)
		if err == nil && nhap == "" {
			err = inGhepMoi(cu)
		}
		baoKetQua(err, cu.Server)
		return
	}
	if server == "" {
		server = strings.TrimRight(hoi("Địa chỉ server (vd https://quanlycon.ten-ban.workers.dev): "), "/")
		if server != "" && !strings.HasPrefix(server, "http") {
			server = "https://" + server
		}
	}
	if nhap == "" {
		nhap = hoi("Nhập MÃ MỜI (vd K7Q2-9XPA) hoặc dán AGENT_TOKEN rồi bấm Enter: ")
	}
	if nhap == "" || server == "" {
		fmt.Println("LỖI: thiếu địa chỉ server hoặc mã mời.")
		dungCho()
		return
	}
	baoKetQua(caiVaGhep(nhap, server), server)
}

func baoKetQua(err error, server string) {
	if err != nil {
		fmt.Println("LỖI:", err)
	} else {
		fmt.Println()
		fmt.Println("CÀI XONG. Điện thoại đã ghép mở", server, "để điều khiển.")
	}
	dungCho()
}

// nhap = ma moi (dang XXXX-XXXX) hoac AGENT_TOKEN. Cai xong in QR ghep dien thoai.
func caiVaGhep(nhap, server string) error {
	if ma := chuanHoaMaMoi(nhap); ma != "" {
		ten, _ := os.Hostname()
		fmt.Println("Đang đăng ký máy bằng mã mời", ma, "...")
		kq, err := dangKyBangMaMoi(server, ma, ten)
		if err != nil {
			return err
		}
		if err := caiDat(kq.Token, server, kq.May); err != nil {
			return err
		}
		fmt.Println("Mã gia đình:", kq.MaGd, "(dùng cùng PIN để đăng nhập trên điện thoại khác)")
		inGhep(server, kq.MaGhep)
		return nil
	}
	if err := caiDat(nhap, server, ""); err != nil {
		return err
	}
	return inGhepMoi(CauHinhMay{Server: server, Token: nhap})
}

func inGhepMoi(ch CauHinhMay) error {
	ma, err := layMaGhep(ch)
	if err != nil {
		// Server cu chua co ghep QR: van cai xong, chi khong in QR.
		fmt.Println("(Không lấy được mã QR ghép điện thoại:", err, ")")
		return nil
	}
	inGhep(ch.Server, ma)
	return nil
}

func dungCho() {
	fmt.Print("\nBấm Enter để đóng cửa sổ này...")
	_, _ = bufio.NewReader(os.Stdin).ReadString('\n')
}

func ketThucNeuLoi(err error) {
	if err != nil {
		fmt.Println("LỖI:", err)
		os.Exit(1)
	}
}

func ketThuc(err error) {
	ketThucNeuLoi(err)
	fmt.Println("Xong.")
}

// mienMoiThem: ten mien co trong `nay` ma chua co trong `truoc`. truoc == nil nghia la chua co moc
// (vua khoi dong dich vu / vua vao gio chan) => khong tinh la them.
func mienMoiThem(truoc, nay []string) []string {
	if truoc == nil {
		return nil
	}
	cu := map[string]bool{}
	for _, m := range truoc {
		cu[m] = true
	}
	var moi []string
	for _, m := range nay {
		if !cu[m] {
			moi = append(moi, m)
		}
	}
	sort.Strings(moi)
	return moi
}

// Danh sach de so "co gi moi bi chan giua gio chan": ten mien + dau hieu bat che do chi cho phep.
func danhSachTheoDoi(b *Ban) []string {
	ds := append([]string{}, b.TenMien...)
	if len(b.UrlCho) > 0 {
		ds = append(ds, "chế độ chỉ mở trang được phép")
	}
	return ds
}

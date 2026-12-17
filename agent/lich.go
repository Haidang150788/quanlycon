package main

// Luat "luc nay co chan khong". BAN SAO cua worker/src/luat.js — sua mot ben phai sua ben kia.
// Gio Viet Nam = UTC+7 co dinh. Thoi diem "now" la GIO SERVER (xem dongHo trong main.go),
// khong phai dong ho may con, de con doi gio Windows khong lach duoc.

import (
	"fmt"
	"strconv"
	"strings"
	"time"
)

type Khung struct {
	Tu  string `json:"tu"`
	Den string `json:"den"`
}

// QuyChoi = trang thai quy phut choi tich luy (BAN SAO cua worker/src/luat.js).
type QuyChoi struct {
	Bat        bool   `json:"bat"`
	PhutNgay   int    `json:"phut_ngay"`
	TranPhut   int    `json:"tran_phut"`    // 0 = khong gioi han
	GiayCon    int    `json:"giay_con"`     // so giay dang tich luy khi tam dung
	NgayCong   string `json:"ngay_cong"`    // YYYY-MM-DD (+07:00)
	DangChoi   bool   `json:"dang_choi"`
	HetLuc     int64  `json:"het_luc"`      // ms UTC khi het phien dang chay (0 khi tam dung)
	CapNhatLuc int64  `json:"cap_nhat_luc"` // ms UTC
}

// CheDoLamBai = trang thai khoa web tuyet doi khi lam bai Toan (server >= 1.8.2).
type CheDoLamBai struct {
	Bat       bool     `json:"bat"`
	BatLuc    int64    `json:"bat_luc"`
	HetHanLuc int64    `json:"het_han_luc"`
	UrlCho    []string `json:"url_cho"`
	UrlHoc    string   `json:"url_hoc"`
}

// LocXau = chan web nguoi lon + co bac (server >= 17/12/2026, agent >= 1.9.0).
type LocXau struct {
	Bat     bool     `json:"bat"`
	NgoaiLe []string `json:"ngoai_le"` // trang bo me cho mo vi bi chan nham (gom ca ten mien con)
	Them    []string `json:"them"`     // ten mien server bo sung sau khi phat hanh agent
}

// Ban = dung khuon JSON cua POST /api/may/hoi (worker/src/index.js banChoMay).
type Ban struct {
	Now            int64    `json:"now"`
	Bat            bool     `json:"bat"`
	TenMien        []string `json:"ten_mien"`
	UrlChan        []string `json:"url_chan"`
	TienTrinh      []string `json:"tien_trinh"`
	UrlCho         []string `json:"url_cho"`      // gio hoc chi mo trang nay (URLAllowlist); rong = tat che do
	TieuDeChan     []string `json:"tieu_de_chan"` // tu khoa tieu de tab (chu thuong); server >= 08/12/2026
	GiaiLao        []Khung  `json:"giai_lao"`
	GioKhoa        []Khung  `json:"gio_khoa"` // gio ngu / tu khoa man hinh (uu tien hon quy choi)
	DongTrinhDuyet bool     `json:"dong_trinh_duyet"`
	MoTamDen       int64    `json:"mo_tam_den"`
	KhoaLuc        int64    `json:"khoa_luc"`
	QuyChoi        *QuyChoi `json:"quy_choi"`
	// Ban 3 — khoa cai phan mem
	KhoaCai   bool        `json:"khoa_cai"`
	ChoThuMuc []string    `json:"cho_thu_muc"` // tien to duong dan, chu thuong
	ChoHash   []string    `json:"cho_hash"`
	CamHash   []string    `json:"cam_hash"`
	QuyetDinh []QuyetDinh `json:"quyet_dinh"` // yeu cau Sep vua tra loi (15 phut gan nhat)
	// Ban 4 — chup man hinh
	ChupPhut int   `json:"chup_phut"` // 0 = tat
	ChupLuc  int64 `json:"chup_luc"`  // Sep bam "Chup ngay"
	TatChup  bool  `json:"tat_chup"`  // server khong nhan anh cua gia dinh nay => khong chup gi ca
	// Ban 5 — YouTube theo kenh (kenhyt.go)
	MienTheoKenh []string `json:"mien_theo_kenh"` // ten mien YouTube duoc noi khi extension dang chay
	KenhCho      []KenhYT `json:"kenh_cho"`
	ExtChrome    string   `json:"ext_chrome"` // "ma" hoac "ma;update_url"
	ExtEdge      string   `json:"ext_edge"`
	// Ban 10 (1.8.0+) — lenh tu cap nhat tu xa (OTA)
	CapNhat *LenhCapNhat `json:"cap_nhat"`
	// Ban 12 (1.8.2+) — che do khoa web tuyet doi khi lam bai Toan (chong dung AI)
	CheDoLamBai *CheDoLamBai `json:"che_do_lam_bai"`
	// Ban 30 (1.9.0+) — chan web nguoi lon + co bac; nil = server cu, khong loc
	LocXau *LocXau `json:"loc_xau"`
}

type QuyetDinh struct {
	ID        string `json:"id"`
	Loai      string `json:"loai"`       // gio | chay
	TrangThai string `json:"trang_thai"` // dong_y | tu_choi | het_han
	Phut      int    `json:"phut"`
}

const lechVN = 7 * 3600 * 1000

func phutTrongNgayVN(ms int64) int {
	m := ((ms + lechVN) / 60000) % 1440
	if m < 0 {
		m += 1440
	}
	return int(m)
}

func NgayVN(ms int64) string {
	return time.UnixMilli(ms + lechVN).UTC().Format("2006-01-02")
}

func soNgayGiua(ngayCu, ngayMoi string) int {
	if len(ngayCu) != 10 || len(ngayMoi) != 10 || ngayMoi <= ngayCu {
		return 0
	}
	a, e1 := time.Parse("2006-01-02", ngayCu)
	b, e2 := time.Parse("2006-01-02", ngayMoi)
	if e1 != nil || e2 != nil || !b.After(a) {
		return 0
	}
	return int(b.Sub(a) / (24 * time.Hour))
}

func DangGioKhoa(b *Ban, nowMs int64) bool {
	if b == nil || !b.Bat || len(b.GioKhoa) == 0 {
		return false
	}
	m := phutTrongNgayVN(nowMs)
	for _, k := range b.GioKhoa {
		if trongKhung(m, k) {
			return true
		}
	}
	return false
}

func QuyChoiDangMo(q *QuyChoi, nowMs int64, dangKhoa bool) bool {
	if q == nil || !q.Bat || dangKhoa {
		return false
	}
	return q.DangChoi && q.HetLuc > nowMs
}

func ChuanHoaQuyChoi(q QuyChoi) QuyChoi {
	if q.PhutNgay < 0 || q.PhutNgay > 600 {
		q.PhutNgay = 0
	}
	if q.TranPhut < 0 || q.TranPhut > 100000 {
		q.TranPhut = 0
	}
	if q.GiayCon < 0 {
		q.GiayCon = 0
	}
	if len(q.NgayCong) != 10 {
		q.NgayCong = ""
	} else if _, err := time.Parse("2006-01-02", q.NgayCong); err != nil {
		q.NgayCong = ""
	}
	if !q.DangChoi || q.HetLuc <= 0 {
		q.DangChoi = false
		q.HetLuc = 0
	}
	if q.CapNhatLuc < 0 {
		q.CapNhatLuc = 0
	}
	return q
}

func GiayConLive(q *QuyChoi, nowMs int64) int {
	if q == nil {
		return 0
	}
	if q.DangChoi {
		if nowMs >= q.HetLuc {
			return 0
		}
		return int((q.HetLuc - nowMs + 999) / 1000)
	}
	if q.GiayCon < 0 {
		return 0
	}
	return q.GiayCon
}

func DinhDangGiay(s int) string {
	if s < 0 {
		s = 0
	}
	h := s / 3600
	m := (s % 3600) / 60
	g := s % 60
	if h > 0 {
		return fmt.Sprintf("%d:%02d:%02d", h, m, g)
	}
	return fmt.Sprintf("%02d:%02d", m, g)
}

func CapNhatQuyChoi(qIn QuyChoi, nowMs int64, dangKhoa bool) (q QuyChoi, doi bool, vuaHetGio bool) {
	q = ChuanHoaQuyChoi(qIn)
	if q.DangChoi {
		if !q.Bat {
			rem := (q.HetLuc - nowMs) / 1000
			if rem < 0 {
				rem = 0
			}
			q.GiayCon = int(rem)
			q.DangChoi = false
			q.HetLuc = 0
			doi = true
		} else if nowMs >= q.HetLuc {
			q.GiayCon = 0
			q.DangChoi = false
			q.HetLuc = 0
			vuaHetGio = true
			doi = true
		} else if dangKhoa {
			rem := (q.HetLuc - nowMs) / 1000
			if rem < 0 {
				rem = 0
			}
			q.GiayCon = int(rem)
			q.DangChoi = false
			q.HetLuc = 0
			doi = true
		}
	}

	if q.Bat {
		homNay := NgayVN(nowMs)
		soNgay := 0
		if q.NgayCong == "" {
			soNgay = 1
		} else if homNay > q.NgayCong {
			soNgay = soNgayGiua(q.NgayCong, homNay)
		}
		if soNgay > 0 {
			themGiay := soNgay * q.PhutNgay * 60
			q.NgayCong = homNay
			doi = true
			if q.DangChoi {
				hetMoi := q.HetLuc + int64(themGiay)*1000
				if q.TranPhut > 0 {
					tranLuc := nowMs + int64(q.TranPhut)*60*1000
					if hetMoi > tranLuc {
						hetMoi = tranLuc
					}
				}
				q.HetLuc = hetMoi
				q.GiayCon = GiayConLive(&q, nowMs)
			} else {
				giayMoi := q.GiayCon + themGiay
				if q.TranPhut > 0 && giayMoi > q.TranPhut*60 {
					giayMoi = q.TranPhut * 60
				}
				q.GiayCon = giayMoi
			}
		}
	}
	return q, doi, vuaHetGio
}

func BatDauQuyChoi(qIn QuyChoi, nowMs int64, dangKhoa bool) (QuyChoi, error) {
	q, _, _ := CapNhatQuyChoi(qIn, nowMs, dangKhoa)
	if !q.Bat {
		return q, fmt.Errorf("Quỹ phút chơi đang tắt")
	}
	if dangKhoa {
		return q, fmt.Errorf("Đang trong giờ khoá màn hình, không thể bắt đầu chơi")
	}
	if q.DangChoi {
		return q, nil
	}
	if q.GiayCon <= 0 {
		return q, fmt.Errorf("Quỹ phút chơi đã hết (00:00)")
	}
	q.DangChoi = true
	q.HetLuc = nowMs + int64(q.GiayCon)*1000
	q.CapNhatLuc = nowMs
	return q, nil
}

func TamDungQuyChoi(qIn QuyChoi, nowMs int64) (QuyChoi, bool) {
	q, _, _ := CapNhatQuyChoi(qIn, nowMs, false)
	if !q.DangChoi {
		return q, false
	}
	rem := (q.HetLuc - nowMs) / 1000
	if rem < 0 {
		rem = 0
	}
	q.GiayCon = int(rem)
	q.DangChoi = false
	q.HetLuc = 0
	q.CapNhatLuc = nowMs
	return q, true
}

func phutCua(hhmm string) (int, bool) {
	p := strings.SplitN(hhmm, ":", 2)
	if len(p) != 2 {
		return 0, false
	}
	h, e1 := strconv.Atoi(p[0])
	m, e2 := strconv.Atoi(p[1])
	if e1 != nil || e2 != nil || h < 0 || h > 23 || m < 0 || m > 59 {
		return 0, false
	}
	return h*60 + m, true
}

// Phut "den" tinh ca phut do. Tu > den => khung qua dem.
func trongKhung(m int, k Khung) bool {
	a, ok1 := phutCua(k.Tu)
	b, ok2 := phutCua(k.Den)
	if !ok1 || !ok2 {
		return false
	}
	if a <= b {
		return m >= a && m <= b
	}
	return m >= a || m <= b
}

// DangLamBai: con dang trong che do khoa web lam bai Toan (tu het han theo HetHanLuc de khong khoa vinh vien khi mat mang).
func DangLamBai(b *Ban, nowMs int64) bool {
	if b == nil || b.CheDoLamBai == nil || !b.CheDoLamBai.Bat {
		return false
	}
	if b.CheDoLamBai.HetHanLuc > 0 && nowMs >= b.CheDoLamBai.HetHanLuc {
		return false
	}
	if QuyChoiDangMo(b.QuyChoi, nowMs, DangGioKhoa(b, nowMs)) {
		return false
	}
	return true
}

// LocXauDangBat: CO Y khong xet gio giac, quy choi, mo tam hay cong tac "Bat chan" (b.Bat) — chi cong tac rieng
// moi tat duoc. Ban sao cua worker/src/luat.js locXauDangBat.
func LocXauDangBat(b *Ban) bool {
	return b != nil && b.LocXau != nil && b.LocXau.Bat
}

func DangChan(b *Ban, nowMs int64) bool {
	if b == nil || !b.Bat {
		return false
	}
	if DangGioKhoa(b, nowMs) {
		return true
	}
	if b.MoTamDen > nowMs {
		return false
	}
	if QuyChoiDangMo(b.QuyChoi, nowMs, false) {
		return false
	}
	m := phutTrongNgayVN(nowMs)
	for _, k := range b.GiaiLao {
		if trongKhung(m, k) {
			return false
		}
	}
	return true
}

// ConBaoLauThiChan: so ms tu now toi luc bat dau chan lai (0 = dang chan; -1 = trong 24h toi khong chan).
func ConBaoLauThiChan(b *Ban, nowMs int64) int64 {
	if DangChan(b, nowMs) {
		return 0
	}
	if b == nil || !b.Bat {
		return -1
	}
	ung := []int64{}
	if b.MoTamDen > nowMs {
		ung = append(ung, b.MoTamDen)
	}
	if b.QuyChoi != nil && b.QuyChoi.Bat && b.QuyChoi.DangChoi && b.QuyChoi.HetLuc > nowMs {
		ung = append(ung, b.QuyChoi.HetLuc)
	}
	dauPhut := (nowMs/60000 + 1) * 60000
	for t := dauPhut; t <= nowMs+24*3600*1000; t += 60000 {
		ung = append(ung, t)
	}
	tot := int64(-1)
	for _, t := range ung {
		if DangChan(b, t) && (tot < 0 || t < tot) {
			tot = t
		}
	}
	if tot < 0 {
		return -1
	}
	return tot - nowMs
}

// KhopTieuDe: tieu de cua so khop tu khoa nao (chu thuong, chuoi con) => tra tu khoa, khong khop => "".
// Ban sao cua worker/src/luat.js khopTieuDe (cung bo ca testdata/tieu_de_20261208.json).
func KhopTieuDe(tieuDe string, tuKhoa []string) string {
	t := strings.ToLower(tieuDe)
	if t == "" {
		return ""
	}
	for _, k := range tuKhoa {
		if k != "" && strings.Contains(t, strings.ToLower(k)) {
			return k
		}
	}
	return ""
}

package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// TrangThaiQuyIPC = JSON trao doi qua Unix socket giua LaunchDaemon (root) va QuanLyCon.app (GUI).
type TrangThaiQuyIPC struct {
	Bat      bool   `json:"bat"`
	PhutNgay int    `json:"phut_ngay"`
	TranPhut int    `json:"tran_phut"`
	GiayCon  int    `json:"giay_con"`
	DangChoi bool   `json:"dang_choi"`
	HetLuc   int64  `json:"het_luc"`
	Now      int64  `json:"now"`
	DangKhoa bool   `json:"dang_khoa"`
	DangChan bool   `json:"dang_chan"`
	CoMang   bool   `json:"co_mang"`
	Loi      string `json:"loi,omitempty"`
}

func (t *TacNhan) kichHoatNhip() {
	if t.kichNhip == nil {
		return
	}
	select {
	case t.kichNhip <- struct{}{}:
	default:
	}
}

func (t *TacNhan) duongFileQuyChoi() string {
	return filepath.Join(thuMuc(), "quychoi.json")
}

func (t *TacNhan) luuQuyChoi(q *QuyChoi) {
	if q == nil {
		return
	}
	p := t.duongFileQuyChoi()
	_ = os.MkdirAll(filepath.Dir(p), 0700)
	if err := ghiJSON(p, q); err != nil {
		log.Printf("khong luu duoc quychoi.json: %v", err)
		return
	}
	_ = os.Chmod(p, 0600)
}

func (t *TacNhan) napQuyChoi() *QuyChoi {
	var q QuyChoi
	if err := docJSON(t.duongFileQuyChoi(), &q); err != nil {
		return nil
	}
	ch := ChuanHoaQuyChoi(q)
	return &ch
}

func (t *TacNhan) trangThaiQuyIPC() TrangThaiQuyIPC {
	now := t.gioHienTai()
	t.mu.Lock()
	b := t.ban
	coMang := time.Since(t.lanHoiOK) < 2*time.Minute
	var q QuyChoi
	if b != nil && b.QuyChoi != nil {
		q = *b.QuyChoi
	}
	t.mu.Unlock()

	dangKhoa := DangGioKhoa(b, now)
	qCap, _, _ := CapNhatQuyChoi(q, now, dangKhoa)
	return TrangThaiQuyIPC{
		Bat:      qCap.Bat,
		PhutNgay: qCap.PhutNgay,
		TranPhut: qCap.TranPhut,
		GiayCon:  GiayConLive(&qCap, now),
		DangChoi: qCap.Bat && qCap.DangChoi && qCap.HetLuc > now && !dangKhoa,
		HetLuc:   qCap.HetLuc,
		Now:      now,
		DangKhoa: dangKhoa,
		DangChan: DangChan(b, now),
		CoMang:   coMang,
	}
}

// BatDauQuyChoiLocal: con bam Bat dau tren may -> cap nhat ngay trong daemon (<1s mo chan) va dong bo server.
func (t *TacNhan) BatDauQuyChoiLocal() (TrangThaiQuyIPC, error) {
	now := t.gioHienTai()
	t.mu.Lock()
	b := t.ban
	if b == nil {
		t.mu.Unlock()
		return TrangThaiQuyIPC{}, fmt.Errorf("chưa có cấu hình từ server")
	}
	var q0 QuyChoi
	if b.QuyChoi != nil {
		q0 = *b.QuyChoi
	}
	dangKhoa := DangGioKhoa(b, now)
	qMoi, err := BatDauQuyChoi(q0, now, dangKhoa)
	if err != nil {
		t.mu.Unlock()
		return t.trangThaiQuyIPC(), err
	}
	qCopy := qMoi
	b.QuyChoi = &qCopy
	if b.CheDoLamBai != nil {
		b.CheDoLamBai.Bat = false
	}
	t.quyChoDongBo = true
	t.quyLyDoDongBo = "Con bắt đầu dùng quỹ chơi"
	t.mu.Unlock()

	t.luuQuyChoi(&qMoi)
	t.kichHoatNhip()
	if err := t.guiQuyChoiServer("bat_dau", "", qMoi); err != nil {
		log.Printf("gui bat_dau quy_choi loi (se dong bo sau): %v", err)
	}
	return t.trangThaiQuyIPC(), nil
}

// TamDungQuyChoiLocal: con bam Dung hoac may ngu/khoa man hinh -> tam dung ngay (<1s bat chan) va dong bo server.
func (t *TacNhan) TamDungQuyChoiLocal(lyDo string) TrangThaiQuyIPC {
	now := t.gioHienTai()
	t.mu.Lock()
	b := t.ban
	if b == nil || b.QuyChoi == nil {
		t.mu.Unlock()
		return t.trangThaiQuyIPC()
	}
	qMoi, doi := TamDungQuyChoi(*b.QuyChoi, now)
	if !doi {
		t.mu.Unlock()
		return t.trangThaiQuyIPC()
	}
	qCopy := qMoi
	b.QuyChoi = &qCopy
	t.quyChoDongBo = true
	t.quyLyDoDongBo = lyDo
	t.mu.Unlock()

	t.luuQuyChoi(&qMoi)
	t.kichHoatNhip()
	if err := t.guiQuyChoiServer("tam_dung", lyDo, qMoi); err != nil {
		log.Printf("gui tam_dung quy_choi loi (se dong bo sau): %v", err)
	}
	return t.trangThaiQuyIPC()
}

func (t *TacNhan) guiQuyChoiServer(hanhDong, lyDo string, q QuyChoi) error {
	if strings.TrimSpace(t.ch.Server) == "" || strings.TrimSpace(t.ch.Token) == "" {
		return nil
	}
	payload := map[string]any{
		"may":          t.ch.ID,
		"hanh_dong":    hanhDong,
		"giay_con":     q.GiayCon,
		"dang_choi":    q.DangChoi,
		"het_luc":      q.HetLuc,
		"cap_nhat_luc": q.CapNhatLuc,
	}
	if lyDo != "" {
		payload["ly_do"] = lyDo
	}
	raw, _ := json.Marshal(payload)
	req, _ := http.NewRequest("POST", strings.TrimRight(t.ch.Server, "/")+"/api/may/quy-choi", bytes.NewReader(raw))
	req.Header.Set("content-type", "application/json")
	req.Header.Set("authorization", "Bearer "+t.ch.Token)
	c := &http.Client{Timeout: 8 * time.Second}
	goc := time.Now()
	res, err := c.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(io.LimitReader(res.Body, 1<<16))
	var kq struct {
		OK      bool     `json:"ok"`
		Loi     string   `json:"loi"`
		Now     int64    `json:"now"`
		QuyChoi *QuyChoi `json:"quy_choi"`
	}
	_ = json.Unmarshal(body, &kq)
	if kq.QuyChoi != nil {
		tre := time.Since(goc) / 2
		ch := ChuanHoaQuyChoi(*kq.QuyChoi)
		t.mu.Lock()
		if t.ban != nil {
			t.ban.QuyChoi = &ch
		}
		if kq.Now > 0 {
			t.gioSv = kq.Now
			t.gocDH = goc.Add(tre)
			t.coGioSv = true
			t.lanHoiOK = time.Now()
		}
		t.quyChoDongBo = false
		t.quyLyDoDongBo = ""
		t.mu.Unlock()
		t.luuQuyChoi(&ch)
		t.kichHoatNhip()
	}
	if res.StatusCode != 200 {
		if kq.Loi == "" {
			kq.Loi = fmt.Sprintf("server trả %d", res.StatusCode)
		}
		return fmt.Errorf("%s", kq.Loi)
	}
	return nil
}

// Hop nhat trang thai quy_choi nhan tu server voi trang thai local (uu tien cap_nhat_luc moi hon).
func (t *TacNhan) hopNhatQuyChoiTuServer(bMoi *Ban, now int64) {
	if bMoi == nil || bMoi.QuyChoi == nil {
		return
	}
	svQ := ChuanHoaQuyChoi(*bMoi.QuyChoi)
	t.mu.Lock()
	var localQ *QuyChoi
	if t.ban != nil && t.ban.QuyChoi != nil {
		c := *t.ban.QuyChoi
		localQ = &c
	}
	choDB := t.quyChoDongBo
	lyDo := t.quyLyDoDongBo
	t.mu.Unlock()

	if choDB && localQ != nil && svQ.Bat && localQ.CapNhatLuc > svQ.CapNhatLuc {
		// May con co thay doi offline moi hon server => giu local tam thoi va day dong_bo len server.
		qCap, _, _ := CapNhatQuyChoi(*localQ, now, DangGioKhoa(bMoi, now))
		qCap.Bat = svQ.Bat
		qCap.PhutNgay = svQ.PhutNgay
		qCap.TranPhut = svQ.TranPhut
		bMoi.QuyChoi = &qCap
		t.luuQuyChoi(&qCap)
		go func(q GuiCopy, ly string) {
			_ = t.guiQuyChoiServer("dong_bo", ly, QuyChoi(q))
		}(GuiCopy(qCap), lyDo)
		return
	}
	if !choDB && localQ != nil && svQ.CapNhatLuc > 0 && localQ.CapNhatLuc > svQ.CapNhatLuc {
		// Phan hoi /api/may/hoi den tre (cu hon trang thai server da xac nhan qua /api/may/quy-choi) => khong ghi de lui!
		bMoi.QuyChoi = localQ
		return
	}
	// Server moi hon (vd bo me bam Dung / +5p / cai dat) => ap dung ngay trang thai server!
	bMoi.QuyChoi = &svQ
	t.mu.Lock()
	t.quyChoDongBo = false
	t.quyLyDoDongBo = ""
	t.mu.Unlock()
	t.luuQuyChoi(&svQ)
}

type GuiCopy QuyChoi

// Xu ly lenh IPC tu QuanLyCon.app gui len LaunchDaemon.
func (t *TacNhan) xuLyLenhDaemon(lenh string) ([]byte, error) {
	switch lenh {
	case "trang_thai":
		b, _ := json.Marshal(t.trangThaiQuyIPC())
		return append(b, '\n'), nil
	case "bat_dau":
		tt, err := t.BatDauQuyChoiLocal()
		if err != nil {
			return nil, err
		}
		b, _ := json.Marshal(tt)
		return append(b, '\n'), nil
	case "tam_dung":
		tt := t.TamDungQuyChoiLocal("")
		b, _ := json.Marshal(tt)
		return append(b, '\n'), nil
	case "may_ngu_hoac_khoa":
		tt := t.TamDungQuyChoiLocal("Máy ngủ/khoá màn hình — tự tạm dừng quỹ chơi")
		b, _ := json.Marshal(tt)
		return append(b, '\n'), nil
	default:
		return nil, fmt.Errorf("lệnh không hợp lệ: %q", lenh)
	}
}

package main

// Ban 5 — YouTube chi xem kenh duoc chon trong gio chan.
// Extension (thu muc ../extension) duoc ep cai vao Chrome/Edge bang chinh sach ExtensionInstallForcelist.
// No hoi dich vu nay (GET http://127.0.0.1:47123/ext/trang-thai) de biet dang gio chan khong + danh sach kenh,
// roi tu chan video/kenh khac ngay tren trang.
//
// "Dong khi khong chac": YouTube chi duoc bo khoi URLBlocklist cua MOT trinh duyet khi extension trong
// chinh trinh duyet do vua bao ve (< extConSong). Extension chua cai duoc / chua chay / bi tat => YouTube van
// bi chan han nhu truoc. Con 3 dieu kien nua: dang co danh sach kenh, server gui mien_theo_kenh (YouTube dang
// nam trong danh sach chan), va ma extension cua trinh duyet do da cau hinh.

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"
)

type KenhYT struct {
	ID     string `json:"id"`
	Handle string `json:"handle"`
	Ten    string `json:"ten"`
}

// Kho extension mac dinh. Windows khong vao domain chi ep cai duoc extension co tren kho chinh hang.
const (
	khoChrome = "https://clients2.google.com/service/update2/crx"
	khoEdge   = "https://edge.microsoft.com/extensionwebstorebase/v1/crx"
)

// Lau hon thoi gian nay khong nghe extension bao => coi nhu khong co extension, chan lai YouTube.
const extConSong = 10 * time.Minute

type DanhSachChan struct {
	Mien      []string // file hosts (moi ung dung)
	UrlChrome []string
	UrlEdge   []string
	UrlCho    []string // URLAllowlist ca Chrome lan Edge; co gia tri => URLBlocklist them "*"
	// Da bo YouTube khoi hosts => trinh duyet khac (khong co extension, khong doc URLBlocklist cua Chrome/Edge)
	// xem YouTube tu do duoc => dong chung trong gio chan.
	DongTrinhDuyetKhac bool
	// Ban 12 (1.8.2): dang khoa tuyet doi chi mo /hoc trong luc lam bai Toan.
	CheDoLamBai bool
	// Ban 17 (1.8.5): dang trong thoi gian choi (quy_choi.dang_choi == true) -> go bo 100% moi gioi han.
	KhongGioiHan bool
	// Ban 30 (1.9.0): loc web nguoi lon + co bac, ap trong MOI trang thai ke ca KhongGioiHan; nil = tat (locxau.go).
	Loc *BoLocXau
}

var trinhDuyetKhongExt = []string{
	// Windows
	"firefox.exe", "opera.exe", "brave.exe", "browser.exe", "coccoc.exe", "vivaldi.exe",
	"chromium.exe", "waterfox.exe", "librewolf.exe", "floorp.exe", "thorium.exe", "yandex.exe",
	// macOS (Safari cai san + trinh duyet phu khong doc chinh sach Chrome/Edge)
	"safari", "firefox", "brave browser", "arc", "opera", "vivaldi", "orion", "duckduckgo",
	"tor browser", "zen", "chromium", "waterfox", "librewolf", "floorp", "thorium", "yandex",
	"coccoc", "dia", "comet",
}

func boKhoi(ds []string, bo map[string]bool) []string {
	out := []string{}
	for _, x := range ds {
		if !bo[x] {
			out = append(out, x)
		}
	}
	return out
}

// TinhDanhSachChan: chromeSong/edgeSong = extension trong trinh duyet do dang chay.
func TinhDanhSachChan(b *Ban, biChan, chromeSong, edgeSong bool) DanhSachChan {
	if b == nil {
		return DanhSachChan{}
	}
	// Che do khoa web lam bai Toan (1.8.2): uu tien tuyet doi (ke ca trong gio giai lao),
	// chi cho mo duy nhat trang /hoc va /api/hoc, chan moi trang khac + hosts AI + dong trinh duyet phu & app AI.
	if b.CheDoLamBai != nil && b.CheDoLamBai.Bat {
		return DanhSachChan{
			Mien:               gopTenMienChanLamBai(b.TenMien, b.CheDoLamBai.UrlHoc),
			UrlChrome:          []string{"*"},
			UrlEdge:            []string{"*"},
			UrlCho:             urlChoLamBai(b, b.CheDoLamBai.UrlHoc),
			DongTrinhDuyetKhac: true,
			CheDoLamBai:        true,
		}
	}
	if !biChan {
		return DanhSachChan{}
	}
	d := DanhSachChan{Mien: b.TenMien, UrlChrome: b.UrlChan, UrlEdge: b.UrlChan}
	if len(b.UrlCho) > 0 {
		// Gio hoc chi mo trang trong danh sach: chan het roi cho rieng danh sach (YouTube theo kenh khong ap).
		// Dong luon trinh duyet khong quan ly (Safari, Firefox, Brave, Arc...) de khong lach qua allowlist.
		d.UrlChrome = append(append([]string{}, b.UrlChan...), "*")
		d.UrlEdge = d.UrlChrome
		d.UrlCho = b.UrlCho
		d.DongTrinhDuyetKhac = true
		return d
	}
	if len(b.KenhCho) == 0 || len(b.MienTheoKenh) == 0 {
		return d
	}
	chromeSong = chromeSong && b.ExtChrome != ""
	edgeSong = edgeSong && b.ExtEdge != ""
	bo := map[string]bool{}
	for _, m := range b.MienTheoKenh {
		bo[m] = true
	}
	if chromeSong {
		d.UrlChrome = boKhoi(b.UrlChan, bo)
	}
	if edgeSong {
		d.UrlEdge = boKhoi(b.UrlChan, bo)
	}
	// hosts chan moi trinh duyet cung luc: co it nhat mot trinh duyet xem duoc theo kenh thi phai bo,
	// trinh duyet con lai van bi URLBlocklist chan.
	if chromeSong || edgeSong {
		d.Mien = boKhoi(b.TenMien, bo)
		d.DongTrinhDuyetKhac = true
	}
	return d
}

// TinhDanhSachChanVoiGio: tinh danh sach chan day du theo moc gio server, bao gom che do KhongGioiHan (100% mo trong gio choi).
func TinhDanhSachChanVoiGio(b *Ban, nowMs int64, chromeSong, edgeSong bool) DanhSachChan {
	d := tinhDanhSachChanTheoGio(b, nowMs, chromeSong, edgeSong)
	if LocXauDangBat(b) {
		d.Loc = gheGon(gheBing(TinhBoLocXau(b.LocXau), layBingAnToan()), hostsGon.Load())
	}
	return d
}

func tinhDanhSachChanTheoGio(b *Ban, nowMs int64, chromeSong, edgeSong bool) DanhSachChan {
	if b == nil {
		return DanhSachChan{}
	}
	dangKhoa := DangGioKhoa(b, nowMs)
	if QuyChoiDangMo(b.QuyChoi, nowMs, dangKhoa) {
		return DanhSachChan{KhongGioiHan: true}
	}
	if DangLamBai(b, nowMs) {
		return DanhSachChan{
			Mien:               gopTenMienChanLamBai(b.TenMien, b.CheDoLamBai.UrlHoc),
			UrlChrome:          []string{"*"},
			UrlEdge:            []string{"*"},
			UrlCho:             urlChoLamBai(b, b.CheDoLamBai.UrlHoc),
			DongTrinhDuyetKhac: true,
			CheDoLamBai:        true,
		}
	}
	bCopy := *b
	bCopy.CheDoLamBai = nil
	return TinhDanhSachChan(&bCopy, DangChan(b, nowMs), chromeSong, edgeSong)
}

// HanCheYoutube: extension can chan theo kenh khong (dang gio chan + YouTube nam trong danh sach chan).
func HanCheYoutube(b *Ban, nowMs int64) bool {
	if !DangChan(b, nowMs) {
		return false
	}
	for _, u := range b.UrlChan {
		if u == "youtube.com" {
			return true
		}
	}
	return false
}

// Chuoi ExtensionInstallForcelist: "ma" => "ma;<kho mac dinh cua trinh duyet>", "ma;url" giu nguyen.
func dongForcelist(ma, khoMacDinh string) string {
	ma = strings.TrimSpace(ma)
	if ma == "" || strings.Contains(ma, ";") {
		return ma
	}
	return ma + ";" + khoMacDinh
}

func maExt(s string) string { return strings.SplitN(strings.TrimSpace(s), ";", 2)[0] }

// Extension nao goi: Origin "chrome-extension://<ma>" (trang web thuong khong gia duoc Origin nay).
// Tra "chrome" | "edge" | "" (khong phai extension cua minh). Extension goi bang POST: GET tu service worker
// co quyen host thi Chrome khong gui Origin (do thuc te 22/11/2026, Chrome for Testing 150).
func trinhDuyetCuaExt(b *Ban, origin, ua string) string {
	if b == nil {
		return ""
	}
	ma := ""
	for _, tien := range []string{"chrome-extension://", "extension://"} {
		if strings.HasPrefix(origin, tien) {
			ma = strings.TrimSuffix(strings.TrimPrefix(origin, tien), "/")
		}
	}
	if ma == "" {
		return ""
	}
	laEdge := strings.Contains(ua, " Edg/")
	if laEdge && ma == maExt(b.ExtEdge) {
		return "edge"
	}
	if !laEdge && ma == maExt(b.ExtChrome) {
		return "chrome"
	}
	return ""
}

type ttExt struct {
	HanChe bool     `json:"han_che"`
	Kenh   []KenhYT `json:"kenh"`
	ConMs  int64    `json:"con_ms"`
	Now    int64    `json:"now"`
	Nhan   bool     `json:"nhan"` // dich vu co nhan extension nay la cua minh khong (de go loi)
}

func (t *TacNhan) apiExt(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	if r.Method != "POST" {
		http.Error(w, "POST", 405)
		return
	}
	if !strings.HasPrefix(origin, "chrome-extension://") && !strings.HasPrefix(origin, "extension://") {
		http.Error(w, "forbidden", 403)
		return
	}
	now := t.gioHienTai()
	t.mu.Lock()
	b := t.ban
	td := trinhDuyetCuaExt(b, origin, r.UserAgent())
	if td != "" {
		if t.extLuc == nil {
			t.extLuc = map[string]time.Time{}
		}
		t.extLuc[td] = time.Now()
	}
	t.mu.Unlock()
	kq := ttExt{HanChe: true, Kenh: []KenhYT{}, Now: now, Nhan: td != ""}
	if b != nil {
		kq.HanChe = HanCheYoutube(b, now)
		if b.KenhCho != nil {
			kq.Kenh = b.KenhCho
		}
		kq.ConMs = ConBaoLauThiChan(b, now)
	}
	w.Header().Set("content-type", "application/json; charset=utf-8")
	w.Header().Set("access-control-allow-origin", origin)
	_ = json.NewEncoder(w).Encode(kq)
}

func (t *TacNhan) extDangSong() (chrome, edge bool) {
	t.mu.Lock()
	defer t.mu.Unlock()
	return time.Since(t.extLuc["chrome"]) < extConSong, time.Since(t.extLuc["edge"]) < extConSong
}

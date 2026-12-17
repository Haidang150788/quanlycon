package main

// Ban 31 (1.9.1) — tu canh bo nho dich vu tra ten mien cua macOS (mDNSResponder), vi file hosts lon nam tron trong bo nho cua no.
// Vuot nguong NhieuLan lan lien => tu ve danh sach gon (~600 trang dong nguoi nhat), nho lai qua lan khoi dong sau.
// KHONG khoi dong lai mDNSResponder: do tren may ao, ghi ban gon la bo nho giam ngay (193 -> 31 MB),
// con khoi dong lai luc dang nap danh sach day du thi may khong tra duoc ten mien ~10 giay.
// Do loi thi bo qua: khong duoc anh huong loc va chan.

import (
	"fmt"
	"log"
	"os"
	"path/filepath"
	"time"
)

// BoNhoDNS: mot lan do, don vi byte.
//   - RSS: so cua `ps`, phan dang nam trong RAM. Khi ghi lai file hosts no phong gap doi roi vai phut sau moi xep xuong,
//     may thieu RAM thi lai tu giam => khong dung lam nguong. (So 190/375 MB trong bao cao cu la RSS.)
//   - Footprint: so "Memory" cua Activity Monitor, gom ca phan da nen => dung so nay lam nguong.
//     Day la muc TOI THIEU: danh sach day du -> gon -> day du thi phan bo nho da tra roi dung lai khong duoc macOS tinh
//     (do that: cap phat 177 MB, footprint bao 28 MB). Het RAM thi so tu ve dung (196 MB) trong khi RSS tut con 19 MB.
//     => khong bao dong nham, va dung nhat dung luc may thieu RAM. Nhat ky va ghi chu ghi kem RSS de doc cho du.
type BoNhoDNS struct {
	Pid            int
	RSS, Footprint uint64
	RAM            uint64
}

const (
	mb = 1 << 20
	// Danh sach day du 1.9.1 do duoc 192–198 MB, khong tang sau 24 lan ghi lai. 400 MB = gap doi muc do, ~5% RAM cua may 8 GB:
	// du xa de khong bao dong nham, du gan de chan truoc khi phinh that.
	nguongBoNhoDNS  = 400 * mb
	nhieuLanVuot    = 3
	doiDangKeBoNho  = 100 * mb
	choOnDinhSauGhi = 60 * time.Second
	nhipDoBoNho     = 30 * time.Minute
	nhipDoKhiVuot   = 5 * time.Minute
)

// TheoDoiBoNho: phan quyet dinh, khong dung toi may that de kiem thu duoc.
type TheoDoiBoNho struct {
	Nguong    uint64
	vuot      int
	daBaoLan  bool
	daBao     uint64
	daBaoLoi  bool
	truocGon  uint64 // bo nho luc quyet dinh ve ban gon, cho lan do sau de doi chieu
	dangChoDC bool
}

// Nhan mot lan do khi dang ghi danh sach day du (gon=false) hoac ban gon. ghi = dong nhat ky ("" = khong ghi).
func (m *TheoDoiBoNho) Nhan(b BoNhoDNS, loi error, gon bool) (ghi string, veGon bool) {
	if loi == nil && b.Footprint == 0 {
		loi = fmt.Errorf("số đo bằng 0")
	}
	if loi != nil {
		m.vuot = 0 // chi tinh cac lan do LIEN nhau
		if m.daBaoLoi {
			return "", false
		}
		m.daBaoLoi = true
		return "Không đo được bộ nhớ dịch vụ DNS (" + loi.Error() + ") — bỏ qua, lọc và chặn vẫn chạy bình thường", false
	}
	so := fmt.Sprintf("%d MB (RSS %d MB, máy có %d GB RAM)", b.Footprint/mb, b.RSS/mb, (b.RAM+512*mb)/(1024*mb))
	if gon {
		m.vuot = 0
		if m.dangChoDC {
			m.dangChoDC, m.daBaoLan, m.daBao = false, true, b.Footprint
			kq := fmt.Sprintf("Đã về danh sách gọn: bộ nhớ dịch vụ DNS từ %d MB còn %s", m.truocGon/mb, so)
			if b.Footprint > m.Nguong {
				kq += " — vẫn cao, nguyên nhân không phải danh sách lọc"
			}
			return kq, false
		}
	} else if b.Footprint > m.Nguong {
		if m.vuot++; m.vuot >= nhieuLanVuot {
			m.vuot, m.dangChoDC, m.truocGon = 0, true, b.Footprint
			m.daBaoLan, m.daBao = true, b.Footprint
			return fmt.Sprintf("Dịch vụ DNS dùng %s, quá ngưỡng %d MB %d lần đo liền — tự chuyển sang danh sách gọn", so, m.Nguong/mb, nhieuLanVuot), true
		}
	} else {
		m.vuot = 0
	}
	lech := max(b.Footprint, m.daBao) - min(b.Footprint, m.daBao)
	if m.daBaoLan && lech < doiDangKeBoNho {
		return "", false
	}
	m.daBaoLan, m.daBao = true, b.Footprint
	ten := "đầy đủ"
	if gon {
		ten = "gọn"
	}
	return fmt.Sprintf("Bộ nhớ dịch vụ DNS: %s — danh sách %s, ngưỡng %d MB", so, ten, m.Nguong/mb), false
}

// denLucDo: 60 giay sau moi lan ghi hosts, 5 phut khi dang vuot nguong, con lai 30 phut mot lan.
func (m *TheoDoiBoNho) denLucDo(nay, lanGhi, lanDo time.Time) bool {
	if nay.Sub(lanGhi) < choOnDinhSauGhi {
		return false
	}
	if lanDo.Before(lanGhi) {
		return true
	}
	if m.vuot > 0 {
		return nay.Sub(lanDo) >= nhipDoKhiVuot
	}
	return nay.Sub(lanDo) >= nhipDoBoNho
}

// ---------- Nho "dang dung ban gon" qua lan khoi dong ----------

type nhoGon struct {
	PhienBan string `json:"phien_ban"`
	Luc      int64  `json:"luc"`
	LyDo     string `json:"ly_do"`
}

func duongNhoGon() string { return filepath.Join(thuMuc(), "hosts-gon.json") }

// napHostsGon: ban agent moi co the mang danh sach khac => chi giu cho dung phien ban da gap loi.
func napHostsGon() bool {
	var n nhoGon
	return docJSON(duongNhoGon(), &n) == nil && n.PhienBan == PhienBan
}

// boHostsGon: bo me tat cong tac loc tren dien thoai => quen viec da lui; bat lai la thu danh sach day du tu dau.
func boHostsGon() {
	if hostsGon.Swap(false) {
		if err := os.Remove(duongNhoGon()); err != nil && !os.IsNotExist(err) {
			log.Printf("khong xoa duoc %s: %v", duongNhoGon(), err)
		}
	}
}

// ---------- Noi vao agent ----------

// danhDauGhiLoc: nhip() goi sau moi lan ap dung xong.
func (t *TacNhan) danhDauGhiLoc(d DanhSachChan) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.locLanGhi, t.locDangGhi, t.locGon = time.Now(), d.Loc != nil, d.Loc != nil && d.Loc.Nho
	if d.Loc == nil {
		t.ghiChuDNS = ""
	}
}

// doMotLan: do, ghi nhat ky / ghi chu, va ve ban gon neu can. Loi gi cung nuot, khong lam chet agent.
func (t *TacNhan) doMotLan(m *TheoDoiBoNho, do func() (BoNhoDNS, error)) {
	defer func() {
		if r := recover(); r != nil {
			log.Printf("do bo nho DNS: %v", r)
		}
	}()
	t.mu.Lock()
	dang, gon := t.locDangGhi, t.locGon
	t.mu.Unlock()
	if !dang {
		m.vuot = 0
		return
	}
	b, err := do()
	ghi, veGon := m.Nhan(b, err, gon)
	t.mu.Lock()
	if t.ghiChuDNS = ""; err == nil && b.Footprint > 0 && t.locDangGhi {
		t.ghiChuDNS = fmt.Sprintf(" · bộ nhớ DNS %d MB (RSS %d)", b.Footprint/mb, b.RSS/mb)
	}
	t.mu.Unlock()
	if ghi != "" {
		t.suKien("he_thong", ghi)
	}
	if veGon {
		if err := ghiJSON(duongNhoGon(), nhoGon{PhienBan: PhienBan, Luc: time.Now().UnixMilli(), LyDo: ghi}); err != nil {
			log.Printf("khong luu duoc %s: %v", duongNhoGon(), err)
		}
		hostsGon.Store(true) // nhip() ke tiep thay khoa doi va ghi lai danh sach gon
	}
}

func (t *TacNhan) canhBoNhoDNS(dung <-chan struct{}, do func() (BoNhoDNS, error)) {
	m := &TheoDoiBoNho{Nguong: nguongBoNhoDNS}
	var lanDo time.Time
	tick := time.NewTicker(15 * time.Second)
	defer tick.Stop()
	for {
		select {
		case <-dung:
			return
		case <-tick.C:
		}
		t.mu.Lock()
		dang, lanGhi := t.locDangGhi, t.locLanGhi
		t.mu.Unlock()
		if dang && !dangDoDNS.Load() && m.denLucDo(time.Now(), lanGhi, lanDo) {
			lanDo = time.Now()
			t.doMotLan(m, do)
		}
	}
}

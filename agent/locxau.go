package main

// Ban 30 (1.9.0) — chan web nguoi lon + co bac LUON LUON (gio giai lao, gio choi thuong, mo tam, ca khi tat "Bat chan")
// va ep tim kiem an toan. Co cong tac rieng tren dien thoai (cau hinh loc_xau), khong phu thuoc nen_tang.
//
// Vi sao KHONG doi DNS cua may: DNS gia dinh cong cong (1.1.1.3...) khong chan co bac (thu that 17/12/2026: 8xbet, w88, fb88
// deu tra dia chi that), ma DNS loc hong thi con mat mang. Lam bang ba lop san co, hong lop nao thi mang van chay:
//   1. file hosts: ~29.000 ten mien nhung san trong agent (danhsach/xau.txt.gz) => moi trinh duyet, moi app.
//   2. URLBlocklist Chrome/Edge: ~600 trang dong nguoi nhat + ca duoi .bet/.casino/.porn... => gom moi ten mien con.
//   3. ForceGoogleSafeSearch (Chrome, Edge) + ForceBingSafeSearch (Edge) + www.bing.com -> strict.bing.com trong hosts.

import (
	"bufio"
	"bytes"
	"compress/gzip"
	"context"
	"crypto/tls"
	_ "embed"
	"log"
	"net"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

// Dung lai bang scripts/dung-danh-sach-xau.mjs (nguon MIT/Unlicense ghi trong file).
//
//go:embed danhsach/xau.txt.gz
var xauGz []byte

// Chrome/Edge bo qua phan vuot qua 1.000 muc URLBlocklist.
const toiDaURLChinhSach = 1000

type BoLocXau struct {
	Nho    bool     // may tra ten mien hong/cham vi file hosts lon => chi ghi danh sach gon
	Khoa   string   // doi la phai ap dung lai
	URL    []string // URLBlocklist: ten mien (gom ca ten mien con) va duoi ten mien ("bet")
	URLCho []string // URLAllowlist: trang ngoai le van con bi mot muc URL o tren trum len
	Hosts  []string // ten mien ghi vao file hosts (khong co wildcard)
	Bing   []string // IP cua strict.bing.com; rong = chua tra duoc, bo qua
}

var (
	xauMotLan           sync.Once
	xauURL, xauHosts    []string
	boLocMu             sync.Mutex
	boLocCu             *BoLocXau
	boLocKhoaGoc        string
	bingAnToanMu        sync.Mutex
	bingAnToanIP        []string
	khoangTraLaiBing    = 6 * time.Hour
	khoangThuLaiBingLoi = 2 * time.Minute
)

func napDanhSachXau() (url, hosts []string) {
	xauMotLan.Do(func() {
		z, err := gzip.NewReader(bytes.NewReader(xauGz))
		if err != nil {
			return
		}
		phan := ""
		sc := bufio.NewScanner(z)
		for sc.Scan() {
			d := strings.TrimSpace(sc.Text())
			switch {
			case d == "" || d[0] == '#':
			case d[0] == '[':
				phan = d
			case phan == "[url]":
				xauURL = append(xauURL, d)
			case phan == "[hosts]":
				xauHosts = append(xauHosts, d)
			}
		}
	})
	return xauURL, xauHosts
}

func chuanHoaMienLoc(m string) string {
	m = strings.ToLower(strings.TrimSpace(m))
	if i := strings.Index(m, "://"); i >= 0 {
		m = m[i+3:]
	}
	m = strings.SplitN(m, "/", 2)[0]
	return strings.TrimPrefix(m, "www.")
}

// khopMienCon: host == goc hoac la ten mien con cua goc ("a.b.bet" khop "bet").
func khopMienCon(host, goc string) bool {
	return host == goc || strings.HasSuffix(host, "."+goc)
}

func coMienTrum(host string, ds []string) bool {
	for _, g := range ds {
		if khopMienCon(host, g) {
			return true
		}
	}
	return false
}

// TinhBoLocXau tra nil khi cong tac tat / server cu khong gui loc_xau.
func TinhBoLocXau(l *LocXau) *BoLocXau {
	if l == nil || !l.Bat {
		return nil
	}
	chuan := func(ds []string) []string {
		tap := map[string]bool{}
		out := []string{}
		for _, x := range ds {
			if m := chuanHoaMienLoc(x); strings.Contains(m, ".") && !tap[m] {
				tap[m] = true
				out = append(out, m)
			}
		}
		sort.Strings(out)
		return out
	}
	ngoaiLe, them := chuan(l.NgoaiLe), chuan(l.Them)
	khoa := "nl=" + strings.Join(ngoaiLe, ",") + "|them=" + strings.Join(them, ",")
	boLocMu.Lock()
	defer boLocMu.Unlock()
	if boLocCu != nil && boLocKhoaGoc == khoa {
		return boLocCu
	}
	url, hosts := napDanhSachXau()
	loc := func(nhom ...[]string) []string {
		tap := map[string]bool{}
		out := []string{}
		for _, ds := range nhom {
			for _, m := range ds {
				if !tap[m] && !coMienTrum(m, ngoaiLe) {
					tap[m] = true
					out = append(out, m)
				}
			}
		}
		return out
	}
	bo := &BoLocXau{Khoa: khoa, URL: loc(them, url), Hosts: loc(them, hosts)}
	for _, e := range ngoaiLe {
		if coMienTrum(e, bo.URL) {
			bo.URLCho = append(bo.URLCho, e)
		}
	}
	boLocCu, boLocKhoaGoc = bo, khoa
	return bo
}

// gheBing: gan IP strict.bing.com vao ban sao cua bo loc (bo goc dung chung, khong sua).
func gheBing(bo *BoLocXau, ip []string) *BoLocXau {
	if bo == nil || len(ip) == 0 {
		return bo
	}
	c := *bo
	c.Bing = ip
	c.Khoa += "|bing=" + strings.Join(ip, ",")
	return &c
}

// urlVoiLoc: danh sach URLBlocklist / URLAllowlist that su ghi cho mot trinh duyet.
// Dang o che do chan "*" (chi mo trang duoc phep / lam bai) thi giu nguyen: "*" da trum het, them vao chi ton cho.
func urlVoiLoc(d DanhSachChan, urls []string) (chan_, cho []string) {
	if d.Loc == nil {
		return urls, d.UrlCho
	}
	for _, u := range urls {
		if u == "*" {
			return urls, d.UrlCho
		}
	}
	chan_ = append([]string{}, urls...)
	for _, u := range d.Loc.URL {
		if len(chan_) >= toiDaURLChinhSach {
			break
		}
		chan_ = append(chan_, u)
	}
	cho = append([]string{}, d.UrlCho...)
	for _, e := range d.Loc.URLCho {
		// Trang ngoai le chi thoat loc web xau, KHONG thoat danh sach chan thuong cua bo me.
		if !coMienTrum(e, urls) {
			cho = append(cho, e)
		}
	}
	return chan_, cho
}

func canThemWWW(m string) bool {
	p := strings.Split(m, ".")
	if p[0] == "www" {
		return false
	}
	if len(p) == 2 {
		return true
	}
	if len(p) == 3 {
		switch p[1] {
		case "co", "com", "net", "org", "gov", "edu":
			return true
		}
	}
	return false
}

// hostsVoiLoc: ten mien chan day du cho file hosts + cac dong anh xa rieng ("<ip> www.bing.com").
// nho=true (Windows): dich vu DNS Client cua Windows chay ì khi file hosts qua lon => chi ghi nhom dong nguoi nhat.
func hostsVoiLoc(d DanhSachChan, nho bool) (mien, anhXa []string) {
	if d.Loc == nil {
		return d.Mien, nil
	}
	nguon := d.Loc.Hosts
	if nho || d.Loc.Nho {
		nguon = d.Loc.URL
	}
	tap := make(map[string]bool, len(d.Mien)+2*len(nguon))
	them := func(m string) {
		if !tap[m] {
			tap[m] = true
			mien = append(mien, m)
		}
	}
	for _, m := range d.Mien {
		them(m)
	}
	for _, m := range nguon {
		if !strings.Contains(m, ".") {
			continue // duoi ten mien: chi trinh duyet hieu
		}
		them(m)
		if canThemWWW(m) {
			them("www." + m)
		}
	}
	if !tap["www.bing.com"] {
		for _, ip := range d.Loc.Bing {
			anhXa = append(anhXa, ip+" www.bing.com")
		}
	}
	return mien, anhXa
}

// ---------- Chot an toan: file hosts lon khong duoc lam may mat mang ----------

// hostsGon = true: da thay may tra ten mien hong sau khi ghi danh sach day du, tu nay chi ghi danh sach gon (toi khi agent chay lai).
// Bat buoc co: neu tra ten mien chet thi may con cung khong nhan duoc lenh "tat loc" tu dien thoai.
var hostsGon, dangDoDNS atomic.Bool

func gheGon(bo *BoLocXau, gon bool) *BoLocXau {
	if bo == nil || !gon {
		return bo
	}
	c := *bo
	c.Nho = true
	c.Khoa += "|gon"
	return &c
}

// hostsLamHongDNS: tra bang he dieu hanh hong lien tiep 3 lan trong khi hoi thang may chu DNS van duoc.
// Ca hai deu hong la mat mang that (khong do file hosts) => thu lai sau, khong ket luan.
func hostsLamHongDNS(he, thang func() error, nghi func(), dung func() bool) bool {
	for hong := 0; !dung(); nghi() {
		if he() == nil {
			return false
		}
		if thang() != nil {
			hong = 0
			continue
		}
		if hong++; hong >= 3 {
			return true
		}
	}
	return false
}

// doDNSSauGhiHosts chay nen sau moi lan ghi file hosts lon.
func doDNSSauGhiHosts(tenMien string) {
	if tenMien == "" || hostsGon.Load() || !dangDoDNS.CompareAndSwap(false, true) {
		return
	}
	go func() {
		defer dangDoDNS.Store(false)
		tra := func(r *net.Resolver) func() error {
			return func() error {
				ctx, huy := context.WithTimeout(context.Background(), 8*time.Second)
				defer huy()
				_, err := r.LookupHost(ctx, tenMien)
				return err
			}
		}
		bd := time.Now()
		if hostsLamHongDNS(tra(&net.Resolver{}), tra(&net.Resolver{PreferGo: true}), func() { time.Sleep(3 * time.Second) },
			func() bool { return time.Since(bd) > 5*time.Minute }) {
			hostsGon.Store(true)
			log.Printf("loc web xau: tra ten mien hong sau khi ghi file hosts lon, chuyen sang danh sach gon")
		} else {
			log.Printf("loc web xau: tra ten mien sau khi ghi file hosts lon: on sau %v", time.Since(bd).Round(time.Millisecond))
		}
	}()
}

// ---------- Bing an toan ----------

func layBingAnToan() []string {
	bingAnToanMu.Lock()
	defer bingAnToanMu.Unlock()
	return bingAnToanIP
}

// traBingAnToan: tra IP strict.bing.com roi bat tay TLS that voi ten www.bing.com. Trang dang nhap Wi-Fi hay tra
// IP cua no cho moi ten mien => khong co chung thu dung thi bo, khong de Bing bi tro nham cho.
func traBingAnToan() []string {
	ips, err := net.LookupIP("strict.bing.com")
	if err != nil {
		return nil
	}
	var v4, v6 []string
	for _, ip := range ips {
		if !ip.IsGlobalUnicast() || ip.IsPrivate() {
			continue
		}
		if ip.To4() != nil {
			v4 = append(v4, ip.String())
		} else {
			v6 = append(v6, ip.String())
		}
	}
	sort.Strings(v4)
	sort.Strings(v6)
	for _, ip := range v4 {
		c, err := tls.DialWithDialer(&net.Dialer{Timeout: 5 * time.Second}, "tcp", net.JoinHostPort(ip, "443"), &tls.Config{ServerName: "www.bing.com"})
		if err != nil {
			continue
		}
		c.Close()
		kq := []string{ip}
		if len(v6) > 0 {
			kq = append(kq, v6[0])
		}
		return kq
	}
	return nil
}

func giuBingAnToan(dung <-chan struct{}) {
	for {
		cho := khoangThuLaiBingLoi
		if ip := traBingAnToan(); len(ip) > 0 {
			bingAnToanMu.Lock()
			bingAnToanIP = ip
			bingAnToanMu.Unlock()
			cho = khoangTraLaiBing
		}
		select {
		case <-dung:
			return
		case <-time.After(cho):
		}
	}
}

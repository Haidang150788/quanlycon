//go:build darwin && dohosts

package main

// Do tra ten mien voi file hosts lon. CHI chay tren may ao dung mot lan (GitHub Actions): no ghi /etc/hosts that cua may dang chay.
//   sudo QLC_DO_HOSTS=may-ao QLC_DS_CU=<xau.txt.gz ban cu> go test -tags dohosts -run DoHosts -v .

import (
	"bytes"
	"compress/gzip"
	"context"
	"fmt"
	"io"
	"net"
	"os"
	"os/exec"
	"sort"
	"strings"
	"testing"
	"time"
)

func traMay(ten string, han time.Duration) (time.Duration, []string, error) {
	ctx, huy := context.WithTimeout(context.Background(), han)
	defer huy()
	bd := time.Now()
	ip, err := (&net.Resolver{}).LookupHost(ctx, ten)
	return time.Since(bd), ip, err
}

func dsCuVaGapBa(t *testing.T, day *BoLocXau) (cu, gapBa []string) {
	f, err := os.Open(os.Getenv("QLC_DS_CU"))
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	z, err := gzip.NewReader(f)
	if err != nil {
		t.Fatal(err)
	}
	b, _ := io.ReadAll(z)
	for _, l := range strings.Split(string(b[bytes.Index(b, []byte("[hosts]"))+7:]), "\n") {
		if l = strings.TrimSpace(l); l != "" {
			cu = append(cu, l)
		}
	}
	for _, m := range day.Hosts {
		gapBa = append(gapBa, m, "a1."+m, "b2."+m)
	}
	return cu, gapBa
}

func TestDoHosts(t *testing.T) {
	if os.Getenv("QLC_DO_HOSTS") != "may-ao" || os.Getenv("GITHUB_ACTIONS") != "true" || os.Geteuid() != 0 {
		t.Fatal("chi chay tren may ao GitHub Actions voi quyen root")
	}
	goc, err := os.ReadFile(duongHostsMac)
	if err != nil {
		t.Fatal(err)
	}
	defer os.WriteFile(duongHostsMac, goc, 0644)
	day := TinhBoLocXau(&LocXau{Bat: true})
	cu, gapBa := dsCuVaGapBa(t, day)
	thuong := strings.Fields("wikipedia.org vnexpress.net github.com apple.com microsoft.com mozilla.org python.org nasa.gov bbc.com nytimes.com tuoitre.vn khanacademy.org duolingo.com geogebra.org scratch.mit.edu quizlet.com britannica.com nationalgeographic.com cloudflare.com example.com")
	cacBo := []struct {
		ten string
		bo  *BoLocXau
	}{{"khong loc", nil}, {"ban gon", gheGon(day, true)}, {"1.9.0", &BoLocXau{Hosts: cu}}, {"1.9.1", day}, {"gap ba 1.9.1", &BoLocXau{Hosts: gapBa}}}
	for vong := 1; vong <= 2; vong++ {
		for _, c := range cacBo {
			var mien []string
			if c.bo != nil {
				mien, _ = hostsVoiLoc(DanhSachChan{Loc: c.bo}, false)
			}
			if err := ghiHosts(mien); err != nil {
				t.Fatal(err)
			}
			bd := time.Now()
			dau, _, errDau := traMay("example.org", 60*time.Second)
			sanSang := time.Since(bd)
			var tg []time.Duration
			hong := 0
			for _, m := range thuong {
				d, _, err := traMay(m, 10*time.Second)
				if err != nil {
					hong++
				}
				tg = append(tg, d)
			}
			sort.Slice(tg, func(i, j int) bool { return tg[i] < tg[j] })
			var chanTg time.Duration
			sai := 0
			n := min(300, len(mien))
			for i := 0; i < n; i++ {
				m := mien[i*len(mien)/n]
				d, ip, err := traMay(m, 10*time.Second)
				chanTg += d
				if err != nil || len(ip) == 0 || (ip[0] != "0.0.0.0" && ip[0] != "::") {
					sai++
				}
			}
			if n > 0 {
				chanTg /= time.Duration(n)
			}
			ps, _ := exec.Command("/bin/sh", "-c", "ps -axo rss=,time=,comm= | grep -i 'mDNSResponder$' | tr -s ' '").Output()
			fi, _ := os.Stat(duongHostsMac)
			fmt.Printf("DO|vong %d|%s|%d ten|%d KB|san sang sau %v (lan dau %v, loi %v)|trang thuong trung vi %v, cham nhat %v, hong %d/%d|trang chan TB %v, sai %d/%d|mDNSResponder %s\n",
				vong, c.ten, len(mien), fi.Size()/1024, sanSang.Round(time.Millisecond), dau.Round(time.Millisecond), errDau, tg[len(tg)/2].Round(time.Microsecond*100), tg[len(tg)-1].Round(time.Millisecond), hong, len(thuong), chanTg.Round(time.Microsecond), sai, n, strings.ReplaceAll(strings.TrimSpace(string(ps)), "\n", " ; "))
		}
	}
	// Chot an toan that: ghi danh sach 1.9.1 roi de agent tu do nhu tren may con.
	mien, _ := hostsVoiLoc(DanhSachChan{Loc: day}, false)
	if err := ghiHosts(mien); err != nil {
		t.Fatal(err)
	}
	bd := time.Now()
	doDNSSauGhiHosts("github.com")
	for dangDoDNS.Load() && time.Since(bd) < 2*time.Minute {
		time.Sleep(5 * time.Millisecond)
	}
	fmt.Printf("DO|chot an toan voi 1.9.1|xong sau %v|chuyen sang ban gon: %v\n", time.Since(bd).Round(time.Millisecond), hostsGon.Load())
	if hostsGon.Load() {
		t.Error("danh sach 1.9.1 lam may phai ve ban gon")
	}
	// Tat loc: tra ten mien tro lai binh thuong.
	if err := ghiHosts(nil); err != nil {
		t.Fatal(err)
	}
	if _, ip, err := traMay(day.Hosts[len(day.Hosts)/2], 10*time.Second); err == nil && len(ip) > 0 && (ip[0] == "0.0.0.0" || ip[0] == "::") {
		t.Error("tat loc roi ma ten mien van bi chan")
	}
	sau, _ := os.ReadFile(duongHostsMac)
	fmt.Printf("DO|go loc, hosts tra ve nhu cu: %v\n", strings.TrimSpace(string(sau)) == strings.TrimSpace(string(goc)))
}

func inBoNho(nhan string, n int) {
	b, err := doBoNhoDNS()
	fmt.Printf("BN|%s|%d ten|pid %d|RSS %d MB|footprint %d MB|RAM %d MB|%v\n", nhan, n, b.Pid, b.RSS>>20, b.Footprint>>20, b.RAM>>20, err)
}

// Bo nho dich vu DNS: lap lai viec ghi nhu khi con doi che do, ve ban gon, roi khoi dong lai dich vu.
func TestDoBoNho(t *testing.T) {
	if os.Getenv("QLC_DO_HOSTS") != "may-ao" || os.Getenv("GITHUB_ACTIONS") != "true" || os.Geteuid() != 0 {
		t.Fatal("chi chay tren may ao GitHub Actions voi quyen root")
	}
	goc, err := os.ReadFile(duongHostsMac)
	if err != nil {
		t.Fatal(err)
	}
	defer os.WriteFile(duongHostsMac, goc, 0644)
	khoiDongLai := func(nhan string) {
		_ = exec.Command("/usr/bin/killall", "-TERM", "mDNSResponder").Run()
		bd := time.Now()
		hong := 0
		for {
			if _, _, err := traMay("example.org", 3*time.Second); err == nil {
				break
			}
			if hong++; hong > 40 {
				t.Fatal("dich vu DNS khong len lai")
			}
			time.Sleep(50 * time.Millisecond)
		}
		fmt.Printf("BN|khoi dong lai mDNSResponder (%s)|tra lai duoc sau %v, hong %d lan\n", nhan, time.Since(bd).Round(time.Millisecond), hong)
	}
	day := TinhBoLocXau(&LocXau{Bat: true})
	thuong := []string{"facebook.com", "tiktok.com", "roblox.com"}
	for i := 0; i < 900; i++ {
		thuong = append(thuong, fmt.Sprintf("chan-them-%d.example.net", i))
	}
	ghi := func(bo *BoLocXau, chanThem bool) int {
		d := DanhSachChan{Loc: bo}
		if chanThem {
			d.Mien = thuong
		}
		mien, _ := hostsVoiLoc(d, false)
		if err := ghiHosts(mien); err != nil {
			t.Fatal(err)
		}
		_, _, _ = traMay("example.org", 60*time.Second)
		return len(mien)
	}
	khoiDongLai("luc dau")
	inBoNho("sach, chua loc", 0)
	for i := 1; i <= 24; i++ {
		n := ghi(day, i%2 == 0)
		if i <= 4 || i%4 == 0 {
			inBoNho(fmt.Sprintf("1.9.1 ghi lan %d", i), n)
		}
	}
	for _, g := range []int{30, 90} {
		time.Sleep(time.Duration(g) * time.Second)
		inBoNho(fmt.Sprintf("1.9.1 nghi them %ds", g), 0)
	}
	n := ghi(gheGon(day, true), true)
	inBoNho("ban gon, ngay sau ghi", n)
	for _, g := range []int{30, 90} {
		time.Sleep(time.Duration(g) * time.Second)
		inBoNho(fmt.Sprintf("ban gon nghi them %ds", g), 0)
	}
	for i := 0; i < 4; i++ {
		ghi(gheGon(day, true), i%2 == 0)
	}
	inBoNho("ban gon ghi them 4 lan", n)
	khoiDongLai("dang ban gon")
	inBoNho("ban gon, sau khoi dong lai", n)
	n = ghi(day, true)
	inBoNho("1.9.1 tren dich vu moi", n)
	khoiDongLai("dang 1.9.1")
	inBoNho("1.9.1, sau khoi dong lai", n)
	time.Sleep(30 * time.Second)
	inBoNho("1.9.1, sau khoi dong lai 30s", n)
	// So tung danh sach tren cung mot thuoc do (footprint), moi danh sach tren mot dich vu vua khoi dong lai (xem TestDoThuocDo).
	cu, gapBa := dsCuVaGapBa(t, day)
	for _, c := range []struct {
		ten string
		bo  *BoLocXau
	}{{"1.9.0", &BoLocXau{Hosts: cu}}, {"gap ba 1.9.1", &BoLocXau{Hosts: gapBa}}} {
		ghi(gheGon(day, true), true)
		khoiDongLai("truoc " + c.ten)
		n = ghi(c.bo, true)
		inBoNho(c.ten+", ngay sau ghi", n)
		time.Sleep(60 * time.Second)
		inBoNho(c.ten+", 60s sau", n)
	}
}

// Ca doan duong tren may that (ao): nhip() that ghi hosts -> do that -> qua nguong 3 lan -> nhip() ghi ban gon -> bo nho giam -> khong quay lai.
// Nguong ha xuong 100 MB de danh sach 1.9.1 binh thuong (~195 MB) cung vuot.
func TestDoTuVeBanGon(t *testing.T) {
	if os.Getenv("QLC_DO_HOSTS") != "may-ao" || os.Getenv("GITHUB_ACTIONS") != "true" || os.Geteuid() != 0 {
		t.Fatal("chi chay tren may ao GitHub Actions voi quyen root")
	}
	goc, err := os.ReadFile(duongHostsMac)
	if err != nil {
		t.Fatal(err)
	}
	defer os.WriteFile(duongHostsMac, goc, 0644)
	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	hostsGon.Store(false)
	defer hostsGon.Store(false)
	ban := &Ban{Bat: true, TenMien: []string{"facebook.com"}, UrlChan: []string{"facebook.com"}, LocXau: &LocXau{Bat: true}}
	tn := &TacNhan{ban: ban, daBao: map[int]bool{}, lanBaoDong: map[string]time.Time{}, daQD: map[string]bool{}, extLuc: map[string]time.Time{}}
	tn.ch.Server = "https://github.com"
	tn.daExt = "|"
	m := &TheoDoiBoNho{Nguong: 100 * mb}
	soTen := func() int {
		b, _ := os.ReadFile(duongHostsMac)
		return bytes.Count(b, []byte("\n0.0.0.0 "))
	}
	_ = exec.Command("/usr/bin/killall", "-TERM", "mDNSResponder").Run()
	_, _, _ = traMay("example.org", 60*time.Second)
	tn.nhip()
	for bd := time.Now(); dangDoDNS.Load() && time.Since(bd) < time.Minute; {
		time.Sleep(50 * time.Millisecond)
	}
	dayDu := soTen()
	inBoNho("tu canh: danh sach day du", dayDu)
	for i := 1; i <= 3; i++ {
		if hostsGon.Load() {
			t.Fatalf("chua du 3 lan do ma da ve ban gon (lan %d)", i)
		}
		tn.doMotLan(m, doBoNhoDNS)
		tn.nhip()
	}
	gon := soTen()
	inBoNho("tu canh: ngay sau khi tu ve ban gon", gon)
	if !hostsGon.Load() || gon > 5000 || dayDu < 50000 {
		t.Fatalf("phai tu ve ban gon: gon=%v, hosts %d -> %d", hostsGon.Load(), dayDu, gon)
	}
	time.Sleep(30 * time.Second)
	tn.doMotLan(m, doBoNhoDNS)
	for i := 0; i < 20; i++ {
		tn.nhip()
		tn.doMotLan(m, doBoNhoDNS)
	}
	if soTen() != gon {
		t.Error("da tu quay lai danh sach day du")
	}
	b, err := doBoNhoDNS()
	if err != nil || b.Footprint > 100*mb {
		t.Errorf("ve ban gon ma bo nho khong giam: %+v %v", b, err)
	}
	// Do loi: hosts giu nguyen.
	tn.doMotLan(m, func() (BoNhoDNS, error) { return BoNhoDNS{}, fmt.Errorf("gia loi do") })
	tn.nhip()
	if soTen() != gon {
		t.Error("do loi lam doi file hosts")
	}
	// Bo me tat roi bat lai cong tac loc: thu lai danh sach day du.
	tn.ban = &Ban{Bat: true, TenMien: ban.TenMien, UrlChan: ban.UrlChan, LocXau: &LocXau{Bat: false}}
	tn.nhip()
	tat := soTen()
	tn.ban = ban
	tn.nhip()
	fmt.Printf("BN|tu canh: tat loc con %d ten, bat lai %d ten\n", tat, soTen())
	if tat > 100 || soTen() != dayDu {
		t.Error("tat roi bat lai phai dung danh sach day du")
	}
	for _, s := range tn.hang {
		fmt.Printf("BN|nhat ky|%s|%s\n", s.Loai, s.NoiDung)
	}
	fmt.Printf("BN|ghi chu|%s\n", tn.ghiChu)
}

// Thuoc do nao dung? Day du -> gon -> day du lam footprint bao thieu: in canh nhau rusage, ps, footprint(1), vmmap(1), kem viec danh sach co that su duoc nap khong.
func TestDoThuocDo(t *testing.T) {
	if os.Getenv("QLC_DO_HOSTS") != "may-ao" || os.Getenv("GITHUB_ACTIONS") != "true" || os.Geteuid() != 0 {
		t.Fatal("chi chay tren may ao GitHub Actions voi quyen root")
	}
	goc, err := os.ReadFile(duongHostsMac)
	if err != nil {
		t.Fatal(err)
	}
	defer os.WriteFile(duongHostsMac, goc, 0644)
	day := TinhBoLocXau(&LocXau{Bat: true})
	soi := func(nhan string, bo *BoLocXau) {
		mien, _ := hostsVoiLoc(DanhSachChan{Loc: bo}, false)
		if bo != nil {
			if err := ghiHosts(mien); err != nil {
				t.Fatal(err)
			}
		}
		_, _, _ = traMay("example.org", 60*time.Second)
		chan_ := 0
		for i := 0; i < 50 && len(mien) > 0; i++ {
			if _, ip, err := traMay(mien[i*len(mien)/50], 10*time.Second); err == nil && len(ip) > 0 && (ip[0] == "0.0.0.0" || ip[0] == "::") {
				chan_++
			}
		}
		inBoNho("thuoc do: "+nhan, len(mien))
		fmt.Printf("BN|  chan dung %d/50\n", chan_)
		b, _ := doBoNhoDNS()
		pid := fmt.Sprint(b.Pid)
		for _, l := range []string{
			"/usr/bin/footprint -p " + pid + " 2>&1 | grep -Ei 'footprint|malloc|total|reclaim|error|denied' | head -14",
			"/usr/bin/vmmap -summary " + pid + " 2>&1 | grep -Ei 'physical|malloc|^total|virtual|error|denied' | head -24",
			"top -l 1 -pid " + pid + " -stats pid,mem,rsize,cmprs,purg 2>&1 | tail -2",
		} {
			bd := time.Now()
			ra, _ := exec.Command("/bin/sh", "-c", l).CombinedOutput()
			for _, d := range strings.Split(strings.TrimSpace(string(ra)), "\n") {
				fmt.Printf("BN|  %s | %s\n", strings.Fields(l)[0], d)
			}
			fmt.Printf("BN|  (%v)\n", time.Since(bd).Round(time.Millisecond))
		}
	}
	_ = exec.Command("/usr/bin/killall", "-TERM", "mDNSResponder").Run()
	_, _, _ = traMay("example.org", 60*time.Second)
	soi("day du, dich vu moi", day)
	soi("day du, ghi lai", day)
	soi("ve gon", gheGon(day, true))
	soi("lai day du", day)
	soi("lai day du lan 2", day)
	// Ep RAM that: phan da tra lai thi mat, phan con dung thi bi nen -> lo so that.
	var giu [][]byte
	for i := 0; i < 64; i++ {
		g := make([]byte, 100*mb)
		for j := 0; j < len(g); j += 8 {
			v := uint64(i*len(g)+j) * 0x9E3779B97F4A7C15
			for k := 0; k < 8; k++ {
				g[j+k] = byte(v >> (8 * k))
			}
		}
		giu = append(giu, g)
	}
	soi("lai day du, sau khi ep RAM 6,4 GB", nil)
	fmt.Println("BN|  giu", len(giu))
	giu = nil
}

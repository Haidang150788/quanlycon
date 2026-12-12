package main

import (
	"testing"
	"time"
)

func TestKhoaCaiTatHoanToanTrongGioChoiVaNhaSIGCONT(t *testing.T) {
	g, k, daXin := dungBo(t)
	now := lucVNGo(t, "2026-12-12T14:20:00")
	nowTm := time.UnixMilli(now)

	pUpdater := fileThat(t, "GoogleUpdater", "updater-bin")
	pInstaller := fileThat(t, "MinecraftInstaller", "mc-installer")
	pDiscord := fileThat(t, "DiscordInstaller", "discord-bin")
	pSteam := fileThat(t, "SteamSetup", "steam-bin")
	pStore := fileThat(t, "App Store", "store-bin")
	pAfter := fileThat(t, "UnknownAfterPlay", "after-bin")

	banChan := &Ban{
		Bat:     true,
		KhoaCai: true,
		QuyChoi: &QuyChoi{
			Bat: true, PhutNgay: 0, GiayCon: 600,
			NgayCong: "2026-12-12", DangChoi: false,
		},
	}

	// 1. Ngoai gio choi: KhoaCai bat binh thuong, treo (SIGSTOP) ca GoogleUpdater lan MinecraftInstaller
	g.ct[201] = ChiTietTT{DuongDan: pUpdater, Phien: 1}
	g.ct[202] = ChiTietTT{DuongDan: pInstaller, Phien: 1}
	g.tt = append(g.tt,
		TienTrinh{PID: 201, Cha: 1, Ten: "GoogleUpdater"},
		TienTrinh{PID: 202, Cha: 1, Ten: "MinecraftInstaller"},
	)
	k.NhipVoiGio(banChan, nowTm, now)
	if !g.dung[201] || !g.dung[202] || k.ConCho() != 2 || len(*daXin) != 2 {
		t.Fatalf("ngoai gio choi phai treo va xin duyet ca 2 app: dung=%v conCho=%d xin=%v", g.dung, k.ConCho(), *daXin)
	}

	// 2. Bam Bat dau choi (dang_choi == true):
	//    - Phai tu dong nha SIGCONT ngay lap tuc cho MOI tien trinh dang bi treo truoc do (khong chi Roblox!)
	//    - Khong treo, khong xin duyet, khong dong bat ky app/game/installer/App Store moi nao!
	banChoi := &Ban{
		Bat:     true,
		KhoaCai: true,
		QuyChoi: &QuyChoi{
			Bat: true, PhutNgay: 0, GiayCon: 600,
			NgayCong: "2026-12-12", DangChoi: true, HetLuc: now + 600_000,
		},
	}
	k.NhipVoiGio(banChoi, nowTm.Add(time.Second), now+1000)
	if !g.tiep[201] || !g.tiep[202] || k.ConCho() != 0 {
		t.Fatalf("bat dau choi phai nha SIGCONT ngay cho MOI app dang bi treo: tiep=%v conCho=%d", g.tiep, k.ConCho())
	}

	g.ct[203] = ChiTietTT{DuongDan: pDiscord, Phien: 1}
	g.ct[204] = ChiTietTT{DuongDan: pSteam, Phien: 1}
	g.ct[205] = ChiTietTT{DuongDan: pStore, Phien: 1}
	g.tt = append(g.tt,
		TienTrinh{PID: 203, Cha: 1, Ten: "DiscordInstaller"},
		TienTrinh{PID: 204, Cha: 1, Ten: "SteamSetup"},
		TienTrinh{PID: 205, Cha: 1, Ten: "App Store"},
	)
	k.NhipVoiGio(banChoi, nowTm.Add(2*time.Second), now+2000)
	if g.dung[203] || g.dung[204] || g.dung[205] || g.chet[203] || g.chet[204] || g.chet[205] || len(*daXin) != 2 {
		t.Fatalf("trong gio choi phai tat 100%% KhoaCai cho MOI app: dung=%v chet=%v xin=%v", g.dung, g.chet, *daXin)
	}

	// 3. Het gio / bam Dung choi (dang_choi == false): KhoaCai hoat dong lai ngay lap tuc!
	g.ct[206] = ChiTietTT{DuongDan: pAfter, Phien: 1}
	g.tt = append(g.tt, TienTrinh{PID: 206, Cha: 1, Ten: "UnknownAfterPlay"})
	k.NhipVoiGio(banChan, nowTm.Add(3*time.Second), now+3000)
	if !g.dung[206] || len(*daXin) != 3 || k.ConCho() != 1 {
		t.Fatalf("sau khi het gio choi, KhoaCai phai hoat dong lai ngay: dung=%v xin=%v conCho=%d", g.dung, *daXin, k.ConCho())
	}
}

func TestHopNhatQuyChoiKhongBiGhiDeBoiPhanHoiCu(t *testing.T) {
	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	t1 := lucVNGo(t, "2026-12-12T14:00:00")
	t2 := t1 + 10_000
	t3 := t2 + 10_000

	// Daemon vua xac nhan tam dung voi server o moc t2 (quyChoDongBo = false)
	tn := &TacNhan{
		ban: &Ban{
			Bat: true,
			QuyChoi: &QuyChoi{
				Bat: true, GiayCon: 590, NgayCong: "2026-12-12",
				DangChoi: false, HetLuc: 0, CapNhatLuc: t2,
			},
		},
		quyChoDongBo: false,
	}

	// Phan hoi /api/may/hoi den tre (duoc gui truoc luc bam Dung, mang moc cu t1 voi DangChoi=true)
	bCu := &Ban{
		Bat: true,
		QuyChoi: &QuyChoi{
			Bat: true, GiayCon: 600, NgayCong: "2026-12-12",
			DangChoi: true, HetLuc: t1 + 600_000, CapNhatLuc: t1,
		},
	}
	tn.hopNhatQuyChoiTuServer(bCu, t2+500)
	if bCu.QuyChoi.DangChoi || bCu.QuyChoi.CapNhatLuc != t2 {
		t.Fatalf("phan hoi /api/may/hoi cu (t1=%d) khong duoc ghi de trang thai moi hon (t2=%d): got=%+v", t1, t2, bCu.QuyChoi)
	}

	// Phan hoi moi hon tu server (bo me bam Bat dau o moc t3 > t2) -> phai ap dung ngay!
	bMoi := &Ban{
		Bat: true,
		QuyChoi: &QuyChoi{
			Bat: true, GiayCon: 590, NgayCong: "2026-12-12",
			DangChoi: true, HetLuc: t3 + 590_000, CapNhatLuc: t3,
		},
	}
	tn.hopNhatQuyChoiTuServer(bMoi, t3+500)
	if !bMoi.QuyChoi.DangChoi || bMoi.QuyChoi.CapNhatLuc != t3 {
		t.Fatalf("phan hoi moi hon tu server (t3=%d) phai duoc ap dung ngay: got=%+v", t3, bMoi.QuyChoi)
	}
}

func TestKhongDongAppTrinhDuyetTieuDeHostsKhiDangChoi(t *testing.T) {
	now := lucVNGo(t, "2026-12-12T15:00:00")
	b := &Ban{
		Bat:            true,
		KhoaCai:        true,
		DongTrinhDuyet: true,
		TenMien:        []string{"roblox.com", "poki.com", "youtube.com"},
		UrlChan:        []string{"roblox.com", "poki.com", "youtube.com"},
		UrlCho:         []string{"google.com", "chrome://*"},
		TienTrinh:      []string{"robloxplayerbeta.exe", "discord.exe", "steam.exe"},
		TieuDeChan:     []string{"poki", "pes 20"},
		ExtChrome:      "abcdefghijklmnopabcdefghijklmnop",
		ExtEdge:        "abcdefghijklmnopabcdefghijklmnop",
		CheDoLamBai: &CheDoLamBai{
			Bat:       true,
			BatLuc:    now - 60_000,
			HetHanLuc: now + 40*60_000,
			UrlHoc:    "https://quanly.example.test/hoc",
		},
		QuyChoi: &QuyChoi{
			Bat: true, PhutNgay: 0, GiayCon: 600,
			NgayCong: "2026-12-12", DangChoi: true, HetLuc: now + 600_000,
		},
	}

	// 1. Trong gio choi (dang_choi == true): khong chan, khong lam bai, khong loc tieu de, khong dong trinh duyet phu, hosts & URLBlocklist/Allowlist rong, KhongGioiHan=true
	if DangChan(b, now) {
		t.Fatal("dang_choi=true thi DangChan phai la false")
	}
	if DangLamBai(b, now) {
		t.Fatal("dang_choi=true thi DangLamBai phai la false")
	}
	if HanCheYoutube(b, now) {
		t.Fatal("dang_choi=true thi HanCheYoutube phai la false")
	}
	dChoi := TinhDanhSachChanVoiGio(b, now, true, true)
	if !dChoi.KhongGioiHan || dChoi.CheDoLamBai || dChoi.DongTrinhDuyetKhac {
		t.Fatalf("trong gio choi phai bat KhongGioiHan va tat CheDoLamBai/DongTrinhDuyetKhac: %+v", dChoi)
	}
	if len(dChoi.Mien) != 0 || len(dChoi.UrlChrome) != 0 || len(dChoi.UrlEdge) != 0 || len(dChoi.UrlCho) != 0 {
		t.Fatalf("trong gio choi phai xoa sach hosts + URLBlocklist + URLAllowlist: %+v", dChoi)
	}

	// Khoa trang thai (daApDung) phai phan biet ro giua KhongGioiHan=true va mo chan thuong (KhongGioiHan=false)
	kChoi := khoaDanhSachChan(dChoi)
	kMoThuong := khoaDanhSachChan(DanhSachChan{})
	if kChoi == kMoThuong {
		t.Fatalf("khoaDanhSachChan phai khac nhau giua gio choi va mo chan thuong de apDungChan luon chay khi chuyen trang thai: %q", kChoi)
	}

	// 2. Het gio choi (now >= HetLuc): bat chan lai day du ngay lap tuc
	hetGio := now + 600_000
	b.CheDoLamBai = nil
	if !DangChan(b, hetGio) {
		t.Fatal("het gio choi thi DangChan phai la true ngay")
	}
	dChan := TinhDanhSachChanVoiGio(b, hetGio, false, false)
	if dChan.KhongGioiHan {
		t.Fatal("het gio choi thi KhongGioiHan phai la false")
	}
	if len(dChan.Mien) == 0 || len(dChan.UrlChrome) == 0 || len(dChan.UrlCho) == 0 || !dChan.DongTrinhDuyetKhac {
		t.Fatalf("het gio choi phai khoi phuc day du hosts + allowlist + dong trinh duyet phu: %+v", dChan)
	}
}


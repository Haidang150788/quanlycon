// BAN XEM THU: <dia-chi-server>/?demo — du lieu gia, khong goi server, khong can PIN.
// Sinh boi lenh trong CLAUDE.md muc 'Ban xem thu'; danh_muc chep tu src/danhmuc.js.
(function () {
  const now = Date.now(), p = 60000;
  const dm = [{"ma":"facebook","ten":"Facebook","nhom":"mxh","mau":"#1877f2","chu":"f"},{"ma":"tiktok","ten":"TikTok","nhom":"mxh","mau":"#111","chu":"Tt"},{"ma":"youtube","ten":"YouTube","nhom":"mxh","mau":"#ff0000","chu":"▶"},{"ma":"instagram","ten":"Instagram","nhom":"mxh","mau":"#e1306c","chu":"Ig"},{"ma":"threads","ten":"Threads","nhom":"mxh","mau":"#111","chu":"@"},{"ma":"x","ten":"X (Twitter)","nhom":"mxh","mau":"#111","chu":"X"},{"ma":"telegram","ten":"Telegram","nhom":"mxh","mau":"#27a7e7","chu":"Tg"},{"ma":"discord","ten":"Discord","nhom":"mxh","mau":"#5865f2","chu":"Dc"},{"ma":"roblox","ten":"Roblox","nhom":"game","mau":"#393b3d","chu":"Rb"},{"ma":"minecraft","ten":"Minecraft","nhom":"game","mau":"#5b8731","chu":"Mc"},{"ma":"garena","ten":"Garena","nhom":"game","mau":"#ee4d2d","chu":"G"},{"ma":"riot","ten":"Riot (LMHT, Valorant)","nhom":"game","mau":"#d13639","chu":"R"},{"ma":"steam","ten":"Steam / Epic","nhom":"game","mau":"#1b2838","chu":"St"},{"ma":"gameweb","ten":"Game trên web","nhom":"game","mau":"#7b4fd6","chu":"Gw"}];
  const S = {
    cau_hinh: { bat: true, nen_tang: dm.map((x) => x.ma).filter((m) => m !== 'minecraft'), web_khac: ['shopee.vn'], loc_xau: true, loc_xau_ngoai_le: [],
      giai_lao: [{ tu: '11:30', den: '12:30' }, { tu: '19:30', den: '20:30' }], dong_trinh_duyet: true, khoa_cai: true, chup_phut: 10, chup_luc: 0, mo_tam_den: 0, khoa_luc: 0 },
    quy_choi: { bat: true, phut_ngay: 0, tran_phut: 0, giay_con: 600, ngay_cong: new Date(now + 7 * 3600e3).toISOString().slice(0, 10), dang_choi: false, het_luc: 0, cap_nhat_luc: now },
    dang_chan: true, danh_muc: dm, nhom: [{"ma":"mxh","ten":"Mạng xã hội"},{"ma":"game","ten":"Game"}],
    may: [{ id: 'may-cua-con', ten: 'MAY-CUA-CON', phien_ban: '1.9.0', lan_cuoi: now - 12000, dang_chan: 1, ghi_chu: 'Extension YouTube: Chrome ✓, Edge ✗' }],
    gia_dinh: { ma: 'demo123456', ten: 'Nhà xem thử', la_chu: true, cho_chup: true },
    cap_nhat: {
      phat_hanh: {
        manifest_url: 'https://github.com/Haidang150788/quanlycon/releases/latest/download/manifest-signed.json',
        co_manifest_inline: false,
        phien_ban: '1.9.1',
        ngay: '2026-12-12',
        ghi_chu: 'Tối ưu tốc độ kiểm tra và sửa lỗi nhỏ',
        cap_nhat_luc: now - 3600e3,
      },
      tu_dong_cap_nhat: false,
      yeu_cau_cap_nhat: null,
      trang_thai_cap_nhat: null,
    },
    yeu_cau: [
      { id: 'demo-gio', ts: now - 2 * p, loai: 'gio', phut: 30, ly_do: 'con làm nốt bài tập nhóm trên Zalo ạ' },
      { id: 'demo-chay', ts: now - 20000, loai: 'chay', ten: 'FreeVPN_Setup.exe', duong_dan: 'C:\\Users\\Con\\Downloads\\FreeVPN_Setup.exe', kich_thuoc: 18874368 },
    ],
    quy_tac: [
      { id: 1, ts: now - 864e5, loai: 'thu_muc', gia_tri: 'c:\\users\\con\\appdata\\local\\zoom\\', ten: 'Zoom.exe', cho_phep: 1 },
      { id: 2, ts: now - 3600e3, loai: 'hash', gia_tri: 'ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12', ten: 'MinecraftCrack.exe', cho_phep: 0 },
    ],
    nhat_ky: [
      { ts: now - 20000, loai: 'xin_chay', noi_dung: 'Con mở phần mềm lạ FreeVPN_Setup.exe (18.0 MB), đang chờ duyệt' },
      { ts: now - 2 * p, loai: 'xin_gio', noi_dung: 'Con xin thêm 30 phút: con làm nốt bài tập nhóm trên Zalo ạ' },
      { ts: now - 25 * p, loai: 'dong', noi_dung: 'Đã đóng robloxplayerbeta.exe' },
      { ts: now - 3 * 3600e3, loai: 'ap_dung', noi_dung: 'Bắt đầu chặn 58 tên miền, 30 ứng dụng' },
      { ts: now - 4 * 3600e3, loai: 'khoi_dong', noi_dung: 'Phần mềm khởi động, phiên bản 1.4.0' },
      { ts: now - 864e5, loai: 'kenh', noi_dung: 'Bố mẹ cho xem kênh YouTube TED-Ed' },
    ],
    han_chay_ms: 120000, push_khoa: null, so_thiet_bi_bao: 0,
    co_extension: true,
    kenh: [
      { id: 'UC4a-Gbdw7vOaccHmFo40b9g', ten: 'Khan Academy', handle: '@khanacademy', ts: now - 3 * 864e5 },
      { id: 'UCsooa4yRKGN_zEE8iknghZA', ten: 'TED-Ed', handle: '@TEDEd', ts: now - 864e5 },
    ],
  };
  const HOC_MON = [
    { ma: 'toan', ten: 'Toán 7', ten_ngan: 'Toán', bieu_tuong: '📐' },
    { ma: 'lich_su', ten: 'Lịch sử', ten_ngan: 'Lịch sử', bieu_tuong: '🏛️' },
    { ma: 'khoa_hoc', ten: 'Khoa học', ten_ngan: 'Khoa học', bieu_tuong: '🔬' },
    { ma: 'xa_hoi', ten: 'Hiểu biết xã hội', ten_ngan: 'Xã hội', bieu_tuong: '🌍' },
    { ma: 'tuoi_moi_lon', ten: 'Bản lĩnh tuổi mới lớn', ten_ngan: 'Tuổi mới lớn', bieu_tuong: '🧭' },
  ];
  const HOC_CD = [
    { ma: 'so_huu_ti', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Số hữu tỉ & lũy thừa', hoc_ky: 1 },
    { ma: 'so_thuc', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Số thực, căn bậc hai & |x|', hoc_ky: 1 },
    { ma: 'goc_song_song', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Góc & đường thẳng song song', hoc_ky: 1 },
    { ma: 'tam_giac', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Tam giác & tam giác bằng nhau', hoc_ky: 1 },
    { ma: 'thong_ke', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Biểu đồ & thống kê', hoc_ky: 1 },
    { ma: 'ti_le', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Tỉ lệ thức & đại lượng tỉ lệ', hoc_ky: 2 },
    { ma: 'da_thuc', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Đa thức một biến', hoc_ky: 2 },
    { ma: 'xac_suat', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Xác suất biến cố', hoc_ky: 2 },
    { ma: 'hinh_khoi', mon: 'toan', ten_mon: 'Toán 7', bieu_tuong: '📐', ten: 'Hình khối trong thực tiễn', hoc_ky: 2 },
    { ma: 'ls_viet_nam', mon: 'lich_su', ten_mon: 'Lịch sử', bieu_tuong: '🏛️', ten: 'Lịch sử Việt Nam', hoc_ky: 0 },
    { ma: 'ls_the_gioi', mon: 'lich_su', ten_mon: 'Lịch sử', bieu_tuong: '🏛️', ten: 'Lịch sử Thế giới', hoc_ky: 0 },
    { ma: 'kh_vat_ly_hoa', mon: 'khoa_hoc', ten_mon: 'Khoa học', bieu_tuong: '🔬', ten: 'Vật lý & Hoá học lớp 7', hoc_ky: 0 },
    { ma: 'kh_sinh_vu_tru', mon: 'khoa_hoc', ten_mon: 'Khoa học', bieu_tuong: '🔬', ten: 'Sinh học, Trái Đất & Vũ trụ', hoc_ky: 0 },
    { ma: 'xh_dia_ly', mon: 'xa_hoi', ten_mon: 'Hiểu biết xã hội', bieu_tuong: '🌍', ten: 'Địa lý Việt Nam & Thế giới', hoc_ky: 0 },
    { ma: 'xh_doi_song', mon: 'xa_hoi', ten_mon: 'Hiểu biết xã hội', bieu_tuong: '🌍', ten: 'Tài chính, Sức khoẻ & Kỹ năng số', hoc_ky: 0 },
    { ma: 'tml_day_thi', mon: 'tuoi_moi_lon', ten_mon: 'Bản lĩnh tuổi mới lớn', bieu_tuong: '🧭', ten: 'Khoa học cơ thể & Dậy thì', hoc_ky: 0 },
    { ma: 'tml_an_toan_mang', mon: 'tuoi_moi_lon', ten_mon: 'Bản lĩnh tuổi mới lớn', bieu_tuong: '🧭', ten: 'An toàn mạng, Ranh giới cá nhân & Tự bảo vệ', hoc_ky: 0 },
    { ma: 'tml_tam_ly_nao', mon: 'tuoi_moi_lon', ten_mon: 'Bản lĩnh tuổi mới lớn', bieu_tuong: '🧭', ten: 'Não bộ tuổi teen, Dopamine & Ổn định tâm lý', hoc_ky: 0 },
  ];
  const HOC_TK = HOC_CD.map((c) => {
    if (c.ma === 'so_huu_ti') {
      return {
        ...c, so_bai: 6, so_dung: 6, dung: 6, sai: 0, tu_lam: 6, dung_goi_y: 0, ti_le_dung: 100,
        tb_giay: 38, nhanh_nhat_giay: 22, so_qua_nhanh: 5, ty_le_qua_nhanh: 83,
        cap_hien_tai: 'thu_thach', canh_bao_qua_de: true,
        ly_do_cap: 'Tự nâng lên Thử thách: 2 bài liên tiếp nhanh (TB 40s), không gợi ý', thay_doi_cap_luc: now - 10 * p,
      };
    }
    if (c.ma === 'kh_vat_ly_hoa') {
      return {
        ...c, so_bai: 3, so_dung: 3, dung: 3, sai: 0, tu_lam: 3, dung_goi_y: 0, ti_le_dung: 100,
        tb_giay: 46, nhanh_nhat_giay: 32, so_qua_nhanh: 2, ty_le_qua_nhanh: 67,
        cap_hien_tai: 'nang_cao', canh_bao_qua_de: false, ly_do_cap: 'Tự nâng lên Nâng cao: 2 bài liên tiếp nhanh, không gợi ý', thay_doi_cap_luc: now - 20 * p,
      };
    }
    if (c.ma === 'ls_viet_nam') {
      return {
        ...c, so_bai: 2, so_dung: 2, dung: 2, sai: 0, tu_lam: 2, dung_goi_y: 0, ti_le_dung: 100,
        tb_giay: 29, nhanh_nhat_giay: 24, so_qua_nhanh: 1, ty_le_qua_nhanh: 50,
        cap_hien_tai: 'van_dung', canh_bao_qua_de: false, ly_do_cap: '', thay_doi_cap_luc: 0,
      };
    }
    return {
      ...c, so_bai: 0, so_dung: 0, dung: 0, sai: 0, tu_lam: 0, dung_goi_y: 0, ti_le_dung: null,
      tb_giay: null, nhanh_nhat_giay: null, so_qua_nhanh: 0, ty_le_qua_nhanh: 0,
      cap_hien_tai: 'van_dung', canh_bao_qua_de: false, ly_do_cap: '', thay_doi_cap_luc: 0,
    };
  });
  const HOC = {
    cau_hinh: {
      bat: true, ma_hoc: 'DEMO7A',
      mon_bat: ['toan', 'lich_su', 'khoa_hoc', 'xa_hoi', 'tuoi_moi_lon'],
      ty_le_toan: 50,
      chuyen_de: ['so_huu_ti', 'so_thuc', 'goc_song_song', 'tam_giac', 'thong_ke', 'ls_viet_nam', 'ls_the_gioi', 'kh_vat_ly_hoa', 'kh_sinh_vu_tru', 'xh_dia_ly', 'xh_doi_song', 'tml_day_thi', 'tml_an_toan_mang', 'tml_tam_ly_nao'],
      do_kho: 'tu_dong', san_do_kho: 'van_dung', tu_dong_do_kho: true, thuong_khong_goi_y: 120, thuong_goi_y_1: 60, thuong_goi_y_2: 30, tran_ngay_giay: 1200, bat_ai: true, bat_buoc_khoa_lam_bai: true,
      chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha', 'WifiNha 5G'], router_mac_nha: ['aa:bb:cc:11:22:33'], ip_nha_cho_phep: '203.0.113.10',
    },
    che_do_lam_bai: { bat: false, bat_luc: 0, hoat_dong_cuoi: 0, het_han_luc: 0, may_xac_nhan_khoa_luc: 0, da_xac_nhan_khoa: false },
    mang_may: { wifi_ssid: 'WifiNha', gateway_mac: 'aa:bb:cc:11:22:33', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 15e3, may_id: 'demo', o_nha: true, ly_do_mang: '' },
    link_hoc: location.origin + '/hoc?ma=DEMO7A',
    co_gemini_key: false,
    gemini_model: 'gemini-2.5-flash',
    ai_hom_nay: { dem: 0, toi_da: 60 },
    hom_nay: {
      giay_kiem: 360, giay_thuong_streak: 0, tran_ngay_giay: 1200, so_bai_dung: 4, so_bai_sai_het: 0, tu_lam: 3, dung_goi_y_1: 1, dung_goi_y_2: 0, chuoi_dung: 4, chuoi_max: 4,
      tb_giay_hom_nay: 19, so_qua_nhanh_hom_nay: 3,
    },
    streak: (() => {
      const thuLbl = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      const lich7 = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now + 7 * 3600e3 - i * 864e5);
        const iso = d.toISOString().slice(0, 10);
        const tt = i === 0 ? 'chua_hoc' : i === 3 ? 'dong_bang' : 'hoc';
        lich7.push({ thu: thuLbl[d.getUTCDay()], ngay: iso, trang_thai: tt, la_hom_nay: i === 0, giay_hoc: i === 0 ? 360 : 720, so_tran_dau_truong: i === 0 ? 0 : 1 });
      }
      return {
        chuoi_hien_tai: 8, ky_luc_chuoi: 12, khien_bang: 1, khien_toi_da: 2,
        da_thap_lua_hom_nay: false, giay_hoc_hom_nay: 360, nguong_giay: 600, giay_con_thieu: 240, phan_tram_hom_nay: 60, so_tran_dau_truong_hom_nay: 0,
        bac_lua: { ma: 'xanh_lam', ten: 'Lửa xanh bứt phá', nen: '#eff6ff', chu: '#1d4ed8', bieu_tuong: '🔥' },
        moc_ke_tiep: { ngay: 14, con_ngay: 6, phut_thuong: 15, them_khien: 1, mo_ta: '+15 phút ngoài trần & +1 Khiên băng ❄️' },
        chuoi_truoc_khi_dut: 0, ngay_dut: '', canh_bao_toi: false, lich_7_ngay: lich7,
      };
    })(),
    tb_giay_hom_nay: 19,
    so_qua_nhanh_hom_nay: 3,
    danh_gia_chung: 'Đang quá dễ — đã/nên tăng độ khó',
    trang_thai_toc_do: 'qua_de',
    bay_ngay: [],
    thong_ke_chuyen_de: HOC_TK,
    theo_chuyen_de: HOC_TK,
    lich_su_bai: [
      { luc: now - 6 * p, mon: 'toan', ten_mon: 'Toán 7', chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ & lũy thừa', muc_do: 'thu_thach', thoi_gian_giay: 85, dung: true, goi_y: 0, qua_nhanh: true, phut_thuong: 2 },
      { luc: now - 10 * p, mon: 'khoa_hoc', ten_mon: 'Khoa học', chuyen_de: 'kh_vat_ly_hoa', ten_chuyen_de: 'Vật lý & Hoá học lớp 7', muc_do: 'nang_cao', thoi_gian_giay: 46, dung: true, goi_y: 0, qua_nhanh: true, phut_thuong: 2 },
      { luc: now - 14 * p, mon: 'lich_su', ten_mon: 'Lịch sử', chuyen_de: 'ls_viet_nam', ten_chuyen_de: 'Lịch sử Việt Nam', muc_do: 'van_dung', thoi_gian_giay: 29, dung: true, goi_y: 0, qua_nhanh: false, phut_thuong: 2 },
      { luc: now - 20 * p, mon: 'xa_hoi', ten_mon: 'Hiểu biết xã hội', chuyen_de: 'xh_dia_ly', ten_chuyen_de: 'Địa lý Việt Nam & Thế giới', muc_do: 'van_dung', thoi_gian_giay: 36, dung: true, goi_y: 1, qua_nhanh: false, phut_thuong: 1 },
    ],
    cap_goi_20: 2,
    ly_do_cap_goi_20: 'Tự nâng lên Lv.2 vì giải siêu nhanh 19/20 trong 4p35s (TB 14s/câu)',
    lich_su_goi: [
      { goi_id: 'demo-g1', luc: now - 12 * p, loai_goi: 'goi_20', ten_goi: 'Gói 20 phút', muc_do: 'thu_thach', cap_goi_20: 1, so_dung: 19, so_sai: 1, tong_cau: 20, sao_thang: 2, sao_thua: 0, tong_thoi_gian_giay: 275, diem_giay: 1260, giay_cong: 1200, cham_tran: true, ly_do_ket_thuc: 'hoan_thanh' },
      { goi_id: 'demo-g2', luc: now - 75 * p, loai_goi: 'goi_15', ten_goi: 'Gói 15 phút', muc_do: 'nang_cao', cap_goi_20: null, so_dung: 17, so_sai: 3, tong_cau: 20, sao_thang: 1, sao_thua: 1, tong_thoi_gian_giay: 412, diem_giay: 765, giay_cong: 765, cham_tran: false, ly_do_ket_thuc: 'hoan_thanh' },
    ],
    so_bang_ochu: 2,
    tong_luot_ochu: 2,
    tb_giay_ochu: 142,
    lich_su_ochu: [
      { ochu_id: 'demo-oc1', luc: now - 18 * p, kieu: 'crossword', loai: 'vua', ten_loai: 'Ô chữ Vừa', so_tu: 8, thoi_gian_giay: 245, so_goi_y: 1, giay_thuong: 225, ket_qua: 'hoan_thanh' },
      { ochu_id: 'demo-hm1', luc: now - 30 * p, kieu: 'hangman', loai: 'hangman_kho', ten_loai: 'Hangman Khó', so_tu: 1, tu: 'ALGORITHM', thoi_gian_giay: 39, so_goi_y: 0, sai: 2, giay_thuong: 75, ket_qua: 'hoan_thanh' },
    ],
    ky_luc_wpm: 38,
    ky_luc_luc: now - 8 * p,
    tong_giay_ky_luc: 600,
    so_van_go_phim: 2,
    tb_wpm: 36,
    tb_chinh_xac: 95,
    lich_su_go_phim: [
      { gophim_id: 'demo-gp1', luc: now - 8 * p, loai: 'chuan', ten_loai: 'Mức Chuẩn (Từ vựng rơi)', thoi_gian_s: 90, so_tu_dung: 39, ky_tu_dung: 285, phim_sai: 12, wpm: 38, chinh_xac: 96, dat_muc_tieu: true, lap_ky_luc: true, ky_luc_cu: 34, ky_luc_moi: 38, giay_thuong_vong: 120, giay_thuong_ky_luc: 300, giay_thuong: 420, cham_tran: false, nghi_gian_lan: false },
      { gophim_id: 'demo-gp2', luc: now - 52 * p, loai: 'chuan', ten_loai: 'Mức Chuẩn (Từ vựng rơi)', thoi_gian_s: 90, so_tu_dung: 35, ky_tu_dung: 255, phim_sai: 16, wpm: 34, chinh_xac: 94, dat_muc_tieu: true, lap_ky_luc: false, ky_luc_cu: 34, ky_luc_moi: 34, giay_thuong_vong: 120, giay_thuong_ky_luc: 0, giay_thuong: 120, cham_tran: false, nghi_gian_lan: false },
    ],
    danh_sach_mon: HOC_MON,
    danh_sach_chuyen_de: HOC_CD,
  };
  const DEMO_MUC = [
    { muc: 'rat_on', bieu_tuong: '😄', nhan: 'Rất ổn', diem: 5, mau: '#16a34a' },
    { muc: 'binh_thuong', bieu_tuong: '🙂', nhan: 'Bình thường', diem: 4, mau: '#0ea5e9' },
    { muc: 'hoi_met', bieu_tuong: '😮‍💨', nhan: 'Hơi mệt', diem: 2, mau: '#f59e0b' },
    { muc: 'rat_on', bieu_tuong: '😄', nhan: 'Rất ổn', diem: 5, mau: '#16a34a' },
  ];
  const TAM_LY = {
    now,
    bat_hoi_tuoi_teen: true,
    co_gemini_key: true,
    checkin_14_ngay: Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(now - (13 - idx) * 864e5);
      const ngay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (idx < 3) return { ngay, muc: null, bieu_tuong: '·', nhan: 'Chưa check-in', diem: 0, mau: '', cap_nhat_luc: 0 };
      const m = DEMO_MUC[idx % DEMO_MUC.length];
      return { ngay, ...m, cap_nhat_luc: now - (13 - idx) * 864e5 };
    }),
    checkin_hom_nay: { ngay: 'demo', muc: 'rat_on', bieu_tuong: '😄', nhan: 'Rất ổn', diem: 5, mau: '#16a34a', cap_nhat_luc: now - 25 * p },
    chuoi_cang_thang: 0,
    co_canh_bao_chuoi: false,
    tin_nhan: [
      {
        id: 'demo-tn1',
        noi_dung: 'Bố ơi cuối tuần này bố chỉ con cách lập lịch ôn tập thi học kỳ nhé!',
        tao_luc: now - 40 * p,
        ngay: 'demo',
        bo_da_doc: false,
        bo_tra_loi: '',
        bo_tra_loi_luc: 0,
        bo_noi_truc_tiep: false,
        con_da_doc_hoi_am: true,
      },
    ],
    so_tin_chua_doc: 1,
    so_luot_hoi_hom_nay: 2,
    so_luot_hoi_tuan: 6,
    toi_da_luot_hoi_ngay: 15,
    canh_bao_an_toan: [],
    so_canh_bao_an_toan: 0,
  };
  const anh = [
    { id: 1, ts: now - 18 * p, ly_do: 'định kỳ', kich_thuoc: 78456, cua_so: 'chrome.exe — cách vượt chặn web trên máy tính - Tìm trên Google - Google Chrome' },
    { id: 3, ts: now - 25 * p, ly_do: 'Con mở robloxplayerbeta.exe (đang bị chặn)', kich_thuoc: 68628, cua_so: 'RobloxPlayerBeta.exe — Roblox' },
    { id: 2, ts: now - 40 * p, ly_do: 'định kỳ', kich_thuoc: 94516, cua_so: 'WINWORD.EXE — Bai tap van.docx - Word' },
  ];
  const hd = [];
  const them = (phutTruoc, exe, td, dai) => { for (let i = 0; i < dai; i += 2) hd.push({ ts: now - (phutTruoc - i) * p, exe, tieu_de: td, ranh: 4 }); };
  them(95, 'chrome.exe', 'Bài 6 - Hàm số - Toán lớp 7 - Google Chrome', 20);
  them(74, 'WINWORD.EXE', 'Bai tap van.docx - Word', 30);
  them(42, 'Zalo.exe', 'Zalo - Nhóm 7A3', 12);
  them(28, 'chrome.exe', 'cách vượt chặn web trên máy tính - Tìm trên Google - Google Chrome', 6);
  them(21, 'chrome.exe', 'Free VPN Proxy - Chrome Web Store - Google Chrome', 4);
  them(16, 'chrome.exe', 'Bài 7 - Toán lớp 7 - Google Chrome', 14);
  window.DEMO_API = async (duong, body) => {
    await new Promise((r) => setTimeout(r, 120));
    S.now = Date.now();
    if (duong === 'trang-thai') return S;
    if (duong.startsWith('anh')) return { anh };
    if (duong.startsWith('hoat-dong')) return { hoat_dong: hd };
    if (duong.startsWith('yeu-cau/')) { S.yeu_cau = S.yeu_cau.filter((y) => !duong.endsWith(y.id)); return S; }
    if (duong === 'cau-hinh') { Object.assign(S.cau_hinh, body); return S; }
    if (duong === 'mo-tam') { S.cau_hinh.mo_tam_den = body.phut ? Date.now() + body.phut * p : 0; S.dang_chan = !body.phut; return S; }
    if (duong === 'quy-choi/cai-dat') {
      Object.assign(S.quy_choi, { bat: !!body.bat, phut_ngay: Number(body.phut_ngay) || 0, tran_phut: Number(body.tran_phut) || 0 });
      if (!S.quy_choi.bat && S.quy_choi.dang_choi) { S.quy_choi.giay_con = Math.max(0, Math.floor((S.quy_choi.het_luc - Date.now()) / 1000)); S.quy_choi.dang_choi = false; S.quy_choi.het_luc = 0; }
      return S;
    }
    if (duong === 'quy-choi/bat-dau') {
      if (S.quy_choi.bat && S.quy_choi.giay_con > 0) { S.quy_choi.dang_choi = true; S.quy_choi.het_luc = Date.now() + S.quy_choi.giay_con * 1000; S.dang_chan = false; }
      return S;
    }
    if (duong === 'quy-choi/tam-dung') {
      if (S.quy_choi.dang_choi) { S.quy_choi.giay_con = Math.max(0, Math.floor((S.quy_choi.het_luc - Date.now()) / 1000)); S.quy_choi.dang_choi = false; S.quy_choi.het_luc = 0; S.dang_chan = true; }
      return S;
    }
    if (duong === 'quy-choi/dieu-chinh') {
      const q = S.quy_choi;
      if (body.dat_phut !== undefined) {
        const g = Math.max(0, Number(body.dat_phut) * 60);
        q.giay_con = g; if (q.dang_choi) { if (g > 0) q.het_luc = Date.now() + g * 1000; else { q.dang_choi = false; q.het_luc = 0; } }
      } else {
        const d = Number(body.them_phut || 0) * 60;
        if (q.dang_choi) { const c = (q.het_luc - Date.now()) + d * 1000; if (c > 0) { q.het_luc = Date.now() + c; q.giay_con = Math.ceil(c / 1000); } else { q.dang_choi = false; q.het_luc = 0; q.giay_con = 0; } }
        else q.giay_con = Math.max(0, q.giay_con + d);
      }
      return S;
    }
    if (duong === 'kenh/xoa') { S.kenh = S.kenh.filter((k) => k.id !== body.id); return S; }
    if (duong === 'kenh/them') {
      // Ban that hoi YouTube; ban xem thu chi lay chu sau @ trong link.
      const m = /@([\w.-]+)/.exec(body.link || '');
      if (!m) throw new Error('Bản xem thử chỉ nhận link dạng youtube.com/@ten');
      if (!S.kenh.some((k) => k.handle === '@' + m[1])) S.kenh.push({ id: 'UCdemo' + Math.random().toString(36).slice(2, 20).padEnd(18, 'x'), ten: m[1], handle: '@' + m[1], ts: Date.now() });
      return S;
    }
    if (duong === 'quy-tac/xoa') { S.quy_tac = S.quy_tac.filter((q) => q.id !== body.id); return S; }
    if (duong === 'cap-nhat/yeu-cau') {
      S.cap_nhat.yeu_cau_cap_nhat = { yeu_cau_luc: Date.now(), phien_ban_dich: S.cap_nhat.phat_hanh.phien_ban };
      S.cap_nhat.trang_thai_cap_nhat = { trang_thai: 'cho_may', phien_ban: S.cap_nhat.phat_hanh.phien_ban, thong_diep: 'Bản xem thử: đã gửi lệnh cập nhật', luc: Date.now() };
      return S;
    }
    if (duong === 'cap-nhat/cai-dat') { S.cap_nhat.tu_dong_cap_nhat = !!body.tu_dong_cap_nhat; return S; }
    if (duong === 'cap-nhat/phat-hanh') {
      Object.assign(S.cap_nhat.phat_hanh, { manifest_url: body.manifest_url || S.cap_nhat.phat_hanh.manifest_url, phien_ban: body.phien_ban || S.cap_nhat.phat_hanh.phien_ban, ngay: body.ngay || '', ghi_chu: body.ghi_chu || '' });
      return S;
    }
    if (duong === 'hoc-bo/tong-quan') return HOC;
    if (duong === 'hoc-bo/tam-ly') return TAM_LY;
    if (duong === 'hoc-bo/tam-ly/cau-hinh') {
      if (typeof body.bat_hoi_tuoi_teen === 'boolean') TAM_LY.bat_hoi_tuoi_teen = body.bat_hoi_tuoi_teen;
      return TAM_LY;
    }
    if (duong === 'hoc-bo/tam-ly/tra-loi') {
      const t = TAM_LY.tin_nhan.find((x) => x.id === body.id);
      if (t) {
        t.bo_da_doc = true;
        if (body.tra_loi) { t.bo_tra_loi = body.tra_loi; t.bo_tra_loi_luc = Date.now(); t.bo_noi_truc_tiep = false; }
        else if (body.noi_truc_tiep) { t.bo_noi_truc_tiep = true; t.bo_tra_loi_luc = Date.now(); }
      }
      TAM_LY.so_tin_chua_doc = TAM_LY.tin_nhan.filter((x) => !x.bo_da_doc).length;
      return TAM_LY;
    }
    if (duong === 'hoc-bo/mo-khoa-lam-bai') { HOC.che_do_lam_bai.bat = false; HOC.che_do_lam_bai.da_xac_nhan_khoa = false; return HOC; }
    if (duong === 'hoc-bo/streak/khoi-phuc') {
      const n = body.khoi_phuc_truoc_dut ? (HOC.streak.chuoi_truoc_khi_dut || 0) : Number(body.chuoi);
      if (Number.isInteger(n) && n >= 0) {
        HOC.streak.chuoi_hien_tai = n;
        if (n > HOC.streak.ky_luc_chuoi) HOC.streak.ky_luc_chuoi = n;
        HOC.streak.chuoi_truoc_khi_dut = 0;
      }
      return HOC;
    }
    if (duong === 'hoc-bo/streak/tang-khien') {
      if (HOC.streak.khien_bang >= 2) throw new Error('Con đang có đủ tối đa 2 Khiên băng rồi');
      HOC.streak.khien_bang += 1;
      return HOC;
    }
    if (duong === 'hoc-bo/dat-do-kho-tat-ca') {
      const cap = body.cap || 'nang_cao';
      const tenCap = cap === 'thu_thach' ? 'Thử thách' : cap === 'nang_cao' ? 'Nâng cao' : 'Vận dụng';
      HOC.thong_ke_chuyen_de.forEach((c) => { c.cap_hien_tai = cap; c.ly_do_cap = 'Bố mẹ đẩy tất cả chuyên đề lên ' + tenCap; c.thay_doi_cap_luc = Date.now(); });
      if (body.cap_nhat_san !== false) HOC.cau_hinh.san_do_kho = cap;
      return HOC;
    }
    if (duong === 'hoc-bo/luu-mang-nha') {
      const m = HOC.mang_may;
      if (m.wifi_ssid && !HOC.cau_hinh.wifi_cho_phep.some((w) => w.toLowerCase() === m.wifi_ssid.toLowerCase())) HOC.cau_hinh.wifi_cho_phep.push(m.wifi_ssid);
      if (m.gateway_mac && !HOC.cau_hinh.router_mac_nha.includes(m.gateway_mac)) HOC.cau_hinh.router_mac_nha.push(m.gateway_mac);
      if (m.ip_cong_khai) HOC.cau_hinh.ip_nha_cho_phep = m.ip_cong_khai;
      HOC.mang_may.o_nha = true;
      HOC.mang_may.ly_do_mang = '';
      return HOC;
    }
    if (duong === 'hoc-bo/cai-dat') {
      Object.assign(HOC.cau_hinh, body);
      if (body.doi_ma_hoc) { HOC.cau_hinh.ma_hoc = 'DM' + String(Math.floor(1000 + Math.random() * 8999)); HOC.link_hoc = location.origin + '/hoc?ma=' + HOC.cau_hinh.ma_hoc; }
      if (body.dat_lai_cap_goi_20 === true) { HOC.cap_goi_20 = 1; HOC.ly_do_cap_goi_20 = 'Bố mẹ đặt lại về Lv.1'; }
      else if (Number.isInteger(Number(body.cap_goi_20))) { HOC.cap_goi_20 = Number(body.cap_goi_20); HOC.ly_do_cap_goi_20 = 'Bố mẹ điều chỉnh lên Lv.' + HOC.cap_goi_20; }
      if (body.dat_lai_ky_luc_wpm === true) { HOC.ky_luc_wpm = 0; HOC.ky_luc_luc = 0; }
      else if (body.ky_luc_wpm !== undefined && Number.isInteger(Number(body.ky_luc_wpm))) { HOC.ky_luc_wpm = Number(body.ky_luc_wpm); HOC.ky_luc_luc = Date.now(); }
      const c = HOC.cau_hinh;
      const m = HOC.mang_may;
      const okWifi = !c.chi_hoc_o_nha || !c.wifi_cho_phep.length || c.wifi_cho_phep.some((w) => w.toLowerCase() === m.wifi_ssid.toLowerCase());
      const okMac = !c.chi_hoc_o_nha || !c.router_mac_nha.length || c.router_mac_nha.includes(m.gateway_mac);
      m.o_nha = okWifi && okMac;
      m.ly_do_mang = m.o_nha ? '' : 'Máy đang bắt Wi-Fi khác, chỉ được làm bài khi kết nối Wi-Fi ở nhà.';
      return HOC;
    }
    return S;
  };
})();

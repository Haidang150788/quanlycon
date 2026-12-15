// He thong Streak kieu Duolingo cho trang hoc /hoc & dashboard phu huynh /.
// Luu toan bo trang thai trong KV cai_dat (0 migration D1).
// Moi phep tinh ngay/gio dung gio Viet Nam (UTC+7).

import { ngayVN, phutTrongNgayVN } from './luat.js';
import { soDungCanDuocThuong } from './dau_truong.js';

export const NGUONG_THAP_LUA_GIAY = 600; // >= 10 phut (600s) thuong hoc tu 4 che do
export const KHIEN_MAC_DINH = 1; // khoi tao tang san 1 Khien bang
export const KHIEN_TOI_DA = 2; // tran toi da 2 khien trong kho
export const GIO_NHAC_TOI = 20; // 20:00 gio VN (UTC+7)
export const TOI_DA_LICH_SU_NGAY = 90;
export const TOI_DA_LICH_SU_THUONG = 30;

const TEN_THU_T2_CN = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export const CAC_MOC_CO_BAN = [
  { ngay: 3, ten: 'Khởi động 3 ngày', icon: '🌱', phut: 5, khien: 0 },
  { ngay: 7, ten: 'Tuần lễ vàng', icon: '⚡', phut: 10, khien: 1 },
  { ngay: 14, ten: 'Chiến binh 2 tuần', icon: '🛡️', phut: 15, khien: 1 },
  { ngay: 21, ten: 'Thói quen thép', icon: '❄️', phut: 0, khien: 1 },
  { ngay: 30, ten: 'Huyền thoại 30 ngày', icon: '👑', phut: 30, khien: 0 },
];

export function ngayHopLe(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function congNgayISO(ngay, deltaNgay) {
  if (!ngayHopLe(ngay)) return '';
  const t = Date.parse(ngay + 'T00:00:00Z');
  if (!Number.isFinite(t)) return '';
  return new Date(t + Math.trunc(deltaNgay) * 86400e3).toISOString().slice(0, 10);
}

export function soNgayCachNhau(ngayA, ngayB) {
  if (!ngayHopLe(ngayA) || !ngayHopLe(ngayB)) return 0;
  const a = Date.parse(ngayA + 'T00:00:00Z');
  const b = Date.parse(ngayB + 'T00:00:00Z');
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400e3);
}

export function thuTrongTuan(ngay) {
  const t = Date.parse(ngay + 'T00:00:00Z');
  const dow = new Date(t).getUTCDay(); // 0 = CN, 1 = T2 ... 6 = T7
  const chi_so = dow === 0 ? 6 : dow - 1;
  return { chi_so, nhan: TEN_THU_T2_CN[chi_so] };
}

export function streakMacDinh() {
  return {
    chuoi_hien_tai: 0,
    ky_luc_chuoi: 0,
    khien_bang: KHIEN_MAC_DINH,
    ngay_hoc_cuoi: '',
    ngay_kiem_tra_cuoi: '',
    chuoi_truoc_khi_dut: 0,
    ngay_dut: '',
    moc_da_thuong: [],
    moc_truoc_khi_dut: [],
    tong_giay_thuong_streak: 0,
    lich_su_ngay: {},
    lich_su_thuong: [],
    cap_nhat_luc: 0,
  };
}

function chuanHoaMucNgay(v) {
  const s = v && typeof v === 'object' ? v : {};
  const tt = ['hoc', 'dong_bang', 'bo_lo', 'chua_hoc'].includes(s.trang_thai) ? s.trang_thai : 'chua_hoc';
  const ly = ['phut', 'dau_truong', 'ca_hai', ''].includes(s.ly_do_thap_lua) ? s.ly_do_thap_lua : '';
  return {
    trang_thai: tt,
    giay_hoc: Math.max(0, Math.trunc(Number(s.giay_hoc) || 0)),
    so_tran_dau_truong: Math.max(0, Math.trunc(Number(s.so_tran_dau_truong) || 0)),
    thap_lua_luc: Math.max(0, Math.trunc(Number(s.thap_lua_luc) || 0)),
    ly_do_thap_lua: ly,
  };
}

export function chuanHoaStreak(raw) {
  if (!raw || typeof raw !== 'object') return streakMacDinh();
  const s = raw;
  const chuoi = Math.max(0, Math.trunc(Number(s.chuoi_hien_tai) || 0));
  const kyLuc = Math.max(chuoi, Math.trunc(Number(s.ky_luc_chuoi) || 0));
  const khienRaw = s.khien_bang === undefined || s.khien_bang === null ? KHIEN_MAC_DINH : Number(s.khien_bang);
  const khien = Number.isFinite(khienRaw)
    ? Math.max(0, Math.min(KHIEN_TOI_DA, Math.trunc(khienRaw)))
    : KHIEN_MAC_DINH;

  const mocSet = new Set();
  for (const m of (Array.isArray(s.moc_da_thuong) ? s.moc_da_thuong : [])) {
    const n = Math.trunc(Number(m));
    if (n > 0) mocSet.add(n);
  }
  const mocTruocSet = new Set();
  for (const m of (Array.isArray(s.moc_truoc_khi_dut) ? s.moc_truoc_khi_dut : [])) {
    const n = Math.trunc(Number(m));
    if (n > 0) mocTruocSet.add(n);
  }

  const lichSuNgay = {};
  if (s.lich_su_ngay && typeof s.lich_su_ngay === 'object') {
    for (const [k, v] of Object.entries(s.lich_su_ngay)) {
      if (ngayHopLe(k)) lichSuNgay[k] = chuanHoaMucNgay(v);
    }
  }

  const lichSuThuong = Array.isArray(s.lich_su_thuong)
    ? s.lich_su_thuong.filter((x) => x && typeof x === 'object').slice(0, TOI_DA_LICH_SU_THUONG)
    : [];

  return {
    chuoi_hien_tai: chuoi,
    ky_luc_chuoi: kyLuc,
    khien_bang: khien,
    ngay_hoc_cuoi: ngayHopLe(s.ngay_hoc_cuoi) ? s.ngay_hoc_cuoi : '',
    ngay_kiem_tra_cuoi: ngayHopLe(s.ngay_kiem_tra_cuoi) ? s.ngay_kiem_tra_cuoi : '',
    chuoi_truoc_khi_dut: Math.max(0, Math.trunc(Number(s.chuoi_truoc_khi_dut) || 0)),
    ngay_dut: ngayHopLe(s.ngay_dut) ? s.ngay_dut : '',
    moc_da_thuong: [...mocSet].sort((a, b) => a - b),
    moc_truoc_khi_dut: [...mocTruocSet].sort((a, b) => a - b),
    tong_giay_thuong_streak: Math.max(0, Math.trunc(Number(s.tong_giay_thuong_streak) || 0)),
    lich_su_ngay: lichSuNgay,
    lich_su_thuong: lichSuThuong,
    cap_nhat_luc: Math.max(0, Math.trunc(Number(s.cap_nhat_luc) || 0)),
  };
}

function catGonLichSu(st) {
  const keys = Object.keys(st.lich_su_ngay || {}).sort();
  while (keys.length > TOI_DA_LICH_SU_NGAY) {
    delete st.lich_su_ngay[keys.shift()];
  }
  if (Array.isArray(st.lich_su_thuong) && st.lich_su_thuong.length > TOI_DA_LICH_SU_THUONG) {
    st.lich_su_thuong = st.lich_su_thuong.slice(0, TOI_DA_LICH_SU_THUONG);
  }
}

// Quy tac thuong moc chuoi (phut choi NGOAI tran 20p/ngay + Khien bang toi da 2):
// - 3 ngay: +5 phut
// - 7 ngay: +10 phut + 1 Khien bang
// - 14 ngay: +15 phut + 1 Khien bang
// - 30 ngay va moi +30 ngay (60, 90, ...): +30 phut (+ 1 Khien bang neu trung boi so 7)
// - Cac boi so 7 khac (21, 28, 35, ...): +1 Khien bang (neu < 2)
export function tinhThuongMocChuoi(chuoi) {
  const n = Math.trunc(Number(chuoi) || 0);
  if (n <= 0) {
    return { phut_thuong: 0, giay_thuong: 0, them_khien: 0, ten_moc: '' };
  }
  let phut = 0;
  if (n === 3) phut = 5;
  else if (n === 7) phut = 10;
  else if (n === 14) phut = 15;
  else if (n >= 30 && n % 30 === 0) phut = 30;

  const themKhien = n >= 7 && n % 7 === 0 ? 1 : 0;
  return {
    phut_thuong: phut,
    giay_thuong: phut * 60,
    them_khien: themKhien,
    ten_moc: (phut > 0 || themKhien > 0) ? `Mốc ${n} ngày liên tiếp` : '',
  };
}

export function tatCaMocDen(nMax) {
  const out = [];
  const lim = Math.min(3650, Math.max(0, Math.trunc(Number(nMax) || 0)));
  for (let d = 1; d <= lim; d++) {
    const t = tinhThuongMocChuoi(d);
    if (t.phut_thuong > 0 || t.them_khien > 0) out.push(d);
  }
  return out;
}

export function mocKeTiep(chuoi) {
  const n = Math.max(0, Math.trunc(Number(chuoi) || 0));
  for (let d = n + 1; d <= n + 35; d++) {
    const t = tinhThuongMocChuoi(d);
    if (t.phut_thuong > 0 || t.them_khien > 0) {
      return {
        ngay: d,
        con_ngay: d - n,
        phut_thuong: t.phut_thuong,
        giay_thuong: t.giay_thuong,
        them_khien: t.them_khien,
        mo_ta: moTaPhanThuongMoc(t.phut_thuong, t.them_khien),
      };
    }
  }
  return null;
}

export function mocPhutKeTiep(chuoi) {
  const n = Math.max(0, Math.trunc(Number(chuoi) || 0));
  if (n < 3) return { ngay: 3, con_ngay: 3 - n, phut_thuong: 5, them_khien: 0 };
  if (n < 7) return { ngay: 7, con_ngay: 7 - n, phut_thuong: 10, them_khien: 1 };
  if (n < 14) return { ngay: 14, con_ngay: 14 - n, phut_thuong: 15, them_khien: 1 };
  if (n < 30) return { ngay: 30, con_ngay: 30 - n, phut_thuong: 30, them_khien: 0 };
  const tiep = (Math.floor(n / 30) + 1) * 30;
  return { ngay: tiep, con_ngay: tiep - n, phut_thuong: 30, them_khien: tiep % 7 === 0 ? 1 : 0 };
}

export function moTaPhanThuongMoc(phut, khien) {
  const phan = [];
  if (phut > 0) phan.push(`+${phut} phút ngoài trần`);
  if (khien > 0) phan.push(`+${khien} Khiên băng ❄️`);
  return phan.join(' & ');
}

export function bacNgonLua(chuoi) {
  const n = Math.max(0, Math.trunc(Number(chuoi) || 0));
  if (n <= 0) {
    return { ma: 'tat', ten: 'Chưa thắp lửa', mau: '#94a3b8', nen: '#f1f5f9', vien: '#cbd5e1', chu: '#475569', bieu_tuong: '🔥' };
  }
  if (n < 3) {
    return { ma: 'cam', ten: 'Tia lửa mới', mau: '#f97316', nen: '#fff7ed', vien: '#fdba74', chu: '#c2410c', bieu_tuong: '🔥' };
  }
  if (n < 7) {
    return { ma: 'do_cam', ten: 'Lửa bền bỉ', mau: '#ef4444', nen: '#fef2f2', vien: '#fca5a5', chu: '#b91c1c', bieu_tuong: '🔥' };
  }
  if (n < 14) {
    return { ma: 'xanh_lam', ten: 'Lửa xanh bứt phá', mau: '#2563eb', nen: '#eff6ff', vien: '#93c5fd', chu: '#1d4ed8', bieu_tuong: '🔥' };
  }
  if (n < 30) {
    return { ma: 'tim', ten: 'Lửa tím siêu cấp', mau: '#7c3aed', nen: '#f5f3ff', vien: '#c4b5fd', chu: '#6d28d9', bieu_tuong: '🔥' };
  }
  return { ma: 'vang_ruc', ten: 'Huyền thoại vàng rực', mau: '#eab308', nen: '#fefce8', vien: '#fde047', chu: '#a16207', bieu_tuong: '👑' };
}

export function dsHuyHieu(chuoi, kyLuc) {
  const maxDat = Math.max(Number(chuoi) || 0, Number(kyLuc) || 0);
  const ds = CAC_MOC_CO_BAN.map((m) => ({
    ...m,
    dat: maxDat >= m.ngay,
    dang_giu: (Number(chuoi) || 0) >= m.ngay,
    mo_ta: moTaPhanThuongMoc(m.phut, m.khien),
  }));
  if (maxDat >= 30) {
    const tiep30 = (Math.floor(maxDat / 30) + 1) * 30;
    for (let d = 60; d <= tiep30; d += 30) {
      const t = tinhThuongMocChuoi(d);
      ds.push({
        ngay: d,
        ten: `Huyền thoại ${d} ngày`,
        icon: '🏆',
        phut: t.phut_thuong,
        khien: t.them_khien,
        dat: maxDat >= d,
        dang_giu: (Number(chuoi) || 0) >= d,
        mo_ta: moTaPhanThuongMoc(t.phut_thuong, t.them_khien),
      });
    }
  }
  return ds;
}

// Kiem tra tran Dau truong co hoan thanh tron ven & hop le de thap lua khong (lam du so cau va dung tu 50%, cung nguong voi thuong phut).
export function dauTruongHoanThanhHopLe(info) {
  if (!info || typeof info !== 'object') return false;
  const tongCau = Math.trunc(Number(info.tong_cau) || 0);
  const daLam = Math.trunc(Number(info.so_cau_da_lam) || 0);
  const soDung = Math.trunc(Number(info.so_dung) || 0);
  return info.ly_do_ket_thuc === 'hoan_thanh' && tongCau > 0 && daLam >= tongCau && soDung >= soDungCanDuocThuong(tongCau);
}

// Lazy reconcile idempotent theo gio VN (UTC+7):
// CHI xu ly cac ngay da ket thuc (den het hom qua), TUYET DOI KHONG tru khien cho chinh hom nay.
export function doiChieuStreak(stIn, nowMs) {
  const st = chuanHoaStreak(stIn);
  const homNay = ngayVN(nowMs);
  const homQua = congNgayISO(homNay, -1);
  const suKien = [];
  let doi = false;

  if (st.chuoi_hien_tai <= 0) {
    return { streak: st, doi: false, su_kien: suKien };
  }

  // Moc da duoc kiem tra / hoc gan nhat
  let mocBatDau = '';
  if (st.ngay_hoc_cuoi && st.ngay_kiem_tra_cuoi) {
    mocBatDau = st.ngay_hoc_cuoi > st.ngay_kiem_tra_cuoi ? st.ngay_hoc_cuoi : st.ngay_kiem_tra_cuoi;
  } else {
    mocBatDau = st.ngay_hoc_cuoi || st.ngay_kiem_tra_cuoi;
  }

  if (!mocBatDau) {
    // Du lieu cu khong co moc => dat moc hom qua de khong dut vo co
    st.ngay_kiem_tra_cuoi = homQua;
    st.cap_nhat_luc = nowMs;
    return { streak: st, doi: true, su_kien: suKien };
  }

  if (mocBatDau >= homQua) {
    // Da xu ly toi het hom qua (hoac da hoc hom nay) => idempotent 100%, khong lam gi them!
    return { streak: st, doi: false, su_kien: suKien };
  }

  // Gioi han toi da 120 ngay quet tranh vong lap vo tan neu dong ho nhay xa
  const soNgayCanKiem = Math.min(120, Math.max(0, soNgayCachNhau(mocBatDau, homQua)));
  for (let i = 1; i <= soNgayCanKiem; i++) {
    const d = congNgayISO(mocBatDau, i);
    const cur = st.lich_su_ngay[d];
    if (cur && (cur.trang_thai === 'hoc' || cur.trang_thai === 'dong_bang')) {
      st.ngay_kiem_tra_cuoi = d;
      doi = true;
      continue;
    }

    // Ngay d da qua ma chua thap lua
    if (st.khien_bang > 0) {
      st.khien_bang -= 1;
      st.lich_su_ngay[d] = {
        ...chuanHoaMucNgay(cur),
        trang_thai: 'dong_bang',
      };
      st.ngay_kiem_tra_cuoi = d;
      st.cap_nhat_luc = nowMs;
      const sk = {
        loai: 'dong_bang',
        ngay: d,
        luc: nowMs,
        chuoi: st.chuoi_hien_tai,
        khien_con: st.khien_bang,
        mo_ta: `Khiên băng đã bảo vệ chuỗi ${st.chuoi_hien_tai} ngày cho ngày ${d} (còn ${st.khien_bang}/${KHIEN_TOI_DA} khiên)`,
      };
      st.lich_su_thuong.unshift(sk);
      suKien.push(sk);
      doi = true;
    } else {
      // Het khien bang => dut chuoi ve 0, luu chuoi_truoc_khi_dut & moc_truoc_khi_dut de bo khoi phuc
      const chuoiCu = st.chuoi_hien_tai;
      st.chuoi_truoc_khi_dut = chuoiCu;
      st.ngay_dut = d;
      st.moc_truoc_khi_dut = [...st.moc_da_thuong];
      st.chuoi_hien_tai = 0;
      st.moc_da_thuong = [];
      st.lich_su_ngay[d] = {
        ...chuanHoaMucNgay(cur),
        trang_thai: 'bo_lo',
      };
      st.ngay_kiem_tra_cuoi = homQua;
      st.cap_nhat_luc = nowMs;
      const sk = {
        loai: 'dut_chuoi',
        ngay: d,
        luc: nowMs,
        chuoi_cu: chuoiCu,
        mo_ta: `Chuỗi ${chuoiCu} ngày đã đứt vì bỏ lỡ ngày ${d} (hết Khiên băng)`,
      };
      st.lich_su_thuong.unshift(sk);
      suKien.push(sk);
      doi = true;
      break;
    }
  }

  if (doi) {
    if (st.chuoi_hien_tai > 0) st.ngay_kiem_tra_cuoi = homQua;
    catGonLichSu(st);
  }
  return { streak: st, doi, su_kien: suKien };
}

// Ghi nhan hoat dong hoc tu 4 che do hop le (Dau truong, O chu/Hangman, Go phim, Luyen tung cau).
// TUYET DOI KHONG goi ham nay tu Check-in cam xuc, Hop thu, Goc hoi dap hay xem Bai hoc tham khao!
export function ghiNhanHocStreak(stIn, opts, nowMs) {
  const dc = doiChieuStreak(stIn, nowMs);
  const st = dc.streak;
  let doi = dc.doi;

  const homNay = ngayVN(nowMs);
  const o = opts && typeof opts === 'object' ? opts : {};
  const giayThem = Math.max(0, Math.trunc(Number(o.giay_hoc_them) || 0));
  const giayHomNaySync = o.giay_hoc_hom_nay !== undefined ? Math.max(0, Math.trunc(Number(o.giay_hoc_hom_nay) || 0)) : null;
  const xongDauTruong = o.hoan_thanh_dau_truong === true;

  const cur = chuanHoaMucNgay(st.lich_su_ngay[homNay]);
  const giayTruoc = cur.giay_hoc;
  const dtTruoc = cur.so_tran_dau_truong;

  let giayMoi = giayTruoc + giayThem;
  if (giayHomNaySync !== null && giayHomNaySync > giayMoi) {
    giayMoi = giayHomNaySync;
  }
  const dtMoi = dtTruoc + (xongDauTruong ? 1 : 0);

  if (giayMoi !== giayTruoc || dtMoi !== dtTruoc) {
    cur.giay_hoc = giayMoi;
    cur.so_tran_dau_truong = dtMoi;
    st.lich_su_ngay[homNay] = cur;
    doi = true;
  }

  const duPhut = cur.giay_hoc >= NGUONG_THAP_LUA_GIAY;
  const duDauTruong = cur.so_tran_dau_truong >= 1;
  const datDieuKien = duPhut || duDauTruong;

  let vuaThapLua = false;
  let giayThuongStreak = 0;
  let phutThuongStreak = 0;
  let themKhien = 0;
  let khienDaDay = false;
  let mocDatDuoc = null;
  let suKienMoi = null;

  if (datDieuKien && cur.trang_thai !== 'hoc') {
    vuaThapLua = true;
    cur.trang_thai = 'hoc';
    cur.thap_lua_luc = nowMs;
    cur.ly_do_thap_lua = (duPhut && duDauTruong) ? 'ca_hai' : (duDauTruong ? 'dau_truong' : 'phut');
    st.lich_su_ngay[homNay] = cur;

    st.chuoi_hien_tai += 1;
    if (st.chuoi_hien_tai > st.ky_luc_chuoi) st.ky_luc_chuoi = st.chuoi_hien_tai;
    st.ngay_hoc_cuoi = homNay;
    st.ngay_kiem_tra_cuoi = homNay;
    st.cap_nhat_luc = nowMs;
    doi = true;

    const thuong = tinhThuongMocChuoi(st.chuoi_hien_tai);
    const coPhanThuongMoc = thuong.giay_thuong > 0 || thuong.them_khien > 0;
    if (coPhanThuongMoc && !st.moc_da_thuong.includes(st.chuoi_hien_tai)) {
      mocDatDuoc = st.chuoi_hien_tai;
      giayThuongStreak = thuong.giay_thuong;
      phutThuongStreak = thuong.phut_thuong;
      const khienTruoc = st.khien_bang;
      st.khien_bang = Math.min(KHIEN_TOI_DA, st.khien_bang + thuong.them_khien);
      themKhien = st.khien_bang - khienTruoc;
      khienDaDay = thuong.them_khien > 0 && themKhien === 0;
      st.moc_da_thuong.push(st.chuoi_hien_tai);
      st.moc_da_thuong.sort((a, b) => a - b);
      st.tong_giay_thuong_streak = (st.tong_giay_thuong_streak || 0) + giayThuongStreak;

      const phan = [];
      if (phutThuongStreak > 0) phan.push(`+${phutThuongStreak} phút ngoài trần 20p/ngày`);
      if (themKhien > 0) phan.push(`+${themKhien} Khiên băng ❄️`);
      else if (khienDaDay) phan.push(`Khiên băng đã đầy ${KHIEN_TOI_DA}/${KHIEN_TOI_DA} ❄️`);

      st.lich_su_thuong.unshift({
        loai: 'thuong_moc',
        ngay: homNay,
        luc: nowMs,
        chuoi: st.chuoi_hien_tai,
        giay_thuong: giayThuongStreak,
        phut_thuong: phutThuongStreak,
        them_khien: themKhien,
        khien_da_day: khienDaDay,
        mo_ta: `Đạt chuỗi ${st.chuoi_hien_tai} ngày: ${phan.join(' · ')}`,
      });
    }

    const phanMsg = [];
    if (phutThuongStreak > 0) phanMsg.push(`+${phutThuongStreak} phút chơi ngoài trần`);
    if (themKhien > 0) phanMsg.push(`+${themKhien} Khiên băng ❄️`);
    else if (khienDaDay) phanMsg.push(`Khiên băng đã đầy ${KHIEN_TOI_DA}/${KHIEN_TOI_DA}`);
    const thongDiep = phanMsg.length
      ? `🔥 Chạm mốc chuỗi ${st.chuoi_hien_tai} ngày! Thưởng ${phanMsg.join(' và ')}!`
      : `🔥 Đã thắp lửa hôm nay! Chuỗi học tập: ${st.chuoi_hien_tai} ngày liên tiếp!`;

    suKienMoi = {
      vua_thap_lua: true,
      chuoi_moi: st.chuoi_hien_tai,
      ky_luc_moi: st.chuoi_hien_tai === st.ky_luc_chuoi && st.chuoi_hien_tai > 1,
      ly_do_thap_lua: cur.ly_do_thap_lua,
      moc_dat_duoc: mocDatDuoc,
      giay_thuong_streak: giayThuongStreak,
      phut_thuong_streak: phutThuongStreak,
      them_khien: themKhien,
      khien_da_day: khienDaDay,
      bac_lua: bacNgonLua(st.chuoi_hien_tai),
      thong_diep: thongDiep,
    };
  } else if (cur.trang_thai === 'hoc') {
    const lyMoi = (duPhut && duDauTruong) ? 'ca_hai' : (duDauTruong ? 'dau_truong' : cur.ly_do_thap_lua);
    if (lyMoi !== cur.ly_do_thap_lua) {
      cur.ly_do_thap_lua = lyMoi;
      st.lich_su_ngay[homNay] = cur;
      doi = true;
    }
  }

  if (doi) {
    st.cap_nhat_luc = nowMs;
    catGonLichSu(st);
  }

  return {
    streak: st,
    doi,
    vua_thap_lua: vuaThapLua,
    giay_thuong_streak: giayThuongStreak,
    phut_thuong_streak: phutThuongStreak,
    them_khien: themKhien,
    khien_da_day: khienDaDay,
    moc_dat_duoc: mocDatDuoc,
    su_kien: suKienMoi,
    su_kien_doi_chieu: dc.su_kien,
  };
}

// Bo khoi phuc chuoi bi dut hoac chinh so ngay chuoi cu the (chong cong trung thuong moc!)
export function boKhoiPhucHoacChinhStreak(stIn, opts, nowMs) {
  const dc = doiChieuStreak(stIn, nowMs);
  const st = dc.streak;
  const o = opts && typeof opts === 'object' ? opts : {};
  const homNay = ngayVN(nowMs);
  const homQua = congNgayISO(homNay, -1);

  let chuoiMoi;
  let laKhoiPhucTruocDut = false;
  if (o.khoi_phuc_truoc_dut === true) {
    if (st.chuoi_truoc_khi_dut <= 0) {
      return { loi: 'Không có chuỗi vừa đứt để khôi phục nhanh' };
    }
    chuoiMoi = st.chuoi_truoc_khi_dut;
    laKhoiPhucTruocDut = true;
  } else {
    const n = Number(o.chuoi);
    if (!Number.isInteger(n) || n < 0 || n > 3650) {
      return { loi: 'Số ngày chuỗi phải là số nguyên từ 0 đến 3650' };
    }
    chuoiMoi = n;
  }

  const chuoiCu = st.chuoi_hien_tai;
  st.chuoi_hien_tai = chuoiMoi;
  if (chuoiMoi > st.ky_luc_chuoi) st.ky_luc_chuoi = chuoiMoi;

  const homNayDaHoc = st.lich_su_ngay[homNay]?.trang_thai === 'hoc';
  if (homNayDaHoc) {
    st.ngay_hoc_cuoi = homNay;
    st.ngay_kiem_tra_cuoi = homNay;
  } else if (chuoiMoi > 0) {
    st.ngay_hoc_cuoi = homQua;
    st.ngay_kiem_tra_cuoi = homQua;
  } else {
    st.ngay_hoc_cuoi = '';
    st.ngay_kiem_tra_cuoi = homQua;
  }

  // CHONG CONG TRUNG THUONG MOC:
  // Giu lai moc da nhan + moc truoc khi dut + danh dau moi moc <= chuoiMoi la da qua.
  if (chuoiMoi === 0) {
    st.moc_da_thuong = [];
  } else {
    const mocSet = new Set([
      ...(st.moc_da_thuong || []),
      ...(st.moc_truoc_khi_dut || []),
      ...tatCaMocDen(chuoiMoi),
    ]);
    st.moc_da_thuong = [...mocSet].sort((a, b) => a - b);
    st.chuoi_truoc_khi_dut = 0;
    st.ngay_dut = '';
    st.moc_truoc_khi_dut = [];
  }

  const lyDo = String(o.ly_do || '').trim().slice(0, 120);
  st.lich_su_thuong.unshift({
    loai: 'bo_chinh',
    ngay: homNay,
    luc: nowMs,
    chuoi_cu: chuoiCu,
    chuoi_moi: chuoiMoi,
    mo_ta: laKhoiPhucTruocDut
      ? `Bố mẹ khôi phục chuỗi ${chuoiMoi} ngày${lyDo ? ' (' + lyDo + ')' : ''}`
      : `Bố mẹ điều chỉnh chuỗi từ ${chuoiCu} → ${chuoiMoi} ngày${lyDo ? ' (' + lyDo + ')' : ''}`,
  });
  st.cap_nhat_luc = nowMs;
  catGonLichSu(st);

  return { streak: st, doi: true, chuoi_cu: chuoiCu, chuoi_moi: chuoiMoi, la_khoi_phuc: laKhoiPhucTruocDut };
}

export function boTangKhienBang(stIn, nowMs) {
  const dc = doiChieuStreak(stIn, nowMs);
  const st = dc.streak;
  if (st.khien_bang >= KHIEN_TOI_DA) {
    return { loi: `Con đang có đủ tối đa ${KHIEN_TOI_DA} Khiên băng rồi` };
  }
  st.khien_bang += 1;
  const homNay = ngayVN(nowMs);
  st.lich_su_thuong.unshift({
    loai: 'bo_tang_khien',
    ngay: homNay,
    luc: nowMs,
    khien_con: st.khien_bang,
    mo_ta: `Bố mẹ tặng +1 Khiên băng ❄️ (hiện có ${st.khien_bang}/${KHIEN_TOI_DA})`,
  });
  st.cap_nhat_luc = nowMs;
  catGonLichSu(st);
  return { streak: st, doi: true };
}

function fmtThieuNgan(giay) {
  const g = Math.max(0, Math.trunc(Number(giay) || 0));
  if (g === 0) return '0 phút';
  const p = Math.floor(g / 60);
  const s = g % 60;
  if (s === 0) return `${p} phút`;
  if (p === 0) return `${s} giây`;
  return `${p}p${String(s).padStart(2, '0')}s`;
}

export function tomTatStreak(stIn, nowMs, giayHocHomNayTk = 0) {
  const st = chuanHoaStreak(stIn);
  const homNay = ngayVN(nowMs);
  const phutNgay = phutTrongNgayVN(nowMs);
  const gioVN = Math.floor(phutNgay / 60);
  const phutVN = phutNgay % 60;

  const entryHomNay = chuanHoaMucNgay(st.lich_su_ngay[homNay]);
  const giayHocHomNay = Math.max(entryHomNay.giay_hoc, Math.max(0, Math.trunc(Number(giayHocHomNayTk) || 0)));
  const daThapLua = entryHomNay.trang_thai === 'hoc';
  const giayConThieu = daThapLua ? 0 : Math.max(0, NGUONG_THAP_LUA_GIAY - giayHocHomNay);
  const phanTram = daThapLua ? 100 : Math.min(100, Math.round((giayHocHomNay * 100) / NGUONG_THAP_LUA_GIAY));

  // Lich 7 ngay trong tuan T2..CN (cho trang /hoc)
  const { chi_so: idxHomNay } = thuTrongTuan(homNay);
  const thuHai = congNgayISO(homNay, -idxHomNay);
  const lichTuan = [];
  for (let i = 0; i < 7; i++) {
    const d = congNgayISO(thuHai, i);
    const e = st.lich_su_ngay[d];
    let trangThai = 'chua_hoc';
    if (d > homNay) trangThai = 'tuong_lai';
    else if (e && e.trang_thai === 'hoc') trangThai = 'hoc';
    else if (e && e.trang_thai === 'dong_bang') trangThai = 'dong_bang';
    lichTuan.push({
      thu: TEN_THU_T2_CN[i],
      ngay: d,
      trang_thai: trangThai,
      la_hom_nay: d === homNay,
      giay_hoc: d === homNay ? giayHocHomNay : (e ? e.giay_hoc : 0),
      so_tran_dau_truong: e ? e.so_tran_dau_truong : 0,
    });
  }

  // Lich 7 ngay gan nhat (cho dashboard phu huynh /)
  const lich7Ngay = [];
  for (let i = 6; i >= 0; i--) {
    const d = congNgayISO(homNay, -i);
    const e = st.lich_su_ngay[d];
    let trangThai = 'chua_hoc';
    if (e && e.trang_thai === 'hoc') trangThai = 'hoc';
    else if (e && e.trang_thai === 'dong_bang') trangThai = 'dong_bang';
    lich7Ngay.push({
      thu: thuTrongTuan(d).nhan,
      ngay: d,
      trang_thai: trangThai,
      la_hom_nay: d === homNay,
      giay_hoc: d === homNay ? giayHocHomNay : (e ? e.giay_hoc : 0),
      so_tran_dau_truong: e ? e.so_tran_dau_truong : 0,
    });
  }

  const canhBaoToi = !daThapLua && gioVN >= GIO_NHAC_TOI;
  let thongDiepNhacToi = '';
  if (canhBaoToi) {
    const thieuTxt = fmtThieuNgan(giayConThieu);
    if (st.chuoi_hien_tai > 0) {
      const ghiChuKhien = st.khien_bang > 0
        ? ` (hiện có ${st.khien_bang}/${KHIEN_TOI_DA} Khiên băng dự phòng)`
        : ' (đã hết Khiên băng — sẽ đứt chuỗi nếu bỏ lỡ hôm nay!)';
      thongDiepNhacToi = `Đã qua 20:00 rồi! Còn thiếu ${thieuTxt} thưởng học hoặc hoàn thành 1 trận Đấu trường đủ 20 câu, đúng từ 10 câu để giữ chuỗi ${st.chuoi_hien_tai} ngày hôm nay${ghiChuKhien}.`;
    } else {
      thongDiepNhacToi = `Đã qua 20:00 rồi! Chỉ cần kiếm thêm ${thieuTxt} thưởng học hoặc hoàn thành 1 trận Đấu trường đủ 20 câu, đúng từ 10 câu để thắp lại ngọn lửa hôm nay!`;
    }
  }

  return {
    ngay_hom_nay: homNay,
    gio_vn: gioVN,
    phut_vn: phutVN,
    chuoi_hien_tai: st.chuoi_hien_tai,
    ky_luc_chuoi: st.ky_luc_chuoi,
    khien_bang: st.khien_bang,
    khien_toi_da: KHIEN_TOI_DA,
    da_thap_lua_hom_nay: daThapLua,
    ly_do_thap_lua_hom_nay: entryHomNay.ly_do_thap_lua || '',
    thap_lua_luc_hom_nay: entryHomNay.thap_lua_luc || 0,
    giay_hoc_hom_nay: giayHocHomNay,
    nguong_giay: NGUONG_THAP_LUA_GIAY,
    giay_con_thieu: giayConThieu,
    phan_tram_hom_nay: phanTram,
    so_tran_dau_truong_hom_nay: entryHomNay.so_tran_dau_truong || 0,
    bac_lua: bacNgonLua(st.chuoi_hien_tai),
    moc_ke_tiep: mocKeTiep(st.chuoi_hien_tai),
    moc_phut_ke_tiep: mocPhutKeTiep(st.chuoi_hien_tai),
    huy_hieu: dsHuyHieu(st.chuoi_hien_tai, st.ky_luc_chuoi),
    chuoi_truoc_khi_dut: st.chuoi_truoc_khi_dut,
    ngay_dut: st.ngay_dut,
    moc_da_thuong: st.moc_da_thuong,
    tong_giay_thuong_streak: st.tong_giay_thuong_streak,
    canh_bao_toi: canhBaoToi,
    thong_diep_nhac_toi: thongDiepNhacToi,
    lich_tuan: lichTuan,
    lich_7_ngay: lich7Ngay,
    lich_su_thuong: (st.lich_su_thuong || []).slice(0, 10),
  };
}

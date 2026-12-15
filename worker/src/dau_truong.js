// Engine Dau truong 3 goi cau hoi (10p / 15p / 20p):
// - Moi goi gom 20 cau trac nghiem 4 lua chon A/B/C/D trong 10 phut (600 giay).
// - Toi da 2 Ngoi sao hi vong dat TRUOC khi mo cau (dung x2, sai/het gio -1, kep tong >= 0s).
// - Goi 20 phut (Thu thach) tu dong nang cap (cap_goi_20 = Lv.1..Lv.10) khi dat 20/20 hoac >= 18/20 trong <= 5 phut.
// - 100% logic thuan, khong can migration D1, luu KV cai_dat.

import { chamDapAn, taoRng } from './toan7.js';
import {
  TAT_CA_CHUYEN_DE,
  dsChuyenDeHoatDong,
  chonChuyenDeTheoMon,
  sinhBaiTap,
  taoHatGiong,
  thongTinChuyenDe,
  layTaiLieuChuyenDe,
} from './hoc_tap.js';

export const TONG_CAU_GOI = 20;
export const THOI_GIAN_GOI_GIAY = 600; // 10 phut
export const TOI_DA_SAO = 2;
export const CAP_GOI_20_MAX = 10;
export const TOI_DA_LICH_SU_GOI = 20;
export const GRACE_HET_GIO_MS = 2000;
export const TI_LE_DUNG_DUOC_THUONG = 0.5; // dung tu 50% tong so cau cua goi moi duoc thuong

export function soDungCanDuocThuong(tongCau = TONG_CAU_GOI) {
  return Math.ceil(tongCau * TI_LE_DUNG_DUOC_THUONG);
}

export const GOI_DAU_TRUONG = {
  goi_10: {
    ma: 'goi_10',
    ten: 'Gói 10 phút',
    muc_do: 'van_dung',
    ten_muc_do: 'Vận dụng',
    tong_cau: TONG_CAU_GOI,
    thoi_gian_giay: THOI_GIAN_GOI_GIAY,
    thuong_cau_giay: 30, // 20 x 30s = 600s = 10 phut
    toi_da_sao: TOI_DA_SAO,
  },
  goi_15: {
    ma: 'goi_15',
    ten: 'Gói 15 phút',
    muc_do: 'nang_cao',
    ten_muc_do: '🔥 Nâng cao',
    tong_cau: TONG_CAU_GOI,
    thoi_gian_giay: THOI_GIAN_GOI_GIAY,
    thuong_cau_giay: 45, // 20 x 45s = 900s = 15 phut
    toi_da_sao: TOI_DA_SAO,
  },
  goi_20: {
    ma: 'goi_20',
    ten: 'Gói 20 phút',
    muc_do: 'thu_thach',
    ten_muc_do: '🏆 Thử thách',
    tong_cau: TONG_CAU_GOI,
    thoi_gian_giay: THOI_GIAN_GOI_GIAY,
    thuong_cau_giay: 60, // 20 x 60s = 1200s = 20 phut
    toi_da_sao: TOI_DA_SAO,
  },
};

export const DANH_SACH_GOI = [
  GOI_DAU_TRUONG.goi_10,
  GOI_DAU_TRUONG.goi_15,
  GOI_DAU_TRUONG.goi_20,
];

export const MA_GOI_HOP_LE = new Set(Object.keys(GOI_DAU_TRUONG));

export const TIEN_DO_DAU_TRUONG_MAC_DINH = {
  cap_goi_20: 1,
  ly_do_cap_goi_20: '',
  so_goi_20_thap_lien_tiep: 0,
  cap_nhat_luc: 0,
  lich_su_goi: [],
};

// Cac chuyen de uu tien tinh toan nhieu buoc khi goi 20p len Lv.2+
const CHUYEN_DE_TINH_TOAN_NHIEU_BUOC = new Set([
  'so_huu_ti',
  'so_thuc',
  'goc_song_song',
  'tam_giac',
  'thong_ke',
  'ti_le',
  'da_thuc',
  'xac_suat',
  'hinh_khoi',
  'kh_vat_ly_hoa',
  'xh_dia_ly',
  'xh_doi_song',
]);

// Don vi vat ly / dem khong am (tru °C co the am)
const DON_VI_KHONG_AM = new Set([
  'nghìn đồng', 'lít', 'km', 'trang', 'm', 'số nguyên', 'cm', 'học sinh',
  'quyển', 'ngày', 'máy', 'cm²', 'năm', 'thế kỷ', 'km/h', 'm/s', 'amu',
  'hạt', 'proton', 'phút', 'giây', 'g', 'giờ', 'người/km²', 'kcal',
]);

const DON_VI_DUONG_NGUYEN = new Set([
  'năm', 'thế kỷ', 'học sinh', 'trang', 'quyển', 'ngày', 'máy', 'amu', 'hạt', 'proton',
]);

const ID_LUA_CHON = ['A', 'B', 'C', 'D'];

const ngauNhienCrypto = () => {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
};

function xaoTron(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function fmtThoiLuongNgan(giay) {
  const g = Math.max(0, Math.round(Number(giay) || 0));
  const phut = Math.floor(g / 60);
  const du = g % 60;
  if (phut <= 0) return `${du}s`;
  return `${phut}p${String(du).padStart(2, '0')}s`;
}

export function chuanHoaTienDoDauTruong(v) {
  const o = v && typeof v === 'object' ? v : {};
  const capRaw = Number(o.cap_goi_20);
  const cap_goi_20 = Number.isInteger(capRaw) && capRaw >= 1 && capRaw <= CAP_GOI_20_MAX ? capRaw : 1;
  const thapRaw = Number(o.so_goi_20_thap_lien_tiep);
  const so_goi_20_thap_lien_tiep = Number.isInteger(thapRaw) && thapRaw >= 0 ? thapRaw : 0;
  const lich_su_goi = Array.isArray(o.lich_su_goi) ? o.lich_su_goi.slice(0, TOI_DA_LICH_SU_GOI) : [];
  return {
    cap_goi_20,
    ly_do_cap_goi_20: typeof o.ly_do_cap_goi_20 === 'string' ? o.ly_do_cap_goi_20 : '',
    so_goi_20_thap_lien_tiep,
    cap_nhat_luc: Number(o.cap_nhat_luc) || 0,
    lich_su_goi,
  };
}

export function danhSachGoiChoClient(tienDo = null) {
  const td = chuanHoaTienDoDauTruong(tienDo);
  return DANH_SACH_GOI.map((g) => ({
    ...g,
    so_dung_can: soDungCanDuocThuong(g.tong_cau),
    cap_goi_20: g.ma === 'goi_20' ? td.cap_goi_20 : null,
    ly_do_cap_goi_20: g.ma === 'goi_20' ? td.ly_do_cap_goi_20 : '',
  }));
}

// ---------- So hoc chinh xac cho bo sinh nhieu (distractors) ----------
function gcdInt(a, b) {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function rutGon(n, d = 1) {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
  let tu = Math.round(n);
  let mau = Math.round(d);
  if (mau < 0) { tu = -tu; mau = -mau; }
  const g = gcdInt(tu, mau);
  return { n: tu / g, d: mau / g };
}

function parsePhanSoDon(raw) {
  let s = String(raw ?? '').trim().replace(/[\u2212\u2013\u2014]/g, '-').replace(',', '.');
  if (!s) return null;
  if (s.includes('/')) {
    const [a, b] = s.split('/');
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isInteger(na) || !Number.isInteger(nb) || nb === 0) return null;
    return rutGon(na, nb);
  }
  const num = Number(s);
  if (!Number.isFinite(num)) return null;
  if (Number.isInteger(num)) return { n: num, d: 1 };
  const dec = (s.split('.')[1] || '').length;
  const scale = 10 ** Math.min(dec, 4);
  return rutGon(Math.round(num * scale), scale);
}

function fmtPhanSo(r) {
  if (!r) return '';
  return r.d === 1 ? String(r.n) : `${r.n}/${r.d}`;
}

function fmtSoThapPhan(num, decPlaces, dungPhay = true) {
  const fixed = Number(num.toFixed(decPlaces));
  let s = Object.is(fixed, -0) ? '0' : String(fixed);
  if (dungPhay) s = s.replace('.', ',');
  return s;
}

function dinhDangTheoBai(valText, bai) {
  const kieu = bai.kieu_dap_an || 'so';
  const dv = String(bai.don_vi || '').trim();
  const hien = String(bai.dap_an_hien_thi || '').trim();
  if (kieu === 'goc' || dv === '°') return `${valText}°`;
  if (kieu === 'phan_tram' || dv === '%') return `${valText}%`;
  if (kieu === 'nam') return `Năm ${valText}`;
  if (kieu === 'gio') {
    if (hien.includes(':00')) return `${valText}:00`;
    return `${valText} giờ`;
  }
  if (dv === 'thế kỷ') return `Thế kỷ ${valText}`;
  if (dv) return `${valText} ${dv}`;
  if (/^x\s*=\s*/i.test(hien)) return `x = ${valText}`;
  return valText;
}

function chuanHoaTextLuaChon(s) {
  return String(s ?? '').trim().toLowerCase().replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, ' ');
}

function taoNhieuTapSo(bai, doSiet, rng) {
  const parts = String(bai.dap_an || '').split(';').map((x) => parsePhanSoDon(x)).filter(Boolean);
  if (!parts.length) return null;
  parts.sort((a, b) => (a.n / a.d) - (b.n / b.d));

  const coX = /^x\s*=\s*/i.test(String(bai.dap_an_hien_thi || '').trim());
  const fmtCap = (ds) => {
    const sorted = [...ds].sort((a, b) => (a.n / a.d) - (b.n / b.d));
    const uniq = [];
    const seen = new Set();
    for (const r of sorted) {
      const k = `${r.n}/${r.d}`;
      if (!seen.has(k)) { seen.add(k); uniq.push(r); }
    }
    if (uniq.length === 1) return coX ? `x = ${fmtPhanSo(uniq[0])}` : fmtPhanSo(uniq[0]);
    if (coX) return uniq.map((r) => `x = ${fmtPhanSo(r)}`).join(' hoặc ');
    return uniq.map((r) => fmtPhanSo(r)).join('; ');
  };

  const dungText = fmtCap(parts);
  const ungVien = [];
  const themCap = (ds) => {
    if (!ds || !ds.length || ds.some((x) => !x)) return;
    ungVien.push(fmtCap(ds));
  };

  if (parts.length === 2) {
    const [r1, r2] = parts;
    const neg1 = { n: -r1.n, d: r1.d };
    const neg2 = { n: -r2.n, d: r2.d };
    const shift = (r, k) => rutGon(r.n + k * (r.d === 1 ? 1 : 1), r.d);

    if (doSiet >= 2) {
      // Siet nhieu: uu tien sai 1 dau, dich 1 don vi tren tu so (kho loai tru bang uoc luong)
      themCap([neg1, r2]);
      themCap([r1, neg2]);
      themCap([neg1, neg2]);
      themCap([shift(r1, 1), r2]);
      themCap([shift(r1, -1), r2]);
      themCap([r1, shift(r2, 1)]);
      themCap([r1, shift(r2, -1)]);
      themCap([shift(r1, 1), shift(r2, 1)]);
      themCap([shift(r1, -1), shift(r2, -1)]);
      themCap([shift(r1, 1), shift(r2, -1)]);
      themCap([shift(r1, -1), shift(r2, 1)]);
      themCap([r2]); // quen nghiem am
    } else {
      themCap([neg1, neg2]);
      themCap([neg1, r2]);
      themCap([r1, neg2]);
      themCap([r2]); // quen 1 nghiem
      themCap([shift(r1, -1), shift(r2, 1)]);
      themCap([shift(r1, 1), shift(r2, -1)]);
      themCap([shift(r1, 1), shift(r2, 1)]);
      themCap([shift(r1, -1), shift(r2, -1)]);
      themCap([r1, shift(r2, 2)]);
      themCap([shift(r1, -2), r2]);
    }
    // Du phong vo han
    for (let k = 1; k <= 12; k++) {
      themCap([shift(r1, k), shift(r2, k)]);
      themCap([shift(r1, -k), shift(r2, k)]);
      themCap([r1, shift(r2, k)]);
      themCap([shift(r1, -k), r2]);
    }
  } else {
    const r0 = parts[0];
    for (let k = 1; k <= 12; k++) {
      themCap([rutGon(r0.n + k, r0.d)]);
      themCap([rutGon(r0.n - k, r0.d)]);
    }
  }

  return chon3NhieuHopLe(dungText, ungVien, bai, rng);
}

function taoNhieuGoc(bai, doSiet, rng) {
  const num = Number(String(bai.dap_an).replace(',', '.'));
  if (!Number.isFinite(num)) return null;
  const dungPhay = String(bai.dap_an_hien_thi || '').includes(',');
  const dec = Number.isInteger(num) ? 0 : 1;
  const fmt = (v) => dinhDangTheoBai(dec ? fmtSoThapPhan(v, dec, dungPhay) : String(Math.round(v)), bai);
  const dungText = fmt(num);

  const gioiHanTren = num <= 180 ? 180 : 360;
  const hopLeGoc = (v) => Number.isFinite(v) && v > 0 && v < gioiHanTren && Math.abs(v - num) > 1e-9;

  const danhSach = [];
  if (doSiet >= 3) {
    danhSach.push(num + 2, num - 2, num + 3, num - 3, num + 4, num - 4, num + 5, num - 5, num + 6, num - 6, num + 10, num - 10, 180 - num, 90 - num);
  } else if (doSiet === 2) {
    danhSach.push(num + 5, num - 5, num + 10, num - 10, 180 - num, 90 - num, num + 4, num - 4, num + 15, num - 15, num + 2, num - 2);
  } else {
    danhSach.push(180 - num, 90 - num, num * 2, num / 2, num + 10, num - 10, num + 15, num - 15, num + 5, num - 5, num + 20, num - 20, 360 - num);
  }
  const ungVien = danhSach
    .filter((v) => (dec === 0 ? Number.isInteger(v) : true) && hopLeGoc(v))
    .map(fmt);
  for (let d = 1; d <= 60; d++) {
    if (hopLeGoc(num + d)) ungVien.push(fmt(num + d));
    if (hopLeGoc(num - d)) ungVien.push(fmt(num - d));
  }
  return chon3NhieuHopLe(dungText, ungVien, bai, rng);
}

function taoNhieuGio(bai, doSiet, rng) {
  const h = Math.round(Number(bai.dap_an));
  if (!Number.isInteger(h) || h < 0 || h > 23) return null;
  const fmt = (v) => dinhDangTheoBai(String(((v % 24) + 24) % 24), bai);
  const dungText = fmt(h);
  const offsets = doSiet >= 2
    ? [1, -1, 2, -2, 3, -3, 12, 4, -4]
    : [1, -1, 2, -2, 12, -3, 3, 24 - 2 * h, 4, -4, 5, -5];
  const ungVien = offsets.map((d) => fmt(h + d));
  for (let d = 1; d <= 12; d++) {
    ungVien.push(fmt(h + d), fmt(h - d));
  }
  return chon3NhieuHopLe(dungText, ungVien, bai, rng);
}

function taoNhieuNam(bai, doSiet, rng) {
  const y = Math.round(Number(bai.dap_an));
  if (!Number.isInteger(y)) return null;
  const fmt = (v) => dinhDangTheoBai(String(v), bai);
  const dungText = fmt(y);
  const tran = y <= 2026 ? 2026 : y + 200;
  const hopLe = (v) => Number.isInteger(v) && v > 0 && v <= tran && v !== y;
  const deltas = doSiet >= 3
    ? [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 10, -10]
    : doSiet === 2
      ? [1, -1, 2, -2, 5, -5, 10, -10, 3, -3, 20, -20]
      : [2, -2, 5, -5, 10, -10, 1, -1, 20, -20, 100, -100, 3, -3];
  const ungVien = deltas.map((d) => y + d).filter(hopLe).map(fmt);
  for (let d = 1; d <= 50; d++) {
    if (hopLe(y + d)) ungVien.push(fmt(y + d));
    if (hopLe(y - d)) ungVien.push(fmt(y - d));
  }
  return chon3NhieuHopLe(dungText, ungVien, bai, rng);
}

function taoNhieuPhanTram(bai, doSiet, rng) {
  const raw = String(bai.dap_an).replace(',', '.');
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  const dungPhay = String(bai.dap_an_hien_thi || '').includes(',') || !String(bai.dap_an_hien_thi || '').includes('.');
  const dec = Number.isInteger(num) ? 0 : Math.min(2, (raw.split('.')[1] || '').length);
  const fmt = (v) => dinhDangTheoBai(dec ? fmtSoThapPhan(v, dec, dungPhay) : String(Math.round(v)), bai);
  const dungText = fmt(num);
  const tran = num <= 100 ? 100 : Math.ceil(num * 2);
  const hopLe = (v) => Number.isFinite(v) && v >= 0 && v <= tran && Math.abs(v - num) > 1e-9;

  const u = dec > 0 ? 10 ** (-dec) : 1;
  const ds = doSiet >= 3
    ? [num + u, num - u, num + 2 * u, num - 2 * u, num + 1, num - 1, num + 2, num - 2, num + 3, num - 3, num + 5, num - 5]
    : doSiet === 2
      ? [num + 2, num - 2, num + 5, num - 5, num + 1, num - 1, num + 4, num - 4, 100 - num, num + 10, num - 10]
      : [100 - num, num + 5, num - 5, num + 10, num - 10, num * 2, num / 2, num + 2, num - 2, num + 15, num - 15];
  const ungVien = ds
    .filter((v) => (dec === 0 ? Number.isInteger(v) : true) && hopLe(v))
    .map(fmt);
  for (let d = 1; d <= 50; d++) {
    const step = dec > 0 ? d * 0.5 : d;
    if (hopLe(num + step)) ungVien.push(fmt(num + step));
    if (hopLe(num - step)) ungVien.push(fmt(num - step));
  }
  return chon3NhieuHopLe(dungText, ungVien, bai, rng);
}

function taoNhieuSo(bai, doSiet, rng) {
  const raw = String(bai.dap_an ?? '').trim().replace(/[\u2212\u2013\u2014]/g, '-');
  const dv = String(bai.don_vi || '').trim();
  const khongAm = DON_VI_KHONG_AM.has(dv);
  const duongNguyen = DON_VI_DUONG_NGUYEN.has(dv);

  // 1) Phan so p/q
  if (raw.includes('/')) {
    const r = parsePhanSoDon(raw);
    if (!r) return null;
    const fmt = (f) => dinhDangTheoBai(fmtPhanSo(f), bai);
    const dungText = fmt(r);
    const hopLe = (f) => f && (!khongAm || f.n >= 0) && !(f.n === r.n && f.d === r.d);

    const ds = [];
    const add = (n, d) => {
      const f = rutGon(n, d);
      if (hopLe(f)) ds.push(f);
    };
    if (doSiet >= 2) {
      // Nhieu sat: thay doi tu +-1/+-2, mau +-1, doi dau
      add(r.n + 1, r.d);
      add(r.n - 1, r.d);
      if (!khongAm) add(-r.n, r.d);
      if (r.d > 2) add(r.n, r.d - 1);
      add(r.n, r.d + 1);
      add(r.n + 2, r.d);
      add(r.n - 2, r.d);
      if (r.n !== 0) add(r.d, r.n);
    } else {
      if (!khongAm) add(-r.n, r.d);
      add(r.n + 1, r.d);
      add(r.n - 1, r.d);
      if (r.n !== 0) add(r.d, r.n);
      add(r.n * 2, r.d);
      add(r.n, r.d * 2);
      add(r.n + 2, r.d);
      add(r.n - 2, r.d);
      add(r.n, r.d + 1);
      if (r.d > 2) add(r.n, r.d - 1);
    }
    for (let k = 1; k <= 20; k++) {
      add(r.n + k, r.d);
      add(r.n - k, r.d);
      add(r.n + k, r.d + 1);
    }
    return chon3NhieuHopLe(dungText, ds.map(fmt), bai, rng);
  }

  // 2) So thap phan
  const norm = raw.replace(',', '.');
  const num = Number(norm);
  if (!Number.isFinite(num)) return null;

  if (!Number.isInteger(num)) {
    const dec = Math.min(2, (norm.split('.')[1] || '').length || 1);
    const dungPhay = String(bai.dap_an_hien_thi || '').includes(',') || !String(bai.dap_an_hien_thi || '').includes('.');
    const fmt = (v) => dinhDangTheoBai(fmtSoThapPhan(v, dec, dungPhay), bai);
    const dungText = fmt(num);
    const u = 10 ** (-dec);
    const hopLe = (v) => Number.isFinite(v) && (!khongAm || v >= 0) && Math.abs(v - num) > 1e-9;

    const ds = doSiet >= 3
      ? [num + u, num - u, num + 2 * u, num - 2 * u, num + 3 * u, num - 3 * u, num + 5 * u, num - 5 * u, !khongAm ? -num : num + 4 * u]
      : doSiet === 2
        ? [num + u, num - u, num + 2 * u, num - 2 * u, num + 0.5, num - 0.5, num + 1, num - 1, !khongAm ? -num : num + 5 * u]
        : [!khongAm ? -num : num + 1, num + 1, num - 1, num + 0.5, num - 0.5, num * 2, num / 2, num + 2, num - 2, num + 10 * u, num - 10 * u];
    const ungVien = ds.filter(hopLe).map(fmt);
    for (let k = 1; k <= 30; k++) {
      if (hopLe(num + k * u)) ungVien.push(fmt(num + k * u));
      if (hopLe(num - k * u)) ungVien.push(fmt(num - k * u));
    }
    return chon3NhieuHopLe(dungText, ungVien, bai, rng);
  }

  // 3) So nguyen
  const n = Math.round(num);
  const fmt = (v) => dinhDangTheoBai(String(Math.round(v)), bai);
  const dungText = fmt(n);
  const absN = Math.abs(n);
  const minVal = duongNguyen ? 1 : (khongAm ? 0 : -Infinity);
  const maxVal = dv === 'thế kỷ' ? 21 : Infinity;
  const hopLe = (v) => Number.isInteger(v) && v >= minVal && v <= maxVal && v !== n;

  const ds = [];
  if (dv === 'thế kỷ') {
    ds.push(n + 1, n - 1, n + 2, n - 2, n + 3, n - 3);
  } else if (doSiet >= 3) {
    if (absN >= 200 && n % 100 === 0) {
      ds.push(n + 50, n - 50, n + 20, n - 20, n + 100, n - 100, n + 10, n - 10);
    } else if (absN >= 50 && n % 10 === 0) {
      ds.push(n + 5, n - 5, n + 10, n - 10, n + 2, n - 2, n + 15, n - 15);
    } else {
      ds.push(n + 1, n - 1, n + 2, n - 2, n + 3, n - 3, n + 4, n - 4);
      if (!khongAm && n !== 0 && absN <= 30) ds.push(-n);
    }
  } else if (doSiet === 2) {
    if (absN >= 200 && n % 100 === 0) {
      ds.push(n + 50, n - 50, n + 100, n - 100, n + 20, n - 20, n + 200, n - 200);
    } else if (absN >= 30 && n % 10 === 0) {
      ds.push(n + 10, n - 10, n + 5, n - 5, n + 20, n - 20, n + 15, n - 15);
    } else {
      ds.push(n + 1, n - 1, n + 2, n - 2, n + 3, n - 3, n + 5, n - 5);
      if (!khongAm && n !== 0) ds.push(-n);
    }
  } else {
    if (!khongAm && n !== 0) ds.push(-n);
    if (absN > 200) {
      const buoc = n % 100 === 0 ? 100 : (n % 10 === 0 ? 10 : 5);
      ds.push(n + buoc, n - buoc, n + 2 * buoc, n - 2 * buoc, n + Math.max(1, Math.round(buoc / 2)), n - Math.max(1, Math.round(buoc / 2)), n * 2, Math.round(n / 2));
    } else if (absN > 20) {
      const buoc = n % 10 === 0 ? 10 : 5;
      ds.push(n + buoc, n - buoc, n + 2, n - 2, n + 1, n - 1, n + 2 * buoc, n - 2 * buoc, n * 2, n % 2 === 0 ? n / 2 : n + 3);
    } else {
      ds.push(n + 1, n - 1, n + 2, n - 2, n + 3, n - 3, n * 2, n % 2 === 0 && n !== 0 ? n / 2 : n + 4, n + 10, n - 10);
    }
  }

  const ungVien = ds.filter(hopLe).map(fmt);
  for (let d = 1; d <= 100; d++) {
    if (hopLe(n + d)) ungVien.push(fmt(n + d));
    if (hopLe(n - d)) ungVien.push(fmt(n - d));
  }
  return chon3NhieuHopLe(dungText, ungVien, bai, rng);
}

// Gia tri so cua mot phuong an ("42°", "Năm 1954", "-3/4", "2,5 km"); null neu la cap nghiem hoac khong phai so.
function giaTriPhuongAn(text) {
  const so = String(text).replace(/[\u2212\u2013\u2014]/g, '-').replace(':00', '').match(/-?\d+(?:[.,]\d+)?(?:\/\d+)?/g);
  if (!so || so.length !== 1) return null;
  const [a, b] = so[0].replace(',', '.').split('/');
  return Number(a) / (b ? Number(b) : 1);
}

// Boc deu thu hang cua dap an dung (nho nhat ... lon nhat) roi moi lay phuong an sai o hai phia,
// de con khong doan duoc theo thu tu lon be. Thieu mot phia (vd so dem khong am) thi bu bang phia kia.
function chonHaiPhia(giaTriDung, sach, rng) {
  const gt = sach.map((text) => ({ text, v: giaTriPhuongAn(text) }));
  if (giaTriDung === null || gt.some((x) => x.v === null)) return null;
  const nho = gt.filter((x) => x.v < giaTriDung);
  const lon = gt.filter((x) => x.v > giaTriDung);
  let soNho = Math.floor(rng() * 4);
  soNho = Math.max(3 - lon.length, Math.min(nho.length, soNho));
  const lay = (ds, n) => xaoTron(ds.slice(0, n + 1), rng).slice(0, n);
  return [...lay(nho, soNho), ...lay(lon, 3 - soNho)].map((x) => x.text);
}

function chon3NhieuHopLe(dungText, dsUngVien, bai, rng) {
  const kieu = bai.kieu_dap_an || 'so';
  const dungNorm = chuanHoaTextLuaChon(dungText);
  // Xac minh dap an dung khop chamDapAn
  const kqDung = chamDapAn(dungText, bai.dap_an, kieu);
  const textDungChot = kqDung.dung ? dungText : String(bai.dap_an);

  const daCo = new Set([chuanHoaTextLuaChon(textDungChot)]);
  const hopLe = [];

  // Chia top-6 ung vien thong minh nhat roi xao tron nhe de tranh tinh don dieu
  const sach = [];
  for (const cand of dsUngVien) {
    if (!cand || /NaN|undefined|Infinity/i.test(cand)) continue;
    const norm = chuanHoaTextLuaChon(cand);
    if (daCo.has(norm) || norm === dungNorm) continue;
    const chk = chamDapAn(cand, bai.dap_an, kieu);
    if (chk.dung) continue;
    daCo.add(norm);
    sach.push(cand);
    if (sach.length >= 24) break;
  }

  const top = chonHaiPhia(giaTriPhuongAn(textDungChot), sach, rng)
    || xaoTron(sach.slice(0, Math.min(5, sach.length)), rng);
  for (const t of top) {
    hopLe.push(t);
    if (hopLe.length === 3) break;
  }
  for (const t of sach.slice(5)) {
    if (hopLe.length === 3) break;
    if (hopLe.includes(t)) continue;
    hopLe.push(t);
  }

  // Fallback tuyet doi bao dam du 3 dap an nhieu doc nhat
  let probe = 1;
  while (hopLe.length < 3 && probe <= 200) {
    const fText = dinhDangTheoBai(String(probe), bai);
    const norm = chuanHoaTextLuaChon(fText);
    if (!daCo.has(norm) && !chamDapAn(fText, bai.dap_an, kieu).dung) {
      daCo.add(norm);
      hopLe.push(fText);
    }
    probe++;
  }

  const tron = xaoTron([
    { text: textDungChot, la_dung: true },
    ...hopLe.slice(0, 3).map((text) => ({ text, la_dung: false })),
  ], rng);

  let dapAnDungId = 'A';
  const lua_chon = tron.map((item, idx) => {
    const id = ID_LUA_CHON[idx];
    if (item.la_dung) dapAnDungId = id;
    return { id, text: item.text };
  });

  return {
    lua_chon,
    dap_an_dung_id: dapAnDungId,
    dap_an_hien_thi_chon: `${dapAnDungId}. ${textDungChot}`,
  };
}

// Chuyen MOI bai (ca trac_nghiem lan nhap) sang trac nghiem 4 lua chon A/B/C/D.
// doSietNhieu: 1 (goi 10p/15p/20p Lv.1), 2 (goi 20p Lv.2), 3 (goi 20p Lv.3+).
export function chuyenSangTracNghiem(bai, doSietNhieu = 1, rng = null) {
  const rand = typeof rng === 'function' ? rng : ngauNhienCrypto;
  const doSiet = Math.max(1, Math.min(3, Number(doSietNhieu) || 1));

  // Truong hop 1: bai da la trac_nghiem 4 lua chon -> xao tron lai tren server
  if (bai && bai.kieu === 'trac_nghiem' && Array.isArray(bai.lua_chon) && bai.lua_chon.length >= 4) {
    const maDungGoc = String(bai.dap_an || '').trim().toUpperCase();
    const goc = bai.lua_chon.slice(0, 4).map((o) => {
      const ma = String(o.ma || o.id || '').trim().toUpperCase();
      const text = String(o.noi_dung ?? o.text ?? '').trim();
      return { text, la_dung: ma === maDungGoc };
    });
    const tron = xaoTron(goc, rand);
    let dapAnDungId = 'A';
    let textDung = '';
    const lua_chon = tron.map((item, idx) => {
      const id = ID_LUA_CHON[idx];
      if (item.la_dung) {
        dapAnDungId = id;
        textDung = item.text;
      }
      return { id, text: item.text };
    });
    return {
      lua_chon,
      dap_an_dung_id: dapAnDungId,
      dap_an_hien_thi_chon: `${dapAnDungId}. ${textDung}`,
    };
  }

  // Truong hop 2: bai tu nhap (Toan 7, Khoa hoc, Dia ly, Tai chinh, Lich su...)
  const kieu = bai?.kieu_dap_an || 'so';
  let kq = null;
  if (kieu === 'tap_so') kq = taoNhieuTapSo(bai, doSiet, rand);
  else if (kieu === 'goc') kq = taoNhieuGoc(bai, doSiet, rand);
  else if (kieu === 'gio') kq = taoNhieuGio(bai, doSiet, rand);
  else if (kieu === 'nam') kq = taoNhieuNam(bai, doSiet, rand);
  else if (kieu === 'phan_tram') kq = taoNhieuPhanTram(bai, doSiet, rand);
  else kq = taoNhieuSo(bai, doSiet, rand);

  if (!kq) {
    // Fallback tong quat neu gap dinh dang ngoai le
    const dungText = String(bai?.dap_an_hien_thi || bai?.dap_an || '0');
    kq = chon3NhieuHopLe(dungText, ['1', '2', '3', '4', '5'], bai || { dap_an: '0', kieu_dap_an: 'so' }, rand);
  }
  return kq;
}

// Tinh diem 1 cau trong goi dau truong:
// - Co sao & dung: +2 * thuong_cau_giay
// - Co sao & sai/het gio: -thuong_cau_giay
// - Thuong & dung: +thuong_cau_giay
// - Thuong & sai: 0
// Kep tong diem goi >= 0 (khong tru am quy cu).
export function tinhDiemCauGoi({ dung, co_sao = false, thuong_cau_giay = 30, diem_hien_tai = 0 }) {
  const thuong = Math.max(0, Math.round(Number(thuong_cau_giay) || 0));
  const cur = Math.max(0, Math.round(Number(diem_hien_tai) || 0));
  let delta = 0;
  if (co_sao) {
    delta = dung ? 2 * thuong : -thuong;
  } else {
    delta = dung ? thuong : 0;
  }
  const diem_moi = Math.max(0, cur + delta);
  return { delta_giay: delta, diem_giay: diem_moi };
}

// Cap nhat cap do tu nang cho Goi 20 phut sau khi chot goi:
// - Hoan thanh 20/20 (100%) HOAC (>= 18/20 VA tong_thoi_gian_giay <= 300s, tuc <= 5 phut) => cap_goi_20 += 1 (toi da 10).
// - < 10/20 (< 50%) 2 lan lien tiep => ha 1 cap (toi thieu 1).
export function capNhatCapGoi20(tienDoCu, ketQuaGoi, now = Date.now()) {
  const td = chuanHoaTienDoDauTruong(tienDoCu);
  const res = { ...td, lich_su_goi: [...td.lich_su_goi] };
  let thay_doi_cap_goi_20 = null;

  if (ketQuaGoi && ketQuaGoi.loai_goi === 'goi_20') {
    const soDung = Number(ketQuaGoi.so_dung) || 0;
    const tongCau = Number(ketQuaGoi.tong_cau) || TONG_CAU_GOI;
    const tgGiay = Math.max(1, Math.round(Number(ketQuaGoi.tong_thoi_gian_giay) || 0));
    const capCu = td.cap_goi_20;

    const dungTuyetDoi = soDung >= tongCau;
    const sieuNhanh = soDung >= 18 && tgGiay <= 300;

    if (dungTuyetDoi || sieuNhanh) {
      const capMoi = Math.min(CAP_GOI_20_MAX, capCu + 1);
      const tbCau = Math.max(1, Math.round(tgGiay / Math.max(1, tongCau)));
      const lyDo = dungTuyetDoi
        ? (capMoi > capCu
          ? `Tự nâng lên Lv.${capMoi} vì đạt ${soDung}/${tongCau} (100%) trong ${fmtThoiLuongNgan(tgGiay)}`
          : `Giữ đỉnh Lv.${capMoi} — đạt ${soDung}/${tongCau} (100%) trong ${fmtThoiLuongNgan(tgGiay)}`)
        : (capMoi > capCu
          ? `Tự nâng lên Lv.${capMoi} vì giải siêu nhanh ${soDung}/${tongCau} trong ${fmtThoiLuongNgan(tgGiay)} (TB ${tbCau}s/câu)`
          : `Giữ đỉnh Lv.${capMoi} — giải siêu nhanh ${soDung}/${tongCau} trong ${fmtThoiLuongNgan(tgGiay)}`);
      res.cap_goi_20 = capMoi;
      res.ly_do_cap_goi_20 = lyDo;
      res.so_goi_20_thap_lien_tiep = 0;
      res.cap_nhat_luc = now;
      if (capMoi > capCu) {
        thay_doi_cap_goi_20 = { huong: 'tang', tu: capCu, len: capMoi, ly_do: lyDo };
      }
    } else if (soDung < 10) {
      const demMoi = td.so_goi_20_thap_lien_tiep + 1;
      if (demMoi >= 2) {
        const capMoi = Math.max(1, capCu - 1);
        res.cap_goi_20 = capMoi;
        res.so_goi_20_thap_lien_tiep = 0;
        res.cap_nhat_luc = now;
        if (capMoi < capCu) {
          const lyDo = `Tự hạ nhẹ về Lv.${capMoi} sau 2 gói 20p liên tiếp dưới 50%`;
          res.ly_do_cap_goi_20 = lyDo;
          thay_doi_cap_goi_20 = { huong: 'giam', tu: capCu, len: capMoi, ly_do: lyDo };
        }
      } else {
        res.so_goi_20_thap_lien_tiep = demMoi;
      }
    } else {
      res.so_goi_20_thap_lien_tiep = 0;
    }
  }

  return { tien_do: res, thay_doi_cap_goi_20 };
}

function chonChuyenDeChoGoi({ cfg, tk, loai_goi, cap_goi_20, chuyen_de_da_dung, rng }) {
  const active = dsChuyenDeHoatDong(cfg);
  const cdGanNhat = chuyen_de_da_dung.length ? chuyen_de_da_dung[chuyen_de_da_dung.length - 1] : '';

  // Goi 20p Lv.2+: tang trong so cac chuyen de tinh toan nhieu buoc (chi trong cac chuyen de dang bat)
  if (loai_goi === 'goi_20' && cap_goi_20 >= 2) {
    const trongSo = active.map((ma) => {
      let w = CHUYEN_DE_TINH_TOAN_NHIEU_BUOC.has(ma) ? (cap_goi_20 >= 3 ? 3.5 : 2.5) : 0.7;
      if (ma === cdGanNhat && active.length > 1) w *= 0.2;
      const demDaDung = chuyen_de_da_dung.filter((x) => x === ma).length;
      w /= (1 + demDaDung * 0.45);
      return w;
    });
    const tong = trongSo.reduce((a, b) => a + b, 0);
    let r = rng() * tong;
    for (let i = 0; i < active.length; i++) {
      r -= trongSo[i];
      if (r <= 0) return active[i];
    }
    return active[active.length - 1];
  }

  // Goi 10p / 15p / 20p Lv.1: phan bo theo mon dang bat + han che lap lai chuyen de lien tiep
  for (let thu = 0; thu < 4; thu++) {
    const cd = chonChuyenDeTheoMon(cfg, tk);
    if (cd !== cdGanNhat || active.length <= 1) return cd;
  }
  return chonChuyenDeTheoMon(cfg, tk);
}

// Sinh 1 cau hoi cho goi dau truong (da chuyen 100% sang trac nghiem A/B/C/D).
export function sinhCauChoGoi({
  cfg,
  tk = null,
  loai_goi = 'goi_10',
  cap_goi_20 = 1,
  dang_bai_da_dung = [],
  chuyen_de_da_dung = [],
  tn_gan_day = {},
  seed,
} = {}) {
  const goiMeta = GOI_DAU_TRUONG[loai_goi] || GOI_DAU_TRUONG.goi_10;
  const rng = seed !== undefined && seed !== null ? taoRng(seed) : ngauNhienCrypto;
  const cap20 = loai_goi === 'goi_20' ? Math.max(1, Math.min(CAP_GOI_20_MAX, Number(cap_goi_20) || 1)) : 1;
  const doSietNhieu = loai_goi === 'goi_20' ? Math.min(3, cap20) : 1;

  const daDungSet = new Set(Array.isArray(dang_bai_da_dung) ? dang_bai_da_dung : []);
  const daDungMoiTruoc = [...daDungSet].reverse();

  let baiChon = null;
  for (let thu = 0; thu < 8; thu++) {
    const cd = chonChuyenDeChoGoi({
      cfg,
      tk,
      loai_goi: goiMeta.ma,
      cap_goi_20: cap20,
      chuyen_de_da_dung: Array.isArray(chuyen_de_da_dung) ? chuyen_de_da_dung : [],
      rng,
    });
    const subSeed = seed !== undefined && seed !== null ? `${seed}_${thu}` : taoHatGiong();
    const b = sinhBaiTap({
      chuyen_de: cd,
      do_kho: goiMeta.muc_do,
      loai_tru_dang: [...new Set([...daDungMoiTruoc, ...(Array.isArray(tn_gan_day?.[cd]) ? tn_gan_day[cd] : [])])],
      seed: subSeed,
    });
    baiChon = { ...b, hat_giong: Number(subSeed) || 0 };
    // Goi 20p Lv.2+: uu tien bai tinh toan (nhap) neu gap cau trac nghiem qua som
    if (loai_goi === 'goi_20' && cap20 >= 2 && b.kieu === 'trac_nghiem' && thu < 3) {
      continue;
    }
    if (!daDungSet.has(b.dang_bai)) break;
  }

  const tn = chuyenSangTracNghiem(baiChon, doSietNhieu, rng);
  const infoCd = thongTinChuyenDe(baiChon.chuyen_de);
  return {
    mon: baiChon.mon || (infoCd ? infoCd.mon : 'toan'),
    ten_mon: baiChon.ten_mon || (infoCd ? infoCd.ten_mon : 'Toán 7'),
    chuyen_de: baiChon.chuyen_de,
    ten_chuyen_de: baiChon.ten_chuyen_de || (infoCd ? infoCd.ten : baiChon.chuyen_de),
    do_kho: baiChon.do_kho || goiMeta.muc_do,
    dang_bai: baiChon.dang_bai || '',
    hat_giong: baiChon.hat_giong,
    kieu_goc: baiChon.kieu || 'nhap',
    de_bai: baiChon.de_bai,
    svg: baiChon.svg || '',
    tai_lieu: baiChon.tai_lieu || layTaiLieuChuyenDe(baiChon.chuyen_de),
    lua_chon: tn.lua_chon, // [{ id: 'A'|'B'|'C'|'D', text }]
    dap_an_dung_id: tn.dap_an_dung_id, // CHI LUU TREN SERVER!
    dap_an_hien_thi: tn.dap_an_hien_thi_chon,
    loi_giai: baiChon.loi_giai || '',
    do_siet_nhieu: doSietNhieu,
  };
}

// CHONG GIAN LAN F12: luoc sach dap_an_dung_id, dap_an_hien_thi, loi_giai truoc khi tra client!
export function goiChoCon(goi, now = Date.now()) {
  if (!goi) return null;
  const conGiay = Math.max(0, Math.ceil(((Number(goi.het_gio_luc) || 0) - now) / 1000));
  let cauHienTai = null;
  if (goi.trang_thai_cau === 'dang_tra_loi' && goi.cau_hien_tai) {
    const c = goi.cau_hien_tai;
    cauHienTai = {
      cau_so: goi.cau_so,
      mon: c.mon,
      ten_mon: c.ten_mon,
      chuyen_de: c.chuyen_de,
      ten_chuyen_de: c.ten_chuyen_de,
      do_kho: c.do_kho,
      de_bai: c.de_bai,
      svg: c.svg || '',
      tai_lieu: c.tai_lieu || layTaiLieuChuyenDe(c.chuyen_de),
      lua_chon: Array.isArray(c.lua_chon) ? c.lua_chon.map((o) => ({ id: o.id, text: o.text })) : [],
      co_sao: !!c.co_sao,
      mo_luc: c.mo_luc || now,
    };
  }
  return {
    goi_id: goi.goi_id,
    loai_goi: goi.loai_goi,
    ten_goi: goi.ten_goi,
    muc_do: goi.muc_do,
    cap_goi_20: goi.cap_goi_20 || null,
    thuong_cau_giay: goi.thuong_cau_giay,
    tong_cau: goi.tong_cau,
    cau_so: goi.cau_so,
    trang_thai_cau: goi.trang_thai_cau,
    sao_con_lai: goi.sao_con_lai,
    toi_da_sao: goi.toi_da_sao || TOI_DA_SAO,
    bat_dau_luc: goi.bat_dau_luc,
    het_gio_luc: goi.het_gio_luc,
    con_giay: conGiay,
    diem_giay: goi.diem_giay || 0,
    so_dung: goi.so_dung || 0,
    so_dung_can: soDungCanDuocThuong(goi.tong_cau),
    so_sai: goi.so_sai || 0,
    sao_thang: goi.sao_thang || 0,
    sao_thua: goi.sao_thua || 0,
    so_cau_da_lam: Array.isArray(goi.ket_qua_cau) ? goi.ket_qua_cau.length : 0,
    cau_hien_tai: cauHienTai,
  };
}

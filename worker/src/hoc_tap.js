// Bo dieu phoi thong nhat cho 5 mon hoc:
//   - Toan 7 (toan): 9 chuyen de (toan7.js)
//   - Lich su (lich_su): 2 chuyen de (mon_mo_rong.js)
//   - Khoa hoc (khoa_hoc): 2 chuyen de (mon_mo_rong.js)
//   - Hieu biet xa hoi (xa_hoi): 2 chuyen de (mon_mo_rong.js)
//   - Ban linh tuoi moi lon (tuoi_moi_lon): 3 chuyen de (tuoi_moi_lon.js)
// Tong: 18 chuyen de, 100% bai co Bai hoc tham khao (tai_lieu) mien phi khong giam thuong.

import {
  CHUYEN_DE_TOAN7,
  MA_CHUYEN_DE_HOP_LE as MA_CHUYEN_DE_TOAN7,
  CHUYEN_DE_MAC_DINH as CHUYEN_DE_TOAN7_MAC_DINH,
  HOC_CAU_HINH_MAC_DINH as HOC_CAU_HINH_TOAN7_MAC_DINH,
  TAI_LIEU_TOAN7,
  NGUONG_QUA_NHANH_GIAY,
  NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY,
  CAP_DO_KHO,
  DO_KHO_SANG_CAP,
  TEN_DO_KHO,
  DO_KHO_HOP_LE,
  SAN_DO_KHO_HOP_LE,
  SAN_DO_KHO_MAC_DINH,
  capSanTheoCauHinh,
  capKhoiDauTheoCauHinh,
  sinhBaiToan7,
  chamDapAn,
  giaiThichLoiSaiCode,
  taoRng,
} from './toan7.js';
import {
  CHUYEN_DE_MO_RONG,
  MA_CHUYEN_DE_MO_RONG,
  TAI_LIEU_MO_RONG,
  sinhBaiMoRong,
  MAU_MO_RONG,
} from './mon_mo_rong.js';
import {
  MON_TUOI_MOI_LON,
  CHUYEN_DE_TUOI_MOI_LON,
  MA_CHUYEN_DE_TUOI_MOI_LON,
  CHUYEN_DE_TUOI_MOI_LON_MAC_DINH,
  TAI_LIEU_TUOI_MOI_LON,
  sinhBaiTuoiMoiLon,
} from './tuoi_moi_lon.js';
import {
  chuanHoaDsWifi,
  chuanHoaDsMac,
  chuanHoaIp,
} from './wifi_nha.js';

export const MON_HOC = [
  { ma: 'toan', ten: 'Toán 7', ten_ngan: 'Toán', bieu_tuong: '📐', mau: '#2563eb' },
  { ma: 'lich_su', ten: 'Lịch sử', ten_ngan: 'Lịch sử', bieu_tuong: '🏛️', mau: '#b45309' },
  { ma: 'khoa_hoc', ten: 'Khoa học', ten_ngan: 'Khoa học', bieu_tuong: '🔬', mau: '#0f766e' },
  { ma: 'xa_hoi', ten: 'Hiểu biết xã hội', ten_ngan: 'Xã hội', bieu_tuong: '🌍', mau: '#7c3aed' },
  MON_TUOI_MOI_LON,
];

export const MA_MON_HOP_LE = new Set(MON_HOC.map((m) => m.ma));
export const MON_BAT_MAC_DINH = MON_HOC.map((m) => m.ma);
export const TY_LE_TOAN_MAC_DINH = 50;

export const TAT_CA_CHUYEN_DE = [
  ...CHUYEN_DE_TOAN7.map((c) => ({
    ...c,
    mon: 'toan',
    ten_mon: 'Toán 7',
    bieu_tuong: '📐',
  })),
  ...CHUYEN_DE_MO_RONG,
  ...CHUYEN_DE_TUOI_MOI_LON,
];

export const MA_TAT_CA_CHUYEN_DE = new Set(TAT_CA_CHUYEN_DE.map((c) => c.ma));
export const CHUYEN_DE_MO_RONG_MAC_DINH = CHUYEN_DE_MO_RONG.filter((c) => c.mac_dinh).map((c) => c.ma);
export const CHUYEN_DE_TAT_CA_MAC_DINH = [
  ...CHUYEN_DE_TOAN7_MAC_DINH,
  ...CHUYEN_DE_MO_RONG_MAC_DINH,
  ...CHUYEN_DE_TUOI_MOI_LON_MAC_DINH,
];

export const HOC_CAU_HINH_TONG_MAC_DINH = {
  ...HOC_CAU_HINH_TOAN7_MAC_DINH,
  mon_bat: [...MON_BAT_MAC_DINH],
  ty_le_toan: TY_LE_TOAN_MAC_DINH,
  chuyen_de: [...CHUYEN_DE_TAT_CA_MAC_DINH],
  chi_hoc_o_nha: false,
  wifi_cho_phep: [],
  router_mac_nha: [],
  ip_nha_cho_phep: '',
};

export function thongTinMon(maMon) {
  return MON_HOC.find((m) => m.ma === maMon) || MON_HOC[0];
}

export function thongTinChuyenDe(maCd) {
  return TAT_CA_CHUYEN_DE.find((c) => c.ma === maCd) || null;
}

export function layTaiLieuChuyenDe(maCd) {
  if (TAI_LIEU_TOAN7[maCd]) return TAI_LIEU_TOAN7[maCd];
  if (TAI_LIEU_MO_RONG[maCd]) return TAI_LIEU_MO_RONG[maCd];
  if (TAI_LIEU_TUOI_MOI_LON[maCd]) return TAI_LIEU_TUOI_MOI_LON[maCd];
  return null;
}

// Chuan hoa cau hinh hoc tap (ho tro ca 5 mon + 18 chuyen de, tuong thich nguoc cau hinh cu).
export function chuanHoaHocCauHinhTong(v, cu = null) {
  const laBanCuChuaCoMon = !!(cu && typeof cu === 'object' && !Array.isArray(cu.mon_bat));
  const laDocBanCuChuaCoTml = !!(
    cu && typeof cu === 'object' && v === cu && !cu.da_nang_tml
    && (!Array.isArray(cu.mon_bat) || !cu.mon_bat.includes('tuoi_moi_lon'))
    && (!Array.isArray(cu.chuyen_de) || !cu.chuyen_de.some((m) => MA_CHUYEN_DE_TUOI_MOI_LON.has(m)))
  );
  const goc = cu && typeof cu === 'object'
    ? { ...HOC_CAU_HINH_TONG_MAC_DINH, ...cu }
    : { ...HOC_CAU_HINH_TONG_MAC_DINH };
  const s = v && typeof v === 'object' ? v : {};

  const bat = s.bat !== undefined ? s.bat === true : goc.bat === true;

  // Mon bat: mac dinh bat du 5 mon; tuong thich nguoc khi doc ban cu chua co mon_bat hoac chua co tuoi_moi_lon.
  let monIn = s.mon_bat !== undefined
    ? s.mon_bat
    : (Array.isArray(goc.mon_bat) ? goc.mon_bat : MON_BAT_MAC_DINH);
  if (laDocBanCuChuaCoTml && Array.isArray(monIn) && !monIn.includes('tuoi_moi_lon')) {
    monIn = [...monIn, 'tuoi_moi_lon'];
  }
  const mon_bat = [...new Set((Array.isArray(monIn) ? monIn : []).filter((m) => MA_MON_HOP_LE.has(m)))];
  if (!mon_bat.length) return { loi: 'Cần bật ít nhất 1 môn học' };

  // Ty le mon Toan (0..100, mac dinh 50%)
  const tyLeRaw = s.ty_le_toan !== undefined
    ? Number(s.ty_le_toan)
    : (cu && cu.ty_le_toan !== undefined ? Number(cu.ty_le_toan) : TY_LE_TOAN_MAC_DINH);
  if (!Number.isInteger(tyLeRaw) || tyLeRaw < 0 || tyLeRaw > 100) {
    return { loi: 'Tỉ lệ môn Toán phải là số nguyên từ 0 đến 100%' };
  }

  // Chuyen de: giu nguyen chuyen de cu + tu bat cac chuyen de mon moi khi nang cap tu cau hinh cu.
  let cdIn;
  if (s.chuyen_de !== undefined) {
    cdIn = s.chuyen_de;
    if (laBanCuChuaCoMon && s === cu && Array.isArray(cdIn)) {
      cdIn = [...cdIn, ...CHUYEN_DE_MO_RONG_MAC_DINH, ...CHUYEN_DE_TUOI_MOI_LON_MAC_DINH];
    } else if (laDocBanCuChuaCoTml && Array.isArray(cdIn)) {
      cdIn = [...cdIn, ...CHUYEN_DE_TUOI_MOI_LON_MAC_DINH];
    }
  } else {
    cdIn = laBanCuChuaCoMon && Array.isArray(goc.chuyen_de)
      ? [...goc.chuyen_de, ...CHUYEN_DE_MO_RONG_MAC_DINH, ...CHUYEN_DE_TUOI_MOI_LON_MAC_DINH]
      : (laDocBanCuChuaCoTml && Array.isArray(goc.chuyen_de)
        ? [...goc.chuyen_de, ...CHUYEN_DE_TUOI_MOI_LON_MAC_DINH]
        : goc.chuyen_de);
  }

  const chuyen_de = [...new Set((Array.isArray(cdIn) ? cdIn : []).filter((m) => MA_TAT_CA_CHUYEN_DE.has(m)))];
  if (!chuyen_de.length) return { loi: 'Cần chọn ít nhất 1 chuyên đề học tập' };

  const cdHopLeTheoMon = chuyen_de.filter((ma) => {
    const info = thongTinChuyenDe(ma);
    return info && mon_bat.includes(info.mon);
  });
  if (!cdHopLeTheoMon.length) {
    return { loi: 'Cần chọn ít nhất 1 chuyên đề thuộc các môn học đang bật' };
  }

  const dk = s.do_kho !== undefined ? String(s.do_kho) : goc.do_kho;
  if (!DO_KHO_HOP_LE.includes(dk)) {
    return { loi: 'Độ khó không hợp lệ' };
  }

  const san_do_kho = s.san_do_kho !== undefined ? String(s.san_do_kho) : (goc.san_do_kho || SAN_DO_KHO_MAC_DINH);
  if (!SAN_DO_KHO_HOP_LE.includes(san_do_kho)) {
    return { loi: 'Sàn độ khó không hợp lệ' };
  }

  let tu_dong_do_kho;
  if (s.tu_dong_do_kho !== undefined) {
    tu_dong_do_kho = s.tu_dong_do_kho === true;
  } else if (cu && typeof cu.tu_dong_do_kho === 'boolean') {
    tu_dong_do_kho = cu.tu_dong_do_kho;
  } else {
    tu_dong_do_kho = dk === 'hon_hop' || dk === 'tu_dong';
  }

  const t0 = s.thuong_khong_goi_y !== undefined ? Number(s.thuong_khong_goi_y) : goc.thuong_khong_goi_y;
  const t1 = s.thuong_goi_y_1 !== undefined ? Number(s.thuong_goi_y_1) : goc.thuong_goi_y_1;
  const t2 = s.thuong_goi_y_2 !== undefined ? Number(s.thuong_goi_y_2) : goc.thuong_goi_y_2;
  const tran = s.tran_ngay_giay !== undefined ? Number(s.tran_ngay_giay) : goc.tran_ngay_giay;

  if (!Number.isInteger(t0) || t0 < 10 || t0 > 1800) return { loi: 'Thưởng tự làm phải từ 10 đến 1800 giây' };
  if (!Number.isInteger(t1) || t1 < 0 || t1 > t0) return { loi: 'Thưởng gợi ý 1 phải từ 0 đến mức tự làm' };
  if (!Number.isInteger(t2) || t2 < 0 || t2 > t1) return { loi: 'Thưởng gợi ý 2 phải từ 0 đến mức gợi ý 1' };
  if (!Number.isInteger(tran) || tran < 60 || tran > 14400) return { loi: 'Trần thưởng mỗi ngày phải từ 1 đến 240 phút' };

  const bat_ai = s.bat_ai !== undefined ? s.bat_ai === true : goc.bat_ai !== false;
  const bat_buoc_khoa_lam_bai = s.bat_buoc_khoa_lam_bai !== undefined ? s.bat_buoc_khoa_lam_bai === true : goc.bat_buoc_khoa_lam_bai !== false;
  const chi_hoc_o_nha = s.chi_hoc_o_nha !== undefined ? s.chi_hoc_o_nha === true : goc.chi_hoc_o_nha === true;
  const wifi_cho_phep = chuanHoaDsWifi(s.wifi_cho_phep !== undefined ? s.wifi_cho_phep : goc.wifi_cho_phep);
  const router_mac_nha = chuanHoaDsMac(s.router_mac_nha !== undefined ? s.router_mac_nha : goc.router_mac_nha);
  const ip_nha_cho_phep = chuanHoaIp(s.ip_nha_cho_phep !== undefined ? s.ip_nha_cho_phep : goc.ip_nha_cho_phep);
  const ma_hoc = typeof goc.ma_hoc === 'string' ? goc.ma_hoc : '';

  return {
    cau_hinh: {
      bat,
      ma_hoc,
      mon_bat,
      ty_le_toan: tyLeRaw,
      chuyen_de,
      do_kho: dk,
      san_do_kho,
      tu_dong_do_kho,
      thuong_khong_goi_y: t0,
      thuong_goi_y_1: t1,
      thuong_goi_y_2: t2,
      tran_ngay_giay: tran,
      bat_ai,
      bat_buoc_khoa_lam_bai,
      chi_hoc_o_nha,
      wifi_cho_phep,
      router_mac_nha,
      ip_nha_cho_phep,
      da_nang_tml: true,
    },
  };
}

// Danh sach chuyen de dang hoat dong (vua duoc tick vua thuoc mon dang bat)
export function dsChuyenDeHoatDong(cfg) {
  const monSet = new Set(Array.isArray(cfg?.mon_bat) && cfg.mon_bat.length ? cfg.mon_bat : MON_BAT_MAC_DINH);
  const cdSet = new Set(Array.isArray(cfg?.chuyen_de) ? cfg.chuyen_de : CHUYEN_DE_TAT_CA_MAC_DINH);
  const kq = TAT_CA_CHUYEN_DE.filter((c) => monSet.has(c.mon) && cdSet.has(c.ma)).map((c) => c.ma);
  if (kq.length) return kq;
  // Fallback an toan neu cau hinh lech
  const fallback = TAT_CA_CHUYEN_DE.filter((c) => cdSet.has(c.ma)).map((c) => c.ma);
  return fallback.length ? fallback : [...CHUYEN_DE_TOAN7_MAC_DINH];
}

const ngauNhienMacDinh = () => {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
};

// Hat giong de luu lai duoc dung de da ra (so nguyen duong 32 bit).
export function taoHatGiong() {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] || 1;
}

function chonTrongSoChuyenDe(dsMa, tk, rng) {
  if (dsMa.length <= 1) return dsMa[0];
  const theo = (tk && tk.theo_chuyen_de) || {};
  const trongSo = dsMa.map((ma) => {
    const s = theo[ma] || { dung: 0, sai: 0 };
    const tong = (s.dung || 0) + (s.sai || 0);
    if (tong === 0) return 1.5;
    const tiLeSai = (s.sai || 0) / tong;
    return 1 + tiLeSai * 2;
  });
  const tongW = trongSo.reduce((a, b) => a + b, 0);
  let r = rng() * tongW;
  for (let i = 0; i < dsMa.length; i++) {
    r -= trongSo[i];
    if (r <= 0) return dsMa[i];
  }
  return dsMa[dsMa.length - 1];
}

// Chon chuyen de theo ty_le_toan va mon_bat (chia deu cac mon mo rong dang bat).
export function chonChuyenDeTheoMon(cfg, tk = null, { monChiDinh = '', seed } = {}) {
  const rng = seed !== undefined && seed !== null ? taoRng(seed) : ngauNhienMacDinh;
  const active = dsChuyenDeHoatDong(cfg);

  if (monChiDinh && MA_MON_HOP_LE.has(monChiDinh)) {
    const cuaMon = active.filter((ma) => thongTinChuyenDe(ma)?.mon === monChiDinh);
    if (cuaMon.length) return chonTrongSoChuyenDe(cuaMon, tk, rng);
  }

  const theoMon = new Map();
  for (const ma of active) {
    const info = thongTinChuyenDe(ma);
    if (!info) continue;
    if (!theoMon.has(info.mon)) theoMon.set(info.mon, []);
    theoMon.get(info.mon).push(ma);
  }

  const coToan = theoMon.has('toan');
  const dsMonMoRong = [...theoMon.keys()].filter((m) => m !== 'toan');

  if (coToan && dsMonMoRong.length === 0) {
    return chonTrongSoChuyenDe(theoMon.get('toan'), tk, rng);
  }
  if (!coToan && dsMonMoRong.length > 0) {
    const monChon = dsMonMoRong[Math.floor(rng() * dsMonMoRong.length)];
    return chonTrongSoChuyenDe(theoMon.get(monChon), tk, rng);
  }
  if (coToan && dsMonMoRong.length > 0) {
    const tyLeToan = Number.isFinite(Number(cfg?.ty_le_toan)) ? Number(cfg.ty_le_toan) : TY_LE_TOAN_MAC_DINH;
    if (rng() * 100 < tyLeToan) {
      return chonTrongSoChuyenDe(theoMon.get('toan'), tk, rng);
    }
    const monChon = dsMonMoRong[Math.floor(rng() * dsMonMoRong.length)];
    return chonTrongSoChuyenDe(theoMon.get(monChon), tk, rng);
  }
  return active[0];
}

// Cau con mo do hoac dang hen hoi lai co the da bi bo khoi kho mo rong o ban sau.
export function conTrongKho(cau) {
  const ds = MAU_MO_RONG[cau?.chuyen_de];
  return !ds || !cau.dang_bai || ds.some((m) => m.id === cau.dang_bai);
}

// Sinh bai tap cho BAT KY chuyen de nao trong 18 chuyen de cua 5 mon.
export function sinhBaiTap({ chuyen_de, do_kho = 'hon_hop', dang_bai = '', loai_tru_dang = '', seed } = {}) {
  if (MA_CHUYEN_DE_TUOI_MOI_LON.has(chuyen_de)) {
    return sinhBaiTuoiMoiLon({ chuyen_de, do_kho, dang_bai, loai_tru_dang, seed });
  }
  if (MA_CHUYEN_DE_MO_RONG.has(chuyen_de)) {
    return sinhBaiMoRong({ chuyen_de, do_kho, dang_bai, loai_tru_dang, seed });
  }
  const b = sinhBaiToan7({
    chuyen_de: MA_CHUYEN_DE_TOAN7.has(chuyen_de) ? chuyen_de : undefined,
    do_kho,
    dang_bai,
    seed,
  });
  return {
    ...b,
    mon: 'toan',
    ten_mon: 'Toán 7',
    kieu: 'nhap',
    lua_chon: null,
    tai_lieu: b.tai_lieu || TAI_LIEU_TOAN7[b.chuyen_de],
  };
}

// So luot thu toi da: 2 cho trac nghiem (4 dap an), 3 cho cau tu nhap.
export function toiDaLuot(phien) {
  return phien && phien.kieu === 'trac_nghiem' ? 2 : 3;
}

export function thuongTheoMucGoiY(cfg, mucGoiY) {
  if (mucGoiY >= 2) return cfg.thuong_goi_y_2;
  if (mucGoiY === 1) return cfg.thuong_goi_y_1;
  return cfg.thuong_khong_goi_y;
}

// He so thuong theo do kho, nhan tren muc thuong bo me dat. Chi sua o day.
export const HE_SO_THUONG_DO_KHO = { co_ban: 0.5, van_dung: 1, nang_cao: 1.25, thu_thach: 1.5 };

// Tinh thuong du kien/thuc te (giam theo goi y va lan sai truoc, roi nhan he so do kho, lam tron giay):
// - Xem Bai hoc tham khao KHONG anh huong (0% giam thuong).
// - Dung goi y 1/2 giam theo thang cfg (120 -> 60 -> 30).
// - Trac nghiem chon sai lan 1: giam 50% muc thuong con lai (nhung >= 30s neu chua mo goi y 2 va cfg cho phep).
export function tinhThuongBai(cfg, phien) {
  return Math.max(0, Math.round(thuongTruocHeSo(cfg, phien) * (HE_SO_THUONG_DO_KHO[phien?.do_kho] ?? 1)));
}

function thuongTruocHeSo(cfg, phien) {
  const muc = Number(phien?.muc_goi_y) || 0;
  const sai = Number(phien?.so_lan_sai) || 0;
  const goc = thuongTheoMucGoiY(cfg, muc);
  if (phien && phien.kieu === 'trac_nghiem' && sai >= 1) {
    let sauGiam = Math.floor(goc / 2);
    if (muc < 2 && cfg.thuong_goi_y_2 > 0 && goc > 0) {
      sauGiam = Math.max(Math.min(30, goc), sauGiam);
    }
    return Math.max(0, sauGiam);
  }
  return goc;
}

// Cham bai thong nhat cho ca trac_nghiem va nhap (Toan + 3 mon mo rong).
export function chamBaiTap(phien, traLoi) {
  const raw = String(traLoi ?? '').trim();
  if (!raw) return { dung: false, hop_le: false, ly_do: 'Con chưa chọn hoặc nhập đáp án' };

  if (phien && phien.kieu === 'trac_nghiem') {
    const ds = Array.isArray(phien.lua_chon) ? phien.lua_chon : [];
    const upper = raw.toUpperCase();
    let maChon = '';
    if (/^[A-D]$/.test(upper) && ds.some((o) => o.ma === upper)) {
      maChon = upper;
    } else {
      const khop = ds.find((o) => o.noi_dung.trim().toLowerCase() === raw.toLowerCase());
      if (khop) maChon = khop.ma;
    }
    if (!maChon) {
      return { dung: false, hop_le: false, ly_do: 'Con hãy chọn một trong 4 phương án A, B, C hoặc D nhé!' };
    }
    const daSai = Array.isArray(phien.lua_chon_sai_da_chon) ? phien.lua_chon_sai_da_chon : [];
    if (daSai.includes(maChon)) {
      return {
        dung: false,
        hop_le: false,
        ly_do: `Con đã chọn phương án ${maChon} trước đó rồi — hãy đọc kỹ lại Bài học tham khảo và chọn phương án khác nhé!`,
      };
    }
    return {
      dung: maChon === String(phien.dap_an || '').toUpperCase(),
      hop_le: true,
      gia_tri: maChon,
    };
  }

  return chamDapAn(raw, phien.dap_an, phien.kieu_dap_an);
}

// Giai thich loi sai bang code cho ca 4 mon (fallback 100%, KHONG lo dap an).
export function giaiThichLoiSaiTong(bai, traLoiCon) {
  if (!bai || bai.mon === 'toan' || (!bai.mon && MA_CHUYEN_DE_TOAN7.has(bai.chuyen_de))) {
    return giaiThichLoiSaiCode(bai, traLoiCon);
  }
  if (bai.kieu === 'trac_nghiem') {
    const theoCd = {
      ls_viet_nam: 'Phương án con vừa chọn chưa chính xác. Con hãy mở lại 📖 Bài học tham khảo (miễn phí, không giảm thưởng), đối chiếu đúng triều đại, nhân vật và mốc năm lịch sử rồi chọn lại nhé!',
      ls_the_gioi: 'Phương án con vừa chọn chưa chính xác. Con hãy mở lại 📖 Bài học tham khảo (miễn phí), đọc kỹ nguyên nhân – sự kiện và loại trừ các phương án sai thời kỳ nhé!',
      kh_vat_ly_hoa: 'Phương án này chưa đúng bản chất khoa học rồi. Con mở lại 📖 Bài học tham khảo (miễn phí) để xem lại định luật vật lý / cấu tạo nguyên tử rồi thử lại nhé!',
      kh_sinh_vu_tru: 'Phương án con chọn chưa chính xác. Con xem lại 📖 Bài học tham khảo (miễn phí) để đối chiếu đúng cơ chế sinh học hoặc quy luật Hệ Mặt Trời nhé!',
      xh_dia_ly: 'Phương án này chưa khớp với kiến thức địa lý. Con mở lại 📖 Bài học tham khảo (miễn phí) để kiểm tra lại vị trí, thủ đô hay đặc điểm tự nhiên rồi chọn lại nhé!',
      xh_doi_song: 'Lựa chọn này chưa phải cách xử trí tối ưu hoặc chưa đúng quy tắc an toàn/tài chính. Con mở lại 📖 Bài học tham khảo (miễn phí) đọc kỹ lại tình huống nhé!',
      tml_day_thi: 'Phương án vừa chọn chưa chính xác về mặt sinh lý/y khoa. Con mở 📖 Bài học tham khảo (miễn phí, 0% giảm thưởng) để xem lại kiến thức cơ thể tuổi dậy thì rồi chọn lại nhé!',
      tml_an_toan_mang: 'Lựa chọn này chưa phải cách tự bảo vệ an toàn nhất. Con mở 📖 Bài học tham khảo (miễn phí) đọc lại quy tắc ranh giới, dấu chân số và xử lý rủi ro mạng rồi thử lại nhé!',
      tml_tam_ly_nao: 'Phương án này chưa khớp với cơ chế não bộ/tâm lý tuổi mới lớn. Con mở 📖 Bài học tham khảo (miễn phí) để đối chiếu lại rồi chọn lần 2 nhé!',
    };
    return theoCd[bai.chuyen_de] || 'Lựa chọn chưa chính xác. Con hãy mở 📖 Bài học tham khảo (miễn phí) để đối chiếu lại kiến thức trước khi chọn lần 2 nhé!';
  }
  const theoNhap = {
    ls_viet_nam: 'Mốc năm chưa chính xác rồi. Con mở 📖 Bài học tham khảo (miễn phí) để kiểm tra lại thứ tự các triều đại và mốc lịch sử nhé!',
    ls_the_gioi: 'Mốc năm chưa chính xác rồi. Con xem lại 📖 Bài học tham khảo (miễn phí) về thế kỷ của sự kiện này nhé!',
    kh_vat_ly_hoa: 'Kết quả tính chưa đúng. Con mở 📖 Bài học tham khảo (miễn phí) để kiểm tra lại công thức (v = s/t, đổi 3,6, góc tới = 90° − góc với mặt gương, hoặc A ≈ p + n) nhé!',
    kh_sinh_vu_tru: 'Kết quả tính chưa chính xác. Con kiểm tra lại số chữ số 0 khi chia cho 300.000 km/s nhé!',
    xh_dia_ly: 'Kết quả chưa đúng. Con mở 📖 Bài học tham khảo (miễn phí) để xem lại công thức múi giờ (nhớ cộng/trừ 24 nếu qua nửa đêm) hoặc mật độ dân số (Dân số / Diện tích) nhé!',
    xh_doi_song: 'Số tiền tính ra chưa chính xác. Con mở 📖 Bài học tham khảo (miễn phí) để kiểm tra lại công thức phần trăm, lãi đơn/lãi kép và đơn vị (nghìn đồng) nhé!',
  };
  return theoNhap[bai.chuyen_de] || 'Chưa chính xác rồi — con mở 📖 Bài học tham khảo (miễn phí) và tính cẩn thận lại nhé!';
}

// Nang bac cheo toan mon (Global Fast-Track):
// Neu trong 4 bai gan nhat cua cung 1 mon (bat ke chuyen de nao), con lam dung 4/4 khong goi y
// va co >= 3 bai qua_nhanh => tu nang toan bo chuyen de con dang duoi nang_cao cua mon do len them 1 bac (toi da nang_cao)!
export function apDungNangBacCheoToanMon(mucDoCd, lichSuBai, maMon, cfg = null, luc = Date.now()) {
  const goc = mucDoCd && typeof mucDoCd === 'object' ? { ...mucDoCd } : {};
  if (!maMon || !MA_MON_HOP_LE.has(maMon) || !Array.isArray(lichSuBai)) {
    return { muc_do_chuyen_de: goc, fast_track: null };
  }

  const ftMap = goc._fast_track_luc && typeof goc._fast_track_luc === 'object' ? { ...goc._fast_track_luc } : {};
  const lanTruoc = Number(ftMap[maMon]) || 0;

  const cuaMon = lichSuBai.filter((b) => {
    if (!b) return false;
    const monBai = b.mon || thongTinChuyenDe(b.chuyen_de)?.mon || 'toan';
    if (monBai !== maMon) return false;
    return (Number(b.luc) || 0) > lanTruoc;
  });

  const bonBai = cuaMon.slice(0, 4);
  if (bonBai.length < 4) return { muc_do_chuyen_de: goc, fast_track: null };
  if (!bonBai.every((b) => b.dung === true && (Number(b.goi_y) || 0) === 0)) {
    return { muc_do_chuyen_de: goc, fast_track: null };
  }
  const soNhanh = bonBai.filter((b) => b.qua_nhanh === true).length;
  if (soNhanh < 3) return { muc_do_chuyen_de: goc, fast_track: null };

  const capSan = cfg ? capSanTheoCauHinh(cfg) : 2;
  const cdCuaMon = TAT_CA_CHUYEN_DE.filter((c) => c.mon === maMon);
  const daNang = [];
  const monInfo = thongTinMon(maMon);
  const lyDo = `Nâng bậc chéo toàn môn ${monInfo.ten}: 4/4 bài gần nhất đúng không gợi ý (${soNhanh}/4 siêu nhanh)`;

  for (const c of cdCuaMon) {
    const cu = goc[c.ma] && typeof goc[c.ma] === 'object' ? goc[c.ma] : null;
    const capHienTai = cu && Number.isInteger(cu.cap) && cu.cap >= 1 && cu.cap <= 4
      ? Math.max(cu.cap, capSan)
      : capKhoiDauTheoCauHinh(cfg && cfg.do_kho, cfg && cfg.san_do_kho);
    if (capHienTai < 3) {
      const capMoi = Math.min(3, capHienTai + 1);
      goc[c.ma] = {
        cap: capMoi,
        gan_nhat: [],
        thay_doi_cap_luc: luc,
        ly_do_cap: `${lyDo} → ${TEN_DO_KHO[CAP_DO_KHO[capMoi]]}`,
      };
      daNang.push({ ma: c.ma, ten: c.ten, tu: CAP_DO_KHO[capHienTai], len: CAP_DO_KHO[capMoi] });
    }
  }

  if (!daNang.length) return { muc_do_chuyen_de: goc, fast_track: null };

  ftMap[maMon] = luc;
  goc._fast_track_luc = ftMap;
  return {
    muc_do_chuyen_de: goc,
    fast_track: {
      mon: maMon,
      ten_mon: monInfo.ten,
      so_chuyen_de: daNang.length,
      chuyen_de_da_nang: daNang,
      ly_do: lyDo,
    },
  };
}

export {
  NGUONG_QUA_NHANH_GIAY,
  NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY,
  CAP_DO_KHO,
  DO_KHO_SANG_CAP,
  TEN_DO_KHO,
  SAN_DO_KHO_HOP_LE,
  DO_KHO_HOP_LE,
  SAN_DO_KHO_MAC_DINH,
  capSanTheoCauHinh,
};

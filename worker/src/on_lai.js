// Hoi lai cau sai: cau het luot ma chua dung, hoac con xem loi giai, duoc hoi lai sau 1, 3, 7 ngay (gio VN).
// Logic thuan; so luu trong cai_dat khoa hoc_on_lai, moi dang bai mot muc nen so khong vuot qua so cau trong kho.

import { ngayVN } from './luat.js';
import { congNgayISO } from './streak.js';

export const MOC_HOI_LAI_NGAY = [1, 3, 7];

const maCau = (c) => `${c.chuyen_de}|${c.dang_bai}`;

export function chuanHoaSoOnLai(v) {
  return { cau: v && typeof v === 'object' && v.cau && typeof v.cau === 'object' ? v.cau : {} };
}

// Chi loc khi doc de hoi: so luu van giu nguyen cau da bi bo khoi kho.
export function chiCauConTrongKho(so, conTrongKho) {
  return { cau: Object.fromEntries(Object.entries(so.cau).filter(([, c]) => conTrongKho(c))) };
}

// Sai lan dau hoac sai lai deu ve moc 1 ngay.
export function ghiCauSai(so, cau, now) {
  const ma = maCau(cau);
  const cu = so.cau[ma];
  so.cau[ma] = {
    mon: cau.mon,
    ten_mon: cau.ten_mon,
    chuyen_de: cau.chuyen_de,
    ten_chuyen_de: cau.ten_chuyen_de,
    dang_bai: cau.dang_bai,
    kieu: cau.kieu,
    do_kho: cau.do_kho,
    hat_giong: Number(cau.hat_giong) || 0,
    de_bai: String(cau.de_bai || '').slice(0, 300),
    tra_loi: String(cau.tra_loi || '').slice(0, 120),
    luc: now,
    so_lan_sai: (Number(cu?.so_lan_sai) || 0) + 1,
    moc: 0,
    hen: congNgayISO(ngayVN(now), MOC_HOI_LAI_NGAY[0]),
    xong_luc: 0,
  };
  return so;
}

// Chi len moc khi cau da den han; dung o moc cuoi thi xong. Tra ve true neu so thay doi.
export function ghiCauDung(so, cau, now) {
  const c = so.cau[maCau(cau)];
  const homNay = ngayVN(now);
  if (!c || !c.hen || c.hen > homNay) return false;
  c.moc += 1;
  if (c.moc >= MOC_HOI_LAI_NGAY.length) {
    c.hen = '';
    c.xong_luc = now;
  } else {
    c.hen = congNgayISO(homNay, MOC_HOI_LAI_NGAY[c.moc]);
  }
  return true;
}

// Cau den han lau nhat trong cac chuyen de duoc phep, hoac null.
export function cauDenHan(so, dsChuyenDe, now) {
  const homNay = ngayVN(now);
  const cd = new Set(dsChuyenDe);
  return Object.values(so.cau)
    .filter((c) => c.hen && c.hen <= homNay && cd.has(c.chuyen_de))
    .sort((a, b) => (a.hen < b.hen ? -1 : a.hen > b.hen ? 1 : a.luc - b.luc))[0] || null;
}

export function dsCauHaySai(so, dsChuyenDe) {
  const cd = new Set(dsChuyenDe);
  return Object.values(so.cau)
    .sort((a, b) => Number(!a.hen) - Number(!b.hen) || b.so_lan_sai - a.so_lan_sai || b.luc - a.luc)
    .map((c) => ({
      mon: c.mon,
      ten_chuyen_de: c.ten_chuyen_de,
      do_kho: c.do_kho,
      de_bai: c.de_bai,
      so_lan_sai: c.so_lan_sai,
      hen: c.hen,
      xong: !c.hen,
      dang_tat: !cd.has(c.chuyen_de),
    }));
}

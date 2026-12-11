// Nhieu gia dinh tren mot server: ma moi, ma gia dinh, khoa may, phien dien thoai, ma ghep QR, PIN.
// Ham thuan (khong dung DB) de kiem duoc bang `npm test`.

// Bo chu khong de nham khi doc/go tay (bo 0/O, 1/I/L).
const CHU_MOI = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const HAN_MOI_MS = 7 * 864e5;
export const TOI_DA_MAY_MOI = 2;
export const HAN_GHEP_MS = 15 * 60e3;
export const PIN_TOI_THIEU = 6;

function ngauNhien(n) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

// "K7Q2-9XPA": 8 ky tu * log2(31) ~ 40 bit.
export function taoMaMoi() {
  const b = ngauNhien(8);
  let s = '';
  for (let i = 0; i < 8; i++) s += CHU_MOI[b[i] % CHU_MOI.length];
  return s.slice(0, 4) + '-' + s.slice(4);
}

// Nguoi dung go thuong/hoa, co/khong gach, co khoang trang => dua ve dang "XXXX-XXXX". Sai khuon => ''.
export function chuanHoaMaMoi(s) {
  const t = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (t.length !== 8 || [...t].some((c) => !CHU_MOI.includes(c))) return '';
  return t.slice(0, 4) + '-' + t.slice(4);
}

export function laMaMoi(s) {
  return chuanHoaMaMoi(s) !== '';
}

// Ma hoc 6 ky tu khong de nham (cho con truy cap rieng /hoc, tach biet PIN cua bo me).
export function taoMaHoc() {
  const b = ngauNhien(6);
  let s = '';
  for (let i = 0; i < 6; i++) s += CHU_MOI[b[i] % CHU_MOI.length];
  return s;
}

export function chuanHoaMaHoc(s) {
  const t = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (t.length !== 6 || [...t].some((c) => !CHU_MOI.includes(c))) return '';
  return t;
}

const hex = (u8) => [...u8].map((b) => b.toString(16).padStart(2, '0')).join('');
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const taoKhoaMay = () => hex(ngauNhien(32));
export const taoPhien = () => b64u(ngauNhien(32));
export const taoMaGhep = () => b64u(ngauNhien(16));
export const taoMaGiaDinh = () => hex(ngauNhien(5));
export const taoIdMay = () => 'm-' + hex(ngauNhien(6));

export async function bam(s) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)))));
}

// workerd gioi han PBKDF2 toi da 100000 vong.
export async function bamPin(pin, muoiHex) {
  const muoi = muoiHex || hex(ngauNhien(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(muoi.match(/../g).map((x) => parseInt(x, 16))), iterations: 100000 },
    key, 256);
  return { bam: hex(new Uint8Array(bits)), muoi };
}

export function pinHopLe(pin) {
  const p = String(pin || '');
  if (!/^\d+$/.test(p)) return 'PIN chỉ gồm chữ số';
  if (p.length < PIN_TOI_THIEU || p.length > 12) return `PIN dài ${PIN_TOI_THIEU}–12 số`;
  if (/^(\d)\1+$/.test(p) || '0123456789012'.includes(p) || '9876543210987'.includes(p)) return 'PIN quá dễ đoán';
  return '';
}

// Ma moi con dung duoc khong. Tra ve '' neu dung duoc, nguoc lai ly do.
export function lyDoMaMoiHong(m, now) {
  if (!m) return 'Mã mời không đúng';
  if (m.thu_hoi) return 'Mã mời đã bị thu hồi';
  if (m.het_han < now) return 'Mã mời đã hết hạn';
  if (m.da_dung >= m.toi_da) return `Mã mời đã dùng đủ ${m.toi_da} máy`;
  return '';
}

// Khoa trong bang cai_dat theo gia dinh (gia dinh 1 giu ten khoa cu de khong phai chuyen du lieu).
export const khoaCaiDat = (gd, k) => (gd === 1 ? k : `${k}@${gd}`);

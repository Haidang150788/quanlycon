// Luat "luc nay co chan khong". BAN SAO cua agent/lich.go — sua mot ben phai sua ben kia.
// Gio Viet Nam = UTC+7 co dinh (khong co gio mua he).

export const LECH_VN_MS = 7 * 3600e3;

export function phutTrongNgayVN(ms) {
  const d = new Date(ms + LECH_VN_MS);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

// "11:30", "11h30", "11h", "7:05" => "11:30"; sai => null
export function chuanHoaGio(s) {
  const m = /^\s*(\d{1,2})\s*[:hH.]\s*(\d{0,2})\s*$/.exec(String(s ?? ''));
  if (!m) return null;
  const h = Number(m[1]);
  const p = m[2] === '' ? 0 : Number(m[2]);
  if (h > 23 || p > 59 || (m[2].length === 1)) return null;
  return String(h).padStart(2, '0') + ':' + String(p).padStart(2, '0');
}
const phut = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

// Phut "den" TINH CA phut do: 11:30–12:59 => duoc choi den het 12:59.
// tu > den => khung qua dem (vd 21:00–01:00).
export function trongKhung(m, khung) {
  const a = phut(khung.tu), b = phut(khung.den);
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
}

export function dangChan(ch, nowMs) {
  if (!ch.bat) return false;
  if (ch.mo_tam_den && ch.mo_tam_den > nowMs) return false;
  const m = phutTrongNgayVN(nowMs);
  return !ch.giai_lao.some((k) => trongKhung(m, k));
}

// "https://Shopee.vn/abc/" => "shopee.vn/abc"; sai => null
export function chuanHoaWeb(s) {
  let w = String(s ?? '').trim().toLowerCase();
  w = w.replace(/^[a-z]+:\/\//, '').replace(/\/+$/, '').replace(/^\*\./, '');
  if (!w) return null;
  const [host, ...duong] = w.split('/');
  if (!/^(?=.{3,253}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(host)) return null;
  const path = duong.join('/');
  if (path && !/^[a-z0-9._~\-/%]+$/.test(path)) return null;
  return path ? host + '/' + path : host;
}

export function chuanHoaCauHinh(v, maHopLe) {
  const ch = {
    bat: v.bat !== false,
    nen_tang: [...new Set((Array.isArray(v.nen_tang) ? v.nen_tang : []).filter((m) => maHopLe.has(m)))],
    web_khac: [],
    giai_lao: [],
    dong_trinh_duyet: v.dong_trinh_duyet !== false,
    khoa_cai: v.khoa_cai !== false,
    chup_phut: [0, 5, 10, 15, 30].includes(Number(v.chup_phut)) ? Number(v.chup_phut) : 10,
    chup_luc: Number(v.chup_luc) || 0,
    mo_tam_den: Number(v.mo_tam_den) || 0,
    khoa_luc: Number(v.khoa_luc) || 0,
    chi_cho_phep: v.chi_cho_phep === true,
    web_cho: [],
  };
  // Che do gio hoc: chi mo trang trong danh sach (09/12/2026). Giu danh sach ca khi tat de bat lai.
  const cho = Array.isArray(v.web_cho) ? v.web_cho : [];
  if (cho.length > 300) return { loi: 'Tối đa 300 trang được phép' };
  for (const w of cho) {
    if (String(w).trim() === '') continue;
    const c = chuanHoaWeb(w);
    if (!c) return { loi: `Trang được phép không hợp lệ: "${w}"` };
    if (!ch.web_cho.includes(c)) ch.web_cho.push(c);
  }
  if (ch.chi_cho_phep && !ch.web_cho.length) return { loi: 'Bật "chỉ mở trang được phép" thì phải có danh sách trang' };
  const webs = Array.isArray(v.web_khac) ? v.web_khac : [];
  if (webs.length > 200) return { loi: 'Tối đa 200 website khác' };
  for (const w of webs) {
    if (String(w).trim() === '') continue;
    const c = chuanHoaWeb(w);
    if (!c) return { loi: `Website không hợp lệ: "${w}"` };
    if (!ch.web_khac.includes(c)) ch.web_khac.push(c);
  }
  const kh = Array.isArray(v.giai_lao) ? v.giai_lao : [];
  for (const k of kh) {
    if (!k || (String(k.tu ?? '').trim() === '' && String(k.den ?? '').trim() === '')) continue;
    const tu = chuanHoaGio(k.tu), den = chuanHoaGio(k.den);
    if (!tu || !den) return { loi: `Giờ giải lao không hợp lệ: "${k.tu ?? ''}" đến "${k.den ?? ''}"` };
    ch.giai_lao.push({ tu, den });
  }
  if (ch.giai_lao.length > 5) return { loi: 'Tối đa 5 khung giải lao' };
  return { cau_hinh: ch };
}

// "Luon cho phep" mot file/ung dung:
//   - Windows: AppData\Local\Zoom\..., AppData\Local\Programs\X\..., ProgramData\X\ => ca thu muc app
//   - macOS: /Users/<u>/Applications/<App>.app/... hoac /Users/<u>/Library/Application Support/<App>/... => ca thu muc app
//   - Con lai (Downloads, Desktop, Temp, /tmp, /Volumes, USB...) => chi cho dung file do (sha256).
export function quyTacTuDuongDan(duongDan, sha256) {
  const goc = String(duongDan || '').trim();
  const gocLower = goc.toLowerCase();
  if (gocLower.startsWith('/users/')) {
    const mMacApp = /^(\/users\/[^/]+\/applications\/[^/]+\.app\/)[^/]/.exec(gocLower);
    if (mMacApp) return { loai: 'thu_muc', gia_tri: mMacApp[1] };
    const mMacSup = /^(\/users\/[^/]+\/library\/application support\/[^/]+\/)[^/]/.exec(gocLower);
    if (mMacSup) return { loai: 'thu_muc', gia_tri: mMacSup[1] };
  }
  const p = gocLower.replace(/\//g, '\\');
  if (!/\\temp\\/.test(p)) {
    let m = /^([a-z]:\\users\\[^\\]+\\appdata\\(?:local|roaming|locallow)\\(?:programs\\)?[^\\]+\\)[^\\]/.exec(p);
    if (!m) m = /^([a-z]:\\programdata\\[^\\]+\\)[^\\]/.exec(p);
    if (m && !/\\appdata\\local\\(?:packages|microsoft)\\$|^[a-z]:\\programdata\\microsoft\\$/.test(m[1])) return { loai: 'thu_muc', gia_tri: m[1] };
  }
  if (!/^[0-9a-f]{64}$/.test(String(sha256 || ''))) return null;
  return { loai: 'hash', gia_tri: sha256 };
}

// Tieu de cua so khop tu khoa nao (chu thuong, chuoi con) => tra tu khoa, khong khop => ''.
// Ban sao: agent/lich.go KhopTieuDe.
export function khopTieuDe(tieuDe, tuKhoa) {
  const t = String(tieuDe || '').toLowerCase();
  if (!t) return '';
  for (const k of tuKhoa || []) if (k && t.includes(k.toLowerCase())) return k;
  return '';
}

// URLAllowlist gui xuong may con (agent >= 1.5.3 chan "*" roi cho rieng danh sach nay). Tat che do => [].
// chrome:// / edge:// (cai dat, tab moi) va file:// (PDF tai tu LMS mo bang trinh duyet) van mo duoc.
export function danhSachCho(ch) {
  if (!ch.chi_cho_phep || !(ch.web_cho || []).length) return [];
  return [...ch.web_cho, 'chrome://*', 'edge://*', 'file://*'];
}

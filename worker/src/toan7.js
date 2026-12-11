// Bo sinh bai tap Toan lop 7 (chuong trinh GDPT 2018) + cham dap an thong minh.
// Thuan JS, zero external deps, chay duoc tren Cloudflare Worker va Node test (ho tro seed xac dinh).
// Dap so 100% do code tinh chinh xac — KHONG bao gio giao AI tinh dap an hay cham diem.

export const CHUYEN_DE_TOAN7 = [
  // Hoc ky 1 (mac dinh BAT — giai doan on thi HK1)
  { ma: 'so_huu_ti', ten: 'Số hữu tỉ & lũy thừa', mo_ta: 'Cộng trừ nhân chia, lũy thừa, tìm x, toán lời văn', hoc_ky: 1, mac_dinh: true },
  { ma: 'so_thuc', ten: 'Số thực, căn bậc hai & |x|', mo_ta: 'Căn bậc hai số học, giá trị tuyệt đối 2 nghiệm, làm tròn', hoc_ky: 1, mac_dinh: true },
  { ma: 'goc_song_song', ten: 'Góc & đường thẳng song song', mo_ta: 'Kề bù, đối đỉnh, tia phân giác, so le trong / đồng vị (có hình)', hoc_ky: 1, mac_dinh: true },
  { ma: 'tam_giac', ten: 'Tam giác & tam giác bằng nhau', mo_ta: 'Tổng 3 góc 180°, góc ngoài, tam giác cân, hai tam giác bằng nhau', hoc_ky: 1, mac_dinh: true },
  { ma: 'thong_ke', ten: 'Biểu đồ & thống kê', mo_ta: 'Đọc biểu đồ quạt tròn, biểu đồ cột, tính phần trăm & số liệu', hoc_ky: 1, mac_dinh: true },
  // Hoc ky 2 (co san de bo me bat dan)
  { ma: 'ti_le', ten: 'Tỉ lệ thức & đại lượng tỉ lệ', mo_ta: 'Tỉ lệ thức, dãy tỉ số bằng nhau, tỉ lệ thuận / nghịch', hoc_ky: 2, mac_dinh: false },
  { ma: 'da_thuc', ten: 'Đa thức một biến', mo_ta: 'Giá trị biểu thức, bậc, hệ số cao nhất, nghiệm đa thức', hoc_ky: 2, mac_dinh: false },
  { ma: 'xac_suat', ten: 'Xác suất biến cố', mo_ta: 'Xúc xắc, rút thẻ, chọn bi màu (phân số / thập phân)', hoc_ky: 2, mac_dinh: false },
  { ma: 'hinh_khoi', ten: 'Hình khối trong thực tiễn', mo_ta: 'Hình hộp chữ nhật, lập phương, lăng trụ đứng tam giác', hoc_ky: 2, mac_dinh: false },
];

export const MA_CHUYEN_DE_HOP_LE = new Set(CHUYEN_DE_TOAN7.map((c) => c.ma));
export const CHUYEN_DE_MAC_DINH = CHUYEN_DE_TOAN7.filter((c) => c.mac_dinh).map((c) => c.ma);

export const HOC_CAU_HINH_MAC_DINH = {
  bat: true,
  ma_hoc: '',
  chuyen_de: [...CHUYEN_DE_MAC_DINH],
  do_kho: 'hon_hop', // 'co_ban' | 'van_dung' | 'hon_hop'
  thuong_khong_goi_y: 120, // +2 phut
  thuong_goi_y_1: 60,      // +1 phut
  thuong_goi_y_2: 30,      // +0.5 phut
  tran_ngay_giay: 1200,    // +20 phut/ngay
  bat_ai: true,
  bat_buoc_khoa_lam_bai: true, // bat buoc khoa toan bo web khac (chong dung AI) moi cho lay de & cham thuong
};

export function chuanHoaHocCauHinh(v, cu = null) {
  const goc = cu && typeof cu === 'object' ? { ...HOC_CAU_HINH_MAC_DINH, ...cu } : { ...HOC_CAU_HINH_MAC_DINH };
  const s = v && typeof v === 'object' ? v : {};

  const bat = s.bat !== undefined ? s.bat === true : goc.bat === true;
  const cdIn = s.chuyen_de !== undefined ? s.chuyen_de : goc.chuyen_de;
  const chuyen_de = [...new Set((Array.isArray(cdIn) ? cdIn : []).filter((m) => MA_CHUYEN_DE_HOP_LE.has(m)))];
  if (!chuyen_de.length) return { loi: 'Cần chọn ít nhất 1 chuyên đề Toán 7' };

  const dk = s.do_kho !== undefined ? String(s.do_kho) : goc.do_kho;
  if (!['co_ban', 'van_dung', 'hon_hop'].includes(dk)) return { loi: 'Độ khó không hợp lệ' };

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
  const ma_hoc = typeof goc.ma_hoc === 'string' ? goc.ma_hoc : '';

  return {
    cau_hinh: {
      bat,
      ma_hoc,
      chuyen_de,
      do_kho: dk,
      thuong_khong_goi_y: t0,
      thuong_goi_y_1: t1,
      thuong_goi_y_2: t2,
      tran_ngay_giay: tran,
      bat_ai,
      bat_buoc_khoa_lam_bai,
    },
  };
}

// ---------- PRNG xac dinh (Mulberry32) ----------
export function taoRng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ngauNhienMacDinh = () => {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
};
const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const chon = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// ---------- So hoc huu ti chinh xac ----------
function gcdNum(a, b) {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y) { const t = x % y; x = y; y = t; }
  return x || 1;
}
function ps(n, d = 1) {
  if (d === 0) throw new Error('Mau so bang 0');
  if (d < 0) { n = -n; d = -d; }
  const g = gcdNum(n, d);
  return { n: n / g, d: d / g };
}
const congPS = (a, b) => ps(a.n * b.d + b.n * a.d, a.d * b.d);
const truPS = (a, b) => ps(a.n * b.d - b.n * a.d, a.d * b.d);
const nhanPS = (a, b) => ps(a.n * b.n, a.d * b.d);
const chiaPS = (a, b) => ps(a.n * b.d, a.d * b.n);
const fmtPS = (f) => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);
const fmtPSNgoac = (f) => (f.n < 0 || f.d !== 1 ? `(${fmtPS(f)})` : fmtPS(f));
const fmtSoAm = (n) => (n < 0 ? `(${n})` : String(n));
const fmtVN = (num) => String(num).replace('.', ',');

// ---------- BigInt rational parser cho chamDapAn ----------
function gcdBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) { const t = x % y; x = y; y = t; }
  return x === 0n ? 1n : x;
}
function rutGonBig(n, d) {
  if (d === 0n) return null;
  if (d < 0n) { n = -n; d = -d; }
  const g = gcdBig(n, d);
  return { n: n / g, d: d / g };
}
function parseSoDon(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return null;
  s = s.replace(/[\u2212\u2013\u2014]/g, '-');
  // Bo tien to bien so nhu "x =", "y =", "A =", "góc C ="
  s = s.replace(/^[a-zA-ZÀ-ỹ∠\s]+\s*=\s*/, '').trim();
  // Bo ngoac bao ngoai neu co
  while (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1).trim();
  s = s.replace(/\s+/g, '');
  if (!s) return null;

  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const a = parseThapPhanBig(parts[0]);
    const b = parseThapPhanBig(parts[1]);
    if (!a || !b || b.n === 0n) return null;
    return rutGonBig(a.n * b.d, a.d * b.n);
  }
  return parseThapPhanBig(s);
}
function parseThapPhanBig(s) {
  const norm = s.replace(',', '.');
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(norm)) return null;
  const neg = norm.startsWith('-');
  const body = norm.replace(/^[+-]/, '');
  const [intPart, decPart = ''] = body.split('.');
  const digits = (intPart || '0') + decPart;
  const scale = 10n ** BigInt(decPart.length);
  const val = BigInt(digits);
  return rutGonBig(neg ? -val : val, scale);
}

function boDonVi(raw, kieu) {
  let s = String(raw ?? '').trim();
  if (kieu === 'goc') {
    s = s.replace(/\s*(°|độ|do)\s*$/i, '').trim();
  } else if (kieu === 'phan_tram') {
    s = s.replace(/\s*(%|phần trăm|phan tram)\s*$/i, '').trim();
  } else {
    // Bo don vi pho bien neu con go kem (vd "170 nghìn đồng", "24 cm", "12 cm²")
    s = s.replace(/\s*(cm[²³23]?|dm[²³23]?|m[²³23]?|mm|km|lít|lit|học sinh|hs|nghìn đồng|đồng|người|ngày|giờ|phút|quả|quyển|cây|°|%)\s*$/i, '').trim();
  }
  return s;
}

function tachTapSo(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return [];
  s = s.replace(/[\u2212\u2013\u2014]/g, '-');
  s = s.replace(/^[\{\[\(]\s*/, '').replace(/\s*[\}\]\)]$/, '').trim();
  // Uu tien tach theo ";", "hoặc", "và", "hay", "or", "and"
  if (/[;]|\s+(?:hoặc|hoac|và|va|hay|or|and)\s+/i.test(s)) {
    return s.split(/\s*;\s*|\s+(?:hoặc|hoac|và|va|hay|or|and)\s+/i).map((x) => x.trim()).filter(Boolean);
  }
  // Tach theo dau phay co khoang trang (vd "-1, 5")
  if (/,\s+/.test(s)) {
    return s.split(/,\s+/).map((x) => x.trim()).filter(Boolean);
  }
  // Truong hop khong co khoang trang nhung co nhieu hon 1 dau phay, hoac dang "5,-1"
  if (s.split(',').length > 2 || /,\s*-/.test(s)) {
    return s.split(',').map((x) => x.trim()).filter(Boolean);
  }
  return [s];
}

export function chamDapAn(traLoi, dapAn, kieuDapAn = 'so') {
  const kieu = kieuDapAn || 'so';
  const raw = String(traLoi ?? '').trim();
  if (!raw) return { dung: false, hop_le: false, ly_do: 'Con chưa nhập đáp số' };

  if (kieu === 'tap_so') {
    const mucTieu = String(dapAn).split(';').map((x) => parseSoDon(x)).filter(Boolean);
    let cacPhan = tachTapSo(raw);
    // Neu chi ra 1 phan co dau phay va muc tieu la 2 so nguyen (vd con go "-1,5" thay vi "-1; 5")
    if (cacPhan.length === 1 && raw.includes(',') && mucTieu.every((m) => m.d === 1n)) {
      const thu = raw.split(',').map((x) => x.trim()).filter(Boolean);
      const daParse = thu.map(parseSoDon);
      if (daParse.length === mucTieu.length && daParse.every(Boolean)) {
        const khopThu = soSanhTap(daParse, mucTieu);
        if (khopThu) return { dung: true, hop_le: true, gia_tri: daParse };
      }
    }
    const daParse = cacPhan.map((p) => parseSoDon(boDonVi(p, 'so')));
    if (!daParse.length || daParse.some((x) => !x)) {
      return { dung: false, hop_le: false, ly_do: 'Hãy nhập các nghiệm cách nhau bằng dấu chấm phẩy, ví dụ: 5; -1' };
    }
    return { dung: soSanhTap(daParse, mucTieu), hop_le: true, gia_tri: daParse };
  }

  const sach = boDonVi(raw, kieu);
  const valCon = parseSoDon(sach);
  const valDung = parseSoDon(boDonVi(String(dapAn), kieu));
  if (!valCon) {
    return { dung: false, hop_le: false, ly_do: 'Đáp số cần là số nguyên, phân số (vd: -3/4) hoặc số thập phân (vd: 1,5)' };
  }
  if (!valDung) return { dung: false, hop_le: true };
  return { dung: valCon.n === valDung.n && valCon.d === valDung.d, hop_le: true, gia_tri: valCon };
}

function soSanhTap(a, b) {
  const key = (r) => `${r.n}/${r.d}`;
  const setA = new Set(a.map(key));
  const setB = new Set(b.map(key));
  if (setA.size !== setB.size) return false;
  for (const k of setB) if (!setA.has(k)) return false;
  return true;
}

// ---------- SVG minh hoa hinh hoc & bieu do ----------
const deg2rad = (deg) => (deg * Math.PI) / 180;
const r1 = (x) => Math.round(x * 10) / 10;

function svgGocKeBu(gocA, hoiTrai) {
  const cx = 160, cy = 128, L = 115;
  const rad = deg2rad(180 - gocA);
  const tx = r1(cx + L * Math.cos(rad));
  const ty = r1(cy - L * Math.sin(rad));
  const rArc = 34;
  const ax = r1(cx + rArc * Math.cos(rad));
  const ay = r1(cy - rArc * Math.sin(rad));
  const midL = deg2rad(180 - gocA / 2);
  const midR = deg2rad((180 - gocA) / 2);
  const lblL = hoiTrai ? '?' : `${gocA}°`;
  const lblR = hoiTrai ? `${180 - gocA}°` : '?';
  return `<svg viewBox="0 0 320 165" width="320" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai góc kề bù">
    <rect width="320" height="165" rx="12" fill="#f8fafc"/>
    <line x1="25" y1="${cy}" x2="295" y2="${cy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="#2563eb" stroke-width="2.5"/>
    <path d="M ${cx - rArc} ${cy} A ${rArc} ${rArc} 0 0 1 ${ax} ${ay}" fill="none" stroke="${hoiTrai ? '#ea580c' : '#2563eb'}" stroke-width="2"/>
    <path d="M ${ax} ${ay} A ${rArc} ${rArc} 0 0 1 ${cx + rArc} ${cy}" fill="none" stroke="${hoiTrai ? '#2563eb' : '#ea580c'}" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#1e293b"/>
    <text x="20" y="${cy + 18}" font-size="13" font-weight="700" fill="#334155">x</text>
    <text x="292" y="${cy + 18}" font-size="13" font-weight="700" fill="#334155">y</text>
    <text x="${cx - 5}" y="${cy + 20}" font-size="13" font-weight="700" fill="#1e293b">O</text>
    <text x="${r1(tx + 6)}" y="${r1(ty - 4)}" font-size="13" font-weight="700" fill="#2563eb">z</text>
    <text x="${r1(cx + 54 * Math.cos(midL))}" y="${r1(cy - 54 * Math.sin(midL))}" text-anchor="middle" font-size="14" font-weight="700" fill="${hoiTrai ? '#ea580c' : '#1d4ed8'}">${lblL}</text>
    <text x="${r1(cx + 54 * Math.cos(midR))}" y="${r1(cy - 54 * Math.sin(midR))}" text-anchor="middle" font-size="14" font-weight="700" fill="${hoiTrai ? '#1d4ed8' : '#ea580c'}">${lblR}</text>
  </svg>`;
}

function svgGocDoiDinh(gocA, laKeBu) {
  const cx = 160, cy = 85, L = 110;
  const aDraw = Math.max(32, Math.min(72, gocA <= 90 ? gocA : 180 - gocA));
  const rad = deg2rad(aDraw);
  const x1 = r1(cx + L * Math.cos(rad)), y1 = r1(cy - L * Math.sin(rad));
  const x2 = r1(cx - L * Math.cos(rad)), y2 = r1(cy + L * Math.sin(rad));
  const lblTopRight = `${gocA}°`;
  const lblAsk = '?';
  const askX = laKeBu ? cx - 44 : cx - 56;
  const askY = laKeBu ? cy - 26 : cy + 22;
  return `<svg viewBox="0 0 320 170" width="320" height="170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai đường thẳng cắt nhau">
    <rect width="320" height="170" rx="12" fill="#f8fafc"/>
    <line x1="35" y1="${cy}" x2="285" y2="${cy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${x2}" y1="${y2}" x2="${x1}" y2="${y1}" stroke="#2563eb" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#1e293b"/>
    <text x="${cx + 8}" y="${cy + 18}" font-size="13" font-weight="700" fill="#1e293b">O</text>
    <text x="278" y="${cy - 8}" font-size="12" font-weight="700" fill="#334155">x</text>
    <text x="34" y="${cy - 8}" font-size="12" font-weight="700" fill="#334155">x'</text>
    <text x="${r1(x1 + 4)}" y="${r1(y1 + 4)}" font-size="12" font-weight="700" fill="#2563eb">y</text>
    <text x="${r1(x2 - 14)}" y="${r1(y2 + 4)}" font-size="12" font-weight="700" fill="#2563eb">y'</text>
    <text x="${cx + 52}" y="${cy - 14}" font-size="14" font-weight="700" fill="#1d4ed8">${lblTopRight}</text>
    <text x="${askX}" y="${askY}" font-size="15" font-weight="700" fill="#ea580c">${lblAsk}</text>
  </svg>`;
}

function svgTiaPhanGiac(gocTong, bietCon) {
  const ox = 60, oy = 138, L = 170;
  const drawTong = Math.max(46, Math.min(110, gocTong));
  const rFull = deg2rad(drawTong);
  const rHalf = deg2rad(drawTong / 2);
  const yx = r1(ox + L * Math.cos(rFull)), yy = r1(oy - L * Math.sin(rFull));
  const zx = r1(ox + L * Math.cos(rHalf)), zy = r1(oy - L * Math.sin(rHalf));
  const lbl = bietCon ? `∠xOz = ${gocTong / 2}°` : `∠xOy = ${gocTong}°`;
  const ask = bietCon ? '∠xOy = ?' : '∠xOz = ?';
  return `<svg viewBox="0 0 320 170" width="320" height="170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình tia phân giác của một góc">
    <rect width="320" height="170" rx="12" fill="#f8fafc"/>
    <line x1="${ox}" y1="${oy}" x2="${ox + L + 20}" y2="${oy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${ox}" y1="${oy}" x2="${yx}" y2="${yy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${ox}" y1="${oy}" x2="${zx}" y2="${zy}" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="6,4"/>
    <circle cx="${ox}" cy="${oy}" r="3.5" fill="#1e293b"/>
    <text x="${ox - 16}" y="${oy + 5}" font-size="13" font-weight="700" fill="#1e293b">O</text>
    <text x="${ox + L + 24}" y="${oy + 5}" font-size="13" font-weight="700" fill="#1e293b">x</text>
    <text x="${r1(yx + 4)}" y="${r1(yy - 4)}" font-size="13" font-weight="700" fill="#1e293b">y</text>
    <text x="${r1(zx + 6)}" y="${r1(zy - 2)}" font-size="13" font-weight="700" fill="#ea580c">z (phân giác)</text>
    <text x="195" y="42" font-size="13" font-weight="700" fill="#1d4ed8">${lbl}</text>
    <text x="195" y="64" font-size="14" font-weight="700" fill="#ea580c">${ask}</text>
  </svg>`;
}

function svgHaiDuongSongSong(gocBiet, kieu) {
  // a // b, cat tuyen c cat a tai A(140, 52), cat b tai B(180, 128)
  const y1 = 52, y2 = 128;
  const ax = 142, bx = 182;
  const lblAsk = '?';
  let askX = bx - 32, askY = y2 - 12; // so le trong
  let tag = 'so le trong';
  if (kieu === 'dong_vi') { askX = bx + 20; askY = y2 - 12; tag = 'đồng vị'; }
  if (kieu === 'trong_cung_phia') { askX = bx + 20; askY = y2 - 12; tag = 'trong cùng phía'; }
  const bX = kieu === 'so_le_trong' ? ax + 20 : (kieu === 'dong_vi' ? ax + 20 : ax + 20);
  const bY = kieu === 'so_le_trong' ? y1 + 19 : (kieu === 'dong_vi' ? y1 - 10 : y1 + 19);
  return `<svg viewBox="0 0 320 180" width="320" height="180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai đường thẳng song song">
    <rect width="320" height="180" rx="12" fill="#f8fafc"/>
    <line x1="25" y1="${y1}" x2="295" y2="${y1}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="25" y1="${y2}" x2="295" y2="${y2}" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 65 ${y1 - 5} L 73 ${y1} L 65 ${y1 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 65 ${y2 - 5} L 73 ${y2} L 65 ${y2 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <line x1="118" y1="12" x2="206" y2="168" stroke="#2563eb" stroke-width="2.5"/>
    <text x="28" y="${y1 - 8}" font-size="13" font-weight="700" fill="#1e293b">a</text>
    <text x="28" y="${y2 - 8}" font-size="13" font-weight="700" fill="#1e293b">b (a // b)</text>
    <text x="208" y="164" font-size="13" font-weight="700" fill="#2563eb">c</text>
    <text x="${ax - 18}" y="${y1 - 8}" font-size="12" font-weight="700" fill="#334155">A</text>
    <text x="${bx - 18}" y="${y2 + 18}" font-size="12" font-weight="700" fill="#334155">B</text>
    <text x="${bX}" y="${bY}" font-size="14" font-weight="700" fill="#1d4ed8">${gocBiet}°</text>
    <text x="${askX}" y="${askY}" font-size="15" font-weight="700" fill="#ea580c">${lblAsk}</text>
    <text x="225" y="24" font-size="11" fill="#64748b">(${tag})</text>
  </svg>`;
}

function svgTamGiac({ lblA, lblB, lblC, vuongA = false, canA = false, gocNgoaiC = '' }) {
  const ax = vuongA ? 62 : 145, ay = 30;
  const bx = 62, by = 142;
  const cx = 232, cy = 142;
  let extra = '';
  if (vuongA) {
    extra += `<polyline points="${bx},${by - 14} ${bx + 14},${by - 14} ${bx + 14},${by}" fill="none" stroke="#16a34a" stroke-width="2"/>`;
  }
  if (canA) {
    const m1x = (ax + bx) / 2, m1y = (ay + by) / 2;
    const m2x = (ax + cx) / 2, m2y = (ay + cy) / 2;
    extra += `<line x1="${r1(m1x - 5)}" y1="${r1(m1y - 3)}" x2="${r1(m1x + 5)}" y2="${r1(m1y + 3)}" stroke="#16a34a" stroke-width="2.2"/>`;
    extra += `<line x1="${r1(m2x - 5)}" y1="${r1(m2y + 3)}" x2="${r1(m2x + 5)}" y2="${r1(m2y - 3)}" stroke="#16a34a" stroke-width="2.2"/>`;
  }
  if (gocNgoaiC) {
    extra += `<line x1="${cx}" y1="${cy}" x2="305" y2="${cy}" stroke="#2563eb" stroke-width="2.2"/>`;
    extra += `<text x="296" y="${cy + 16}" font-size="12" font-weight="700" fill="#2563eb">x</text>`;
    extra += `<text x="${cx + 26}" y="${cy - 10}" font-size="14" font-weight="700" fill="${gocNgoaiC === '?' ? '#ea580c' : '#1d4ed8'}">${gocNgoaiC}</text>`;
  }
  return `<svg viewBox="0 0 320 175" width="320" height="175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình tam giác ABC">
    <rect width="320" height="175" rx="12" fill="#f8fafc"/>
    <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
    ${extra}
    <text x="${ax - 4}" y="${ay - 8}" font-size="13" font-weight="700" fill="#1e293b">A</text>
    <text x="${bx - 14}" y="${by + 16}" font-size="13" font-weight="700" fill="#1e293b">B</text>
    <text x="${cx - 2}" y="${cy + 16}" font-size="13" font-weight="700" fill="#1e293b">C</text>
    <text x="${ax + (vuongA ? 14 : -10)}" y="${ay + 24}" font-size="13" font-weight="700" fill="${lblA === '?' ? '#ea580c' : '#1d4ed8'}">${lblA}</text>
    <text x="${bx + 18}" y="${by - 10}" font-size="13" font-weight="700" fill="${lblB === '?' ? '#ea580c' : '#1d4ed8'}">${lblB}</text>
    <text x="${cx - 42}" y="${cy - 10}" font-size="13" font-weight="700" fill="${lblC === '?' ? '#ea580c' : '#1d4ed8'}">${lblC}</text>
  </svg>`;
}

function svgHaiTamGiac(gA, gB, askF) {
  return `<svg viewBox="0 0 340 155" width="340" height="155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai tam giác bằng nhau">
    <rect width="340" height="155" rx="12" fill="#f8fafc"/>
    <polygon points="68,26 24,128 142,128" fill="#eff6ff" stroke="#1e293b" stroke-width="2.2"/>
    <text x="64" y="20" font-size="12" font-weight="700">A</text>
    <text x="12" y="140" font-size="12" font-weight="700">B</text>
    <text x="142" y="140" font-size="12" font-weight="700">C</text>
    <text x="58" y="54" font-size="12" font-weight="700" fill="#1d4ed8">${gA}°</text>
    <text x="38" y="120" font-size="12" font-weight="700" fill="#1d4ed8">${gB}°</text>
    <text x="162" y="84" font-size="16" font-weight="800" fill="#16a34a">=</text>
    <polygon points="242,26 198,128 316,128" fill="#fefce8" stroke="#1e293b" stroke-width="2.2"/>
    <text x="238" y="20" font-size="12" font-weight="700">D</text>
    <text x="186" y="140" font-size="12" font-weight="700">E</text>
    <text x="316" y="140" font-size="12" font-weight="700">F</text>
    <text x="282" y="120" font-size="14" font-weight="700" fill="#ea580c">${askF}</text>
  </svg>`;
}

function svgBieuDoQuatTron(muc) {
  const cx = 92, cy = 88, R = 68;
  const mau = ['#3b82f6', '#f59e0b', '#10b981', '#ec4899'];
  let goc = -90;
  let paths = '';
  let legend = '';
  muc.forEach((m, idx) => {
    const sweep = (m.pct / 100) * 360;
    const rad1 = deg2rad(goc);
    const rad2 = deg2rad(goc + sweep);
    const x1 = r1(cx + R * Math.cos(rad1)), y1 = r1(cy + R * Math.sin(rad1));
    const x2 = r1(cx + R * Math.cos(rad2)), y2 = r1(cy + R * Math.sin(rad2));
    const large = sweep > 180 ? 1 : 0;
    const col = mau[idx % mau.length];
    paths += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    const mid = deg2rad(goc + sweep / 2);
    const lx = r1(cx + R * 0.62 * Math.cos(mid));
    const ly = r1(cy + R * 0.62 * Math.sin(mid) + 4);
    paths += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${m.an ? '?' : m.pct + '%'}</text>`;
    const lyLeg = 42 + idx * 30;
    legend += `<rect x="182" y="${lyLeg - 11}" width="12" height="12" rx="3" fill="${col}"/>`;
    legend += `<text x="200" y="${lyLeg}" font-size="12" font-weight="600" fill="#1e293b">${m.ten}: ${m.an ? '?' : m.pct + '%'}</text>`;
    goc += sweep;
  });
  return `<svg viewBox="0 0 340 176" width="340" height="176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ hình quạt tròn">
    <rect width="340" height="176" rx="12" fill="#f8fafc"/>
    ${paths}${legend}
  </svg>`;
}

function svgBieuDoCot(muc, donVi = '') {
  const maxV = Math.max(...muc.map((m) => m.gt), 10);
  const mau = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
  let bars = '';
  muc.forEach((m, idx) => {
    const h = Math.round((m.gt / maxV) * 95);
    const x = 44 + idx * 70;
    const y = 132 - h;
    bars += `<rect x="${x}" y="${y}" width="42" height="${h}" rx="5" fill="${mau[idx % mau.length]}"/>`;
    bars += `<text x="${x + 21}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">${m.gt}</text>`;
    bars += `<text x="${x + 21}" y="150" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${m.ten}</text>`;
  });
  return `<svg viewBox="0 0 340 168" width="340" height="168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ cột">
    <rect width="340" height="168" rx="12" fill="#f8fafc"/>
    <line x1="32" y1="22" x2="32" y2="132" stroke="#64748b" stroke-width="1.8"/>
    <line x1="32" y1="132" x2="322" y2="132" stroke="#64748b" stroke-width="1.8"/>
    <text x="38" y="18" font-size="10" fill="#64748b">${donVi}</text>
    ${bars}
  </svg>`;
}

function svgHinhHop(a, b, c) {
  return `<svg viewBox="0 0 300 165" width="300" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hộp chữ nhật">
    <rect width="300" height="165" rx="12" fill="#f8fafc"/>
    <polygon points="68,62 198,62 238,32 108,32" fill="#dbeafe" stroke="#1e293b" stroke-width="2"/>
    <rect x="68" y="62" width="130" height="72" fill="#eff6ff" stroke="#1e293b" stroke-width="2"/>
    <polygon points="198,62 238,32 238,104 198,134" fill="#bfdbfe" stroke="#1e293b" stroke-width="2"/>
    <line x1="108" y1="32" x2="108" y2="104" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="68" y1="134" x2="108" y2="104" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="108" y1="104" x2="238" y2="104" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <text x="132" y="152" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">${a} cm</text>
    <text x="242" y="128" font-size="13" font-weight="700" fill="#1d4ed8">${b} cm</text>
    <text x="32" y="102" font-size="13" font-weight="700" fill="#ea580c">${c} cm</text>
  </svg>`;
}

function svgLangTruTamGiac(a, b, c, h) {
  return `<svg viewBox="0 0 300 165" width="300" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình lăng trụ đứng tam giác vuông">
    <rect width="300" height="165" rx="12" fill="#f8fafc"/>
    <polygon points="75,52 175,52 115,24" fill="#dbeafe" stroke="#1e293b" stroke-width="2"/>
    <polygon points="75,52 175,52 175,134 75,134" fill="#eff6ff" stroke="#1e293b" stroke-width="2"/>
    <line x1="115" y1="24" x2="115" y2="106" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="75" y1="134" x2="115" y2="106" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="115" y1="106" x2="175" y2="134" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <text x="72" y="34" font-size="12" font-weight="700" fill="#1d4ed8">${a} cm</text>
    <text x="152" y="34" font-size="12" font-weight="700" fill="#1d4ed8">${b} cm</text>
    <text x="125" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">${c} cm</text>
    <text x="190" y="96" font-size="13" font-weight="700" fill="#ea580c">h = ${h} cm</text>
    <text x="190" y="116" font-size="11" fill="#64748b">(đáy vuông: ${a} và ${b})</text>
  </svg>`;
}

// ---------- Cac mau bai tap theo tung chuyen de ----------
const MAU_BAI = {
  so_huu_ti: [
    {
      id: 'sht_cong_tru_ps', do_kho: 'co_ban',
      sinh(rng) {
        const d1 = chon(rng, [2, 3, 4, 5, 6]);
        const d2 = chon(rng, [3, 4, 5, 6, 8].filter((x) => x !== d1));
        const n1 = chon(rng, [-5, -3, -1, 1, 2, 3, 5]);
        const n2 = chon(rng, [-5, -3, -2, 1, 2, 3, 5]);
        const f1 = ps(n1, d1), f2 = ps(n2, d2);
        const laCong = rng() < 0.5;
        const kq = laCong ? congPS(f1, f2) : truPS(f1, f2);
        const dau = laCong ? '+' : '−';
        const bcnn = (f1.d * f2.d) / gcdNum(f1.d, f2.d);
        const m1 = bcnn / f1.d, m2 = bcnn / f2.d;
        return {
          de_bai: `Tính giá trị biểu thức (rút gọn kết quả về phân số tối giản):\n${fmtPS(f1)} ${dau} ${fmtPSNgoac(f2)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Quy đồng mẫu hai phân số ${fmtPS(f1)} và ${fmtPS(f2)} với mẫu số chung nhỏ nhất là ${bcnn}.`,
          goi_y_2: `Ta có ${fmtPS(f1)} = ${f1.n * m1}/${bcnn} và ${fmtPS(f2)} = ${f2.n * m2}/${bcnn}. Bây giờ chỉ cần lấy tử số ${f1.n * m1} ${dau} ${fmtSoAm(f2.n * m2)} trên mẫu chung ${bcnn}, rồi rút gọn!`,
          loi_giai: `Quy đồng mẫu chung ${bcnn}:\n${fmtPS(f1)} ${dau} ${fmtPSNgoac(f2)} = ${f1.n * m1}/${bcnn} ${dau} ${fmtSoAm(f2.n * m2)}/${bcnn} = ${(laCong ? f1.n * m1 + f2.n * m2 : f1.n * m1 - f2.n * m2)}/${bcnn} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_nhan_chia_ps', do_kho: 'co_ban',
      sinh(rng) {
        const f1 = ps(chon(rng, [-7, -5, -3, -2, 2, 3, 4, 5]), chon(rng, [3, 4, 5, 6, 8]));
        const f2 = ps(chon(rng, [-5, -4, -3, -2, 2, 3, 5]), chon(rng, [2, 3, 4, 5, 6]));
        const laNhan = rng() < 0.5;
        const kq = laNhan ? nhanPS(f1, f2) : chiaPS(f1, f2);
        const dau = laNhan ? '·' : ':';
        const nghichDao = ps(f2.d, f2.n);
        return {
          de_bai: `Tính kết quả (dạng phân số tối giản hoặc số nguyên):\n${fmtPS(f1)} ${dau} ${fmtPSNgoac(f2)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: laNhan
            ? 'Nhân hai phân số: lấy tử nhân tử, mẫu nhân mẫu; nhớ quy tắc dấu: âm nhân âm ra dương, trái dấu ra âm.'
            : `Chia cho phân số ${fmtPS(f2)} chính là nhân với phân số nghịch đảo ${fmtPS(nghichDao)}.`,
          goi_y_2: laNhan
            ? `Tử mới = ${f1.n} · ${fmtSoAm(f2.n)}, mẫu mới = ${f1.d} · ${f2.d}. Tính rồi rút gọn phân số.`
            : `Viết thành ${fmtPS(f1)} · ${fmtPSNgoac(nghichDao)}, rồi nhân tử với tử, mẫu với mẫu và rút gọn.`,
          loi_giai: laNhan
            ? `${fmtPS(f1)} · ${fmtPSNgoac(f2)} = (${f1.n} · ${f2.n}) / (${f1.d} · ${f2.d}) = ${f1.n * f2.n}/${f1.d * f2.d} = ${fmtPS(kq)}.`
            : `${fmtPS(f1)} : ${fmtPSNgoac(f2)} = ${fmtPS(f1)} · ${fmtPSNgoac(nghichDao)} = ${f1.n * nghichDao.n}/${f1.d * nghichDao.d} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_luy_thua', do_kho: 'co_ban',
      sinh(rng) {
        const coSo = chon(rng, [-3, -2, 2, 3, 5]);
        const kieu = rng() < 0.5 ? 'chia' : 'nhan';
        let m, n, hieu, kq;
        if (kieu === 'chia') {
          n = randInt(rng, 2, 5);
          hieu = randInt(rng, 1, 3);
          m = n + hieu;
          kq = Math.pow(coSo, hieu);
        } else {
          m = randInt(rng, 1, 2);
          n = randInt(rng, 1, 2);
          hieu = m + n;
          kq = Math.pow(coSo, hieu);
        }
        const csStr = coSo < 0 ? `(${coSo})` : String(coSo);
        const dau = kieu === 'chia' ? ':' : '·';
        return {
          de_bai: `Tính giá trị của biểu thức lũy thừa:\n${csStr}^${m} ${dau} ${csStr}^${n}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: kieu === 'chia'
            ? 'Chia hai lũy thừa cùng cơ số: giữ nguyên cơ số và lấy hai số mũ trừ nhau (a^m : a^n = a^(m − n)).'
            : 'Nhân hai lũy thừa cùng cơ số: giữ nguyên cơ số và cộng hai số mũ (a^m · a^n = a^(m + n)).',
          goi_y_2: `Biểu thức rút gọn thành ${csStr}^${hieu}. Hãy tính ${csStr} nhân với chính nó ${hieu} lần (chú ý dấu nếu cơ số âm).`,
          loi_giai: `${csStr}^${m} ${dau} ${csStr}^${n} = ${csStr}^(${m} ${kieu === 'chia' ? '−' : '+'} ${n}) = ${csStr}^${hieu} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_tim_x_cb', do_kho: 'co_ban',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4, 5, -2, -3]);
        const xVal = randInt(rng, -6, 8);
        const b = randInt(rng, -12, 12) || 5;
        const c = a * xVal + b;
        const bStr = b > 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        return {
          de_bai: `Tìm x biết:\n${a}x ${bStr} = ${c}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(xVal), dap_an_hien_thi: String(xVal),
          goi_y_1: `Áp dụng quy tắc chuyển vế: chuyển ${bStr} sang vế phải và nhớ đổi dấu.`,
          goi_y_2: `Ta được ${a}x = ${c} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`} = ${c - b}. Bước cuối chia cả hai vế cho ${a}.`,
          loi_giai: `${a}x ${bStr} = ${c}\n⇒ ${a}x = ${c - b}\n⇒ x = ${c - b} : ${fmtSoAm(a)} = ${xVal}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_bieu_thuc_hh', do_kho: 'van_dung',
      sinh(rng) {
        const chung = ps(chon(rng, [-3, -2, 2, 3, 5]), chon(rng, [4, 5, 6, 7]));
        const d = chon(rng, [3, 4, 5]);
        const b1 = randInt(rng, 1, d - 1);
        const b2 = d - b1; // tong = 1 de tinh nhanh bang tinh chat phan phoi!
        const cong = ps(chon(rng, [-3, -1, 1, 2, 3]), chung.d);
        const kq = congPS(chung, cong);
        return {
          de_bai: `Tính hợp lý giá trị biểu thức:\n${fmtPS(chung)} · ${b1}/${d} + ${fmtPS(chung)} · ${b2}/${d} + ${fmtPSNgoac(cong)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Quan sát hai tích đầu có chung thừa số ${fmtPS(chung)}. Áp dụng tính chất phân phối để đặt thừa số chung ra ngoài!`,
          goi_y_2: `Ta có ${fmtPS(chung)} · (${b1}/${d} + ${b2}/${d}) + ${fmtPSNgoac(cong)}. Tổng trong ngoặc bằng 1, nên chỉ cần tính ${fmtPS(chung)} + ${fmtPSNgoac(cong)}.`,
          loi_giai: `Đặt ${fmtPS(chung)} làm thừa số chung:\n= ${fmtPS(chung)} · (${b1}/${d} + ${b2}/${d}) + ${fmtPSNgoac(cong)}\n= ${fmtPS(chung)} · 1 + ${fmtPSNgoac(cong)} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_tim_x_vd', do_kho: 'van_dung',
      sinh(rng) {
        const a = ps(chon(rng, [2, 3, 4, 5]), chon(rng, [3, 4, 5]));
        const x = ps(chon(rng, [-5, -3, -2, 2, 3, 5]), chon(rng, [2, 3, 4]));
        const b = ps(chon(rng, [-3, -1, 1, 2, 3]), chon(rng, [2, 3, 4]));
        const c = congPS(nhanPS(a, x), b);
        const vp = truPS(c, b);
        return {
          de_bai: `Tìm x (dạng phân số tối giản hoặc số nguyên):\n${fmtPS(a)} · x + ${fmtPSNgoac(b)} = ${fmtPS(c)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(x), dap_an_hien_thi: fmtPS(x),
          goi_y_1: `Chuyển ${fmtPSNgoac(b)} sang vế phải thành trừ để tìm ${fmtPS(a)} · x trước.`,
          goi_y_2: `Ta có ${fmtPS(a)} · x = ${fmtPS(c)} − ${fmtPSNgoac(b)} = ${fmtPS(vp)}. Sau đó lấy ${fmtPS(vp)} chia cho ${fmtPS(a)}.`,
          loi_giai: `${fmtPS(a)} · x = ${fmtPS(c)} − ${fmtPSNgoac(b)} = ${fmtPS(vp)}\n⇒ x = ${fmtPS(vp)} : ${fmtPS(a)} = ${fmtPS(x)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_loi_van_giam_gia', do_kho: 'van_dung',
      sinh(rng) {
        const gia = chon(rng, [120, 150, 160, 200, 240, 250, 300, 320, 400, 500]);
        const giam = chon(rng, [10, 15, 20, 25, 30]);
        const tienGiam = (gia * giam) / 100;
        const sauGiam = gia - tienGiam;
        return {
          de_bai: `Một chiếc ba lô học sinh có giá niêm yết ${gia} nghìn đồng. Nhân dịp cuối học kỳ, cửa hàng giảm giá ${giam}%. Hỏi giá chiếc ba lô sau khi giảm là bao nhiêu nghìn đồng?`,
          svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
          dap_an: String(sauGiam), dap_an_hien_thi: `${sauGiam} nghìn đồng`,
          goi_y_1: `Tính số tiền được giảm bằng cách lấy giá niêm yết nhân với ${giam}%, hoặc lấy giá niêm yết nhân với (100% − ${giam}%).`,
          goi_y_2: `Số tiền được giảm là ${gia} · ${giam}/100 = ${tienGiam} (nghìn đồng). Lấy giá ban đầu ${gia} trừ đi ${tienGiam}.`,
          loi_giai: `Số tiền được giảm: ${gia} · ${giam}% = ${tienGiam} (nghìn đồng).\nGiá chiếc ba lô sau khi giảm: ${gia} − ${tienGiam} = ${sauGiam} (nghìn đồng).`,
          bai_loi_van: true,
          du_kien_ai: {
            so_bat_buoc: [String(gia), `${giam}%`],
            tom_tat: `món đồ giá gốc ${gia} nghìn đồng, giảm giá ${giam}%, hỏi giá sau giảm (đơn vị nghìn đồng)`,
          },
        };
      },
    },
    {
      id: 'sht_loi_van_do_dac', do_kho: 'van_dung',
      sinh(rng) {
        const tong = chon(rng, [24, 30, 36, 40, 48, 60]);
        const [n1, d1, n2, d2] = chon(rng, [[1, 3, 1, 4], [1, 4, 1, 3], [1, 2, 1, 6], [1, 3, 1, 6], [2, 5, 1, 4]]);
        const p1 = (tong * n1) / d1;
        const p2 = (tong * n2) / d2;
        if (!Number.isInteger(p1) || !Number.isInteger(p2)) {
          // Chon du lieu chac chan chia het
          const t = 60, a1 = 20, a2 = 15, con = 25;
          return {
            de_bai: `Một bể nước chứa ${t} lít. Buổi sáng dùng 1/3 lượng nước, buổi chiều dùng tiếp 1/4 lượng nước ban đầu. Hỏi trong bể còn lại bao nhiêu lít nước?`,
            svg: '', don_vi: 'lít', kieu_dap_an: 'so',
            dap_an: String(con), dap_an_hien_thi: `${con} lít`,
            goi_y_1: 'Tính số lít nước dùng buổi sáng và buổi chiều từ tổng lượng nước ban đầu, rồi lấy tổng trừ đi.',
            goi_y_2: `Buổi sáng dùng ${t} · 1/3 = ${a1} lít, buổi chiều dùng ${t} · 1/4 = ${a2} lít. Lấy ${t} trừ tổng (${a1} + ${a2}).`,
            loi_giai: `Buổi sáng dùng: ${t} · 1/3 = ${a1} (lít).\nBuổi chiều dùng: ${t} · 1/4 = ${a2} (lít).\nCòn lại: ${t} − ${a1} − ${a2} = ${con} (lít).`,
            bai_loi_van: true,
            du_kien_ai: { so_bat_buoc: [String(t), '1/3', '1/4'], tom_tat: `tổng ${t} lít, dùng 1/3 rồi dùng thêm 1/4 ban đầu, hỏi còn lại bao nhiêu lít` },
          };
        }
        const con = tong - p1 - p2;
        return {
          de_bai: `Một người đi quãng đường dài ${tong} km. Giờ thứ nhất đi được ${n1}/${d1} quãng đường, giờ thứ hai đi được ${n2}/${d2} quãng đường đó. Hỏi người đó còn phải đi bao nhiêu km nữa?`,
          svg: '', don_vi: 'km', kieu_dap_an: 'so',
          dap_an: String(con), dap_an_hien_thi: `${con} km`,
          goi_y_1: 'Tính quãng đường đã đi trong giờ thứ nhất và giờ thứ hai, sau đó lấy tổng quãng đường trừ đi phần đã đi.',
          goi_y_2: `Giờ 1 đi được ${tong} · ${n1}/${d1} = ${p1} km; giờ 2 đi được ${tong} · ${n2}/${d2} = ${p2} km. Lấy ${tong} − (${p1} + ${p2}).`,
          loi_giai: `Giờ thứ nhất đi: ${tong} · ${n1}/${d1} = ${p1} (km).\nGiờ thứ hai đi: ${tong} · ${n2}/${d2} = ${p2} (km).\nCòn lại: ${tong} − ${p1} − ${p2} = ${con} (km).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(tong), `${n1}/${d1}`, `${n2}/${d2}`], tom_tat: `quãng đường ${tong} km, đi ${n1}/${d1} rồi ${n2}/${d2}, hỏi còn bao nhiêu km` },
        };
      },
    },
  ],

  so_thuc: [
    {
      id: 'st_can_bac_hai', do_kho: 'co_ban',
      sinh(rng) {
        const r1v = chon(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        const r2v = chon(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== r1v));
        const a = randInt(rng, 2, 4);
        const b = randInt(rng, 1, 3);
        const laCong = rng() < 0.5;
        const kq = laCong ? a * r1v + b * r2v : a * r1v - b * r2v;
        const dau = laCong ? '+' : '−';
        return {
          de_bai: `Tính giá trị biểu thức:\n${a}·√${r1v * r1v} ${dau} ${b === 1 ? '' : b + '·'}√${r2v * r2v}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: `Tìm căn bậc hai số học của ${r1v * r1v} và ${r2v * r2v} trước (số không âm có bình phương bằng số trong căn).`,
          goi_y_2: `Vì √${r1v * r1v} = ${r1v} và √${r2v * r2v} = ${r2v}, biểu thức trở thành ${a} · ${r1v} ${dau} ${b} · ${r2v}.`,
          loi_giai: `Ta có √${r1v * r1v} = ${r1v} và √${r2v * r2v} = ${r2v}.\nDo đó: ${a}·${r1v} ${dau} ${b}·${r2v} = ${a * r1v} ${dau} ${b * r2v} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_abs_cb', do_kho: 'co_ban',
      sinh(rng) {
        const laPs = rng() < 0.4;
        const a = laPs ? ps(chon(rng, [1, 3, 5, 7]), chon(rng, [2, 4, 5])) : ps(randInt(rng, 2, 15), 1);
        const am = ps(-a.n, a.d);
        return {
          de_bai: `Tìm tất cả các giá trị của x biết:\n|x| = ${fmtPS(a)}\n(Nhập cả 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${fmtPS(am)};${fmtPS(a)}`, dap_an_hien_thi: `x = ${fmtPS(am)} hoặc x = ${fmtPS(a)}`,
          goi_y_1: 'Với a > 0, phương trình |x| = a luôn có HAI nghiệm đối nhau (một số dương và một số âm).',
          goi_y_2: `Hai số có khoảng cách đến điểm 0 bằng ${fmtPS(a)} là số dương ${fmtPS(a)} và số đối của nó. Nhớ nhập cả hai nghiệm cách nhau bởi dấu ";".`,
          loi_giai: `Vì ${fmtPS(a)} > 0 nên |x| = ${fmtPS(a)} ⇒ x = ${fmtPS(a)} hoặc x = ${fmtPS(am)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_lam_tron', do_kho: 'co_ban',
      sinh(rng) {
        const phanNguyen = randInt(rng, 1, 25);
        const d1 = randInt(rng, 0, 8);
        const d2 = randInt(rng, 0, 8);
        const d3 = chon(rng, [1, 2, 3, 4, 6, 7, 8, 9]);
        const hang = rng() < 0.5 ? 1 : 2; // 1 = phan muoi, 2 = phan tram
        const goc = `${phanNguyen},${d1}${d2}${d3}`;
        const val = Number(`${phanNguyen}.${d1}${d2}${d3}`);
        const pow = hang === 1 ? 10 : 100;
        const kqNum = Math.round(val * pow) / pow;
        const tenHang = hang === 1 ? 'hàng phần mười (1 chữ số thập phân)' : 'hàng phần trăm (2 chữ số thập phân)';
        const chuSoKe = hang === 1 ? d2 : d3;
        return {
          de_bai: `Làm tròn số thập phân ${goc} đến ${tenHang}.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kqNum), dap_an_hien_thi: fmtVN(kqNum),
          goi_y_1: `Xác định chữ số ở ${tenHang}, rồi nhìn chữ số ngay bên phải nó: nếu < 5 thì giữ nguyên, nếu ≥ 5 thì cộng thêm 1.`,
          goi_y_2: `Chữ số ngay bên phải hàng cần làm tròn là ${chuSoKe} (${chuSoKe >= 5 ? '≥ 5 nên cộng thêm 1 vào hàng làm tròn' : '< 5 nên giữ nguyên chữ số hàng làm tròn'}).`,
          loi_giai: `Số ${goc} có chữ số sau ${tenHang} là ${chuSoKe} ${chuSoKe >= 5 ? '≥ 5' : '< 5'}, nên làm tròn được ${fmtVN(kqNum)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_abs_vd', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [1, 2, 3]);
        const r1v = randInt(rng, 1, 6);
        const k = randInt(rng, 1, 5);
        // Chon b, c sao cho ax + b = ±c co 2 nghiem nguyen: x1 = r1v, x2 = r1v - 2*k => c = a*k, b = -a*(r1v - k)
        const x1 = r1v;
        const x2 = r1v - 2 * k;
        const c = a * k;
        const b = -a * (r1v - k);
        const axStr = a === 1 ? 'x' : `${a}x`;
        const bStr = b === 0 ? '' : (b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`);
        const nho = Math.min(x1, x2), lon = Math.max(x1, x2);
        return {
          de_bai: `Tìm tất cả các giá trị của x biết:\n|${axStr}${bStr}| = ${c}\n(Nhập 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${nho};${lon}`, dap_an_hien_thi: `x = ${nho} hoặc x = ${lon}`,
          goi_y_1: `Chia làm 2 trường hợp: (${axStr}${bStr}) = ${c} hoặc (${axStr}${bStr}) = -${c}.`,
          goi_y_2: `TH1: ${axStr} = ${c - b}. TH2: ${axStr} = ${-c - b}. Giải từng trường hợp để tìm đủ 2 nghiệm x.`,
          loi_giai: `Ta xét 2 trường hợp:\n• TH1: ${axStr}${bStr} = ${c} ⇒ ${axStr} = ${c - b} ⇒ x = ${x1}.\n• TH2: ${axStr}${bStr} = -${c} ⇒ ${axStr} = ${-c - b} ⇒ x = ${x2}.\nVậy x ∈ {${nho}; ${lon}}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_bieu_thuc_can_abs', do_kho: 'van_dung',
      sinh(rng) {
        const r1v = chon(rng, [4, 5, 6, 7, 8, 9, 10, 11, 12]);
        const r2v = chon(rng, [2, 3, 4, 5, 6, 7]);
        const am = -randInt(rng, 3, 15);
        const kq = r1v + Math.abs(am) - r2v;
        return {
          de_bai: `Tính giá trị biểu thức:\n√${r1v * r1v} + |${am}| − √${r2v * r2v}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: 'Tính riêng từng căn bậc hai số học và giá trị tuyệt đối (|số âm| luôn là số dương).',
          goi_y_2: `Ta có √${r1v * r1v} = ${r1v}, |${am}| = ${Math.abs(am)}, √${r2v * r2v} = ${r2v}. Bây giờ tính ${r1v} + ${Math.abs(am)} − ${r2v}.`,
          loi_giai: `√${r1v * r1v} + |${am}| − √${r2v * r2v} = ${r1v} + ${Math.abs(am)} − ${r2v} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_loi_van_can', do_kho: 'van_dung',
      sinh(rng) {
        const canh = chon(rng, [6, 7, 8, 9, 10, 12, 13, 14, 15]);
        const dienTich = canh * canh;
        const chuVi = 4 * canh;
        return {
          de_bai: `Một mảnh vườn hình vuông có diện tích là ${dienTich} m². Người ta muốn làm hàng rào bao quanh cả bốn cạnh của mảnh vườn đó. Hỏi chiều dài hàng rào cần làm là bao nhiêu mét?`,
          svg: '', don_vi: 'm', kieu_dap_an: 'so',
          dap_an: String(chuVi), dap_an_hien_thi: `${chuVi} m`,
          goi_y_1: 'Diện tích hình vuông bằng bình phương độ dài cạnh (S = a²). Dùng căn bậc hai số học để tìm cạnh trước, rồi tính chu vi.',
          goi_y_2: `Độ dài một cạnh mảnh vườn là a = √${dienTich} = ${canh} (m). Hàng rào bao quanh 4 cạnh có độ dài bằng 4 · ${canh}.`,
          loi_giai: `Độ dài cạnh hình vuông: a = √${dienTich} = ${canh} (m).\nChu vi mảnh vườn (chiều dài hàng rào): 4 · ${canh} = ${chuVi} (m).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(dienTich)], tom_tat: `mảnh đất/sân hình vuông diện tích ${dienTich} m², tính chu vi hàng rào bao quanh (đơn vị m)` },
        };
      },
    },
  ],

  goc_song_song: [
    {
      id: 'gss_ke_bu', do_kho: 'co_ban',
      sinh(rng) {
        const g1 = randInt(rng, 25, 150);
        const g2 = 180 - g1;
        const hoiTrai = rng() < 0.5;
        return {
          de_bai: `Cho hai góc kề bù ∠xOz và ∠zOy như hình vẽ. Biết một góc bằng ${hoiTrai ? g2 : g1}°. Tính số đo góc còn lại (?).`,
          svg: svgGocKeBu(g1, hoiTrai), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(hoiTrai ? g1 : g2), dap_an_hien_thi: `${hoiTrai ? g1 : g2}°`,
          goi_y_1: 'Hai góc kề bù có tổng số đo luôn bằng 180°.',
          goi_y_2: `Lấy 180° trừ đi góc đã biết (${hoiTrai ? g2 : g1}°) để tìm góc còn lại.`,
          loi_giai: `Vì ∠xOz và ∠zOy là hai góc kề bù nên ∠xOz + ∠zOy = 180°.\nSuy ra góc cần tìm = 180° − ${hoiTrai ? g2 : g1}° = ${hoiTrai ? g1 : g2}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_doi_dinh', do_kho: 'co_ban',
      sinh(rng) {
        const g = randInt(rng, 30, 80);
        const laKeBu = rng() < 0.45;
        const kq = laKeBu ? 180 - g : g;
        return {
          de_bai: `Hai đường thẳng xx' và yy' cắt nhau tại O (như hình vẽ), biết ∠xOy = ${g}°. Tính số đo góc ${laKeBu ? "∠x'Oy" : "∠x'Oy'"} (dấu ?).`,
          svg: svgGocDoiDinh(g, laKeBu), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: laKeBu
            ? "Quan sát hình: ∠xOy và ∠x'Oy là hai góc kề bù (tổng bằng 180°)."
            : "Quan sát hình: ∠xOy và ∠x'Oy' là hai góc đối đỉnh.",
          goi_y_2: laKeBu
            ? `Vì ∠xOy + ∠x'Oy = 180°, chỉ cần tính 180° − ${g}°.`
            : `Hai góc đối đỉnh thì luôn có số đo bằng nhau (cùng bằng ∠xOy).`,
          loi_giai: laKeBu
            ? `Vì ∠xOy và ∠x'Oy kề bù nên ∠x'Oy = 180° − ∠xOy = 180° − ${g}° = ${kq}°.`
            : `Vì ∠x'Oy' và ∠xOy là hai góc đối đỉnh nên ∠x'Oy' = ∠xOy = ${kq}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_phan_giac', do_kho: 'co_ban',
      sinh(rng) {
        const nua = randInt(rng, 18, 65);
        const tong = nua * 2;
        const bietCon = rng() < 0.5;
        const kq = bietCon ? tong : nua;
        return {
          de_bai: bietCon
            ? `Cho tia Oz là tia phân giác của góc ∠xOy (hình vẽ). Biết ∠xOz = ${nua}°, tính số đo ∠xOy.`
            : `Cho tia Oz là tia phân giác của góc ∠xOy (hình vẽ). Biết ∠xOy = ${tong}°, tính số đo ∠xOz.`,
          svg: svgTiaPhanGiac(tong, bietCon), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Tia phân giác chia một góc thành hai góc bằng nhau (mỗi góc bằng một nửa góc lớn).',
          goi_y_2: bietCon
            ? `Vì Oz là tia phân giác nên ∠xOy = 2 · ∠xOz = 2 · ${nua}°.`
            : `Vì Oz là tia phân giác nên ∠xOz = ∠xOy : 2 = ${tong}° : 2.`,
          loi_giai: bietCon
            ? `Vì Oz là tia phân giác của ∠xOy nên ∠xOy = 2 · ∠xOz = 2 · ${nua}° = ${tong}°.`
            : `Vì Oz là tia phân giác của ∠xOy nên ∠xOz = ∠xOy : 2 = ${tong}° : 2 = ${nua}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_song_song_slt_dv', do_kho: 'van_dung',
      sinh(rng) {
        const gocBiet = randInt(rng, 42, 138);
        const kieu = chon(rng, ['so_le_trong', 'dong_vi', 'trong_cung_phia']);
        const kq = kieu === 'trong_cung_phia' ? 180 - gocBiet : gocBiet;
        const tenKieu = kieu === 'so_le_trong' ? 'so le trong' : (kieu === 'dong_vi' ? 'đồng vị' : 'trong cùng phía');
        return {
          de_bai: `Cho hai đường thẳng song song a // b bị cắt bởi đường thẳng c (như hình vẽ). Góc đánh dấu bằng ${gocBiet}°. Tính số đo góc (?) ở vị trí ${tenKieu} với góc đã biết.`,
          svg: svgHaiDuongSongSong(gocBiet, kieu), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: kieu === 'trong_cung_phia'
            ? 'Khi a // b, hai góc trong cùng phía bù nhau (tổng bằng 180°).'
            : `Khi a // b, hai góc ${tenKieu} luôn bằng nhau.`,
          goi_y_2: kieu === 'trong_cung_phia'
            ? `Ta có góc cần tìm + ${gocBiet}° = 180°. Lấy 180° trừ ${gocBiet}°.`
            : `Vì hai góc ở vị trí ${tenKieu} và a // b nên số đo góc (?) đúng bằng góc đã cho.`,
          loi_giai: kieu === 'trong_cung_phia'
            ? `Vì a // b nên hai góc trong cùng phía bù nhau:\nGóc (?) = 180° − ${gocBiet}° = ${kq}°.`
            : `Vì a // b nên hai góc ${tenKieu} bằng nhau:\nGóc (?) = ${kq}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_song_song_phan_giac', do_kho: 'van_dung',
      sinh(rng) {
        const nua = randInt(rng, 22, 68);
        const gocB = nua * 2;
        const gocA = 180 - gocB;
        return {
          de_bai: `Cho hai đường thẳng song song a // b bị cắt bởi đường thẳng c tại A và B (hình minh hoạ). Biết góc trong tại A bằng ${gocA}°, còn tia Bt là tia phân giác của góc trong cùng phía tại B. Tính số đo một nửa góc tại B do tia phân giác Bt tạo ra.`,
          svg: svgHaiDuongSongSong(gocA, 'trong_cung_phia'), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(nua), dap_an_hien_thi: `${nua}°`,
          goi_y_1: 'Bước 1: Dùng tính chất hai góc trong cùng phía khi a // b (tổng 180°) để tính góc tại B. Bước 2: Chia đôi theo tia phân giác.',
          goi_y_2: `Góc trong cùng phía tại B bằng 180° − ${gocA}° = ${gocB}°. Tia phân giác Bt chia góc này làm đôi: ${gocB}° : 2.`,
          loi_giai: `Vì a // b nên góc trong cùng phía tại B là: 180° − ${gocA}° = ${gocB}°.\nVì Bt là tia phân giác nên mỗi nửa góc bằng: ${gocB}° : 2 = ${nua}°.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  tam_giac: [
    {
      id: 'tg_tong_ba_goc', do_kho: 'co_ban',
      sinh(rng) {
        const gA = randInt(rng, 35, 85);
        const gB = randInt(rng, 35, 130 - gA);
        const gC = 180 - gA - gB;
        return {
          de_bai: `Cho tam giác ABC (như hình vẽ) có ∠A = ${gA}° và ∠B = ${gB}°. Tính số đo góc C.`,
          svg: svgTamGiac({ lblA: `${gA}°`, lblB: `${gB}°`, lblC: '?' }), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Tổng số đo ba góc trong một tam giác luôn bằng 180°.',
          goi_y_2: `Ta có ∠C = 180° − (∠A + ∠B) = 180° − (${gA}° + ${gB}°) = 180° − ${gA + gB}°.`,
          loi_giai: `Áp dụng định lý tổng ba góc của tam giác ABC:\n∠A + ∠B + ∠C = 180°\n⇒ ∠C = 180° − ${gA}° − ${gB}° = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_vuong', do_kho: 'co_ban',
      sinh(rng) {
        const gA = randInt(rng, 20, 72);
        const gC = 90 - gA;
        return {
          de_bai: `Cho tam giác ABC vuông tại B (như hình vẽ), biết góc nhọn ∠A = ${gA}°. Tính số đo góc nhọn còn lại ∠C.`,
          svg: svgTamGiac({ lblA: `${gA}°`, lblB: '90°', lblC: '?', vuongA: true }), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Trong một tam giác vuông, hai góc nhọn phụ nhau (tổng số đo bằng 90°).',
          goi_y_2: `Vì ∠B = 90° nên ∠A + ∠C = 90°. Hãy tính 90° − ${gA}°.`,
          loi_giai: `Trong tam giác ABC vuông tại B:\n∠A + ∠C = 90° ⇒ ∠C = 90° − ${gA}° = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_can_cb', do_kho: 'co_ban',
      sinh(rng) {
        const day = randInt(rng, 32, 76);
        const dinh = 180 - 2 * day;
        const hoiDay = rng() < 0.5;
        const kq = hoiDay ? day : dinh;
        return {
          de_bai: hoiDay
            ? `Cho tam giác ABC cân tại A (AB = AC, như hình vẽ), biết góc ở đỉnh ∠A = ${dinh}°. Tính số đo góc ở đáy ∠C.`
            : `Cho tam giác ABC cân tại A (AB = AC, như hình vẽ), biết góc ở đáy ∠B = ${day}°. Tính số đo góc ở đỉnh ∠A.`,
          svg: svgTamGiac({ lblA: hoiDay ? `${dinh}°` : '?', lblB: hoiDay ? '' : `${day}°`, lblC: hoiDay ? '?' : '', canA: true }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Trong tam giác cân tại A, hai góc ở đáy bằng nhau (∠B = ∠C) và tổng ba góc là 180°.',
          goi_y_2: hoiDay
            ? `Tổng hai góc ở đáy là 180° − ${dinh}° = ${180 - dinh}°. Vì ∠B = ∠C nên chia đôi số này.`
            : `Vì ∠C = ∠B = ${day}° nên tổng hai góc đáy là 2 · ${day}° = ${2 * day}°. Lấy 180° trừ đi ${2 * day}°.`,
          loi_giai: hoiDay
            ? `Vì ΔABC cân tại A nên ∠B = ∠C = (180° − ∠A) / 2 = (180° − ${dinh}°) / 2 = ${day}°.`
            : `Vì ΔABC cân tại A nên ∠C = ∠B = ${day}°.\nSuy ra ∠A = 180° − 2 · ${day}° = ${dinh}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_goc_ngoai', do_kho: 'van_dung',
      sinh(rng) {
        const gA = randInt(rng, 32, 78);
        const gB = randInt(rng, 32, 75);
        const ngoai = gA + gB;
        const hoiNgoai = rng() < 0.5;
        const kq = hoiNgoai ? ngoai : gA;
        return {
          de_bai: hoiNgoai
            ? `Cho tam giác ABC có ∠A = ${gA}°, ∠B = ${gB}°. Tính số đo góc ngoài ∠ACx tại đỉnh C (như hình vẽ).`
            : `Cho tam giác ABC có góc ngoài tại đỉnh C là ∠ACx = ${ngoai}° và góc trong ∠B = ${gB}° (như hình vẽ). Tính số đo góc ∠A.`,
          svg: svgTamGiac({ lblA: hoiNgoai ? `${gA}°` : '?', lblB: `${gB}°`, lblC: '', gocNgoaiC: hoiNgoai ? '?' : `${ngoai}°` }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Định lý góc ngoài tam giác: mỗi góc ngoài của tam giác bằng tổng hai góc trong không kề với nó (∠ACx = ∠A + ∠B).',
          goi_y_2: hoiNgoai
            ? `Thay số vào công thức: ∠ACx = ${gA}° + ${gB}°.`
            : `Từ ∠ACx = ∠A + ∠B suy ra ∠A = ∠ACx − ∠B = ${ngoai}° − ${gB}°.`,
          loi_giai: hoiNgoai
            ? `Theo tính chất góc ngoài tam giác: ∠ACx = ∠A + ∠B = ${gA}° + ${gB}° = ${ngoai}°.`
            : `Theo tính chất góc ngoài tam giác: ∠ACx = ∠A + ∠B ⇒ ∠A = ${ngoai}° − ${gB}° = ${gA}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_bang_nhau', do_kho: 'van_dung',
      sinh(rng) {
        const gA = randInt(rng, 40, 80);
        const gB = randInt(rng, 35, 125 - gA);
        const gC = 180 - gA - gB;
        return {
          de_bai: `Cho hai tam giác bằng nhau ΔABC = ΔDEF (như hình vẽ). Biết ∠A = ${gA}° và ∠B = ${gB}°. Tính số đo góc ∠F.`,
          svg: svgHaiTamGiac(gA, gB, '?'), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Hai tam giác bằng nhau ΔABC = ΔDEF có các góc tương ứng bằng nhau: ∠F tương ứng với ∠C.',
          goi_y_2: `Tính ∠C trong ΔABC bằng tổng ba góc: ∠C = 180° − (${gA}° + ${gB}°). Sau đó suy ra ∠F = ∠C.`,
          loi_giai: `Trong ΔABC: ∠C = 180° − ∠A − ∠B = 180° − ${gA}° − ${gB}° = ${gC}°.\nVì ΔABC = ΔDEF nên hai góc tương ứng bằng nhau: ∠F = ∠C = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  thong_ke: [
    {
      id: 'tk_quat_tron_cb', do_kho: 'co_ban',
      sinh(rng) {
        const p1 = chon(rng, [20, 25, 30, 35]);
        const p2 = chon(rng, [15, 20, 25, 30]);
        const p3 = chon(rng, [10, 15, 20]);
        const p4 = 100 - p1 - p2 - p3;
        const hoiPct = rng() < 0.5;
        const tong = chon(rng, [40, 60, 80, 100, 120, 200]);
        const muc = [
          { ten: 'Bóng đá', pct: p1, an: false },
          { ten: 'Bơi lội', pct: p2, an: false },
          { ten: 'Cầu lông', pct: p3, an: false },
          { ten: 'Cờ vua', pct: p4, an: hoiPct },
        ];
        if (hoiPct) {
          return {
            de_bai: `Biểu đồ hình quạt tròn biểu diễn tỉ lệ học sinh yêu thích các môn thể thao của khối 7. Hỏi môn Cờ vua chiếm bao nhiêu phần trăm?`,
            svg: svgBieuDoQuatTron(muc), don_vi: '%', kieu_dap_an: 'phan_tram',
            dap_an: String(p4), dap_an_hien_thi: `${p4}%`,
            goi_y_1: 'Tổng tỉ lệ phần trăm của tất cả các hình quạt trong một hình tròn luôn bằng 100%.',
            goi_y_2: `Tổng 3 môn đã biết là ${p1}% + ${p2}% + ${p3}% = ${p1 + p2 + p3}%. Lấy 100% trừ đi tổng này.`,
            loi_giai: `Tỉ lệ môn Cờ vua là: 100% − (${p1}% + ${p2}% + ${p3}%) = 100% − ${p1 + p2 + p3}% = ${p4}%.`,
            bai_loi_van: false,
          };
        }
        const soHs = (tong * p1) / 100;
        return {
          de_bai: `Biểu đồ hình quạt tròn biểu diễn sở thích thể thao của ${tong} học sinh khối 7. Hỏi có bao nhiêu học sinh thích môn Bóng đá?`,
          svg: svgBieuDoQuatTron(muc), don_vi: 'học sinh', kieu_dap_an: 'so',
          dap_an: String(soHs), dap_an_hien_thi: `${soHs} học sinh`,
          goi_y_1: `Đọc tỉ lệ phần trăm của môn Bóng đá trên biểu đồ (${p1}%), rồi nhân với tổng số ${tong} học sinh.`,
          goi_y_2: `Số học sinh thích Bóng đá = ${tong} · ${p1}/100.`,
          loi_giai: `Theo biểu đồ, Bóng đá chiếm ${p1}%.\nSố học sinh thích Bóng đá: ${tong} · ${p1}% = ${soHs} (học sinh).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_cot_cb', do_kho: 'co_ban',
      sinh(rng) {
        const v1 = randInt(rng, 12, 28);
        const v2 = randInt(rng, 18, 36);
        const v3 = randInt(rng, 10, 26);
        const v4 = randInt(rng, 15, 34);
        const muc = [
          { ten: '7A', gt: v1 },
          { ten: '7B', gt: v2 },
          { ten: '7C', gt: v3 },
          { ten: '7D', gt: v4 },
        ];
        const maxV = Math.max(v1, v2, v3, v4);
        const minV = Math.min(v1, v2, v3, v4);
        const laTong = rng() < 0.5;
        const kq = laTong ? v1 + v2 + v3 + v4 : maxV - minV;
        return {
          de_bai: laTong
            ? `Biểu đồ cột thống kê số quyển sách quyên góp của 4 lớp khối 7. Tính tổng số quyển sách cả 4 lớp đã quyên góp.`
            : `Biểu đồ cột thống kê số quyển sách quyên góp của 4 lớp khối 7. Hỏi lớp quyên góp nhiều nhất hơn lớp quyên góp ít nhất bao nhiêu quyển?`,
          svg: svgBieuDoCot(muc, 'quyển'), don_vi: 'quyển', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} quyển`,
          goi_y_1: laTong ? 'Cộng số liệu ghi trên đỉnh cả 4 cột.' : 'Tìm cột cao nhất (lớn nhất) và cột thấp nhất (nhỏ nhất), sau đó lấy hiệu.',
          goi_y_2: laTong ? `Tính tổng ${v1} + ${v2} + ${v3} + ${v4}.` : `Cột cao nhất là ${maxV}, cột thấp nhất là ${minV}. Tính ${maxV} − ${minV}.`,
          loi_giai: laTong
            ? `Tổng số quyển sách: ${v1} + ${v2} + ${v3} + ${v4} = ${kq} (quyển).`
            : `Lớp nhiều nhất: ${maxV} quyển; lớp ít nhất: ${minV} quyển.\nChênh lệch: ${maxV} − ${minV} = ${kq} (quyển).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_quat_tron_vd', do_kho: 'van_dung',
      sinh(rng) {
        const p1 = chon(rng, [35, 40, 45]);
        const p2 = chon(rng, [20, 25]);
        const p3 = chon(rng, [15, 20]);
        const p4 = 100 - p1 - p2 - p3;
        const tong = chon(rng, [80, 100, 120, 160, 200]);
        const muc = [
          { ten: 'Toán', pct: p1, an: false },
          { ten: 'Anh', pct: p2, an: false },
          { ten: 'Văn', pct: p3, an: false },
          { ten: 'Khoa học', pct: p4, an: false },
        ];
        const hieu = (tong * (p1 - p3)) / 100;
        return {
          de_bai: `Biểu đồ hình quạt tròn cho biết tỉ lệ chọn câu lạc bộ của ${tong} học sinh. Hỏi số học sinh chọn CLB Toán nhiều hơn số học sinh chọn CLB Văn bao nhiêu em?`,
          svg: svgBieuDoQuatTron(muc), don_vi: 'học sinh', kieu_dap_an: 'so',
          dap_an: String(hieu), dap_an_hien_thi: `${hieu} học sinh`,
          goi_y_1: `Có thể tính hiệu tỉ lệ phần trăm giữa Toán (${p1}%) và Văn (${p3}%) trước, rồi nhân với tổng ${tong} học sinh.`,
          goi_y_2: `Toán hơn Văn là ${p1}% − ${p3}% = ${p1 - p3}%. Lấy ${tong} · ${p1 - p3}/100.`,
          loi_giai: `Tỉ lệ CLB Toán nhiều hơn CLB Văn: ${p1}% − ${p3}% = ${p1 - p3}%.\nSố học sinh chênh lệch: ${tong} · ${p1 - p3}% = ${hieu} (học sinh).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_cot_phan_tram', do_kho: 'van_dung',
      sinh(rng) {
        const bo = chon(rng, [
          [10, 15, 15, 10], // tong 50
          [12, 18, 20, 30], // tong 80 -> 20/80 = 25%
          [15, 25, 35, 25], // tong 100
          [20, 10, 30, 20], // tong 80 -> 20/80 = 25%
        ]);
        const tong = bo.reduce((a, b) => a + b, 0);
        const muc = [
          { ten: 'Tốt', gt: bo[0] },
          { ten: 'Khá', gt: bo[1] },
          { ten: 'Đạt', gt: bo[2] },
          { ten: 'Chưa đạt', gt: bo[3] },
        ];
        const pct = (bo[0] * 100) / tong;
        return {
          de_bai: `Biểu đồ cột biểu diễn kết quả xếp loại học lực của một khối lớp. Tính tỉ số phần trăm số học sinh xếp loại Tốt so với tổng số học sinh của khối.`,
          svg: svgBieuDoCot(muc, 'học sinh'), don_vi: '%', kieu_dap_an: 'phan_tram',
          dap_an: String(pct), dap_an_hien_thi: `${pct}%`,
          goi_y_1: 'Bước 1: Cộng cả 4 cột để tìm tổng số học sinh. Bước 2: Lấy số học sinh loại Tốt chia cho tổng rồi nhân 100%.',
          goi_y_2: `Tổng số học sinh là ${bo.join(' + ')} = ${tong}. Tính (${bo[0]} / ${tong}) · 100%.`,
          loi_giai: `Tổng số học sinh: ${bo.join(' + ')} = ${tong}.\nTỉ lệ loại Tốt: (${bo[0]} : ${tong}) · 100% = ${pct}%.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  ti_le: [
    {
      id: 'tl_ti_le_thuc', do_kho: 'co_ban',
      sinh(rng) {
        const k = chon(rng, [-4, -3, -2, 2, 3, 4, 5]);
        const a = chon(rng, [2, 3, 4, 5, 7]);
        const b = chon(rng, [3, 4, 5, 6, 8].filter((x) => x !== a));
        const xVal = a * k;
        const c = b * k;
        return {
          de_bai: `Tìm x trong tỉ lệ thức:\nx / ${b} = ${xVal / gcdNum(xVal, c) * (c < 0 ? -1 : 1)} / ${Math.abs(c) / gcdNum(xVal, c)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(xVal), dap_an_hien_thi: String(xVal),
          goi_y_1: 'Trong tỉ lệ thức a/b = c/d, tích chéo bằng nhau: a · d = b · c.',
          goi_y_2: `Nhân chéo để rút x = (${b} · ${xVal / gcdNum(xVal, c) * (c < 0 ? -1 : 1)}) : ${Math.abs(c) / gcdNum(xVal, c)}.`,
          loi_giai: `Từ tỉ lệ thức ta có: x = (${b} · ${xVal / gcdNum(xVal, c) * (c < 0 ? -1 : 1)}) / ${Math.abs(c) / gcdNum(xVal, c)} = ${xVal}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tl_thuan_cb', do_kho: 'co_ban',
      sinh(rng) {
        const donGia = chon(rng, [8, 12, 15, 18, 25]);
        const n1 = randInt(rng, 3, 6);
        const n2 = randInt(rng, 7, 12);
        const t1 = donGia * n1;
        const t2 = donGia * n2;
        return {
          de_bai: `Mua ${n1} quyển vở cùng loại hết ${t1} nghìn đồng. Hỏi mua ${n2} quyển vở như thế hết bao nhiêu nghìn đồng?`,
          svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
          dap_an: String(t2), dap_an_hien_thi: `${t2} nghìn đồng`,
          goi_y_1: 'Số tiền và số quyển vở là hai đại lượng tỉ lệ thuận. Tìm giá 1 quyển vở trước.',
          goi_y_2: `Giá 1 quyển vở là ${t1} : ${n1} = ${donGia} nghìn đồng. Lấy ${donGia} nhân với ${n2}.`,
          loi_giai: `Giá tiền 1 quyển vở: ${t1} : ${n1} = ${donGia} (nghìn đồng).\nMua ${n2} quyển hết: ${donGia} · ${n2} = ${t2} (nghìn đồng).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(n1), String(t1), String(n2)], tom_tat: `${n1} món giá ${t1} nghìn đồng, hỏi ${n2} món cùng loại giá bao nhiêu nghìn đồng` },
        };
      },
    },
    {
      id: 'tl_day_ti_so', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4, 5]);
        const b = chon(rng, [3, 5, 7].filter((v) => v !== a));
        const k = randInt(rng, 2, 8);
        const x = a * k, y = b * k;
        const tong = x + y;
        return {
          de_bai: `Tìm số x biết hai số x, y thỏa mãn:\nx/${a} = y/${b} và x + y = ${tong}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(x), dap_an_hien_thi: String(x),
          goi_y_1: 'Áp dụng tính chất của dãy tỉ số bằng nhau: x/a = y/b = (x + y) / (a + b).',
          goi_y_2: `Ta có x/${a} = (x + y) / (${a} + ${b}) = ${tong} / ${a + b} = ${k}. Suy ra x = ${a} · ${k}.`,
          loi_giai: `Áp dụng tính chất dãy tỉ số bằng nhau:\nx/${a} = y/${b} = (x + y)/(${a} + ${b}) = ${tong}/${a + b} = ${k}.\nSuy ra x = ${a} · ${k} = ${x} (và y = ${y}).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tl_nghich_vd', do_kho: 'van_dung',
      sinh(rng) {
        const bo = chon(rng, [[4, 15, 6, 10], [6, 12, 9, 8], [5, 12, 6, 10], [8, 9, 12, 6], [3, 20, 5, 12]]);
        const [ng1, ngay1, ng2, ngay2] = bo;
        return {
          de_bai: `Để hoàn thành một công việc, ${ng1} công nhân (năng suất như nhau) làm trong ${ngay1} ngày. Hỏi nếu có ${ng2} công nhân cùng năng suất đó thì hoàn thành công việc trong bao nhiêu ngày?`,
          svg: '', don_vi: 'ngày', kieu_dap_an: 'so',
          dap_an: String(ngay2), dap_an_hien_thi: `${ngay2} ngày`,
          goi_y_1: 'Số công nhân và số ngày hoàn thành là hai đại lượng tỉ lệ NGHỊCH (tích số công nhân × số ngày không đổi).',
          goi_y_2: `Ta có ${ng1} · ${ngay1} = ${ng2} · x. Tính tích ${ng1 * ngay1} rồi chia cho ${ng2}.`,
          loi_giai: `Vì số công nhân và số ngày tỉ lệ nghịch nên:\n${ng1} · ${ngay1} = ${ng2} · x ⇒ x = ${ng1 * ngay1} : ${ng2} = ${ngay2} (ngày).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(ng1), String(ngay1), String(ng2)], tom_tat: `${ng1} người/máy xong trong ${ngay1} ngày, hỏi ${ng2} người/máy xong trong bao nhiêu ngày` },
        };
      },
    },
  ],

  da_thuc: [
    {
      id: 'dt_gia_tri', do_kho: 'co_ban',
      sinh(rng) {
        const a = chon(rng, [-2, 1, 2, 3]);
        const b = chon(rng, [-5, -3, -2, 2, 3, 4]);
        const c = randInt(rng, -7, 9);
        const x = chon(rng, [-3, -2, -1, 2, 3]);
        const kq = a * x * x + b * x + c;
        const aStr = a === 1 ? 'x²' : `${a}x²`;
        const bStr = b > 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
        const cStr = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
        return {
          de_bai: `Tính giá trị của đa thức P(x) = ${aStr} ${bStr}${cStr} tại x = ${x}.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: `Thay x = ${x} vào từng hạng tử của P(x), chú ý (${x})² luôn là số không âm.`,
          goi_y_2: `P(${x}) = ${a}·(${x})² + ${fmtSoAm(b)}·(${x}) + ${fmtSoAm(c)} = ${a * x * x} + ${fmtSoAm(b * x)} + ${fmtSoAm(c)}.`,
          loi_giai: `Thay x = ${x}:\nP(${x}) = ${a}·${x * x} + ${fmtSoAm(b * x)} + ${fmtSoAm(c)} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_bac_he_so', do_kho: 'co_ban',
      sinh(rng) {
        const bac = chon(rng, [3, 4, 5]);
        const hsCao = chon(rng, [-7, -5, -3, 2, 4, 6, 8]);
        const hsGiua = chon(rng, [-4, 3, 5, 9]);
        const hsTuDo = chon(rng, [-9, -6, -2, 3, 7, 11]);
        const hoi = chon(rng, ['bac', 'cao_nhat', 'tu_do']);
        const kq = hoi === 'bac' ? bac : (hoi === 'cao_nhat' ? hsCao : hsTuDo);
        const cauHoi = hoi === 'bac' ? 'bậc' : (hoi === 'cao_nhat' ? 'hệ số cao nhất' : 'hệ số tự do');
        return {
          de_bai: `Cho đa thức một biến Q(x) = ${hsGiua}x² ${hsCao > 0 ? '+ ' + hsCao : '− ' + Math.abs(hsCao)}x^${bac} ${hsTuDo > 0 ? '+ ' + hsTuDo : '− ' + Math.abs(hsTuDo)}.\nTìm ${cauHoi} của Q(x).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: 'Sắp xếp Q(x) theo số mũ giảm dần của x trước khi xác định bậc, hệ số cao nhất và hệ số tự do.',
          goi_y_2: `Hạng tử có số mũ lớn nhất là ${hsCao}x^${bac} (chú ý cả dấu đứng trước hệ số). Hạng tử không chứa x là ${hsTuDo}.`,
          loi_giai: `Sắp xếp giảm dần: Q(x) = ${hsCao}x^${bac} ${hsGiua > 0 ? '+ ' + hsGiua : '− ' + Math.abs(hsGiua)}x² ${hsTuDo > 0 ? '+ ' + hsTuDo : '− ' + Math.abs(hsTuDo)}.\nVậy ${cauHoi} của Q(x) là ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_thu_gon_bac', do_kho: 'van_dung',
      sinh(rng) {
        const k = randInt(rng, 2, 6);
        const b = chon(rng, [-5, -3, 2, 4, 7]);
        const c = randInt(rng, -8, 9) || 3;
        // k x^3 + b x^2 - k x^3 + c => thu gon con b x^2 + c (bac 2, he so cao nhat b)
        const hoiBac = rng() < 0.5;
        const kq = hoiBac ? 2 : b;
        return {
          de_bai: `Thu gọn đa thức A(x) = ${k}x³ ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)}x² − ${k}x³ ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)}, rồi tìm ${hoiBac ? 'bậc' : 'hệ số cao nhất'} của A(x).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: 'PHẢI thu gọn các hạng tử đồng dạng trước! Kiểm tra xem hạng tử bậc 3 có triệt tiêu nhau không.',
          goi_y_2: `Ta có ${k}x³ − ${k}x³ = 0, nên A(x) chỉ còn ${b}x² ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)}.`,
          loi_giai: `Thu gọn: A(x) = (${k} − ${k})x³ ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)}x² ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)} = ${b}x² ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)}.\nVậy ${hoiBac ? 'bậc' : 'hệ số cao nhất'} của A(x) là ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_nghiem_bac_nhat', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4, 5, -2, -3]);
        const b = chon(rng, [-10, -8, -6, -4, -3, 3, 4, 6, 8, 9, 10]);
        const nghiem = ps(-b, a);
        return {
          de_bai: `Tìm nghiệm của đa thức bậc nhất F(x) = ${a}x ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)} (dạng số nguyên hoặc phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(nghiem), dap_an_hien_thi: fmtPS(nghiem),
          goi_y_1: 'Nghiệm của đa thức F(x) là giá trị của x sao cho F(x) = 0.',
          goi_y_2: `Giải phương trình ${a}x ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)} = 0 ⇒ ${a}x = ${-b}. Chia hai vế cho ${a} và rút gọn.`,
          loi_giai: `Cho F(x) = 0 ⇒ ${a}x ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)} = 0 ⇒ ${a}x = ${-b} ⇒ x = ${fmtPS(nghiem)}.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  xac_suat: [
    {
      id: 'xs_xuc_xac', do_kho: 'co_ban',
      sinh(rng) {
        const ca = chon(rng, [
          { ten: 'số chấm là số chẵn', tap: [2, 4, 6] },
          { ten: 'số chấm chia hết cho 3', tap: [3, 6] },
          { ten: 'số chấm lớn hơn 4', tap: [5, 6] },
          { ten: 'số chấm nhỏ hơn 6', tap: [1, 2, 3, 4, 5] },
          { ten: 'số chấm là số nguyên tố', tap: [2, 3, 5] },
          { ten: 'số chấm bằng 5', tap: [5] },
        ]);
        const kq = ps(ca.tap.length, 6);
        return {
          de_bai: `Gieo ngẫu nhiên một con xúc xắc cân đối 6 mặt (1 đến 6). Tính xác suất của biến cố: "Mặt xuất hiện có ${ca.ten}" (viết dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Xác suất = (số kết quả thuận lợi) / (tổng số kết quả có thể là 6). Liệt kê các mặt thỏa mãn điều kiện.',
          goi_y_2: `Các kết quả thuận lợi là {${ca.tap.join(', ')}} gồm ${ca.tap.length} trường hợp trên tổng số 6 trường hợp. Hãy lập phân số và rút gọn.`,
          loi_giai: `Tổng số kết quả đồng khả năng: 6.\nKết quả thuận lợi: {${ca.tap.join(', ')}} (${ca.tap.length} kết quả).\nXác suất cần tìm: ${ca.tap.length}/6 = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_bi_mau', do_kho: 'co_ban',
      sinh(rng) {
        const doBi = randInt(rng, 2, 6);
        const xanhBi = randInt(rng, 2, 6);
        const vangBi = randInt(rng, 2, 6);
        const tong = doBi + xanhBi + vangBi;
        const kq = ps(doBi, tong);
        return {
          de_bai: `Trong hộp có ${doBi} viên bi đỏ, ${xanhBi} viên bi xanh và ${vangBi} viên bi vàng có cùng kích thước. Lấy ngẫu nhiên 1 viên bi. Tính xác suất lấy được viên bi đỏ (dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Tính tổng số viên bi trong hộp trước, rồi lấy số bi đỏ chia cho tổng số bi.',
          goi_y_2: `Tổng số bi trong hộp là ${doBi} + ${xanhBi} + ${vangBi} = ${tong}. Lập phân số ${doBi}/${tong} rồi rút gọn.`,
          loi_giai: `Tổng số viên bi: ${doBi} + ${xanhBi} + ${vangBi} = ${tong}.\nXác suất lấy được bi đỏ: ${doBi}/${tong} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_rut_the', do_kho: 'van_dung',
      sinh(rng) {
        const n = chon(rng, [12, 15, 16, 20]);
        const k = chon(rng, [3, 4, 5]);
        const thuan = [];
        for (let i = 1; i <= n; i++) if (i % k === 0) thuan.push(i);
        const kq = ps(thuan.length, n);
        return {
          de_bai: `Một hộp đựng ${n} tấm thẻ giống nhau đánh số từ 1 đến ${n}. Rút ngẫu nhiên 1 thẻ. Tính xác suất rút được thẻ ghi số chia hết cho ${k} (phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Đếm xem từ 1 đến ${n} có bao nhiêu số là bội của ${k}, sau đó chia cho ${n}.`,
          goi_y_2: `Các số chia hết cho ${k} từ 1 đến ${n} là {${thuan.join(', ')}} — có ${thuan.length} số. Rút gọn phân số ${thuan.length}/${n}.`,
          loi_giai: `Số kết quả có thể: ${n}.\nCác số chia hết cho ${k}: {${thuan.join(', ')}} (${thuan.length} thẻ).\nXác suất: ${thuan.length}/${n} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_bien_co_doi', do_kho: 'van_dung',
      sinh(rng) {
        const doBi = randInt(rng, 2, 5);
        const xanhBi = randInt(rng, 3, 6);
        const vangBi = randInt(rng, 2, 5);
        const tong = doBi + xanhBi + vangBi;
        const khongDo = xanhBi + vangBi;
        const kq = ps(khongDo, tong);
        return {
          de_bai: `Một túi có ${doBi} viên bi đỏ, ${xanhBi} viên bi xanh và ${vangBi} viên bi vàng cùng kích thước. Lấy ngẫu nhiên 1 viên. Tính xác suất lấy được viên bi KHÔNG phải màu đỏ (phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Số viên bi không phải màu đỏ bằng tổng số bi xanh và bi vàng (hoặc lấy tổng số bi trừ đi số bi đỏ).',
          goi_y_2: `Tổng số bi là ${tong}; số bi không phải màu đỏ là ${xanhBi} + ${vangBi} = ${khongDo}. Rút gọn ${khongDo}/${tong}.`,
          loi_giai: `Tổng số bi: ${tong}. Số bi không phải đỏ: ${xanhBi} + ${vangBi} = ${khongDo}.\nXác suất: ${khongDo}/${tong} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  hinh_khoi: [
    {
      id: 'hk_hcn_the_tich', do_kho: 'co_ban',
      sinh(rng) {
        const a = randInt(rng, 5, 12);
        const b = randInt(rng, 3, 8);
        const c = randInt(rng, 4, 9);
        const hoiV = rng() < 0.5;
        const kq = hoiV ? a * b * c : 2 * (a + b) * c;
        return {
          de_bai: hoiV
            ? `Cho hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm (như hình vẽ). Tính thể tích của hình hộp.`
            : `Cho hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm (như hình vẽ). Tính diện tích xung quanh của hình hộp.`,
          svg: svgHinhHop(a, b, c), don_vi: hoiV ? 'cm³' : 'cm²', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} ${hoiV ? 'cm³' : 'cm²'}`,
          goi_y_1: hoiV ? 'Thể tích hình hộp chữ nhật: V = dài × rộng × cao (V = a · b · c).' : 'Diện tích xung quanh: S_xq = chu vi đáy × chiều cao = 2 · (a + b) · c.',
          goi_y_2: hoiV ? `Tính ${a} · ${b} · ${c}.` : `Chu vi đáy là 2 · (${a} + ${b}) = ${2 * (a + b)} cm. Nhân với chiều cao ${c} cm.`,
          loi_giai: hoiV
            ? `Thể tích hình hộp chữ nhật: V = ${a} · ${b} · ${c} = ${kq} (cm³).`
            : `Diện tích xung quanh: S_xq = 2 · (${a} + ${b}) · ${c} = ${2 * (a + b)} · ${c} = ${kq} (cm²).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'hk_lap_phuong', do_kho: 'co_ban',
      sinh(rng) {
        const a = randInt(rng, 3, 9);
        const hoiV = rng() < 0.5;
        const kq = hoiV ? a * a * a : 6 * a * a;
        return {
          de_bai: hoiV
            ? `Tính thể tích của hình lập phương có cạnh bằng ${a} cm.`
            : `Tính diện tích toàn phần (6 mặt) của hình lập phương có cạnh bằng ${a} cm.`,
          svg: svgHinhHop(a, a, a), don_vi: hoiV ? 'cm³' : 'cm²', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} ${hoiV ? 'cm³' : 'cm²'}`,
          goi_y_1: hoiV ? 'Thể tích hình lập phương: V = a³ = a · a · a.' : 'Hình lập phương có 6 mặt vuông bằng nhau, mỗi mặt có diện tích a².',
          goi_y_2: hoiV ? `Tính ${a} · ${a} · ${a}.` : `Diện tích một mặt là ${a}² = ${a * a} cm². Nhân với 6 mặt.`,
          loi_giai: hoiV
            ? `Thể tích hình lập phương: V = ${a}³ = ${kq} (cm³).`
            : `Diện tích toàn phần: S_tp = 6 · ${a}² = 6 · ${a * a} = ${kq} (cm²).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'hk_lang_tru_tam_giac', do_kho: 'van_dung',
      sinh(rng) {
        const [a, b, c] = chon(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
        const h = randInt(rng, 6, 15);
        const hoiV = rng() < 0.5;
        const sDay = (a * b) / 2;
        const cDay = a + b + c;
        const kq = hoiV ? sDay * h : cDay * h;
        return {
          de_bai: hoiV
            ? `Cho hình lăng trụ đứng tam giác có đáy là tam giác vuông với hai cạnh góc vuông ${a} cm, ${b} cm (cạnh huyền ${c} cm) và chiều cao h = ${h} cm. Tính thể tích hình lăng trụ.`
            : `Cho hình lăng trụ đứng tam giác có đáy là tam giác vuông cạnh ${a} cm, ${b} cm, ${c} cm và chiều cao h = ${h} cm. Tính diện tích xung quanh hình lăng trụ.`,
          svg: svgLangTruTamGiac(a, b, c, h), don_vi: hoiV ? 'cm³' : 'cm²', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} ${hoiV ? 'cm³' : 'cm²'}`,
          goi_y_1: hoiV ? 'Thể tích lăng trụ đứng: V = S_đáy · h. Diện tích đáy tam giác vuông bằng (tích 2 cạnh góc vuông) / 2.' : 'Diện tích xung quanh lăng trụ đứng: S_xq = chu vi đáy · chiều cao.',
          goi_y_2: hoiV ? `Diện tích đáy S_đáy = (${a} · ${b}) / 2 = ${sDay} cm². Nhân với h = ${h} cm.` : `Chu vi đáy C = ${a} + ${b} + ${c} = ${cDay} cm. Nhân với h = ${h} cm.`,
          loi_giai: hoiV
            ? `Diện tích đáy: S_đáy = (${a} · ${b}) / 2 = ${sDay} (cm²).\nThể tích: V = ${sDay} · ${h} = ${kq} (cm³).`
            : `Chu vi đáy: C = ${a} + ${b} + ${c} = ${cDay} (cm).\nDiện tích xung quanh: S_xq = ${cDay} · ${h} = ${kq} (cm²).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'hk_thuc_te_be_nuoc', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [8, 10, 12]);
        const b = chon(rng, [5, 6, 8]);
        const c = chon(rng, [4, 8]);
        const vDay = a * b * c;
        const vNuoc = (vDay * 3) / 4;
        return {
          de_bai: `Một bể cá kính hình hộp chữ nhật có kích thước trong lòng: dài ${a} dm, rộng ${b} dm, cao ${c} dm. Người ta đổ nước vào đầy 3/4 chiều cao của bể. Hỏi trong bể có bao nhiêu lít nước? (Biết 1 dm³ = 1 lít)`,
          svg: svgHinhHop(a, b, c), don_vi: 'lít', kieu_dap_an: 'so',
          dap_an: String(vNuoc), dap_an_hien_thi: `${vNuoc} lít`,
          goi_y_1: 'Tính thể tích toàn bộ bể (dm³) rồi nhân với 3/4, hoặc tính chiều cao mực nước trước rồi nhân dài × rộng.',
          goi_y_2: `Thể tích cả bể là ${a} · ${b} · ${c} = ${vDay} dm³. Lượng nước bằng ${vDay} · 3/4.`,
          loi_giai: `Thể tích toàn bộ bể: ${a} · ${b} · ${c} = ${vDay} (dm³ = lít).\nLượng nước trong bể: ${vDay} · 3/4 = ${vNuoc} (lít).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(a), String(b), String(c), '3/4'], tom_tat: `bể hình hộp chữ nhật ${a} dm × ${b} dm × ${c} dm, chứa 3/4 bể nước, hỏi bao nhiêu lít` },
        };
      },
    },
  ],
};

// ---------- Ham sinh bai chinh ----------
export function sinhBaiToan7({ chuyen_de, do_kho = 'hon_hop', dang_bai = '', seed } = {}) {
  const rng = seed !== undefined && seed !== null ? taoRng(seed) : ngauNhienMacDinh;
  const cdMa = MA_CHUYEN_DE_HOP_LE.has(chuyen_de) ? chuyen_de : chon(rng, CHUYEN_DE_MAC_DINH);
  const cdInfo = CHUYEN_DE_TOAN7.find((c) => c.ma === cdMa);
  const tatCaMau = MAU_BAI[cdMa];

  let ungVien = tatCaMau;
  if (dang_bai) {
    const khop = tatCaMau.filter((m) => m.id === dang_bai);
    if (khop.length) ungVien = khop;
  } else if (do_kho === 'co_ban' || do_kho === 'van_dung') {
    const loc = tatCaMau.filter((m) => m.do_kho === do_kho);
    if (loc.length) ungVien = loc;
  }

  const mau = chon(rng, ungVien);
  const b = mau.sinh(rng);
  return {
    chuyen_de: cdMa,
    ten_chuyen_de: cdInfo.ten,
    hoc_ky: cdInfo.hoc_ky,
    do_kho: mau.do_kho,
    dang_bai: mau.id,
    de_bai: b.de_bai,
    svg: b.svg || '',
    don_vi: b.don_vi || '',
    kieu_dap_an: b.kieu_dap_an || 'so',
    dap_an: String(b.dap_an),
    dap_an_hien_thi: String(b.dap_an_hien_thi ?? b.dap_an),
    goi_y_1: b.goi_y_1,
    goi_y_2: b.goi_y_2,
    loi_giai: b.loi_giai,
    bai_loi_van: !!b.bai_loi_van,
    du_kien_ai: b.du_kien_ai || null,
  };
}

// ---------- Giai thich loi sai bang code (fallback 100%, KHONG lo dap an) ----------
export function giaiThichLoiSaiCode(bai, traLoiCon) {
  const kieu = bai.kieu_dap_an || 'so';
  const kq = chamDapAn(traLoiCon, bai.dap_an, kieu);
  if (!kq.hop_le) {
    return kq.ly_do || 'Định dạng đáp số chưa đúng — con kiểm tra lại cách viết nhé!';
  }

  if (kieu === 'tap_so') {
    const mucTieu = String(bai.dap_an).split(';').map(parseSoDon).filter(Boolean);
    const con = Array.isArray(kq.gia_tri) ? kq.gia_tri : [];
    if (con.length < mucTieu.length) {
      return 'Bài giá trị tuyệt đối thường có 2 trường hợp (dương và âm). Con đang nhập thiếu nghiệm — hãy xét đủ cả hai trường hợp và cách nhau bằng dấu ";" nhé!';
    }
    return 'Một trong các nghiệm chưa chính xác. Con thử thay từng giá trị vừa tìm được ngược lại vào vế trái để kiểm tra xem hai vế có bằng nhau không nhé!';
  }

  const valCon = kq.gia_tri;
  const valDung = parseSoDon(boDonVi(String(bai.dap_an), kieu));
  if (valCon && valDung) {
    // Nguoc dau
    if (valCon.n === -valDung.n && valCon.d === valDung.d) {
      return 'Gần đúng rồi! Con kiểm tra lại dấu âm/dương (nhớ đổi dấu khi chuyển vế hoặc quy tắc nhân chia hai số cùng/trái dấu) nhé!';
    }
    // Nhap nghich dao phan so
    if (valCon.n === valDung.d && valCon.d === valDung.n && valDung.d !== 1n) {
      return 'Con kiểm tra xem có bị ngược tử số và mẫu số không nhé (khi chia phân số cần nhân với phân số nghịch đảo)!';
    }
    // Nhầm góc kề bù (180°) và góc phụ nhau (90°)
    if (kieu === 'goc' && valCon.d === 1n && valDung.d === 1n) {
      const diff = valCon.n > valDung.n ? valCon.n - valDung.n : valDung.n - valCon.n;
      if (diff === 90n) {
        return 'Cẩn thận nhầm giữa hai góc phụ nhau (tổng 90°) và hai góc kề bù / tổng ba góc tam giác (tổng 180°) nhé!';
      }
      if (valCon.n + valDung.n === 180n) {
        return 'Con kiểm tra lại xem hai góc trong hình bằng nhau hay bù nhau (tổng 180°) nhé!';
      }
    }
  }

  const loiKhuyenTheoCd = {
    so_huu_ti: 'Con kiểm tra lại thứ tự phép tính, quy đồng mẫu chung và dấu khi chuyển vế nhé!',
    so_thuc: 'Con kiểm tra lại căn bậc hai số học (luôn không âm) hoặc quy tắc làm tròn nhé!',
    goc_song_song: 'Con nhìn kỹ vị trí các góc trên hình vẽ (kề bù = 180°, đối đỉnh / so le trong / đồng vị thì bằng nhau) nhé!',
    tam_giac: 'Con nhớ tổng 3 góc trong tam giác là 180°, góc ngoài bằng tổng 2 góc trong không kề với nó nhé!',
    thong_ke: 'Con đọc kỹ lại số liệu trên biểu đồ và kiểm tra phép tính phần trăm (tổng quạt tròn là 100%) nhé!',
    ti_le: 'Con kiểm tra xem hai đại lượng là tỉ lệ thuận hay tỉ lệ nghịch, và thử tính lại tích chéo nhé!',
    da_thuc: 'Con nhớ thu gọn các hạng tử đồng dạng và chú ý dấu đứng trước mỗi hệ số nhé!',
    xac_suat: 'Con đếm lại số kết quả thuận lợi và tổng số kết quả có thể, rồi rút gọn phân số nhé!',
    hinh_khoi: 'Con kiểm tra lại công thức diện tích xung quanh / thể tích và đơn vị đo nhé!',
  };
  return loiKhuyenTheoCd[bai.chuyen_de] || 'Chưa chính xác rồi — con đọc kỹ lại đề bài và kiểm tra từng bước tính nhé!';
}

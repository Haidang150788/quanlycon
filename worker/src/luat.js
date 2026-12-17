// Luat "luc nay co chan khong". BAN SAO cua agent/lich.go — sua mot ben phai sua ben kia.
// Gio Viet Nam = UTC+7 co dinh (khong co gio mua he).

export const LECH_VN_MS = 7 * 3600e3;

export function phutTrongNgayVN(ms) {
  const d = new Date(ms + LECH_VN_MS);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

export function ngayVN(ms) {
  return new Date(ms + LECH_VN_MS).toISOString().slice(0, 10);
}

function soNgayGiua(ngayCu, ngayMoi) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngayCu) || !/^\d{4}-\d{2}-\d{2}$/.test(ngayMoi)) return 0;
  if (ngayMoi <= ngayCu) return 0;
  const a = Date.parse(ngayCu + 'T00:00:00Z');
  const b = Date.parse(ngayMoi + 'T00:00:00Z');
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  return Math.floor((b - a) / 86400e3);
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

export function dangGioKhoa(ch, nowMs) {
  if (!ch || !ch.bat) return false;
  const ds = Array.isArray(ch.gio_khoa) ? ch.gio_khoa : [];
  if (!ds.length) return false;
  const m = phutTrongNgayVN(nowMs);
  return ds.some((k) => trongKhung(m, k));
}

export function quyChoiDangMo(q, nowMs, dangKhoa = false) {
  if (!q || !q.bat || dangKhoa) return false;
  return !!(q.dang_choi && q.het_luc > nowMs);
}

export function dangChan(ch, nowMs) {
  if (!ch || !ch.bat) return false;
  if (dangGioKhoa(ch, nowMs)) return true;
  if (ch.mo_tam_den && ch.mo_tam_den > nowMs) return false;
  if (quyChoiDangMo(ch.quy_choi, nowMs, false)) return false;
  const m = phutTrongNgayVN(nowMs);
  return !(ch.giai_lao || []).some((k) => trongKhung(m, k));
}

// Chan web nguoi lon + co bac: CO Y khong xet gio giac, quy choi, mo tam hay cong tac "Bat chan" (ch.bat) —
// chi cong tac rieng moi tat duoc. Ban sao: agent/lich.go LocXauDangBat.
export function locXauDangBat(ch) {
  return !!ch && ch.loc_xau !== false;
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
    gio_khoa: [],
    loc_xau: v.loc_xau !== false, // chan web nguoi lon + co bac, mac dinh BAT
    loc_xau_ngoai_le: [],
  };
  const ngoaiLe = Array.isArray(v.loc_xau_ngoai_le) ? v.loc_xau_ngoai_le : [];
  for (const w of ngoaiLe) {
    if (String(w).trim() === '') continue;
    const c = chuanHoaWeb(w);
    if (!c) return { loi: `Trang ngoại lệ không hợp lệ: "${w}"` };
    const host = c.split('/')[0].replace(/^www\./, ''); // ngoai le theo ca trang, khong theo duong dan
    if (!ch.loc_xau_ngoai_le.includes(host)) ch.loc_xau_ngoai_le.push(host);
  }
  if (ch.loc_xau_ngoai_le.length > 100) return { loi: 'Tối đa 100 trang ngoại lệ' };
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
  const gk = Array.isArray(v.gio_khoa) ? v.gio_khoa : [];
  for (const k of gk) {
    if (!k || (String(k.tu ?? '').trim() === '' && String(k.den ?? '').trim() === '')) continue;
    const tu = chuanHoaGio(k.tu), den = chuanHoaGio(k.den);
    if (!tu || !den) return { loi: `Giờ khoá màn hình không hợp lệ: "${k.tu ?? ''}" đến "${k.den ?? ''}"` };
    ch.gio_khoa.push({ tu, den });
  }
  if (ch.gio_khoa.length > 5) return { loi: 'Tối đa 5 khung giờ khoá màn hình' };
  return { cau_hinh: ch };
}

// ---------- Quy phut choi tich luy (BAN SAO cua agent/lich.go) ----------
export const QUY_CHOI_MAC_DINH = {
  bat: false,
  phut_ngay: 0,
  tran_phut: 0, // 0 = cong don khong gioi han
  giay_con: 0,
  ngay_cong: '',
  dang_choi: false,
  het_luc: 0,
  cap_nhat_luc: 0,
};

export function chuanHoaQuyChoi(v) {
  const s = v && typeof v === 'object' ? v : {};
  const pnRaw = s.phut_ngay === undefined || s.phut_ngay === null || s.phut_ngay === '' ? 0 : Number(s.phut_ngay);
  const pn = Number.isInteger(pnRaw) && pnRaw >= 0 && pnRaw <= 600 ? pnRaw : 0;
  const tpRaw = s.tran_phut === undefined || s.tran_phut === null || s.tran_phut === '' ? 0 : Number(s.tran_phut);
  const tp = Number.isInteger(tpRaw) && tpRaw >= 0 && tpRaw <= 100000 ? tpRaw : 0;
  const gc = Number.isFinite(Number(s.giay_con)) ? Math.max(0, Math.trunc(Number(s.giay_con))) : 0;
  const nc = typeof s.ngay_cong === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.ngay_cong) ? s.ngay_cong : '';
  const dc = s.dang_choi === true;
  const hl = dc && Number.isFinite(Number(s.het_luc)) && Number(s.het_luc) > 0 ? Math.trunc(Number(s.het_luc)) : 0;
  const cn = Number.isFinite(Number(s.cap_nhat_luc)) && Number(s.cap_nhat_luc) > 0 ? Math.trunc(Number(s.cap_nhat_luc)) : 0;
  return {
    bat: s.bat === true,
    phut_ngay: pn,
    tran_phut: tp,
    giay_con: gc,
    ngay_cong: nc,
    dang_choi: dc && hl > 0,
    het_luc: dc && hl > 0 ? hl : 0,
    cap_nhat_luc: cn,
  };
}

export function giayConLive(q, nowMs) {
  if (!q) return 0;
  if (q.dang_choi) {
    if (nowMs >= q.het_luc) return 0;
    return Math.ceil((q.het_luc - nowMs) / 1000);
  }
  return Math.max(0, Math.trunc(Number(q.giay_con) || 0));
}

export function dinhDangGiay(s) {
  const n = Math.max(0, Math.trunc(Number(s) || 0));
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const g = n % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(g).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(g).padStart(2, '0')}`;
}

// Tinh trang thai quy tai thoi diem nowMs: xu ly het gio / gio khoa man hinh + cong quy tu dong qua 00:00 (+07:00).
export function capNhatQuyChoi(qIn, nowMs, dangKhoa = false) {
  const q = chuanHoaQuyChoi(qIn);
  let doi = false;
  let vuaHetGio = false;

  if (q.dang_choi) {
    if (!q.bat) {
      q.giay_con = Math.max(0, Math.floor((q.het_luc - nowMs) / 1000));
      q.dang_choi = false;
      q.het_luc = 0;
      doi = true;
    } else if (nowMs >= q.het_luc) {
      q.giay_con = 0;
      q.dang_choi = false;
      q.het_luc = 0;
      vuaHetGio = true;
      doi = true;
    } else if (dangKhoa) {
      q.giay_con = Math.max(0, Math.floor((q.het_luc - nowMs) / 1000));
      q.dang_choi = false;
      q.het_luc = 0;
      doi = true;
    }
  }

  if (q.bat) {
    const homNay = ngayVN(nowMs);
    let soNgay = 0;
    if (!q.ngay_cong) soNgay = 1;
    else if (homNay > q.ngay_cong) soNgay = soNgayGiua(q.ngay_cong, homNay);

    if (soNgay > 0) {
      const themGiay = soNgay * q.phut_ngay * 60;
      q.ngay_cong = homNay;
      doi = true;
      if (q.dang_choi) {
        let hetMoi = q.het_luc + themGiay * 1000;
        if (q.tran_phut > 0) {
          const tranLuc = nowMs + q.tran_phut * 60 * 1000;
          if (hetMoi > tranLuc) hetMoi = tranLuc;
        }
        q.het_luc = hetMoi;
        q.giay_con = Math.max(0, Math.ceil((q.het_luc - nowMs) / 1000));
      } else {
        let giayMoi = q.giay_con + themGiay;
        if (q.tran_phut > 0 && giayMoi > q.tran_phut * 60) giayMoi = q.tran_phut * 60;
        q.giay_con = giayMoi;
      }
    }
  }

  return { quy: q, doi, vuaHetGio };
}

export function batDauQuyChoi(qIn, nowMs, dangKhoa = false) {
  const { quy: q } = capNhatQuyChoi(qIn, nowMs, dangKhoa);
  if (!q.bat) return { quy: q, doi: false, loi: 'Quỹ phút chơi đang tắt' };
  if (dangKhoa) return { quy: q, doi: false, loi: 'Đang trong giờ khoá màn hình, không thể bắt đầu chơi' };
  if (q.dang_choi) return { quy: q, doi: false };
  if (q.giay_con <= 0) return { quy: q, doi: false, loi: 'Quỹ phút chơi đã hết (00:00)' };
  q.dang_choi = true;
  q.het_luc = nowMs + q.giay_con * 1000;
  q.cap_nhat_luc = nowMs;
  return { quy: q, doi: true };
}

export function tamDungQuyChoi(qIn, nowMs) {
  const { quy: q } = capNhatQuyChoi(qIn, nowMs, false);
  if (!q.dang_choi) return { quy: q, doi: false };
  q.giay_con = Math.max(0, Math.floor((q.het_luc - nowMs) / 1000));
  q.dang_choi = false;
  q.het_luc = 0;
  q.cap_nhat_luc = nowMs;
  return { quy: q, doi: true };
}

export function dieuChinhQuyChoi(qIn, deltaGiay, datGiay, nowMs) {
  const { quy: q } = capNhatQuyChoi(qIn, nowMs, false);
  if (datGiay !== null && datGiay !== undefined) {
    const moi = Math.max(0, Math.trunc(Number(datGiay) || 0));
    if (q.dang_choi) {
      if (moi <= 0) {
        q.giay_con = 0;
        q.dang_choi = false;
        q.het_luc = 0;
      } else {
        q.het_luc = nowMs + moi * 1000;
        q.giay_con = moi;
      }
    } else {
      q.giay_con = moi;
    }
  } else {
    const d = Math.trunc(Number(deltaGiay) || 0);
    if (q.dang_choi) {
      const conMs = (q.het_luc - nowMs) + d * 1000;
      if (conMs <= 0) {
        q.giay_con = 0;
        q.dang_choi = false;
        q.het_luc = 0;
      } else {
        q.het_luc = nowMs + conMs;
        q.giay_con = Math.ceil(conMs / 1000);
      }
    } else {
      q.giay_con = Math.max(0, q.giay_con + d);
    }
  }
  q.cap_nhat_luc = nowMs;
  return { quy: q, doi: true };
}

export function caiDatQuyChoi(qIn, opts, nowMs) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pn = o.phut_ngay === '' || o.phut_ngay === null || o.phut_ngay === undefined ? NaN : Number(o.phut_ngay);
  if (!Number.isInteger(pn) || pn < 0 || pn > 600) return { loi: 'Phút cộng mỗi ngày phải từ 0 đến 600' };
  const tp = o.tran_phut === '' || o.tran_phut === null || o.tran_phut === undefined ? NaN : Number(o.tran_phut);
  if (!Number.isInteger(tp) || tp < 0 || tp > 100000) return { loi: 'Trần cộng dồn không hợp lệ (0 = không giới hạn)' };
  let { quy: q } = capNhatQuyChoi(qIn, nowMs, false);
  q.bat = o.bat === true;
  q.phut_ngay = pn;
  q.tran_phut = tp;
  if (!q.bat && q.dang_choi) {
    q.giay_con = Math.max(0, Math.floor((q.het_luc - nowMs) / 1000));
    q.dang_choi = false;
    q.het_luc = 0;
  }
  if (q.bat) {
    q = capNhatQuyChoi(q, nowMs, false).quy;
  }
  q.cap_nhat_luc = nowMs;
  return { quy: q, doi: true };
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

// ---------- Che do khoa web tuyet doi khi lam bai Toan (Exam Lock Mode — chong dung AI) ----------
export const HAN_LAM_BAI_MS = 45 * 60e3; // tu het han an toan sau 45 phut khong thao tac
export const HAN_XAC_NHAN_KHOA_MS = 90 * 1000; // cua so heartbeat may con xac nhan dang khoa
export const HAN_ROI_TRANG_MS = 3 * 60e3; // con roi trang /hoc lien tuc chung nay thi tu mo khoa
const HO_NHIP_MAY_MS = 90 * 1000; // hai nhip may con cach nhau hon the nay = may ngu hoac mat mang

export const CHE_DO_LAM_BAI_MAC_DINH = {
  bat: false,
  bat_luc: 0,
  hoat_dong_cuoi: 0,
  may_xac_nhan_khoa_luc: 0,
  may_id: '',
  theo_nhip: false, // phien do trang /hoc co gui nhip mo ra (trang cu thi khong ap luat roi trang)
  may_hoi_luc: 0, // nhip may con gan nhat
  vang_ms: 0, // da roi trang lien tuc bao lau, chi tinh luc may con thuc va co mang
  tat_luc: 0, // ba truong nay cua lan tat gan nhat, de trang noi cho con biet vi sao
  tat_ly_do: '',
  tat_da_bo: [],
};

export function chuanHoaCheDoLamBai(v) {
  const s = v && typeof v === 'object' ? v : {};
  const bat = s.bat === true;
  const batLuc = bat && Number.isFinite(Number(s.bat_luc)) && Number(s.bat_luc) > 0 ? Math.trunc(Number(s.bat_luc)) : 0;
  const hdCuoi = bat && Number.isFinite(Number(s.hoat_dong_cuoi)) && Number(s.hoat_dong_cuoi) > 0 ? Math.trunc(Number(s.hoat_dong_cuoi)) : batLuc;
  const xacNhan = bat && Number.isFinite(Number(s.may_xac_nhan_khoa_luc)) && Number(s.may_xac_nhan_khoa_luc) > 0 ? Math.trunc(Number(s.may_xac_nhan_khoa_luc)) : 0;
  return {
    bat: bat && batLuc > 0,
    bat_luc: bat && batLuc > 0 ? batLuc : 0,
    hoat_dong_cuoi: bat && batLuc > 0 ? hdCuoi : 0,
    may_xac_nhan_khoa_luc: bat && batLuc > 0 ? xacNhan : 0,
    may_id: bat && batLuc > 0 ? String(s.may_id || '').slice(0, 64) : '',
    theo_nhip: bat && s.theo_nhip === true,
    may_hoi_luc: bat ? Math.max(0, Number(s.may_hoi_luc) || 0) : 0,
    vang_ms: bat ? Math.max(0, Number(s.vang_ms) || 0) : 0,
    tat_luc: bat ? 0 : Math.max(0, Number(s.tat_luc) || 0),
    tat_ly_do: bat ? '' : String(s.tat_ly_do || ''),
    tat_da_bo: !bat && Array.isArray(s.tat_da_bo) ? s.tat_da_bo.map(String) : [],
  };
}

// Tinh lai thoi gian con roi trang lien tuc, goi moi lan may con hoi server.
// trangHienLuc = lan gan nhat co BAT KY tab /hoc nao dang hien gui nhip. Tab an khong gui nhip nen khong can biet no bi bop nhip the nao.
// Khoang may ngu hoac mat mang khong cong vao: luc do khong biet con co roi trang hay khong.
export function tinhVangMs(cd, trangHienLuc, nowMs) {
  const hien = Math.max(Number(trangHienLuc) || 0, cd.bat_luc);
  const nhipTruoc = Math.max(cd.may_hoi_luc, cd.bat_luc);
  const vangTruoc = hien >= nhipTruoc ? 0 : cd.vang_ms;
  const them = nowMs - nhipTruoc > HO_NHIP_MAY_MS ? 0 : nowMs - Math.max(hien, nhipTruoc);
  return vangTruoc + Math.max(0, them);
}

export function capNhatCheDoLamBai(cdIn, nowMs, dangChoi = false) {
  const cd = chuanHoaCheDoLamBai(cdIn);
  if (!cd.bat) return { che_do: cd, doi: false, het_han: false };
  if (dangChoi) {
    return { che_do: { ...CHE_DO_LAM_BAI_MAC_DINH }, doi: true, het_han: false };
  }
  const moc = cd.hoat_dong_cuoi || cd.bat_luc;
  if (moc > 0 && nowMs - moc > HAN_LAM_BAI_MS) {
    return { che_do: { ...CHE_DO_LAM_BAI_MAC_DINH }, doi: true, het_han: true };
  }
  return { che_do: cd, doi: false, het_han: false };
}

export function daXacNhanKhoaLamBai(cd, nowMs) {
  if (!cd || !cd.bat || !cd.bat_luc) return false;
  const moc = cd.hoat_dong_cuoi || cd.bat_luc;
  if (nowMs - moc > HAN_LAM_BAI_MS) return false;
  if (!cd.may_xac_nhan_khoa_luc || cd.may_xac_nhan_khoa_luc < cd.bat_luc) return false;
  return nowMs - cd.may_xac_nhan_khoa_luc <= HAN_XAC_NHAN_KHOA_MS;
}

// ---------- Cap nhat tu xa (OTA) ----------
export const MANIFEST_URL_MAC_DINH = 'https://github.com/Haidang150788/quanlycon/releases/latest/download/manifest-signed.json';
export const PHIEN_BAN_OTA_TOI_THIEU = '1.8.0';

// "1.8.0" hoac "v1.8.0" => [1, 8, 0]; sai khuon => null
export function phanTichSemVer(v) {
  const m = /^\s*v?(\d+)\.(\d+)\.(\d+)\s*$/.exec(String(v || ''));
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[2]), c = Number(m[3]);
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || !Number.isSafeInteger(c)) return null;
  return [a, b, c];
}

// So sanh SemVer: a > b => 1, a == b => 0, a < b => -1. Neu 1 ben sai khuon => coi la nho hon ben hop le.
export function soSanhSemVer(a, b) {
  const pa = phanTichSemVer(a);
  const pb = phanTichSemVer(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

function kiemTraUrlHttps(u) {
  try {
    const parsed = new URL(u);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password && !!parsed.hostname;
  } catch {
    return false;
  }
}

export function chuanHoaPhatHanh(v, cu = null) {
  const s = v && typeof v === 'object' ? v : {};
  const goc = cu && typeof cu === 'object' ? cu : {
    manifest_url: MANIFEST_URL_MAC_DINH,
    manifest_signed: null,
    phien_ban: '',
    ngay: '',
    ghi_chu: '',
    cap_nhat_luc: 0,
  };

  let manifestUrl = s.manifest_url !== undefined ? String(s.manifest_url || '').trim() : (goc.manifest_url || MANIFEST_URL_MAC_DINH);
  if (manifestUrl && !kiemTraUrlHttps(manifestUrl)) {
    return { loi: 'Địa chỉ manifest phải bắt đầu bằng https:// và hợp lệ' };
  }

  let manifestSigned = goc.manifest_signed || null;
  let phienBan = s.phien_ban !== undefined ? String(s.phien_ban || '').trim() : (goc.phien_ban || '');
  let ngay = s.ngay !== undefined ? String(s.ngay || '').trim().slice(0, 32) : (goc.ngay || '');
  let ghiChu = s.ghi_chu !== undefined ? String(s.ghi_chu || '').trim().slice(0, 500) : (goc.ghi_chu || '');

  const coInline = s.manifest_signed !== undefined && s.manifest_signed !== null && String(s.manifest_signed).trim() !== '';
  if (coInline) {
    let obj = s.manifest_signed;
    if (typeof obj === 'string') {
      try { obj = JSON.parse(obj); } catch { return { loi: 'Nội dung manifest-signed.json không phải JSON hợp lệ' }; }
    }
    if (!obj || typeof obj !== 'object' || typeof obj.manifest !== 'string' || typeof obj.sig !== 'string' || obj.sig.trim().length < 40) {
      return { loi: 'manifest-signed.json phải gồm trường "manifest" (chuỗi) và "sig" (chữ ký Ed25519 base64)' };
    }
    let parsed;
    try { parsed = JSON.parse(obj.manifest); } catch { return { loi: 'Trường "manifest" bên trong không phải JSON hợp lệ' }; }
    if (!parsed || !phanTichSemVer(parsed.phien_ban)) {
      return { loi: 'Phiên bản trong manifest không đúng chuẩn SemVer (vd: 1.8.1)' };
    }
    const d = parsed.macos && parsed.macos.daemon;
    if (!d || !kiemTraUrlHttps(d.url) || !/^[0-9a-f]{64}$/i.test(String(d.sha256 || '')) || !(Number(d.size) > 0)) {
      return { loi: 'Manifest thiếu thông tin macos.daemon hợp lệ (url https, sha256 64 hex, size > 0)' };
    }
    manifestSigned = { manifest: obj.manifest, sig: obj.sig.trim() };
    phienBan = String(parsed.phien_ban).trim().replace(/^v/, '');
    ngay = String(parsed.ngay || ngay || '').trim().slice(0, 32);
    ghiChu = String(parsed.ghi_chu || ghiChu || '').trim().slice(0, 500);
  } else if (s.xoa_inline === true || (s.manifest_url !== undefined && s.manifest_signed === undefined)) {
    manifestSigned = null;
  }

  if (phienBan) {
    if (!phanTichSemVer(phienBan)) return { loi: 'Phiên bản phải có dạng X.Y.Z (vd: 1.8.1)' };
    phienBan = phienBan.replace(/^v/, '');
  }

  if (!manifestUrl && !manifestSigned) {
    return { loi: 'Cần có địa chỉ manifest_url hoặc dán trực tiếp manifest-signed.json' };
  }

  return {
    phat_hanh: {
      manifest_url: manifestUrl,
      manifest_signed: manifestSigned,
      phien_ban: phienBan,
      ngay,
      ghi_chu: ghiChu,
      cap_nhat_luc: Date.now(),
    },
  };
}

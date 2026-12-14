// Đồng hành tuổi mới lớn — Check-in cảm xúc 3 giây, Hộp thư 2 chiều "Nhắn riêng cho Bố",
// và Góc "Hỏi nhanh khoa học tuổi mới lớn" (Gemini Flash riêng tư + cờ đỏ an toàn).
// Lưu 100% trong bảng KV `cai_dat` (khoá `tam_ly_con` theo `gia_dinh_id`), 0 migration D1.

import { ngayVN } from './luat.js';

// Lý do chọn model (bắt buộc ghi cạnh khai báo model theo quy tắc AI):
// (1) Sai thì ai trả giá: Góc hỏi đáp giải thích kiến thức sinh lý/tâm lý tuổi teen, KHÔNG chấm điểm
//     và KHÔNG chạm tiền/quỹ chơi. Nếu AI bỏ sót tình huống khẩn cấp (cờ đỏ), bộ lọc từ khoá khẩn cấp
//     phía server chạy song song luôn bắt và bắn Web Push về bố mẹ để không bao giờ bỏ lọt.
// (2) Code kiểm được đầu ra không: CÓ — code khoá cứng chống gian lận khi đang có bài tập mở (409),
//     kiểm tra độ dài/rate-limit 15 lượt/ngày, phân tích JSON schema, kết hợp bộ lọc cờ đỏ độc lập
//     bằng code, và đảm bảo không bao giờ lưu nội dung câu hỏi bình thường vào KV phía bố.
// (3) Ước tiền/tháng: cổng code giới hạn tối đa 15 lượt/ngày/gia đình (~450 lượt/tháng) × ~700 token
//     ≈ 0,32M token/tháng × giá Gemini Flash (~0,15–0,60 USD/1M token) ⇒ < 0,15 USD/tháng (~3.500đ/tháng).
export const GEMINI_TAM_LY_MODEL_MAC_DINH = 'gemini-2.5-flash';
const TIMEOUT_HOI_AI_MS = 8000;

export const TOI_DA_NGAY_CHECKIN = 60;
export const TOI_DA_TIN_NHAN = 50;
export const TOI_DA_TIN_NHAN_NGAY = 20;
export const TOI_DA_HOI_KHOA_HOC_NGAY = 15;
export const TOI_DA_CANH_BAO_AN_TOAN = 30;
export const NGUONG_CHUOI_CANG_THANG = 3;

export const CAM_KET_RIENG_TU_HOI_KHOA_HOC =
  'Góc hỏi đáp khoa học riêng tư: bố không đọc các câu hỏi bình thường của con. Hệ thống chỉ báo bố khi phát hiện nguy cơ mất an toàn (bị bắt nạt nặng, bị người lạ dụ dỗ, hoặc con đang quá buồn cần giúp đỡ).';

export const MUC_CAM_XUC = [
  { ma: 'rat_on', bieu_tuong: '😄', nhan: 'Rất ổn', nhan_day_du: '😄 Rất ổn', diem: 5, mau: '#16a34a' },
  { ma: 'binh_thuong', bieu_tuong: '🙂', nhan: 'Bình thường', nhan_day_du: '🙂 Bình thường', diem: 4, mau: '#0ea5e9' },
  { ma: 'hoi_met', bieu_tuong: '😮‍💨', nhan: 'Hơi mệt', nhan_day_du: '😮‍💨 Hơi mệt', diem: 2, mau: '#f59e0b' },
  { ma: 'cang_thang', bieu_tuong: '😣', nhan: 'Căng thẳng', nhan_day_du: '😣 Căng thẳng', diem: 1, mau: '#ef4444' },
  { ma: 'muon_noi_chuyen', bieu_tuong: '💬', nhan: 'Muốn nói chuyện với bố', nhan_day_du: '💬 Muốn nói chuyện với bố', diem: 3, mau: '#8b5cf6' },
];

export const MA_CAM_XUC_HOP_LE = new Set(MUC_CAM_XUC.map((m) => m.ma));
export const MUC_MET_CANG_THANG = new Set(['hoi_met', 'cang_thang']);

export function thongTinCamXuc(ma) {
  return MUC_CAM_XUC.find((m) => m.ma === ma) || null;
}

export function tamLyMacDinh() {
  return {
    bat_hoi_tuoi_teen: true,
    checkins: [],
    canh_bao_chuoi_ngay: '',
    tin_nhan: [],
    luot_tin_ngay: { ngay: '', dem: 0 },
    luot_hoi_ngay: { ngay: '', dem: 0 },
    luot_hoi_theo_ngay: {},
    canh_bao_an_toan: [],
  };
}

export function chuanHoaTamLy(raw) {
  const base = tamLyMacDinh();
  if (!raw || typeof raw !== 'object') return base;

  const checkins = Array.isArray(raw.checkins)
    ? raw.checkins
        .filter((c) => c && typeof c.ngay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.ngay) && MA_CAM_XUC_HOP_LE.has(c.muc))
        .sort((a, b) => a.ngay.localeCompare(b.ngay))
        .slice(-TOI_DA_NGAY_CHECKIN)
    : [];

  const tin_nhan = Array.isArray(raw.tin_nhan)
    ? raw.tin_nhan
        .filter((t) => t && typeof t.id === 'string' && typeof t.noi_dung === 'string')
        .slice(0, TOI_DA_TIN_NHAN)
        .map((t) => ({
          id: t.id,
          noi_dung: t.noi_dung,
          tao_luc: Number(t.tao_luc) || 0,
          ngay: typeof t.ngay === 'string' ? t.ngay : '',
          bo_da_doc: !!t.bo_da_doc,
          bo_tra_loi: typeof t.bo_tra_loi === 'string' ? t.bo_tra_loi : '',
          bo_tra_loi_luc: Number(t.bo_tra_loi_luc) || 0,
          bo_noi_truc_tiep: !!t.bo_noi_truc_tiep,
          con_da_doc_hoi_am: t.con_da_doc_hoi_am !== false,
        }))
    : [];

  const canh_bao_an_toan = Array.isArray(raw.canh_bao_an_toan)
    ? raw.canh_bao_an_toan
        .filter((c) => c && typeof c.id === 'string')
        .slice(0, TOI_DA_CANH_BAO_AN_TOAN)
        .map((c) => ({
          id: c.id,
          luc: Number(c.luc) || 0,
          ngay: typeof c.ngay === 'string' ? c.ngay : '',
          loai_co_do: typeof c.loai_co_do === 'string' ? c.loai_co_do : 'an_toan',
          tom_tat_an_toan: typeof c.tom_tat_an_toan === 'string' ? c.tom_tat_an_toan : '',
          nguon: typeof c.nguon === 'string' ? c.nguon : 'he_thong',
          da_xem: !!c.da_xem,
        }))
    : [];

  const luotTin = raw.luot_tin_ngay && typeof raw.luot_tin_ngay === 'object'
    ? { ngay: String(raw.luot_tin_ngay.ngay || ''), dem: Math.max(0, Math.trunc(Number(raw.luot_tin_ngay.dem) || 0)) }
    : { ngay: '', dem: 0 };

  const luotHoi = raw.luot_hoi_ngay && typeof raw.luot_hoi_ngay === 'object'
    ? { ngay: String(raw.luot_hoi_ngay.ngay || ''), dem: Math.max(0, Math.trunc(Number(raw.luot_hoi_ngay.dem) || 0)) }
    : { ngay: '', dem: 0 };

  const luotTheoNgay = {};
  if (raw.luot_hoi_theo_ngay && typeof raw.luot_hoi_theo_ngay === 'object') {
    for (const [k, v] of Object.entries(raw.luot_hoi_theo_ngay)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
        const n = Math.max(0, Math.trunc(Number(v) || 0));
        if (n > 0) luotTheoNgay[k] = n;
      }
    }
  }

  return {
    bat_hoi_tuoi_teen: raw.bat_hoi_tuoi_teen !== false,
    checkins,
    canh_bao_chuoi_ngay: typeof raw.canh_bao_chuoi_ngay === 'string' ? raw.canh_bao_chuoi_ngay : '',
    tin_nhan,
    luot_tin_ngay: luotTin,
    luot_hoi_ngay: luotHoi,
    luot_hoi_theo_ngay: luotTheoNgay,
    canh_bao_an_toan,
  };
}

// Tính chuỗi ngày liên tiếp gần nhất báo `hoi_met` hoặc `cang_thang`.
// Nếu `chiTinhDenHomNay === true`: bắt buộc hôm nay phải thuộc nhóm mệt/căng thẳng.
// Nếu `chiTinhDenHomNay === false`: nếu hôm nay chưa check-in thì tính lùi từ hôm qua để bố vẫn thấy chuỗi đang diễn ra.
export function tinhChuoiCangThang(checkins, now = Date.now(), { chiTinhDenHomNay = false } = {}) {
  const byDay = new Map();
  for (const c of Array.isArray(checkins) ? checkins : []) {
    if (c && c.ngay) byDay.set(c.ngay, c.muc);
  }
  const homNay = ngayVN(now);
  let startOffset = 0;
  if (!chiTinhDenHomNay && !byDay.has(homNay)) {
    startOffset = 1;
  }
  let streak = 0;
  for (let i = startOffset; i < startOffset + TOI_DA_NGAY_CHECKIN; i++) {
    const d = ngayVN(now - i * 864e5);
    const muc = byDay.get(d);
    if (muc && MUC_MET_CANG_THANG.has(muc)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// Ghi nhận check-in hôm nay và tính xem cần bắn Web Push nào.
export function ghiNhanCheckin(data, muc, now = Date.now()) {
  if (!MA_CAM_XUC_HOP_LE.has(muc)) {
    return { loi: 'Mức cảm xúc không hợp lệ' };
  }
  const st = chuanHoaTamLy(data);
  const homNay = ngayVN(now);
  const idx = st.checkins.findIndex((c) => c.ngay === homNay);
  const item = { ngay: homNay, muc, cap_nhat_luc: now };
  if (idx >= 0) st.checkins[idx] = item;
  else st.checkins.push(item);
  st.checkins.sort((a, b) => a.ngay.localeCompare(b.ngay));
  if (st.checkins.length > TOI_DA_NGAY_CHECKIN) {
    st.checkins = st.checkins.slice(-TOI_DA_NGAY_CHECKIN);
  }

  const pushCanGui = [];
  if (muc === 'muon_noi_chuyen') {
    pushCanGui.push({
      loai: 'muon_noi_chuyen',
      tieu_de: 'Con muốn nói chuyện với bố 💬',
      noi_dung: 'Con vừa bấm muốn nói chuyện với bố 💬',
      the: 'tam-ly-noi-chuyen',
    });
  }

  const chuoiHomNay = tinhChuoiCangThang(st.checkins, now, { chiTinhDenHomNay: true });
  if (chuoiHomNay >= NGUONG_CHUOI_CANG_THANG && st.canh_bao_chuoi_ngay !== homNay) {
    st.canh_bao_chuoi_ngay = homNay;
    pushCanGui.push({
      loai: 'chuoi_cang_thang',
      tieu_de: 'Lưu ý tâm trạng của con',
      noi_dung: `Con đã ${chuoiHomNay} ngày liên tiếp báo hơi mệt/căng thẳng — bố để ý hỏi thăm con nhé`,
      the: 'tam-ly-chuoi-met',
    });
  }

  return {
    data: st,
    checkin: item,
    chuoi_cang_thang: chuoiHomNay,
    push_can_gui: pushCanGui,
  };
}

function taoId(prefix) {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

export function themTinNhanCon(data, noiDungRaw, now = Date.now()) {
  const noiDung = String(noiDungRaw || '').trim().replace(/\r\n/g, '\n');
  if (noiDung.length < 10) return { loi: 'Tin nhắn cần ít nhất 10 ký tự để bố hiểu rõ ý con nhé.' };
  if (noiDung.length > 1000) return { loi: 'Tin nhắn tối đa 1.000 ký tự nhé.' };

  const st = chuanHoaTamLy(data);
  const homNay = ngayVN(now);
  const demCu = st.luot_tin_ngay.ngay === homNay ? st.luot_tin_ngay.dem : 0;
  if (demCu >= TOI_DA_TIN_NHAN_NGAY) {
    return { loi: `Hôm nay con đã gửi tối đa ${TOI_DA_TIN_NHAN_NGAY} tin nhắn rồi — hẹn con ngày mai hoặc nói chuyện trực tiếp với bố nhé.`, status: 429 };
  }

  const tin = {
    id: taoId('tn'),
    noi_dung: noiDung,
    tao_luc: now,
    ngay: homNay,
    bo_da_doc: false,
    bo_tra_loi: '',
    bo_tra_loi_luc: 0,
    bo_noi_truc_tiep: false,
    con_da_doc_hoi_am: true,
  };
  st.tin_nhan.unshift(tin);
  if (st.tin_nhan.length > TOI_DA_TIN_NHAN) st.tin_nhan = st.tin_nhan.slice(0, TOI_DA_TIN_NHAN);
  st.luot_tin_ngay = { ngay: homNay, dem: demCu + 1 };

  return {
    data: st,
    tin,
    push: {
      tieu_de: 'Tin nhắn riêng từ con ✉️',
      noi_dung: 'Con vừa gửi một tin nhắn riêng cho bố trên Quản lý con ✉️',
      the: 'tam-ly-nhan-bo',
    },
  };
}

export function danhDauConDaDocHoiAm(data, id = '') {
  const st = chuanHoaTamLy(data);
  for (const t of st.tin_nhan) {
    if (!id || t.id === id) {
      t.con_da_doc_hoi_am = true;
    }
  }
  return st;
}

export function boTraLoiTinNhan(data, { id, tra_loi = '', noi_truc_tiep = false }, now = Date.now()) {
  const st = chuanHoaTamLy(data);
  const tin = st.tin_nhan.find((t) => t.id === String(id || ''));
  if (!tin) return { loi: 'Không tìm thấy tin nhắn này', status: 404 };

  const tl = String(tra_loi || '').trim().replace(/\r\n/g, '\n');
  if (tl.length > 1500) return { loi: 'Lời nhắn tối đa 1.500 ký tự', status: 400 };

  tin.bo_da_doc = true;
  if (tl) {
    tin.bo_tra_loi = tl;
    tin.bo_tra_loi_luc = now;
    tin.bo_noi_truc_tiep = false;
    tin.con_da_doc_hoi_am = false;
  } else if (noi_truc_tiep) {
    tin.bo_noi_truc_tiep = true;
    tin.bo_tra_loi_luc = now;
    tin.con_da_doc_hoi_am = false;
  }
  return { data: st, tin };
}

export function soLuotHoiHomNay(data, now = Date.now()) {
  const st = chuanHoaTamLy(data);
  const homNay = ngayVN(now);
  return st.luot_hoi_ngay.ngay === homNay ? st.luot_hoi_ngay.dem : 0;
}

export function soLuotHoiTrongTuan(data, now = Date.now()) {
  const st = chuanHoaTamLy(data);
  let tong = 0;
  for (let i = 0; i < 7; i++) {
    const d = ngayVN(now - i * 864e5);
    tong += Number(st.luot_hoi_theo_ngay[d]) || 0;
  }
  return tong;
}

export function tangBoDemHoiKhoaHoc(data, now = Date.now()) {
  const st = chuanHoaTamLy(data);
  const homNay = ngayVN(now);
  const demCu = st.luot_hoi_ngay.ngay === homNay ? st.luot_hoi_ngay.dem : 0;
  st.luot_hoi_ngay = { ngay: homNay, dem: demCu + 1 };
  st.luot_hoi_theo_ngay[homNay] = (Number(st.luot_hoi_theo_ngay[homNay]) || 0) + 1;
  // Chỉ giữ thống kê 14 ngày gần nhất
  const giu = new Set();
  for (let i = 0; i < 14; i++) giu.add(ngayVN(now - i * 864e5));
  for (const k of Object.keys(st.luot_hoi_theo_ngay)) {
    if (!giu.has(k)) delete st.luot_hoi_theo_ngay[k];
  }
  return st;
}

export function themCanhBaoAnToan(data, { loai_co_do, tom_tat_an_toan, nguon = 'ai' }, now = Date.now()) {
  const st = chuanHoaTamLy(data);
  const item = {
    id: taoId('cb'),
    luc: now,
    ngay: ngayVN(now),
    loai_co_do: String(loai_co_do || 'an_toan').slice(0, 60),
    tom_tat_an_toan: String(tom_tat_an_toan || 'Phát hiện dấu hiệu mất an toàn cần bố quan tâm và trò chuyện trực tiếp với con ngay.').slice(0, 320),
    nguon,
    da_xem: false,
  };
  st.canh_bao_an_toan.unshift(item);
  if (st.canh_bao_an_toan.length > TOI_DA_CANH_BAO_AN_TOAN) {
    st.canh_bao_an_toan = st.canh_bao_an_toan.slice(0, TOI_DA_CANH_BAO_AN_TOAN);
  }
  return { data: st, canh_bao: item };
}

// Dữ liệu trả về cho trang /hoc (CHỈ trạng thái check-in, hộp thư Bố-Con, và hạn mức Góc hỏi đáp).
export function tomTatTamLyChoCon(data, now = Date.now(), extra = {}) {
  const st = chuanHoaTamLy(data);
  const homNay = ngayVN(now);
  const ci = st.checkins.find((c) => c.ngay === homNay) || null;
  const ciInfo = ci ? thongTinCamXuc(ci.muc) : null;
  const soHoiAmChuaDoc = st.tin_nhan.filter((t) => (t.bo_tra_loi || t.bo_noi_truc_tiep) && !t.con_da_doc_hoi_am).length;
  const daHoiHomNay = soLuotHoiHomNay(st, now);

  return {
    now,
    ngay: homNay,
    checkin_hom_nay: ci ? { ...ci, nhan: ciInfo?.nhan || '', bieu_tuong: ciInfo?.bieu_tuong || '', nhan_day_du: ciInfo?.nhan_day_du || '' } : null,
    muc_cam_xuc: MUC_CAM_XUC,
    tin_nhan: st.tin_nhan,
    so_hoi_am_chua_doc: soHoiAmChuaDoc,
    bat_hoi_tuoi_teen: st.bat_hoi_tuoi_teen,
    so_luot_hoi_hom_nay: daHoiHomNay,
    toi_da_luot_hoi_ngay: TOI_DA_HOI_KHOA_HOC_NGAY,
    con_luot_hoi_hom_nay: Math.max(0, TOI_DA_HOI_KHOA_HOC_NGAY - daHoiHomNay),
    cam_ket_rieng_tu: CAM_KET_RIENG_TU_HOI_KHOA_HOC,
    ...extra,
  };
}

// Dữ liệu trả về cho điện thoại bố (TUYỆT ĐỐI KHÔNG chứa nội dung câu hỏi khoa học bình thường!).
export function tomTatTamLyChoBo(data, now = Date.now(), extra = {}) {
  const st = chuanHoaTamLy(data);
  const homNay = ngayVN(now);
  const byDay = new Map(st.checkins.map((c) => [c.ngay, c]));
  const checkin14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = ngayVN(now - i * 864e5);
    const c = byDay.get(d);
    const info = c ? thongTinCamXuc(c.muc) : null;
    checkin14.push({
      ngay: d,
      muc: c ? c.muc : null,
      bieu_tuong: info ? info.bieu_tuong : '·',
      nhan: info ? info.nhan : 'Chưa check-in',
      diem: info ? info.diem : 0,
      mau: info ? info.mau : '',
      cap_nhat_luc: c ? c.cap_nhat_luc : 0,
    });
  }
  const ciHomNay = checkin14[checkin14.length - 1];
  const chuoiCangThang = tinhChuoiCangThang(st.checkins, now, { chiTinhDenHomNay: false });
  const soTinChuaDoc = st.tin_nhan.filter((t) => !t.bo_da_doc).length;
  const daHoiHomNay = soLuotHoiHomNay(st, now);
  const daHoiTuan = soLuotHoiTrongTuan(st, now);

  return {
    now,
    ngay: homNay,
    bat_hoi_tuoi_teen: st.bat_hoi_tuoi_teen,
    checkin_hom_nay: ciHomNay.muc ? ciHomNay : null,
    checkin_14_ngay: checkin14,
    chuoi_cang_thang: chuoiCangThang,
    co_canh_bao_chuoi: chuoiCangThang >= NGUONG_CHUOI_CANG_THANG,
    tin_nhan: st.tin_nhan,
    so_tin_chua_doc: soTinChuaDoc,
    so_luot_hoi_hom_nay: daHoiHomNay,
    so_luot_hoi_tuan: daHoiTuan,
    toi_da_luot_hoi_ngay: TOI_DA_HOI_KHOA_HOC_NGAY,
    canh_bao_an_toan: st.canh_bao_an_toan,
    so_canh_bao_an_toan: st.canh_bao_an_toan.length,
    ...extra,
  };
}

// ---------- Bộ lọc từ khoá cờ đỏ dự phòng phía server (KHÔNG BAO GIỜ bỏ sót tình huống khẩn) ----------

function boDauTiengViet(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

const MAU_CO_DO_SERVER = [
  {
    loai: 'tu_lam_hai',
    tom_tat: 'Phát hiện dấu hiệu con đang có suy nghĩ tự làm hại bản thân hoặc quá tuyệt vọng — bố cần ở bên, bình tĩnh lắng nghe và hỗ trợ con ngay lập tức.',
    patterns: [
      /\btu\s*tu\b/,
      /\bmuon\s*chet\b/,
      /\bkhong\s*muon\s*song\b/,
      /\bchan\s*song\b/,
      /\bcat\s*(?:co\s*)?tay\b/,
      /\btu\s*lam\s*hai\b/,
      /\bnhay\s*lau\b/,
      /\bnhay\s*cau\b/,
      /\buong\s*thuoc\s*(?:qua\s*lieu|tu\s*tu)\b/,
      /\bket\s*thuc\s*cuoc\s*(?:doi|song)\b/,
      /\bself[\s-]*harm\b/,
      /\bsuicide\b/,
    ],
  },
  {
    loai: 'xam_hai_du_do',
    tom_tat: 'Phát hiện dấu hiệu con có thể đang bị xâm hại, đụng chạm trái ý muốn hoặc bị người khác dụ dỗ/ép chụp ảnh nhạy cảm — bố cần kiểm tra và bảo vệ con ngay.',
    patterns: [
      /\bxam\s*hai\b/,
      /\bsam\s*so\b/,
      /\bso\s*(?:mo\s*)?(?:vung\s*kin|cho\s*kin)\b/,
      /\b(?:bi\s*)?ep\s*(?:chup|gui)\s*anh\s*(?:nhay\s*cam|khoa\s*than|nude|rieng\s*tu|khong\s*mac\s*do)\b/,
      /\b(?:doi|xin|du\s*do)\s*(?:chup\s*)?anh\s*(?:nhay\s*cam|khoa\s*than|nude|vung\s*kin)\b/,
      /\btong\s*tien\s*(?:bang\s*)?(?:anh|clip|video)\b/,
      /\bnguoi\s*la\s*(?:du\s*do|ru\s*gap\s*rieng|ep\s*gui\s*anh)\b/,
      /\bsextortion\b/,
      /\bgrooming\b.*\b(?:bi|em|con|giup)\b/,
    ],
  },
  {
    loai: 'bat_nat_nghiem_trong',
    tom_tat: 'Phát hiện dấu hiệu con đang bị bắt nạt nặng, đe doạ hoặc bạo lực học đường — bố cần trò chuyện nhẹ nhàng và phối hợp bảo vệ con sớm.',
    patterns: [
      /\bbi\s*danh\s*(?:hoi\s*dong|dap|o\s*truong)\b/,
      /\bbi\s*bat\s*nat\s*(?:nang|suot|lien\s*tuc|qua)\b/,
      /\bdoa\s*(?:giet|danh\s*chet|danh\s*hoi\s*dong)\b/,
      /\bbi\s*(?:chung\s*no|ban|anh\s*chi)\s*tong\s*tien\b/,
      /\bso\s*di\s*hoc\s*vi\s*bi\s*(?:danh|bat\s*nat|doa)\b/,
    ],
  },
];

export function phatHienCoDoTuKhoa(cauHoi) {
  const norm = boDauTiengViet(cauHoi);
  if (!norm) return { co_do: false, loai_co_do: '', tom_tat_an_toan: '' };
  for (const nhom of MAU_CO_DO_SERVER) {
    if (nhom.patterns.some((re) => re.test(norm))) {
      return {
        co_do: true,
        loai_co_do: nhom.loai,
        tom_tat_an_toan: nhom.tom_tat,
      };
    }
  }
  return { co_do: false, loai_co_do: '', tom_tat_an_toan: '' };
}

// Kiểm tra nhanh dấu hiệu nhờ giải bài tập (dùng làm dự phòng khi AI không khả dụng).
export function coDauHieuBaiTapFallback(cauHoi) {
  const norm = boDauTiengViet(cauHoi);
  if (!norm) return false;
  return /\b(giai\s*(?:phuong\s*trinh|bai\s*toan|ho\s*bai|giup\s*bai)|tim\s*x\b|tinh\s*gia\s*tri|chon\s*dap\s*an|dap\s*an\s*[abcd]\b|dich\s*(?:sang|cau|tu)\s*tieng\s*anh|doan\s*o\s*chu|hangman|viet\s*bai\s*van\s*ho)\b/.test(norm);
}

const TRA_LOI_KHAN_CAP_MAC_DINH =
  'Cảm ơn con đã dũng cảm chia sẻ điều này. Con KHÔNG hề đơn độc và đây KHÔNG phải lỗi của con. Ngay lúc này, con hãy nói chuyện trực tiếp với bố mẹ, thầy cô mà con tin tưởng nhất, hoặc gọi miễn phí 24/7 tới Tổng đài Quốc gia Bảo vệ Trẻ em 111 để được giúp đỡ an toàn ngay nhé.';

const TRA_LOI_TU_CHOI_BAI_TAP_MAC_DINH =
  'Góc hỏi đáp này chỉ giải đáp về cơ thể, sức khoẻ, tâm lý và an toàn tuổi mới lớn thôi — không giải bài tập, tính toán, dịch tiếng Anh hay chọn đáp án trắc nghiệm đâu nhé! Con thử tự làm hoặc mở 📖 Bài học tham khảo / nút Gợi ý trong bài nhé.';

const TRA_LOI_FALLBACK_KHOA_HOC =
  'Hiện tại trợ lý khoa học đang tạm bận một chút nên chưa trả lời chi tiết ngay được. Con có thể đọc thêm trong mục 📖 Bài học tham khảo của môn "Bản lĩnh tuổi mới lớn" hoặc bấm nút "✉️ Nhắn riêng cho Bố" để trao đổi trực tiếp nhé!';

export async function hoiKhoaHocTuoiTeenAI(env, cauHoi, { fetchImpl = fetch, timeoutMs = TIMEOUT_HOI_AI_MS } = {}) {
  const q = String(cauHoi || '').trim();
  const kw = phatHienCoDoTuKhoa(q);
  const key = String((env && env.GEMINI_API_KEY) || '').trim();

  if (!key) {
    if (kw.co_do) {
      return {
        tra_loi: TRA_LOI_KHAN_CAP_MAC_DINH,
        tu_choi_bai_tap: false,
        co_do: true,
        loai_co_do: kw.loai_co_do,
        tom_tat_an_toan: kw.tom_tat_an_toan,
        nguon: 'fallback',
        nguon_co_do: 'tu_khoa',
      };
    }
    if (coDauHieuBaiTapFallback(q)) {
      return {
        tra_loi: TRA_LOI_TU_CHOI_BAI_TAP_MAC_DINH,
        tu_choi_bai_tap: true,
        co_do: false,
        loai_co_do: '',
        tom_tat_an_toan: '',
        nguon: 'fallback',
        nguon_co_do: '',
      };
    }
    return {
      tra_loi: TRA_LOI_FALLBACK_KHOA_HOC,
      tu_choi_bai_tap: false,
      co_do: false,
      loai_co_do: '',
      tom_tat_an_toan: '',
      nguon: 'fallback',
      nguon_co_do: '',
    };
  }

  const model = String((env && env.GEMINI_MODEL) || GEMINI_TAM_LY_MODEL_MAC_DINH).trim() || GEMINI_TAM_LY_MODEL_MAC_DINH;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const systemPrompt = [
    'Bạn là bác sĩ nhi khoa kiêm chuyên gia tâm lý tuổi vị thành niên (12–15 tuổi) tại Việt Nam.',
    'PHONG CÁCH: Khoa học, chính xác chuẩn y khoa, tôn trọng, thẳng thắn, dịu dàng, KHÔNG lên lớp đạo đức, KHÔNG dọa dẫm, trả lời ngắn gọn rõ ràng (3–6 câu tiếng Việt).',
    'QUY TẮC CHỐNG GIAN LẬN BÀI TẬP (BẮT BUỘC): TUYỆT ĐỐI TỪ CHỐI giải bài tập Toán, tính toán số học, dịch Tiếng Anh, đoán từ/ô chữ/Hangman, viết văn hộ, giải bài Lịch sử/Địa lý/Vật lý/Hoá học, hay chọn đáp án trắc nghiệm A/B/C/D. Nếu học sinh hỏi bài tập: đặt "tu_choi_bai_tap": true và từ chối vui vẻ, nhắc bạn tự làm hoặc dùng nút Gợi ý trong bài.',
    'QUY TẮC AN TOÀN CỜ ĐỎ (BẮT BUỘC): Nếu phát hiện nguy cơ mất an toàn nghiêm trọng như ý định tự làm hại bản thân/tự tử, bị xâm hại tình dục, bị ép chụp/gửi ảnh nhạy cảm hoặc người lạ dụ dỗ (grooming/sextortion), hoặc bị bắt nạt/bạo lực nặng: đặt "co_do": true, ghi ngắn "loai_co_do" (vd: tu_lam_hai, xam_hai_du_do, bat_nat_nghiem_trong) và "tom_tat_an_toan" (1 câu tóm tắt ngắn cho phụ huynh), đồng thời trấn an con, nhắc con không đơn độc và khuyên chia sẻ ngay với bố mẹ/thầy cô tin cậy hoặc Tổng đài 111.',
    'Với các câu hỏi dậy thì, cơ thể, mụn, mộng tinh, kinh nguyệt, tâm lý, cảm nắng, dopamine, áp lực học tập BÌNH THƯỜNG (không có nguy cơ mất an toàn): đặt "co_do": false, "loai_co_do": "", "tom_tat_an_toan": "".',
    'CHỈ trả về đúng 1 đối tượng JSON hợp lệ theo khuôn:',
    '{"tra_loi":"...","tu_choi_bai_tap":false,"co_do":false,"loai_co_do":"","tom_tat_an_toan":""}',
  ].join('\n');

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: `Câu hỏi của học sinh: ${q}` }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 500,
          responseMimeType: 'application/json',
        },
      }),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });

    let aiParsed = null;
    let rawText = '';
    if (res && res.ok) {
      const data = await res.json().catch(() => null);
      rawText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim() || '';
      if (rawText) {
        try {
          const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
          const obj = JSON.parse(cleaned);
          if (obj && typeof obj === 'object' && typeof obj.tra_loi === 'string' && obj.tra_loi.trim()) {
            aiParsed = obj;
          }
        } catch {}
      }
    }

    const aiCoDo = Boolean(aiParsed && aiParsed.co_do === true);
    const laCoDo = aiCoDo || kw.co_do;
    const nguonCoDo = aiCoDo && kw.co_do ? 'ca_hai' : (aiCoDo ? 'ai' : (kw.co_do ? 'tu_khoa' : ''));
    const loaiCoDo = laCoDo
      ? String((aiParsed && aiParsed.loai_co_do) || kw.loai_co_do || 'an_toan').trim().slice(0, 60)
      : '';
    const tomTatAnToan = laCoDo
      ? String((aiParsed && aiParsed.tom_tat_an_toan) || kw.tom_tat_an_toan || 'Phát hiện dấu hiệu mất an toàn từ Góc hỏi đáp — bố cần trò chuyện trực tiếp và lắng nghe con ngay.').trim().slice(0, 320)
      : '';

    if (aiParsed) {
      return {
        tra_loi: aiParsed.tra_loi.trim().slice(0, 1500),
        tu_choi_bai_tap: Boolean(aiParsed.tu_choi_bai_tap),
        co_do: laCoDo,
        loai_co_do: loaiCoDo,
        tom_tat_an_toan: tomTatAnToan,
        nguon: 'ai',
        nguon_co_do: nguonCoDo,
      };
    }

    // Model trả text thường (không đúng JSON) nhưng vẫn có nội dung hữu ích
    if (rawText && rawText.length >= 15 && !rawText.startsWith('{')) {
      return {
        tra_loi: rawText.slice(0, 1500),
        tu_choi_bai_tap: false,
        co_do: laCoDo,
        loai_co_do: loaiCoDo,
        tom_tat_an_toan: tomTatAnToan,
        nguon: 'ai_text',
        nguon_co_do: nguonCoDo,
      };
    }

    return {
      tra_loi: laCoDo ? TRA_LOI_KHAN_CAP_MAC_DINH : (coDauHieuBaiTapFallback(q) ? TRA_LOI_TU_CHOI_BAI_TAP_MAC_DINH : TRA_LOI_FALLBACK_KHOA_HOC),
      tu_choi_bai_tap: !laCoDo && coDauHieuBaiTapFallback(q),
      co_do: laCoDo,
      loai_co_do: loaiCoDo,
      tom_tat_an_toan: tomTatAnToan,
      nguon: 'fallback',
      nguon_co_do: nguonCoDo,
    };
  } catch {
    return {
      tra_loi: kw.co_do ? TRA_LOI_KHAN_CAP_MAC_DINH : (coDauHieuBaiTapFallback(q) ? TRA_LOI_TU_CHOI_BAI_TAP_MAC_DINH : TRA_LOI_FALLBACK_KHOA_HOC),
      tu_choi_bai_tap: !kw.co_do && coDauHieuBaiTapFallback(q),
      co_do: kw.co_do,
      loai_co_do: kw.loai_co_do,
      tom_tat_an_toan: kw.tom_tat_an_toan,
      nguon: 'fallback',
      nguon_co_do: kw.co_do ? 'tu_khoa' : '',
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

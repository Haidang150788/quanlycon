// Worker quanlycon — server dieu khien may tinh cua con.
// Hai loai khach:
//   1) Dien thoai bo me: /api/* dang nhap bang PIN hoac quet QR ghep (cookie phien).
//   2) May con (agent Windows): /api/may/*, xac thuc bang Bearer <khoa may>.
// Nhieu gia dinh dung chung (cot gd o moi bang). Gia dinh 1 = nha chu server: secret PIN + AGENT_TOKEN cu.
// Gia dinh khac: chu server tao ma moi tren web => cai may bang ma moi (/api/dang-ky) => quet QR ghep dien thoai.
// Moi quyet dinh "luc nay co chan khong" agent tu tinh theo GIO SERVER gui kem (khong tin dong ho may con).
// Cung mot luat duoc viet lai o agent/lich.go — sua mot ben phai sua ben kia (co test o ca hai).
import { DANH_MUC, NHOM, MA_HOP_LE, LOC_XAU_THEM, LOC_XAU_GAN_NHAM } from './danhmuc.js';
import {
  dangChan, dangGioKhoa, locXauDangBat, chuanHoaCauHinh, quyTacTuDuongDan, danhSachCho, ngayVN,
  QUY_CHOI_MAC_DINH, chuanHoaQuyChoi, capNhatQuyChoi, giayConLive, dinhDangGiay,
  batDauQuyChoi, tamDungQuyChoi, dieuChinhQuyChoi, caiDatQuyChoi,
  HAN_LAM_BAI_MS, HAN_ROI_TRANG_MS, tinhVangMs, CHE_DO_LAM_BAI_MAC_DINH, chuanHoaCheDoLamBai, capNhatCheDoLamBai, daXacNhanKhoaLamBai,
  MANIFEST_URL_MAC_DINH, PHIEN_BAN_OTA_TOI_THIEU, soSanhSemVer, chuanHoaPhatHanh,
} from './luat.js';
import { guiPush, khoaCongKhai } from './push.js';
import { traKenh } from './kenh.js';
import {
  HAN_MOI_MS, TOI_DA_MAY_MOI, HAN_GHEP_MS, taoMaMoi, chuanHoaMaMoi, lyDoMaMoiHong, taoKhoaMay, taoPhien, taoMaGhep,
  taoMaGiaDinh, taoIdMay, bam, bamPin, pinHopLe, khoaCaiDat, taoMaHoc, chuanHoaMaHoc,
} from './giadinh.js';
import {
  NGUONG_QUA_NHANH_GIAY, NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY, GIOI_HAN_OUTLIER_GIAY, TOI_DA_LICH_SU_BAI,
  CAP_DO_KHO, DO_KHO_SANG_CAP, TEN_DO_KHO, SAN_DO_KHO_HOP_LE,
  tinhThoiGianLamBaiGiay, laQuaNhanh, capSanTheoCauHinh, capKhoiDauTheoCauHinh,
  chonDoKhoChoBai, capNhatMucDoChuyenDe, danhGiaTocDoChung,
} from './toan7.js';
import {
  MON_HOC, TAT_CA_CHUYEN_DE, HOC_CAU_HINH_TONG_MAC_DINH, chuanHoaHocCauHinhTong,
  dsChuyenDeHoatDong, chonChuyenDeTheoMon, sinhBaiTap, chamBaiTap, toiDaLuot,
  tinhThuongBai, taoHatGiong, giaiThichLoiSaiTong, layTaiLieuChuyenDe, thongTinChuyenDe,
  apDungNangBacCheoToanMon, conTrongKho,
} from './hoc_tap.js';
import { themTnGanDay } from './chon_cau.js';
import { chuanHoaSoOnLai, ghiCauSai, ghiCauDung, cauDenHan, dsCauHaySai, chiCauConTrongKho } from './on_lai.js';
import {
  GEMINI_MODEL_MAC_DINH, TOI_DA_AI_NGAY, docLuotAIHomNay, giaiThichLoiSaiAI, bienTauLoiVanAI,
} from './gia_su_ai.js';
import {
  HAN_MANG_MAY_MS, chuanHoaWifiSsid, chuanHoaMac, chuanHoaIp, chuanHoaMangMay,
  chuanHoaDsWifi, chuanHoaDsMac, kiemTraMangONha,
} from './wifi_nha.js';
import {
  GOI_DAU_TRUONG, MA_GOI_HOP_LE, TOI_DA_SAO, TONG_CAU_GOI, THOI_GIAN_GOI_GIAY, soDungCanDuocThuong,
  CAP_GOI_20_MAX, TOI_DA_LICH_SU_GOI, GRACE_HET_GIO_MS,
  chuanHoaTienDoDauTruong, danhSachGoiChoClient, tinhDiemCauGoi,
  capNhatCapGoi20, sinhCauChoGoi, goiChoCon, fmtThoiLuongNgan,
} from './dau_truong.js';
import {
  O_CHU_CAU_HINH, LOAI_OCHU_HOP_LE, PHAT_GOI_Y_GIAY, TOI_DA_LICH_SU_OCHU,
  HANGMAN_CAU_HINH, LOAI_HANGMAN_HOP_LE, HANGMAN_TOI_DA_SAI, TOI_DA_TU_HANGMAN_GAN_NHAT,
  taoBangOChu, tinhThuongOChu, oChuChoCon, tongKetTuVungOChu, chamBangOChu,
  taoVanHangman, tinhOChuHangman, tinhThuongHangman, hangmanChoCon,
  chuanHoaTienDoOChu, thongKeOChu,
} from './o_chu_anh.js';
import {
  GO_PHIM_CAU_HINH, LOAI_GO_PHIM_HOP_LE, TAI_LIEU_GO_PHIM,
  THUONG_KY_LUC_GIAY, WPM_TOI_DA_HOP_LE, TOI_DA_LICH_SU_GO_PHIM,
  taoVanGoPhim, chamVanGoPhim, thongKeGoPhim,
} from './go_phim.js';
import {
  TOI_DA_HOI_KHOA_HOC_NGAY,
  chuanHoaTamLy,
  ghiNhanCheckin,
  themTinNhanCon,
  danhDauConDaDocHoiAm,
  boTraLoiTinNhan,
  soLuotHoiHomNay,
  tangBoDemHoiKhoaHoc,
  themCanhBaoAnToan,
  tomTatTamLyChoCon,
  tomTatTamLyChoBo,
  hoiKhoaHocTuoiTeenAI,
} from './tam_ly.js';
import {
  chuanHoaStreak,
  doiChieuStreak,
  ghiNhanHocStreak,
  boKhoiPhucHoacChinhStreak,
  boTangKhienBang,
  tomTatStreak,
  dauTruongHoanThanhHopLe,
} from './streak.js';

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
const loi = (msg, status = 400) => json({ loi: msg }, status);
const docBody = (req) => req.json().catch(() => ({}));
const layIpClient = (req) => chuanHoaIp(req?.headers?.get('CF-Connecting-IP') || '');

// Phan mem la cho duyet toi da 2 phut, agent tu huy sau moc nay (agent/khoacai.go CHO_DUYET).
const HAN_CHAY_MS = 2 * 60e3;
// Xin them gio: con chua tra loi sau 30 phut thi coi nhu het han.
const HAN_GIO_MS = 30 * 60e3;
const TOI_DA_XIN_GIO_NGAY = 10;

const MAC_DINH = {
  bat: true,
  nen_tang: [...MA_HOP_LE],
  web_khac: [],
  chi_cho_phep: false,
  web_cho: [],
  giai_lao: [],
  gio_khoa: [],
  dong_trinh_duyet: true,
  khoa_cai: true,
  chup_phut: 10, // chup man hinh dinh ky (phut), 0 = tat
  chup_luc: 0, // Sep bam "Chup ngay"
  mo_tam_den: 0,
  khoa_luc: 0,
  loc_xau: true, // chan web nguoi lon + co bac moi luc, khong theo `bat`
  loc_xau_ngoai_le: [],
};

async function docCauHinh(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'cau_hinh')).first();
  if (!r) return { ...MAC_DINH };
  try { return chuanHoaCauHinh({ ...MAC_DINH, ...JSON.parse(r.v) }, MA_HOP_LE).cau_hinh; } catch { return { ...MAC_DINH }; }
}
async function ghiCauHinh(env, gd, ch) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'cau_hinh'), JSON.stringify(ch)).run();
}
async function docQuyChoi(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'quy_choi')).first();
  if (!r) return { ...QUY_CHOI_MAC_DINH };
  try { return chuanHoaQuyChoi(JSON.parse(r.v)); } catch { return { ...QUY_CHOI_MAC_DINH }; }
}
async function ghiQuyChoi(env, gd, q) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'quy_choi'), JSON.stringify(q)).run();
}
async function docVaCapNhatQuyChoi(env, gd, ch, now) {
  const q0 = await docQuyChoi(env, gd);
  const { quy, doi } = capNhatQuyChoi(q0, now, dangGioKhoa(ch, now));
  if (doi) await ghiQuyChoi(env, gd, quy);
  return quy;
}

// ---------- Bai tap 4 mon doi phut thuong (luu bang KV cai_dat, khong can migration D1) ----------
async function docHocCauHinhKhongTao(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_cau_hinh')).first();
  if (!r) return { ...HOC_CAU_HINH_TONG_MAC_DINH };
  try {
    const parsed = JSON.parse(r.v);
    const res = chuanHoaHocCauHinhTong(parsed, parsed);
    return res.cau_hinh || { ...HOC_CAU_HINH_TONG_MAC_DINH };
  } catch {
    return { ...HOC_CAU_HINH_TONG_MAC_DINH };
  }
}

async function capMaHocMoi(env) {
  for (let i = 0; i < 8; i++) {
    const ma = taoMaHoc();
    const ton = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind('hoc_ma:' + ma).first();
    if (!ton) return ma;
  }
  return taoMaHoc();
}

async function ghiHocCauHinh(env, gd, cfg, maCu = '') {
  const lenh = [
    env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
      .bind(khoaCaiDat(gd, 'hoc_cau_hinh'), JSON.stringify(cfg)),
  ];
  if (maCu && maCu !== cfg.ma_hoc) {
    lenh.push(env.DB.prepare('DELETE FROM cai_dat WHERE k=?').bind('hoc_ma:' + maCu));
  }
  if (cfg.ma_hoc) {
    lenh.push(env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
      .bind('hoc_ma:' + cfg.ma_hoc, String(gd)));
  }
  await env.DB.batch(lenh);
}

async function docHocCauHinh(env, gd) {
  const cfg = await docHocCauHinhKhongTao(env, gd);
  if (!cfg.ma_hoc) {
    cfg.ma_hoc = await capMaHocMoi(env);
    await ghiHocCauHinh(env, gd, cfg);
  }
  return cfg;
}

// goc = chuoi dang luu, dung de ghi co dieu kien o ghiHocPhien.
async function docHocPhienGoc(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_phien')).first();
  if (!r) return { phien: null, goc: null };
  try { return { phien: JSON.parse(r.v), goc: r.v }; } catch { return { phien: null, goc: r.v }; }
}

async function docHocPhien(env, gd) {
  return (await docHocPhienGoc(env, gd)).phien;
}

// Doi bai toi da 3 lan moi ngay (gio VN). So lan nam ngay trong hoc_phien de tinh luot va doi cau la MOT lan ghi.
const TOI_DA_DOI_BAI_NGAY = 3;

function soLanDoiBai(phien, now) {
  return phien && phien.doi_ngay === ngayVN(now) ? Math.max(0, Math.trunc(Number(phien.doi_so) || 0)) : 0;
}

function tomTatDoiBai(phien, now) {
  const daDung = Math.min(TOI_DA_DOI_BAI_NGAY, soLanDoiBai(phien, now));
  return { toi_da: TOI_DA_DOI_BAI_NGAY, da_dung: daDung, con_lai: TOI_DA_DOI_BAI_NGAY - daDung };
}

async function docTnGanDay(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_tn_gan_day')).first();
  if (!r) return {};
  try { return JSON.parse(r.v) || {}; } catch { return {}; }
}

async function ghiTnGanDay(env, gd, so) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'hoc_tn_gan_day'), JSON.stringify(so)).run();
}

async function docOnLai(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_on_lai')).first();
  if (!r) return chuanHoaSoOnLai(null);
  try { return chuanHoaSoOnLai(JSON.parse(r.v)); } catch { return chuanHoaSoOnLai(null); }
}

async function ghiOnLai(env, gd, so) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'hoc_on_lai'), JSON.stringify(so)).run();
}

async function docMangMay(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'mang_may')).first();
  if (!r) return chuanHoaMangMay(null);
  try { return chuanHoaMangMay(JSON.parse(r.v)); } catch { return chuanHoaMangMay(null); }
}

// Chi ghi khi phien chua bi yeu cau khac doi tu luc doc (bam hai lan, hai tab). Tra ve false neu da bi doi.
async function ghiHocPhien(env, gd, phien, goc) {
  const k = khoaCaiDat(gd, 'hoc_phien');
  const v = JSON.stringify(phien);
  const r = goc === null
    ? await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO NOTHING').bind(k, v).run()
    : await env.DB.prepare('UPDATE cai_dat SET v=? WHERE k=? AND v=?').bind(v, k, goc).run();
  return Number(r?.meta?.changes) > 0;
}

// Nho ban goc luc doc: ghi cham (nop bai, nhip may con) khong bat lai che do vua bi tat o yeu cau khac.
const GOC_CHE_DO = Symbol('goc');

async function docCheDoLamBai(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'che_do_lam_bai')).first();
  let cd = { ...CHE_DO_LAM_BAI_MAC_DINH };
  if (r) {
    try { cd = chuanHoaCheDoLamBai(JSON.parse(r.v)); } catch { /* giu mac dinh */ }
    cd[GOC_CHE_DO] = r.v;
  }
  return cd;
}

// Ban da doc tu kho: tra ve false neu yeu cau khac vua doi. Ban moi: ghi de.
async function ghiCheDoLamBai(env, gd, cd) {
  const k = khoaCaiDat(gd, 'che_do_lam_bai');
  const v = JSON.stringify(cd);
  if (cd[GOC_CHE_DO]) {
    const r = await env.DB.prepare('UPDATE cai_dat SET v=? WHERE k=? AND v=?').bind(v, k, cd[GOC_CHE_DO]).run();
    return Number(r?.meta?.changes) > 0;
  }
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
  return true;
}

// Nhip cua trang /hoc de rieng mot khoa, khong tranh ghi voi nhip 2 giay cua may con.
async function docNhipHoc(env, gd, batLuc) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'lam_bai_nhip')).first();
  try {
    const o = JSON.parse(r.v);
    return o.bat_luc === batLuc ? Number(o.luc) || 0 : 0;
  } catch { return 0; }
}

async function ghiNhipHoc(env, gd, batLuc, luc) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'lam_bai_nhip'), JSON.stringify({ bat_luc: batLuc, luc })).run();
}

async function docVaCapNhatCheDoLamBai(env, gd, now, dangChoi = false) {
  const cd = await docCheDoLamBai(env, gd);
  const { doi, het_han } = capNhatCheDoLamBai(cd, now, dangChoi);
  if (!doi) return cd;
  const res = await huyCheDoLamBaiVaBaiDo(env, gd, now, het_han ? 'het_han' : 'choi');
  if (het_han && res.da_tat) await ghiNhatKy(env, gd, null, 'lam_bai', `Tự mở khoá: 45 phút không thao tác${ghiChuDaBo(res)}`, now);
  return res.che_do;
}

// May con hoi server: cong thoi gian roi trang, du 3 phut thi tat che do lam bai.
async function capNhatNhipMay(env, gd, cd, now, body, mayId) {
  let doi = false;
  if (cd.theo_nhip) {
    cd.vang_ms = tinhVangMs(cd, await docNhipHoc(env, gd, cd.bat_luc), now);
    cd.may_hoi_luc = now;
    doi = true;
    if (cd.vang_ms >= HAN_ROI_TRANG_MS) {
      const res = await huyCheDoLamBaiVaBaiDo(env, gd, now, 'roi_trang', cd);
      if (res.da_tat) await ghiNhatKy(env, gd, mayId, 'lam_bai', `Tự mở khoá: con rời trang học${ghiChuDaBo(res)}`, now);
      return res.che_do;
    }
  }
  if (body.da_khoa_lam_bai === true && Number(body.lam_bai_bat_luc) === cd.bat_luc) {
    cd.may_xac_nhan_khoa_luc = now;
    cd.may_id = mayId;
    doi = true;
  } else if (body.da_khoa_lam_bai === false && cd.may_xac_nhan_khoa_luc > 0 && (!cd.may_id || cd.may_id === mayId)) {
    cd.may_xac_nhan_khoa_luc = 0;
    doi = true;
  }
  if (doi) await ghiCheDoLamBai(env, gd, cd);
  return cd;
}

function tomTatCheDoLamBai(cd, now) {
  const bat = !!(cd && cd.bat);
  const moc = bat ? (cd.hoat_dong_cuoi || cd.bat_luc) : 0;
  return {
    bat,
    bat_luc: bat ? cd.bat_luc : 0,
    hoat_dong_cuoi: bat ? cd.hoat_dong_cuoi : 0,
    het_han_luc: bat && moc > 0 ? moc + HAN_LAM_BAI_MS : 0,
    may_xac_nhan_khoa_luc: bat ? (cd.may_xac_nhan_khoa_luc || 0) : 0,
    da_xac_nhan_khoa: daXacNhanKhoaLamBai(cd, now),
    tat_ly_do: bat ? '' : (cd?.tat_ly_do || ''),
    tat_da_bo: bat ? [] : (cd?.tat_da_bo || []),
  };
}

function ghiChuDaBo(res) {
  const ds = [
    res.da_huy_bai_do ? 'đã huỷ bài đang làm dở' : '',
    res.da_chot_goi ? 'đã tự chốt gói Đấu trường đang mở' : '',
    res.da_huy_ochu ? 'đã huỷ bảng Ô chữ đang dở' : '',
    res.da_huy_hangman ? 'đã huỷ ván Hangman đang dở' : '',
    res.da_huy_gophim ? 'đã huỷ ván Gõ phím đang dở' : '',
  ].filter(Boolean).join(', ');
  return ds ? ' — ' + ds : '';
}

// Cau bo do tinh nhu "Xem loi giai": khong thuong, vao danh sach hoi lai sau 1 ngay, khong tru luot doi bai.
// Tra ve false neu cau vua duoc cham hoac bo o yeu cau khac.
async function boCauDangDo(env, gd, cfg, phien, phienGoc, now, lyDo, roiLuc) {
  const [tk, mucDoCu] = await Promise.all([docHocThongKe(env, gd), docMucDoChuyenDe(env, gd)]);
  phien.trang_thai = 'da_huy';
  phien.huy_luc = now;
  phien.huy_ly_do = lyDo;
  phien.da_thuong = true;
  phien.giay_thuong = 0;
  const xong = await ketThucKhongLamDuoc(env, gd, cfg, {
    phien, phienGoc, tk, mucDoCu, now: roiLuc, boDo: true, ...soLieuCuaBai(tk, phien, roiLuc),
  });
  if (!xong) return false;
  await ghiHocThongKe(env, gd, tk);
  if (phien.dang_bai) await ghiOnLai(env, gd, ghiCauSai(await docOnLai(env, gd), { ...phien, tra_loi: '' }, now));
  return true;
}

// Chong lach "xem de -> thoat ra hoi AI -> quay lai nop": tat che_do_lam_bai + bo cau dang do + chot goi dau truong + huy bang o chu/hangman/go phim dang do.
// cdMay: ban che do ma nhip may con vua doc. Neu con vua thao tac xen vao thi thoi, nhip sau (2 giay) xet lai.
async function huyCheDoLamBaiVaBaiDo(env, gd, now, lyDo, cdMay = null) {
  const [cd0, { phien, goc: phienGoc }, goiDo, ochuDo, hmDo, gpDo] = await Promise.all([
    cdMay || docCheDoLamBai(env, gd),
    docHocPhienGoc(env, gd),
    docGoiHienTai(env, gd),
    docOChuHienTai(env, gd),
    docHangmanHienTai(env, gd),
    docGoPhimHienTai(env, gd),
  ]);
  const coBaiDo = !!phien && phien.trang_thai === 'dang_lam';
  const coGoiDo = !!goiDo && !goiDo.da_chot;
  const cheDoMoi = {
    ...CHE_DO_LAM_BAI_MAC_DINH,
    tat_luc: now,
    tat_ly_do: lyDo,
    tat_da_bo: [coBaiDo && 'bai', coGoiDo && 'goi', ochuDo && 'ochu', hmDo && 'hangman', gpDo && 'gophim'].filter(Boolean),
  };
  let daTat = false;
  if (cd0.bat) {
    daTat = await ghiCheDoLamBai(env, gd, { ...cheDoMoi, [GOC_CHE_DO]: cd0[GOC_CHE_DO] });
    if (!daTat && cdMay) return { che_do: await docCheDoLamBai(env, gd), da_tat: false };
    // Nhip may con ghi xen vao giua: van phai tat. Chi khong tinh la minh tat neu yeu cau khac da tat roi.
    for (let thu = 0; thu < 5 && !daTat; thu++) {
      const cd = await docCheDoLamBai(env, gd);
      if (!cd.bat || cd.bat_luc !== cd0.bat_luc) break;
      daTat = await ghiCheDoLamBai(env, gd, { ...cheDoMoi, [GOC_CHE_DO]: cd[GOC_CHE_DO] });
    }
  }
  const cfg = coBaiDo || coGoiDo ? await docHocCauHinhKhongTao(env, gd) : null;
  const daHuyBaiDo = coBaiDo
    && await boCauDangDo(env, gd, cfg, phien, phienGoc, now, lyDo, lyDo === 'roi_trang' ? now - cd0.vang_ms : now);
  const daHuyOChu = !!ochuDo;
  const daHuyHangman = !!hmDo;
  const daHuyGoPhim = !!gpDo;
  await Promise.all([
    daHuyOChu && xoaOChuHienTai(env, gd),
    daHuyHangman && xoaHangmanHienTai(env, gd),
    daHuyGoPhim && xoaGoPhimHienTai(env, gd),
  ]);
  const goiVuaChot = coGoiDo ? await chotGoiDauTruong(env, gd, cfg, goiDo, now, 'thoat_phien') : null;
  return {
    che_do: cheDoMoi,
    da_tat: daTat,
    da_huy_bai_do: daHuyBaiDo,
    da_huy_ochu: daHuyOChu,
    da_huy_hangman: daHuyHangman,
    da_huy_gophim: daHuyGoPhim,
    da_chot_goi: !!goiVuaChot,
    goi_vua_chot: goiVuaChot,
  };
}

// ---------- Dau truong 3 goi cau hoi 10p / 15p / 20p (luu KV cai_dat, khong can migration D1) ----------
// Nho ban goc luc doc de chi ghi/xoa khi goi chua bi yeu cau khac doi (khoa Symbol nen khong lot vao JSON).
const GOC_GOI = Symbol('goc');
const LOI_GOI_DA_DOI = 'Gói Đấu trường này vừa được chấm ở yêu cầu khác rồi';

async function docGoiHienTai(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'goi_hien_tai')).first();
  if (!r) return null;
  try {
    const o = JSON.parse(r.v);
    if (!o || typeof o !== 'object' || !o.goi_id) return null;
    o[GOC_GOI] = r.v;
    return o;
  } catch {
    return null;
  }
}

// Goi moi: ghi de. Goi da doc tu kho: tra ve false neu yeu cau khac vua doi hoac chot goi.
async function ghiGoiHienTai(env, gd, goi) {
  if (goi[GOC_GOI]) {
    const r = await env.DB.prepare('UPDATE cai_dat SET v=? WHERE k=? AND v=?')
      .bind(JSON.stringify(goi), khoaCaiDat(gd, 'goi_hien_tai'), goi[GOC_GOI]).run();
    return Number(r?.meta?.changes) > 0;
  }
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'goi_hien_tai'), JSON.stringify(goi)).run();
  return true;
}

async function xoaGoiHienTai(env, gd, goi) {
  const r = await env.DB.prepare('DELETE FROM cai_dat WHERE k=? AND v=?').bind(khoaCaiDat(gd, 'goi_hien_tai'), goi[GOC_GOI]).run();
  return Number(r?.meta?.changes) > 0;
}

async function docTienDoDauTruong(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'dau_truong_tien_do')).first();
  if (!r) return chuanHoaTienDoDauTruong(null);
  try {
    return chuanHoaTienDoDauTruong(JSON.parse(r.v));
  } catch {
    return chuanHoaTienDoDauTruong(null);
  }
}

async function ghiTienDoDauTruong(env, gd, td) {
  const sach = chuanHoaTienDoDauTruong(td);
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'dau_truong_tien_do'), JSON.stringify(sach)).run();
}

async function kiemTraBaoVeGoi(env, gd, cfg, reqIp, now) {
  if (!cfg.bat) return { res: loi('Bố mẹ đang tạm tắt mục bài tập đổi phút thưởng', 403) };
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) {
      return { res: json({ loi: ktMang.ly_do, o_nha: false, ly_do_mang: ktMang.ly_do, ngoai_mang_nha: true }, 403) };
    }
  }
  const ch = await docCauHinh(env, gd);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  if (q.dang_choi) return { res: loi(LOI_DANG_GIO_CHOI, 409) };

  const cdLm = await docVaCapNhatCheDoLamBai(env, gd, now, false);
  if (cfg.bat_buoc_khoa_lam_bai !== false) {
    if (!cdLm.bat) {
      return { res: json({ loi: 'Cần bật Chế độ làm bài (khoá các web khác) trước khi vào Đấu trường', can_khoa_lam_bai: true }, 403) };
    }
    if (!daXacNhanKhoaLamBai(cdLm, now)) {
      return { res: json({ loi: 'Đang chờ máy tính của con xác nhận đã khoá các web khác…', dang_cho_may_khoa: true, mat_khoa_lam_bai: true }, 423) };
    }
  }
  if (cdLm.bat) {
    cdLm.hoat_dong_cuoi = now;
    await ghiCheDoLamBai(env, gd, cdLm);
  }
  return { ch, q, cdLm };
}

const tomTatCauSaiGoi = (cauSo, cau, conChon) => ({
  cau_so: cauSo,
  ten_chuyen_de: cau.ten_chuyen_de,
  de_bai: cau.de_bai,
  svg: cau.svg || '',
  con_chon: conChon,
  dap_an_hien_thi: cau.dap_an_hien_thi,
  loi_giai: cau.loi_giai,
});

async function chotGoiDauTruong(env, gd, cfg, goi, now, lyDo = 'hoan_thanh', ctxDaDoc = {}) {
  if (!goi || goi.da_chot) return null;
  // Ai xoa duoc goi thi nguoi do tinh thuong: nop trung, bam hai lan khong thuong hai lan.
  if (!(await xoaGoiHienTai(env, gd, goi))) return null;
  goi.da_chot = true;

  // Neu dang mo 1 cau co Ngoi sao hi vong ma het gio / nop som / thoat phien => coi nhu sai, tru dung thuong_cau_giay (kep >= 0).
  let matSaoDangMo = false;
  const cauSai = Array.isArray(goi.cau_sai) ? goi.cau_sai : [];
  if (goi.trang_thai_cau === 'dang_tra_loi' && goi.cau_hien_tai) {
    const cMo = goi.cau_hien_tai;
    cauSai.push(tomTatCauSaiGoi(goi.cau_so, cMo, ''));
    if (cMo.co_sao) {
      const kqSao = tinhDiemCauGoi({
        dung: false,
        co_sao: true,
        thuong_cau_giay: goi.thuong_cau_giay,
        diem_hien_tai: goi.diem_giay,
      });
      goi.diem_giay = kqSao.diem_giay;
      goi.so_sai = (goi.so_sai || 0) + 1;
      goi.sao_thua = (goi.sao_thua || 0) + 1;
      if (!Array.isArray(goi.ket_qua_cau)) goi.ket_qua_cau = [];
      goi.ket_qua_cau.push({
        cau_so: goi.cau_so,
        chuyen_de: cMo.chuyen_de,
        co_sao: true,
        dung: false,
        delta_giay: kqSao.delta_giay,
        chua_tra_loi_mat_sao: true,
      });
      matSaoDangMo = true;
    }
    goi.cau_hien_tai = null;
  }

  const thoiGianThuc = Math.max(1, Math.round((now - (goi.bat_dau_luc || now)) / 1000));
  const tongThoiGianGiay = lyDo === 'het_gio'
    ? Math.min(goi.thoi_gian_giay || THOI_GIAN_GOI_GIAY, thoiGianThuc)
    : thoiGianThuc;

  const ch = ctxDaDoc.ch || await docCauHinh(env, gd);
  const q = ctxDaDoc.q || await docVaCapNhatQuyChoi(env, gd, ch, now);
  const tk = ctxDaDoc.tk || await docHocThongKe(env, gd);
  const tienDo = ctxDaDoc.tienDo || await docTienDoDauTruong(env, gd);

  const homNay = ngayVN(now);
  if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
  const h = tk.ngay[homNay];

  const diemGiay = Math.max(0, Math.round(Number(goi.diem_giay) || 0));
  const conDuocKiem = Math.max(0, (cfg.tran_ngay_giay || 1200) - (h.giay_kiem || 0));
  const soDungCan = soDungCanDuocThuong(goi.tong_cau || TONG_CAU_GOI);
  const duNua = (goi.so_dung || 0) >= soDungCan;
  const giayCong = duNua ? Math.min(diemGiay, conDuocKiem) : 0;
  const chamTran = duNua && diemGiay > 0 && giayCong < diemGiay;
  h.giay_kiem = (h.giay_kiem || 0) + giayCong;

  let qMoi = q;
  if (giayCong > 0) {
    qMoi = dieuChinhQuyChoi(qMoi, giayCong, null, now).quy;
    await ghiQuyChoi(env, gd, qMoi);
  }

  const { tien_do: tienDoMoi, thay_doi_cap_goi_20 } = capNhatCapGoi20(tienDo, {
    loai_goi: goi.loai_goi,
    so_dung: goi.so_dung || 0,
    tong_cau: goi.tong_cau || TONG_CAU_GOI,
    tong_thoi_gian_giay: tongThoiGianGiay,
  }, now);

  const mucLichSu = {
    goi_id: goi.goi_id,
    luc: now,
    loai_goi: goi.loai_goi,
    ten_goi: goi.ten_goi,
    muc_do: goi.muc_do,
    cap_goi_20: goi.loai_goi === 'goi_20' ? (goi.cap_goi_20 || 1) : null,
    so_dung: goi.so_dung || 0,
    so_sai: goi.so_sai || 0,
    so_cau_da_lam: Array.isArray(goi.ket_qua_cau) ? goi.ket_qua_cau.length : 0,
    tong_cau: goi.tong_cau || TONG_CAU_GOI,
    sao_thang: goi.sao_thang || 0,
    sao_thua: goi.sao_thua || 0,
    tong_thoi_gian_giay: tongThoiGianGiay,
    diem_giay: diemGiay,
    giay_cong: giayCong,
    du_nua: duNua,
    so_dung_can: soDungCan,
    cham_tran: chamTran,
    mat_sao_dang_mo: matSaoDangMo,
    ly_do_ket_thuc: lyDo,
  };
  tienDoMoi.lich_su_goi.unshift(mucLichSu);
  if (tienDoMoi.lich_su_goi.length > TOI_DA_LICH_SU_GOI) {
    tienDoMoi.lich_su_goi = tienDoMoi.lich_su_goi.slice(0, TOI_DA_LICH_SU_GOI);
  }

  await Promise.all([
    ghiTienDoDauTruong(env, gd, tienDoMoi),
    ghiHocThongKe(env, gd, tk),
  ]);

  const hopLeDauTruong = dauTruongHoanThanhHopLe(mucLichSu);
  const kqStreak = await apDungHocStreak(env, gd, now, {
    giay_hoc_them: giayCong,
    giay_hoc_hom_nay: giayHocTrongNgayTuTk(tk, now),
    hoan_thanh_dau_truong: hopLeDauTruong,
    nguon: 'dau_truong',
  }, { q: qMoi, tk });
  qMoi = kqStreak.q;

  const nhanCap20 = goi.loai_goi === 'goi_20' ? ` (Lv.${goi.cap_goi_20 || 1})` : '';
  const saoTxt = (goi.sao_thang || goi.sao_thua) ? `, ⭐+${goi.sao_thang || 0}/−${goi.sao_thua || 0}` : '';
  await ghiNhatKy(
    env, gd, null, 'hoc_toan',
    `Đấu trường ${goi.ten_goi}${nhanCap20}: đúng ${goi.so_dung || 0}/${goi.tong_cau || TONG_CAU_GOI} trong ${fmtThoiLuongNgan(tongThoiGianGiay)}${saoTxt}${duNua ? '' : `, chưa đủ ${soDungCan} câu đúng nên không có thưởng`} → +${dinhDangGiay(giayCong)} vào quỹ chơi (còn ${dinhDangGiay(giayConLive(qMoi, now))})`,
    now,
  );
  if (thay_doi_cap_goi_20) {
    await ghiNhatKy(env, gd, null, 'hoc_toan', `Gói 20 phút: ${thay_doi_cap_goi_20.ly_do}`, now);
  }

  return {
    ...mucLichSu,
    cau_sai: cauSai,
    cap_goi_20_moi: tienDoMoi.cap_goi_20,
    ly_do_cap_goi_20: tienDoMoi.ly_do_cap_goi_20,
    thay_doi_cap_goi_20,
    quy_choi_giay: giayConLive(qMoi, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    streak: kqStreak.tom_tat,
    streak_su_kien: kqStreak.su_kien,
  };
}

const LOI_DANG_GIO_CHOI = 'Đang trong giờ chơi — hãy bấm Tạm dừng chơi trước rồi mới vào chế độ Làm bài kiếm phút';

async function docMucDoChuyenDe(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'muc_do_chuyen_de')).first();
  if (!r) return {};
  try {
    const o = JSON.parse(r.v);
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

async function ghiMucDoChuyenDe(env, gd, md) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'muc_do_chuyen_de'), JSON.stringify(md || {})).run();
}

const THONG_KE_NGAY_MAC_DINH = () => ({
  giay_kiem: 0, giay_thuong_ky_luc: 0, giay_thuong_streak: 0,
  so_bai_dung: 0, so_bai_sai_het: 0, tu_lam: 0, dung_goi_y_1: 0, dung_goi_y_2: 0, chuoi_dung: 0, chuoi_max: 0,
  tong_giay_hop_le: 0, so_bai_giay_hop_le: 0, so_qua_nhanh: 0, so_doi_bai: 0, so_xem_loi_giai: 0,
});

// ---------- He thong Streak hoc tap (luu KV cai_dat, 0 migration D1) ----------

async function docStreak(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_streak')).first();
  if (!r) return chuanHoaStreak(null);
  try { return chuanHoaStreak(JSON.parse(r.v)); } catch { return chuanHoaStreak(null); }
}

async function ghiStreak(env, gd, st) {
  const sach = chuanHoaStreak(st);
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'hoc_streak'), JSON.stringify(sach)).run();
}

function giayHocTrongNgayTuTk(tk, now) {
  const homNay = ngayVN(now);
  const h = tk && tk.ngay && tk.ngay[homNay];
  if (!h) return 0;
  // Chi tinh phut thuong hoc tu 4 che do (giay_kiem + giay_thuong_ky_luc WPM), KHONG tinh giay_thuong_streak hay bo cong tay.
  return Math.max(0, Math.trunc(Number(h.giay_kiem) || 0)) + Math.max(0, Math.trunc(Number(h.giay_thuong_ky_luc) || 0));
}

async function docVaDoiChieuStreak(env, gd, now) {
  const st = await docStreak(env, gd);
  const dc = doiChieuStreak(st, now);
  if (dc.doi) {
    await ghiStreak(env, gd, dc.streak);
    for (const sk of dc.su_kien) {
      if (sk && sk.mo_ta) {
        await ghiNhatKy(env, gd, null, 'hoc_toan', `Streak: ${sk.mo_ta}`, now);
      }
    }
  }
  return dc.streak;
}

async function apDungHocStreak(env, gd, now, opts, ctx = {}) {
  const st = await docStreak(env, gd);
  const kq = ghiNhanHocStreak(st, opts, now);
  let qMoi = ctx.q;
  const tk = ctx.tk;

  if (kq.giay_thuong_streak > 0) {
    if (!qMoi) {
      const ch = await docCauHinh(env, gd);
      qMoi = await docVaCapNhatQuyChoi(env, gd, ch, now);
    }
    // Cong phut thuong moc Streak NGOAI tran 20p/ngay (khong cong vao h.giay_kiem!)
    qMoi = dieuChinhQuyChoi(qMoi, kq.giay_thuong_streak, null, now).quy;
    await ghiQuyChoi(env, gd, qMoi);

    if (tk) {
      const homNay = ngayVN(now);
      if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
      tk.ngay[homNay].giay_thuong_streak = (tk.ngay[homNay].giay_thuong_streak || 0) + kq.giay_thuong_streak;
      await ghiHocThongKe(env, gd, tk);
    }
  }

  if (kq.doi) {
    await ghiStreak(env, gd, kq.streak);
  }

  for (const sk of (kq.su_kien_doi_chieu || [])) {
    if (sk && sk.mo_ta) {
      await ghiNhatKy(env, gd, null, 'hoc_toan', `Streak: ${sk.mo_ta}`, now);
    }
  }
  if (kq.vua_thap_lua && kq.su_kien) {
    const quyTxt = qMoi ? ` (quỹ còn ${dinhDangGiay(giayConLive(qMoi, now))})` : '';
    await ghiNhatKy(env, gd, null, 'hoc_toan', `Streak: ${kq.su_kien.thong_diep}${quyTxt}`, now);
  }

  const giayTk = tk ? giayHocTrongNgayTuTk(tk, now) : 0;
  return {
    streak: kq.streak,
    tom_tat: tomTatStreak(kq.streak, now, giayTk),
    su_kien: kq.su_kien,
    q: qMoi,
    giay_thuong_streak: kq.giay_thuong_streak,
  };
}

async function docHocThongKe(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_thong_ke')).first();
  if (!r) return { ngay: {}, theo_chuyen_de: {}, lich_su_bai: [] };
  try {
    const o = JSON.parse(r.v);
    return {
      ngay: o && typeof o.ngay === 'object' && o.ngay ? o.ngay : {},
      theo_chuyen_de: o && typeof o.theo_chuyen_de === 'object' && o.theo_chuyen_de ? o.theo_chuyen_de : {},
      lich_su_bai: Array.isArray(o?.lich_su_bai) ? o.lich_su_bai : [],
    };
  } catch {
    return { ngay: {}, theo_chuyen_de: {}, lich_su_bai: [] };
  }
}

async function ghiHocThongKe(env, gd, tk) {
  // Giu toi da 14 ngay gan nhat va 50 bai lam gan nhat de KV gon nhe.
  const ngayKeys = Object.keys(tk.ngay || {}).sort();
  while (ngayKeys.length > 14) {
    delete tk.ngay[ngayKeys.shift()];
  }
  if (Array.isArray(tk.lich_su_bai) && tk.lich_su_bai.length > TOI_DA_LICH_SU_BAI) {
    tk.lich_su_bai = tk.lich_su_bai.slice(0, TOI_DA_LICH_SU_BAI);
  }
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'hoc_thong_ke'), JSON.stringify(tk)).run();
}

// CHONG GIAN LAN F12: tuyet doi KHONG gui dap_an, dap_an_hien_thi, loi_giai hay goi y chua mo xuong client!
// Bai hoc tham khao (tai_lieu) duoc gui kem de con doc mien phi (0% giam thuong) va KHONG chua dap an cau hien tai.
function baiChoCon(p, cfg) {
  if (!p) return null;
  const muc = Number(p.muc_goi_y) || 0;
  const sai = Number(p.so_lan_sai) || 0;
  const maxLuot = toiDaLuot(p);
  const daXong = p.trang_thai === 'da_xong';
  const infoCd = thongTinChuyenDe(p.chuyen_de);
  const out = {
    bai_id: p.bai_id,
    mon: p.mon || (infoCd ? infoCd.mon : 'toan'),
    ten_mon: p.ten_mon || (infoCd ? infoCd.ten_mon : 'Toán 7'),
    kieu: p.kieu || 'nhap',
    chuyen_de: p.chuyen_de,
    ten_chuyen_de: p.ten_chuyen_de,
    hoc_ky: p.hoc_ky,
    do_kho: p.do_kho,
    dang_bai: p.dang_bai,
    de_bai: p.de_bai,
    svg: p.svg || '',
    don_vi: p.don_vi || '',
    kieu_dap_an: p.kieu_dap_an || 'so',
    tai_lieu: p.tai_lieu || layTaiLieuChuyenDe(p.chuyen_de),
    muc_goi_y: muc,
    so_lan_sai: sai,
    toi_da_luot: maxLuot,
    con_luot: Math.max(0, maxLuot - sai),
    trang_thai: p.trang_thai,
    thuong_du_kien: tinhThuongBai(cfg, p),
    thuong_theo_muc: [0, 1, 2].map((g) => tinhThuongBai(cfg, { do_kho: p.do_kho, muc_goi_y: g })),
    hoi_lai: !!p.hoi_lai,
    bat_dau_luc: p.bat_dau_luc || p.tao_luc || 0,
  };
  if (p.kieu === 'trac_nghiem' && Array.isArray(p.lua_chon)) {
    // Chi gui ma & noi_dung, TUYET DOI khong gui truong danh dau dap an dung!
    out.lua_chon = p.lua_chon.map((o) => ({ ma: o.ma, noi_dung: o.noi_dung }));
    out.lua_chon_sai_da_chon = Array.isArray(p.lua_chon_sai_da_chon) ? [...p.lua_chon_sai_da_chon] : [];
  }
  if (muc >= 1) out.goi_y_1 = p.goi_y_1;
  if (muc >= 2) out.goi_y_2 = p.goi_y_2;
  if (daXong) {
    out.dap_an_hien_thi = p.dap_an_hien_thi;
    if (p.kieu === 'trac_nghiem') out.dap_an_dung_ma = p.dap_an;
    out.loi_giai = p.loi_giai;
    out.giay_thuong = p.giay_thuong || 0;
    out.thoi_gian_giay = p.thoi_gian_giay || 0;
    out.qua_nhanh = !!p.qua_nhanh;
  }
  return out;
}

async function xacThucMaHoc(req, env, url, body = null) {
  const raw = req.headers.get('x-ma-hoc') || url.searchParams.get('ma') || (body && body.ma) || '';
  const ma = chuanHoaMaHoc(raw);
  if (!ma) return null;
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind('hoc_ma:' + ma).first();
  if (!r) return null;
  const gd = Number(r.v);
  if (!Number.isInteger(gd) || gd < 1) return null;
  const cfg = await docHocCauHinhKhongTao(env, gd);
  if (!cfg.ma_hoc || !bang(cfg.ma_hoc, ma)) return null;
  return { gd, cfg };
}

function tomTatHomNay(tk, cfg, now) {
  const homNay = ngayVN(now);
  const h = (tk.ngay && tk.ngay[homNay]) || THONG_KE_NGAY_MAC_DINH();
  const soHopLe = h.so_bai_giay_hop_le || 0;
  return {
    ngay: homNay,
    giay_kiem: h.giay_kiem || 0,
    giay_thuong_ky_luc: h.giay_thuong_ky_luc || 0,
    giay_thuong_streak: h.giay_thuong_streak || 0,
    tran_ngay_giay: cfg.tran_ngay_giay,
    so_bai_dung: h.so_bai_dung || 0,
    so_bai_sai_het: h.so_bai_sai_het || 0,
    tu_lam: h.tu_lam || 0,
    dung_goi_y_1: h.dung_goi_y_1 || 0,
    dung_goi_y_2: h.dung_goi_y_2 || 0,
    chuoi_dung: h.chuoi_dung || 0,
    chuoi_max: h.chuoi_max || 0,
    tb_giay_hom_nay: soHopLe > 0 ? Math.round((h.tong_giay_hop_le || 0) / soHopLe) : null,
    so_qua_nhanh_hom_nay: h.so_qua_nhanh || 0,
    so_doi_bai: h.so_doi_bai || 0,
    so_xem_loi_giai: h.so_xem_loi_giai || 0,
  };
}

async function hocTrangThai(env, gd, cfg, reqIp = '') {
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  let q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  // Truoc khi doc bai: che do vua het han thi bai do bi bo ngay tai day.
  const cd = await docVaCapNhatCheDoLamBai(env, gd, now, q.dang_choi);
  let [tk, phien, mangMay, goiHienTai, tienDo, ochuHienTai, hangmanHienTai, tienDoGoPhim] = await Promise.all([
    docHocThongKe(env, gd),
    docHocPhien(env, gd),
    docMangMay(env, gd),
    docGoiHienTai(env, gd),
    docTienDoDauTruong(env, gd),
    docOChuHienTai(env, gd),
    docHangmanHienTai(env, gd),
    docTienDoGoPhim(env, gd),
  ]);
  const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
  const batBuocKhoa = cfg.bat_buoc_khoa_lam_bai !== false;
  const duocHienBai = ktMang.hop_le && !q.dang_choi && (!batBuocKhoa || daXacNhanKhoaLamBai(cd, now));

  let goiVuaChot = null;
  if (goiHienTai && !goiHienTai.da_chot && now >= (goiHienTai.het_gio_luc || 0)) {
    goiVuaChot = await chotGoiDauTruong(env, gd, cfg, goiHienTai, now, 'het_gio', { ch, q, tk, tienDo });
    goiHienTai = null;
    [q, tk, tienDo] = await Promise.all([
      docVaCapNhatQuyChoi(env, gd, ch, now),
      docHocThongKe(env, gd),
      docTienDoDauTruong(env, gd),
    ]);
  }

  const stStreak = await docVaDoiChieuStreak(env, gd, now);
  const streakTomTat = tomTatStreak(stStreak, now, giayHocTrongNgayTuTk(tk, now));

  const cdHoatDong = dsChuyenDeHoatDong(cfg);
  return json({
    now,
    bat: cfg.bat,
    chi_hoc_o_nha: !!cfg.chi_hoc_o_nha,
    o_nha: ktMang.hop_le,
    ly_do_mang: ktMang.ly_do,
    wifi_cho_phep: cfg.wifi_cho_phep || [],
    bat_buoc_khoa_lam_bai: batBuocKhoa,
    che_do_lam_bai: tomTatCheDoLamBai(cd, now),
    mon_bat: cfg.mon_bat,
    ty_le_toan: cfg.ty_le_toan,
    chuyen_de_bat: cdHoatDong,
    do_kho: cfg.do_kho,
    san_do_kho: cfg.san_do_kho || 'van_dung',
    tu_dong_do_kho: cfg.tu_dong_do_kho !== false,
    muc_thuong: {
      khong_goi_y: cfg.thuong_khong_goi_y,
      goi_y_1: cfg.thuong_goi_y_1,
      goi_y_2: cfg.thuong_goi_y_2,
    },
    quy_choi_bat: q.bat,
    quy_choi_dang_choi: q.dang_choi,
    quy_choi_giay: giayConLive(q, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    streak: streakTomTat,
    doi_bai: tomTatDoiBai(phien, now),
    bai_hien_tai: duocHienBai && phien && phien.trang_thai === 'dang_lam' && conTrongKho(phien) ? baiChoCon(phien, cfg) : null,
    goi_hien_tai: duocHienBai && goiHienTai && !goiHienTai.da_chot ? goiChoCon(goiHienTai, now) : null,
    ochu_hien_tai: duocHienBai && ochuHienTai ? oChuChoCon(ochuHienTai) : null,
    hangman_hien_tai: duocHienBai && hangmanHienTai ? hangmanChoCon(hangmanHienTai) : null,
    ky_luc_wpm: tienDoGoPhim.ky_luc_wpm,
    tai_lieu_go_phim: TAI_LIEU_GO_PHIM,
    goi_vua_chot: goiVuaChot,
    cap_goi_20: tienDo.cap_goi_20,
    ly_do_cap_goi_20: tienDo.ly_do_cap_goi_20,
    danh_sach_goi: danhSachGoiChoClient(tienDo),
    danh_sach_mon: MON_HOC.filter((m) => cfg.mon_bat.includes(m.ma)),
    danh_sach_chuyen_de: TAT_CA_CHUYEN_DE.filter((c) => cdHoatDong.includes(c.ma)),
  });
}

async function hocBatDauPhien(env, gd, cfg, reqIp = '', coNhip = false) {
  if (!cfg.bat) return loi('Bố mẹ đang tạm tắt mục bài tập Toán', 403);
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) {
      return json({ loi: ktMang.ly_do, o_nha: false, ly_do_mang: ktMang.ly_do, ngoai_mang_nha: true }, 403);
    }
  }
  const ch = await docCauHinh(env, gd);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  if (q.dang_choi) return loi(LOI_DANG_GIO_CHOI, 409);

  const cdCu = await docVaCapNhatCheDoLamBai(env, gd, now, false);
  let cdMoi;
  if (cdCu.bat) {
    cdMoi = { ...cdCu, hoat_dong_cuoi: now };
  } else {
    // Bai con sot tu luc chua khoa thi bo: phien moi khong bao gio dua lai de con da xem khi web khac dang mo.
    await huyCheDoLamBaiVaBaiDo(env, gd, now, 'phien_cu');
    cdMoi = { ...CHE_DO_LAM_BAI_MAC_DINH, bat: true, bat_luc: now, hoat_dong_cuoi: now, theo_nhip: coNhip };
    await ghiNhatKy(env, gd, null, 'lam_bai', 'Con bật chế độ Làm bài Toán (khoá toàn bộ web khác)', now);
  }
  await ghiCheDoLamBai(env, gd, cdMoi);
  return json({ ok: true, now, che_do_lam_bai: tomTatCheDoLamBai(cdMoi, now) });
}

// Trang /hoc dang hien thi gui moi 20 giay. Tab an, trang da dong thi khong gui.
async function hocNhip(env, gd) {
  const now = Date.now();
  const cd = await docVaCapNhatCheDoLamBai(env, gd, now);
  if (cd.bat && cd.theo_nhip) await ghiNhipHoc(env, gd, cd.bat_luc, now);
  return json({ now, che_do_lam_bai: tomTatCheDoLamBai(cd, now) });
}

// Con dang lam tren trang cu (tai truoc ban co nhip): phien nay chi theo moc 45 phut.
async function boLuatRoiTrang(env, gd) {
  for (let thu = 0; thu < 5; thu++) {
    const cd = await docCheDoLamBai(env, gd);
    if (!cd.bat || !cd.theo_nhip) return;
    if (await ghiCheDoLamBai(env, gd, { ...cd, theo_nhip: false })) return;
  }
}

async function hocKetThucPhien(env, gd) {
  const now = Date.now();
  const res = await huyCheDoLamBaiVaBaiDo(env, gd, now, 'thoat');
  if (res.da_tat || res.da_huy_bai_do || res.da_chot_goi || res.da_huy_ochu || res.da_huy_hangman || res.da_huy_gophim) {
    await ghiNhatKy(env, gd, null, 'lam_bai', `Con thoát chế độ Làm bài (mở lại các trang học)${ghiChuDaBo(res)}`, now);
  }
  return json({
    ok: true,
    now,
    che_do_lam_bai: tomTatCheDoLamBai(res.che_do, now),
    da_huy_bai_do: res.da_huy_bai_do,
    da_huy_ochu: res.da_huy_ochu,
    da_huy_hangman: res.da_huy_hangman,
    da_huy_gophim: res.da_huy_gophim,
    da_chot_goi: res.da_chot_goi,
    goi_vua_chot: res.goi_vua_chot,
  });
}

async function hocGoiBatDau(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const loaiGoi = String(body.goi || '').trim();
  if (!MA_GOI_HOP_LE.has(loaiGoi)) {
    return loi('Gói câu hỏi không hợp lệ (chỉ nhận goi_10, goi_15 hoặc goi_20)', 400);
  }

  let [goiCu, tienDo] = await Promise.all([docGoiHienTai(env, gd), docTienDoDauTruong(env, gd)]);
  if (goiCu && !goiCu.da_chot) {
    if (now >= (goiCu.het_gio_luc || 0)) {
      await chotGoiDauTruong(env, gd, cfg, goiCu, now, 'het_gio', { ch: kt.ch, q: kt.q, tienDo });
      tienDo = await docTienDoDauTruong(env, gd);
      goiCu = null;
    } else {
      return json({
        loi: 'Bạn đang có một gói Đấu trường chưa kết thúc — hãy tiếp tục hoàn thành hoặc nộp gói hiện tại trước nhé!',
        goi_hien_tai: goiChoCon(goiCu, now),
      }, 409);
    }
  }

  const meta = GOI_DAU_TRUONG[loaiGoi];
  const goiMoi = {
    goi_id: crypto.randomUUID(),
    loai_goi: meta.ma,
    ten_goi: meta.ten,
    muc_do: meta.muc_do,
    cap_goi_20: meta.ma === 'goi_20' ? tienDo.cap_goi_20 : 0,
    thuong_cau_giay: meta.thuong_cau_giay,
    tong_cau: meta.tong_cau,
    thoi_gian_giay: meta.thoi_gian_giay,
    cau_so: 1,
    trang_thai_cau: 'cho_dat_sao', // CHUA lo de cau 1!
    sao_con_lai: TOI_DA_SAO,
    toi_da_sao: TOI_DA_SAO,
    bat_dau_luc: now,
    het_gio_luc: now + meta.thoi_gian_giay * 1000,
    diem_giay: 0,
    so_dung: 0,
    so_sai: 0,
    sao_thang: 0,
    sao_thua: 0,
    cau_hien_tai: null,
    ket_qua_cau: [],
    dang_bai_da_dung: [],
    chuyen_de_da_dung: [],
    da_chot: false,
  };
  await ghiGoiHienTai(env, gd, goiMoi);
  return json({
    ok: true,
    now,
    goi: goiChoCon(goiMoi, now),
  });
}

async function hocGoiMoCau(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const [goi, tk] = await Promise.all([docGoiHienTai(env, gd), docHocThongKe(env, gd)]);
  if (!goi || goi.da_chot || goi.goi_id !== String(body.goi_id || '')) {
    return loi('Không tìm thấy gói Đấu trường đang diễn ra', 404);
  }
  if (now >= (goi.het_gio_luc || 0)) {
    const tongKet = await chotGoiDauTruong(env, gd, cfg, goi, now, 'het_gio', { ch: kt.ch, q: kt.q, tk });
    return json({ ok: true, now, het_gio: true, da_ket_thuc: true, tong_ket: tongKet });
  }
  if (goi.trang_thai_cau !== 'cho_dat_sao') {
    return json({
      loi: 'Câu hỏi hiện tại đã được mở rồi — hãy trả lời câu này trước khi sang câu tiếp theo',
      goi: goiChoCon(goi, now),
    }, 409);
  }

  const datSao = body.dat_sao === true;
  if (datSao) {
    if ((goi.sao_con_lai || 0) <= 0) {
      return loi('Bạn đã dùng hết 2 Ngôi sao hi vọng trong gói này rồi', 400);
    }
    goi.sao_con_lai -= 1;
  }

  // CHI LUC NAY moi sinh cau hoi (chong xem de truoc khi dat sao!)
  const tnGanDay = await docTnGanDay(env, gd);
  const cau = sinhCauChoGoi({
    cfg,
    tk,
    loai_goi: goi.loai_goi,
    cap_goi_20: goi.cap_goi_20 || 1,
    dang_bai_da_dung: goi.dang_bai_da_dung || [],
    tn_gan_day: tnGanDay,
    chuyen_de_da_dung: goi.chuyen_de_da_dung || [],
  });
  goi.cau_hien_tai = {
    ...cau,
    co_sao: datSao,
    mo_luc: now,
  };
  goi.trang_thai_cau = 'dang_tra_loi';
  if (!Array.isArray(goi.dang_bai_da_dung)) goi.dang_bai_da_dung = [];
  if (!Array.isArray(goi.chuyen_de_da_dung)) goi.chuyen_de_da_dung = [];
  if (cau.dang_bai) goi.dang_bai_da_dung.push(cau.dang_bai);
  if (cau.chuyen_de) goi.chuyen_de_da_dung.push(cau.chuyen_de);

  if (!(await ghiGoiHienTai(env, gd, goi))) return loi(LOI_GOI_DA_DOI, 409);
  if (cau.kieu_goc === 'trac_nghiem') await ghiTnGanDay(env, gd, themTnGanDay(tnGanDay, cau.chuyen_de, cau.dang_bai));
  const anToan = goiChoCon(goi, now);
  return json({
    ok: true,
    now,
    goi: anToan,
    cau: anToan.cau_hien_tai,
    co_sao: datSao,
    sao_con_lai: anToan.sao_con_lai,
    het_gio_luc: anToan.het_gio_luc,
    diem_giay: anToan.diem_giay,
  });
}

async function hocGoiTraLoi(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const [goi, tk] = await Promise.all([docGoiHienTai(env, gd), docHocThongKe(env, gd)]);
  if (!goi || goi.da_chot || goi.goi_id !== String(body.goi_id || '')) {
    return loi('Không tìm thấy gói Đấu trường đang diễn ra', 404);
  }
  if (goi.trang_thai_cau !== 'dang_tra_loi' || !goi.cau_hien_tai) {
    return loi('Chưa mở câu hỏi hiện tại hoặc câu này đã được chấm rồi', 409);
  }
  if (now > (goi.het_gio_luc || 0) + GRACE_HET_GIO_MS) {
    const tongKet = await chotGoiDauTruong(env, gd, cfg, goi, now, 'het_gio', { ch: kt.ch, q: kt.q, tk });
    return json({ ok: true, now, het_gio: true, da_ket_thuc: true, tong_ket: tongKet });
  }

  const chonId = String(body.lua_chon_id || '').trim().toUpperCase();
  if (!['A', 'B', 'C', 'D'].includes(chonId)) {
    return loi('Hãy chọn một trong 4 phương án A, B, C hoặc D', 400);
  }

  const cau = goi.cau_hien_tai;
  const laDung = chonId === String(cau.dap_an_dung_id || '').toUpperCase();
  const coSao = !!cau.co_sao;
  const { delta_giay, diem_giay } = tinhDiemCauGoi({
    dung: laDung,
    co_sao: coSao,
    thuong_cau_giay: goi.thuong_cau_giay,
    diem_hien_tai: goi.diem_giay,
  });
  goi.diem_giay = diem_giay;
  if (laDung) {
    goi.so_dung = (goi.so_dung || 0) + 1;
    if (coSao) goi.sao_thang = (goi.sao_thang || 0) + 1;
  } else {
    goi.so_sai = (goi.so_sai || 0) + 1;
    if (coSao) goi.sao_thua = (goi.sao_thua || 0) + 1;
  }

  const thoiGianGiay = tinhThoiGianLamBaiGiay(cau.mo_luc || now, now);
  const quaNhanh = laQuaNhanh({
    do_kho: cau.do_kho,
    thoi_gian_giay: thoiGianGiay,
    dung: laDung,
    goi_y: 0,
    kieu: 'trac_nghiem',
  });

  if (!Array.isArray(goi.ket_qua_cau)) goi.ket_qua_cau = [];
  goi.ket_qua_cau.push({
    cau_so: goi.cau_so,
    mon: cau.mon,
    chuyen_de: cau.chuyen_de,
    co_sao: coSao,
    lua_chon_id: chonId,
    dap_an_dung_id: cau.dap_an_dung_id,
    dung: laDung,
    delta_giay,
    thoi_gian_giay: thoiGianGiay,
  });

  // Luu thong ke toc do & lich_su_bai chung de bo me theo doi toc do thuc te cua con
  const homNay = ngayVN(now);
  if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
  const h = tk.ngay[homNay];
  if (!tk.theo_chuyen_de[cau.chuyen_de]) {
    tk.theo_chuyen_de[cau.chuyen_de] = {
      dung: 0, sai: 0, tu_lam: 0, dung_goi_y: 0,
      tong_giay_hop_le: 0, so_bai_giay_hop_le: 0, nhanh_nhat_giay: null, so_qua_nhanh: 0,
    };
  }
  const stCd = tk.theo_chuyen_de[cau.chuyen_de];
  if (laDung) {
    h.so_bai_dung = (h.so_bai_dung || 0) + 1;
    h.tu_lam = (h.tu_lam || 0) + 1;
    h.chuoi_dung = (h.chuoi_dung || 0) + 1;
    if (h.chuoi_dung > (h.chuoi_max || 0)) h.chuoi_max = h.chuoi_dung;
    stCd.dung = (stCd.dung || 0) + 1;
    stCd.tu_lam = (stCd.tu_lam || 0) + 1;
  } else {
    h.so_bai_sai_het = (h.so_bai_sai_het || 0) + 1;
    h.chuoi_dung = 0;
    stCd.sai = (stCd.sai || 0) + 1;
  }
  if (thoiGianGiay <= GIOI_HAN_OUTLIER_GIAY) {
    h.tong_giay_hop_le = (h.tong_giay_hop_le || 0) + thoiGianGiay;
    h.so_bai_giay_hop_le = (h.so_bai_giay_hop_le || 0) + 1;
    stCd.tong_giay_hop_le = (stCd.tong_giay_hop_le || 0) + thoiGianGiay;
    stCd.so_bai_giay_hop_le = (stCd.so_bai_giay_hop_le || 0) + 1;
    if (laDung && (!stCd.nhanh_nhat_giay || thoiGianGiay < stCd.nhanh_nhat_giay)) {
      stCd.nhanh_nhat_giay = thoiGianGiay;
    }
  }
  if (quaNhanh) {
    h.so_qua_nhanh = (h.so_qua_nhanh || 0) + 1;
    stCd.so_qua_nhanh = (stCd.so_qua_nhanh || 0) + 1;
  }
  if (!Array.isArray(tk.lich_su_bai)) tk.lich_su_bai = [];
  tk.lich_su_bai.unshift({
    luc: now,
    mon: cau.mon,
    ten_mon: cau.ten_mon,
    kieu: 'trac_nghiem',
    chuyen_de: cau.chuyen_de,
    ten_chuyen_de: cau.ten_chuyen_de,
    muc_do: cau.do_kho,
    thoi_gian_giay: thoiGianGiay,
    dung: laDung,
    goi_y: 0,
    qua_nhanh: quaNhanh,
    phut_thuong: Math.round((Math.max(0, delta_giay) / 60) * 100) / 100,
    giay_thuong: delta_giay,
    tu_dau_truong: goi.loai_goi,
    co_sao: coSao,
  });
  if (tk.lich_su_bai.length > TOI_DA_LICH_SU_BAI) {
    tk.lich_su_bai = tk.lich_su_bai.slice(0, TOI_DA_LICH_SU_BAI);
  }

  let onLai = null;
  if (!laDung) {
    const conChon = (cau.lua_chon || []).find((o) => o.id === chonId)?.text || '';
    goi.cau_sai = [...(Array.isArray(goi.cau_sai) ? goi.cau_sai : []), tomTatCauSaiGoi(goi.cau_so, cau, `${chonId}. ${conChon}`)];
    if (cau.dang_bai) onLai = ghiCauSai(await docOnLai(env, gd), { ...cau, kieu: cau.kieu_goc, tra_loi: conChon }, now);
  }

  const dapAnDungId = cau.dap_an_dung_id;
  const dapAnHienThi = cau.dap_an_hien_thi;
  const loiGiai = cau.loi_giai;
  goi.cau_hien_tai = null;

  const hetCau = goi.cau_so >= (goi.tong_cau || TONG_CAU_GOI);
  const hetGio = now >= (goi.het_gio_luc || 0);

  if (hetCau || hetGio) {
    const tongKet = await chotGoiDauTruong(env, gd, cfg, goi, now, hetCau ? 'hoan_thanh' : 'het_gio', { ch: kt.ch, q: kt.q, tk });
    if (!tongKet) return loi(LOI_GOI_DA_DOI, 409);
    if (onLai) await ghiOnLai(env, gd, onLai);
    return json({
      ok: true,
      now,
      dung: laDung,
      co_sao: coSao,
      lua_chon_id: chonId,
      dap_an_dung_id: dapAnDungId,
      dap_an_hien_thi: dapAnHienThi,
      loi_giai: loiGiai,
      delta_giay,
      diem_giay: goi.diem_giay,
      thoi_gian_giay: thoiGianGiay,
      da_ket_thuc: true,
      het_gio: hetGio && !hetCau,
      tong_ket: tongKet,
      quy_choi_giay: tongKet.quy_choi_giay,
      hom_nay: tongKet.hom_nay,
      streak: tongKet.streak,
      streak_su_kien: tongKet.streak_su_kien,
    });
  }

  goi.cau_so += 1;
  goi.trang_thai_cau = 'cho_dat_sao';
  if (!(await ghiGoiHienTai(env, gd, goi))) return loi(LOI_GOI_DA_DOI, 409);
  await ghiHocThongKe(env, gd, tk);
  if (onLai) await ghiOnLai(env, gd, onLai);
  return json({
    ok: true,
    now,
    dung: laDung,
    co_sao: coSao,
    lua_chon_id: chonId,
    dap_an_dung_id: dapAnDungId,
    dap_an_hien_thi: dapAnHienThi,
    loi_giai: loiGiai,
    delta_giay,
    diem_giay: goi.diem_giay,
    thoi_gian_giay: thoiGianGiay,
    da_ket_thuc: false,
    goi: goiChoCon(goi, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
  });
}

async function hocGoiKetThuc(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const goi = await docGoiHienTai(env, gd);
  if (!goi || goi.da_chot || (body.goi_id && goi.goi_id !== String(body.goi_id))) {
    return loi('Gói Đấu trường này đã được chốt hoặc không tồn tại', 409);
  }
  const lyDo = now >= (goi.het_gio_luc || 0) ? 'het_gio' : 'nop_som';
  const tongKet = await chotGoiDauTruong(env, gd, cfg, goi, now, lyDo, { ch: kt.ch, q: kt.q });
  if (!tongKet) return loi(LOI_GOI_DA_DOI, 409);
  return json({
    ok: true,
    now,
    da_ket_thuc: true,
    tong_ket: tongKet,
    quy_choi_giay: tongKet.quy_choi_giay,
    hom_nay: tongKet.hom_nay,
    streak: tongKet.streak,
    streak_su_kien: tongKet.streak_su_kien,
  });
}

// ---------- O chu Tieng Anh (Crossword + Hangman, luu KV cai_dat, khong can migration D1) ----------
async function docOChuHienTai(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'ochu_hien_tai')).first();
  if (!r) return null;
  try {
    const o = JSON.parse(r.v);
    return o && typeof o === 'object' && o.ochu_id ? o : null;
  } catch {
    return null;
  }
}

async function ghiOChuHienTai(env, gd, ochu) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'ochu_hien_tai'), JSON.stringify(ochu)).run();
}

async function xoaOChuHienTai(env, gd) {
  await env.DB.prepare('DELETE FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'ochu_hien_tai')).run();
}

async function docHangmanHienTai(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hangman_hien_tai')).first();
  if (!r) return null;
  try {
    const o = JSON.parse(r.v);
    return o && typeof o === 'object' && o.hangman_id ? o : null;
  } catch {
    return null;
  }
}

async function ghiHangmanHienTai(env, gd, hm) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'hangman_hien_tai'), JSON.stringify(hm)).run();
}

async function xoaHangmanHienTai(env, gd) {
  await env.DB.prepare('DELETE FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hangman_hien_tai')).run();
}

async function docTienDoOChu(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'ochu_tien_do')).first();
  if (!r) return chuanHoaTienDoOChu(null);
  try {
    return chuanHoaTienDoOChu(JSON.parse(r.v));
  } catch {
    return chuanHoaTienDoOChu(null);
  }
}

async function ghiTienDoOChu(env, gd, td) {
  const sach = chuanHoaTienDoOChu(td);
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'ochu_tien_do'), JSON.stringify(sach)).run();
}

async function hocOChuBatDau(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const loai = String(body.loai || 'vua').trim();
  if (!LOAI_OCHU_HOP_LE.has(loai)) {
    return loi('Mức độ ô chữ không hợp lệ (chỉ nhận vua hoặc kho)', 400);
  }

  const bang = taoBangOChu(loai);
  const ochuMoi = {
    ...bang,
    ochu_id: crypto.randomUUID(),
    bat_dau_luc: now,
    o_da_mo: [],
    tu_da_mo_vi: [],
    so_goi_y: 0,
  };
  await ghiOChuHienTai(env, gd, ochuMoi);
  const anToan = oChuChoCon(ochuMoi);
  return json({
    ok: true,
    now,
    ...anToan,
    ochu: anToan,
  });
}

async function hocOChuGoiY(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const ochu = await docOChuHienTai(env, gd);
  if (!ochu || ochu.ochu_id !== String(body.ochu_id || '')) {
    return loi('Không tìm thấy bảng Ô chữ đang làm', 404);
  }

  const kieu = String(body.kieu || '').trim();
  if (kieu === 'chu_cai') {
    const oDapAn = ochu.o_dap_an || {};
    const daMoSet = new Set((ochu.o_da_mo || []).map((o) => `${o.r},${o.c}`));
    let rTarget = null;
    let cTarget = null;

    const rIn = Number(body.r);
    const cIn = Number(body.c);
    if (body.r !== undefined && body.c !== undefined && Number.isInteger(rIn) && Number.isInteger(cIn) && oDapAn[`${rIn},${cIn}`]) {
      rTarget = rIn;
      cTarget = cIn;
    } else if (body.huong && body.so !== undefined) {
      const h = body.huong === 'doc' ? 'doc' : body.huong === 'ngang' ? 'ngang' : '';
      const so = Number(body.so);
      const tuObj = h ? (ochu[h] || []).find((t) => t.so === so) : null;
      if (!tuObj) return loi('Không tìm thấy từ cần mở gợi ý', 404);
      for (let i = 0; i < tuObj.do_dai; i++) {
        const rr = h === 'doc' ? tuObj.r + i : tuObj.r;
        const cc = h === 'ngang' ? tuObj.c + i : tuObj.c;
        if (!daMoSet.has(`${rr},${cc}`)) {
          rTarget = rr;
          cTarget = cc;
          break;
        }
      }
      if (rTarget === null) {
        rTarget = tuObj.r;
        cTarget = tuObj.c;
      }
    } else {
      const oChuaMo = (ochu.o_trang || []).find((o) => !daMoSet.has(`${o.r},${o.c}`));
      if (!oChuaMo) return loi('Tất cả các ô của bảng đã được mở rồi', 400);
      rTarget = oChuaMo.r;
      cTarget = oChuaMo.c;
    }

    const kTarget = `${rTarget},${cTarget}`;
    const chu = oDapAn[kTarget];
    if (!chu) return loi('Ô chữ cần mở không hợp lệ', 400);

    const daMoTruoc = daMoSet.has(kTarget);
    if (!daMoTruoc) {
      if (!Array.isArray(ochu.o_da_mo)) ochu.o_da_mo = [];
      ochu.o_da_mo.push({ r: rTarget, c: cTarget, chu });
      ochu.so_goi_y = (Number(ochu.so_goi_y) || 0) + 1;
      await ghiOChuHienTai(env, gd, ochu);
    }

    const { mat_thuong, thuong_hien_tai_giay } = tinhThuongOChu(ochu);
    return json({
      ok: true,
      now,
      kieu: 'chu_cai',
      r: rTarget,
      c: cTarget,
      chu,
      da_mo_truoc: daMoTruoc,
      o_da_mo: ochu.o_da_mo,
      so_goi_y: ochu.so_goi_y,
      thuong_hien_tai_giay,
      mat_thuong,
    });
  }

  if (kieu === 'nghia_vi') {
    const h = body.huong === 'doc' ? 'doc' : body.huong === 'ngang' ? 'ngang' : '';
    const so = Number(body.so);
    const tuObj = h ? (ochu[h] || []).find((t) => t.so === so) : null;
    if (!tuObj) return loi('Không tìm thấy từ cần xem nghĩa tiếng Việt', 404);

    const wKey = `${h}:${so}`;
    if (!Array.isArray(ochu.tu_da_mo_vi)) ochu.tu_da_mo_vi = [];
    const daMoTruoc = ochu.tu_da_mo_vi.includes(wKey);
    if (!daMoTruoc) {
      ochu.tu_da_mo_vi.push(wKey);
      ochu.so_goi_y = (Number(ochu.so_goi_y) || 0) + 1;
      await ghiOChuHienTai(env, gd, ochu);
    }

    const { mat_thuong, thuong_hien_tai_giay } = tinhThuongOChu(ochu);
    return json({
      ok: true,
      now,
      kieu: 'nghia_vi',
      huong: h,
      so,
      goi_y_vi: tuObj.goi_y_vi,
      da_mo_truoc: daMoTruoc,
      tu_da_mo_vi: ochu.tu_da_mo_vi,
      so_goi_y: ochu.so_goi_y,
      thuong_hien_tai_giay,
      mat_thuong,
    });
  }

  return loi('Kiểu gợi ý không hợp lệ (chỉ nhận chu_cai hoặc nghia_vi)', 400);
}

async function hocOChuKiemTra(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const ochu = await docOChuHienTai(env, gd);
  if (!ochu || ochu.ochu_id !== String(body.ochu_id || '')) {
    return loi('Bảng Ô chữ không tồn tại hoặc đã hoàn thành rồi', 404);
  }

  const kq = chamBangOChu(ochu, body.o_dien || {});
  const { mat_thuong, thuong_hien_tai_giay } = tinhThuongOChu(ochu);

  if (!kq.hoan_thanh) {
    return json({
      ok: true,
      now,
      ...kq,
      so_goi_y: ochu.so_goi_y || 0,
      thuong_hien_tai_giay,
      mat_thuong,
    });
  }

  // HOAN THANH 100% — tu dong chot thang, kep tran ngay chung 20 phut va xoa ochu_hien_tai!
  const [tk, tienDo] = await Promise.all([docHocThongKe(env, gd), docTienDoOChu(env, gd)]);
  const homNay = ngayVN(now);
  if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
  const h = tk.ngay[homNay];

  const thoiGianGiay = Math.max(1, Math.round((now - (ochu.bat_dau_luc || now)) / 1000));
  const thuongBang = thuong_hien_tai_giay;
  const conTran = Math.max(0, (cfg.tran_ngay_giay || 1200) - (h.giay_kiem || 0));
  const giayThuong = Math.min(thuongBang, conTran);
  const chamTran = thuongBang > 0 && giayThuong < thuongBang;
  h.giay_kiem = (h.giay_kiem || 0) + giayThuong;

  let qMoi = kt.q;
  if (giayThuong > 0) {
    qMoi = dieuChinhQuyChoi(qMoi, giayThuong, null, now).quy;
    await ghiQuyChoi(env, gd, qMoi);
  }

  tienDo.lich_su_ochu.unshift({
    ochu_id: ochu.ochu_id,
    luc: now,
    kieu: 'crossword',
    loai: ochu.loai,
    ten_loai: ochu.ten_loai,
    so_tu: ochu.so_tu,
    thoi_gian_giay: thoiGianGiay,
    so_goi_y: ochu.so_goi_y || 0,
    so_o_da_mo: (ochu.o_da_mo || []).length,
    mat_thuong,
    thuong_bang_giay: thuongBang,
    giay_thuong: giayThuong,
    cham_tran: chamTran,
    ket_qua: 'hoan_thanh',
  });
  if (tienDo.lich_su_ochu.length > TOI_DA_LICH_SU_OCHU) {
    tienDo.lich_su_ochu = tienDo.lich_su_ochu.slice(0, TOI_DA_LICH_SU_OCHU);
  }

  await Promise.all([
    xoaOChuHienTai(env, gd),
    ghiTienDoOChu(env, gd, tienDo),
    ghiHocThongKe(env, gd, tk),
  ]);

  const kqStreak = await apDungHocStreak(env, gd, now, {
    giay_hoc_them: giayThuong,
    giay_hoc_hom_nay: giayHocTrongNgayTuTk(tk, now),
    hoan_thanh_dau_truong: false,
    nguon: 'ochu',
  }, { q: qMoi, tk });
  qMoi = kqStreak.q;

  await ghiNhatKy(
    env, gd, null, 'hoc_toan',
    `Ô chữ Tiếng Anh (${ochu.ten_loai}, ${ochu.so_tu} từ): hoàn thành trong ${fmtThoiLuongNgan(thoiGianGiay)}, ${ochu.so_goi_y || 0} gợi ý → +${dinhDangGiay(giayThuong)} vào quỹ chơi (còn ${dinhDangGiay(giayConLive(qMoi, now))})`,
    now,
  );

  return json({
    ok: true,
    now,
    ...kq,
    thoi_gian_giay: thoiGianGiay,
    so_goi_y: ochu.so_goi_y || 0,
    mat_thuong,
    thuong_bang_giay: thuongBang,
    giay_thuong: giayThuong,
    cham_tran: chamTran,
    quy_choi_giay: giayConLive(qMoi, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    streak: kqStreak.tom_tat,
    streak_su_kien: kqStreak.su_kien,
    tu_vung: tongKetTuVungOChu(ochu),
  });
}

async function hocOChuBoCuoc(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const ochu = await docOChuHienTai(env, gd);
  if (!ochu || (body.ochu_id && ochu.ochu_id !== String(body.ochu_id))) {
    return loi('Không tìm thấy bảng Ô chữ đang làm', 404);
  }

  const thoiGianGiay = Math.max(1, Math.round((now - (ochu.bat_dau_luc || now)) / 1000));
  const tienDo = await docTienDoOChu(env, gd);
  tienDo.lich_su_ochu.unshift({
    ochu_id: ochu.ochu_id,
    luc: now,
    kieu: 'crossword',
    loai: ochu.loai,
    ten_loai: ochu.ten_loai,
    so_tu: ochu.so_tu,
    thoi_gian_giay: thoiGianGiay,
    so_goi_y: ochu.so_goi_y || 0,
    so_o_da_mo: (ochu.o_da_mo || []).length,
    mat_thuong: false,
    thuong_bang_giay: 0,
    giay_thuong: 0,
    cham_tran: false,
    ket_qua: 'bo_cuoc',
  });
  if (tienDo.lich_su_ochu.length > TOI_DA_LICH_SU_OCHU) {
    tienDo.lich_su_ochu = tienDo.lich_su_ochu.slice(0, TOI_DA_LICH_SU_OCHU);
  }

  await Promise.all([
    xoaOChuHienTai(env, gd),
    ghiTienDoOChu(env, gd, tienDo),
  ]);

  return json({
    ok: true,
    now,
    ket_qua: 'bo_cuoc',
    giay_thuong: 0,
    thoi_gian_giay: thoiGianGiay,
    tu_vung: tongKetTuVungOChu(ochu),
    o_dap_an: ochu.o_dap_an,
  });
}

// ---------- Hangman Tieng Anh (3 endpoint: bat-dau, doan, goi-y) ----------
async function hocHangmanBatDau(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const loai = String(body.loai || 'hangman_vua').trim();
  if (!LOAI_HANGMAN_HOP_LE.has(loai)) {
    return loi('Mức độ Hangman không hợp lệ (chỉ nhận hangman_vua hoặc hangman_kho)', 400);
  }

  const tienDo = await docTienDoOChu(env, gd);
  const van = taoVanHangman(loai, tienDo.tu_hangman_gan_nhat);
  const hmMoi = {
    ...van,
    hangman_id: crypto.randomUUID(),
    bat_dau_luc: now,
    sai: 0,
    chu_da_doan: [],
    da_mo_vi: false,
  };
  await ghiHangmanHienTai(env, gd, hmMoi);
  const anToan = hangmanChoCon(hmMoi);
  return json({
    ok: true,
    now,
    ...anToan,
    hangman: anToan,
  });
}

async function hocHangmanGoiY(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const hm = await docHangmanHienTai(env, gd);
  if (!hm || hm.hangman_id !== String(body.hangman_id || '')) {
    return loi('Không tìm thấy ván Hangman đang chơi', 404);
  }

  const daMoTruoc = !!hm.da_mo_vi;
  if (!daMoTruoc) {
    hm.da_mo_vi = true;
    await ghiHangmanHienTai(env, gd, hm);
  }

  const anToan = hangmanChoCon(hm);
  return json({
    ok: true,
    now,
    goi_y_vi: hm.goi_y_vi,
    da_mo_truoc: daMoTruoc,
    thuong_hien_tai_giay: anToan.thuong_hien_tai_giay,
    hangman: anToan,
  });
}

async function hocHangmanDoan(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;

  const hm = await docHangmanHienTai(env, gd);
  if (!hm || hm.hangman_id !== String(body.hangman_id || '')) {
    return loi('Ván Hangman không tồn tại hoặc đã kết thúc rồi', 404);
  }

  const sach = String(body.chu_cai ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!sach) {
    return loi('Hãy chọn một chữ cái tiếng Anh từ A đến Z', 400);
  }
  const ch = sach[0];
  if (!Array.isArray(hm.chu_da_doan)) hm.chu_da_doan = [];

  if (hm.chu_da_doan.includes(ch)) {
    const anToan = hangmanChoCon(hm);
    return json({
      ok: true,
      now,
      chu_cai: ch,
      da_doan_truoc: true,
      co_chu: hm.tu.includes(ch),
      ket_thuc: false,
      ...anToan,
      hangman: anToan,
    });
  }

  hm.chu_da_doan.push(ch);
  const coChu = hm.tu.includes(ch);
  if (!coChu) {
    hm.sai = (Number(hm.sai) || 0) + 1;
  }

  const oChu = tinhOChuHangman(hm.tu, hm.chu_da_doan);
  const daThang = !oChu.includes('_');
  const daThua = !daThang && hm.sai >= (Number(hm.toi_da_sai) || HANGMAN_TOI_DA_SAI);

  if (!daThang && !daThua) {
    await ghiHangmanHienTai(env, gd, hm);
    const anToan = hangmanChoCon(hm);
    return json({
      ok: true,
      now,
      chu_cai: ch,
      da_doan_truoc: false,
      co_chu: coChu,
      ket_thuc: false,
      ...anToan,
      hangman: anToan,
    });
  }

  // KET THUC VAN HANGMAN (THANG hoac THUA)
  const thoiGianGiay = Math.max(1, Math.round((now - (hm.bat_dau_luc || now)) / 1000));
  const [tk, tienDo] = await Promise.all([docHocThongKe(env, gd), docTienDoOChu(env, gd)]);
  const homNay = ngayVN(now);
  if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
  const h = tk.ngay[homNay];

  let giayThuong = 0;
  let thuongVan = 0;
  let chamTran = false;
  let qMoi = kt.q;

  if (daThang) {
    thuongVan = tinhThuongHangman(hm);
    const conTran = Math.max(0, (cfg.tran_ngay_giay || 1200) - (h.giay_kiem || 0));
    giayThuong = Math.min(thuongVan, conTran);
    chamTran = thuongVan > 0 && giayThuong < thuongVan;
    h.giay_kiem = (h.giay_kiem || 0) + giayThuong;
    if (giayThuong > 0) {
      qMoi = dieuChinhQuyChoi(qMoi, giayThuong, null, now).quy;
      await ghiQuyChoi(env, gd, qMoi);
    }
  }

  tienDo.lich_su_ochu.unshift({
    ochu_id: hm.hangman_id,
    luc: now,
    kieu: 'hangman',
    loai: hm.loai,
    ten_loai: hm.ten_loai,
    so_tu: 1,
    tu: hm.tu,
    thoi_gian_giay: thoiGianGiay,
    so_goi_y: hm.da_mo_vi ? 1 : 0,
    sai: hm.sai,
    giay_thuong: giayThuong,
    cham_tran: chamTran,
    ket_qua: daThang ? 'hoan_thanh' : 'thua',
  });
  if (tienDo.lich_su_ochu.length > TOI_DA_LICH_SU_OCHU) {
    tienDo.lich_su_ochu = tienDo.lich_su_ochu.slice(0, TOI_DA_LICH_SU_OCHU);
  }
  tienDo.tu_hangman_gan_nhat = [hm.tu, ...(tienDo.tu_hangman_gan_nhat || []).filter((t) => t !== hm.tu)].slice(0, TOI_DA_TU_HANGMAN_GAN_NHAT);

  await Promise.all([
    xoaHangmanHienTai(env, gd),
    ghiTienDoOChu(env, gd, tienDo),
    daThang ? ghiHocThongKe(env, gd, tk) : Promise.resolve(),
  ]);

  let kqStreak = null;
  if (daThang && giayThuong > 0) {
    kqStreak = await apDungHocStreak(env, gd, now, {
      giay_hoc_them: giayThuong,
      giay_hoc_hom_nay: giayHocTrongNgayTuTk(tk, now),
      hoan_thanh_dau_truong: false,
      nguon: 'hangman',
    }, { q: qMoi, tk });
    qMoi = kqStreak.q;
  }

  if (daThang) {
    await ghiNhatKy(
      env, gd, null, 'hoc_toan',
      `${hm.ten_loai} (${hm.tu}): đoán đúng trong ${fmtThoiLuongNgan(thoiGianGiay)}, sai ${hm.sai}/${hm.toi_da_sai} → +${dinhDangGiay(giayThuong)} vào quỹ chơi (còn ${dinhDangGiay(giayConLive(qMoi, now))})`,
      now,
    );
  }

  return json({
    ok: true,
    now,
    chu_cai: ch,
    da_doan_truoc: false,
    co_chu: coChu,
    ket_thuc: true,
    thang: daThang,
    ket_qua: daThang ? 'hoan_thanh' : 'thua',
    o_chu: oChu,
    sai: hm.sai,
    toi_da_sai: hm.toi_da_sai,
    chu_da_doan: hm.chu_da_doan,
    chu_dung: hm.chu_da_doan.filter((c) => hm.tu.includes(c)),
    chu_sai: hm.chu_da_doan.filter((c) => !hm.tu.includes(c)),
    thoi_gian_giay: thoiGianGiay,
    thuong_van_giay: thuongVan,
    giay_thuong: giayThuong,
    cham_tran: chamTran,
    quy_choi_giay: giayConLive(qMoi, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    streak: kqStreak ? kqStreak.tom_tat : undefined,
    streak_su_kien: kqStreak ? kqStreak.su_kien : null,
    tu: hm.tu,
    goi_y_vi: hm.goi_y_vi,
    giai_thich: hm.giai_thich,
  });
}

// ---------- Game Go phim "Bao ve Tram Vu tru" (KV cai_dat, khong can migration D1) ----------
async function docGoPhimHienTai(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'gophim_hien_tai')).first();
  if (!r) return null;
  try {
    const o = JSON.parse(r.v);
    return o && typeof o === 'object' && o.gophim_id ? o : null;
  } catch {
    return null;
  }
}

async function ghiGoPhimHienTai(env, gd, gp) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'gophim_hien_tai'), JSON.stringify(gp)).run();
}

async function xoaGoPhimHienTai(env, gd) {
  await env.DB.prepare('DELETE FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'gophim_hien_tai')).run();
}

async function docTienDoGoPhim(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'gophim_tien_do')).first();
  let raw = null;
  if (r) {
    try { raw = JSON.parse(r.v); } catch {}
  }
  const o = raw && typeof raw === 'object' ? raw : {};
  return {
    ky_luc_wpm: Math.max(0, Math.floor(Number(o.ky_luc_wpm) || 0)),
    ky_luc_luc: Number(o.ky_luc_luc) || 0,
    tong_giay_ky_luc: Math.max(0, Math.floor(Number(o.tong_giay_ky_luc) || 0)),
    lich_su_go_phim: Array.isArray(o.lich_su_go_phim) ? o.lich_su_go_phim.slice(0, TOI_DA_LICH_SU_GO_PHIM) : [],
  };
}

async function ghiTienDoGoPhim(env, gd, td) {
  const sach = {
    ky_luc_wpm: Math.max(0, Math.floor(Number(td.ky_luc_wpm) || 0)),
    ky_luc_luc: Number(td.ky_luc_luc) || 0,
    tong_giay_ky_luc: Math.max(0, Math.floor(Number(td.tong_giay_ky_luc) || 0)),
    lich_su_go_phim: Array.isArray(td.lich_su_go_phim) ? td.lich_su_go_phim.slice(0, TOI_DA_LICH_SU_GO_PHIM) : [],
  };
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'gophim_tien_do'), JSON.stringify(sach)).run();
}

async function hocGoPhimBatDau(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;
  const loai = String(body.loai || 'chuan').trim();
  if (!LOAI_GO_PHIM_HOP_LE.has(loai)) {
    return loi('Mức độ gõ phím không hợp lệ (chỉ nhận chuan hoặc toc_do)', 400);
  }
  const [van, tienDo] = await Promise.all([
    Promise.resolve(taoVanGoPhim(loai)),
    docTienDoGoPhim(env, gd),
  ]);
  const gpMoi = {
    gophim_id: crypto.randomUUID(),
    bat_dau_luc: now,
    ...van,
  };
  await ghiGoPhimHienTai(env, gd, gpMoi);
  return json({
    ok: true,
    now,
    gophim_id: gpMoi.gophim_id,
    loai: gpMoi.loai,
    ten_loai: gpMoi.ten_loai,
    bat_dau_luc: now,
    thoi_gian_giay: gpMoi.thoi_gian_giay,
    muc_tieu_wpm: gpMoi.muc_tieu_wpm,
    muc_tieu_chinh_xac: gpMoi.muc_tieu_chinh_xac,
    thuong_muc_giay: gpMoi.thuong_muc_giay,
    thuong_ky_luc_giay: THUONG_KY_LUC_GIAY,
    ky_luc_wpm: tienDo.ky_luc_wpm,
    danh_sach: gpMoi.danh_sach,
    tai_lieu: TAI_LIEU_GO_PHIM,
  });
}

async function hocGoPhimNop(env, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  const kt = await kiemTraBaoVeGoi(env, gd, cfg, reqIp, now);
  if (kt.res) return kt.res;
  const gp = await docGoPhimHienTai(env, gd);
  if (!gp || gp.gophim_id !== String(body.gophim_id || '')) {
    return loi('Không tìm thấy ván gõ phím đang chơi hoặc ván này đã được nộp rồi', 404);
  }

  const [tk, tienDo] = await Promise.all([
    docHocThongKe(env, gd),
    docTienDoGoPhim(env, gd),
  ]);

  const kq = chamVanGoPhim(
    gp,
    { da_go: body.da_go, phim_sai: body.phim_sai },
    tienDo.ky_luc_wpm,
    now,
  );

  const homNay = ngayVN(now);
  if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
  const h = tk.ngay[homNay];

  // Thuong vong thuong (+2p/+3p): kep trong tran chung 20 phut/ngay (1200s) qua h.giay_kiem.
  const conTran = Math.max(0, (cfg.tran_ngay_giay || 1200) - (h.giay_kiem || 0));
  const giayThuongVong = kq.nghi_gian_lan ? 0 : Math.min(kq.thuong_muc_giay, conTran);
  const chamTran = !kq.nghi_gian_lan && kq.thuong_muc_giay > 0 && giayThuongVong < kq.thuong_muc_giay;

  // Thuong pha ky luc ca nhan WPM (+5p = +300s): NGOAI tran 20 phut/ngay, KHONG cong vao h.giay_kiem!
  const giayThuongKyLuc = (!kq.nghi_gian_lan && kq.lap_ky_luc) ? kq.thuong_ky_luc_giay : 0;
  const giayThuong = giayThuongVong + giayThuongKyLuc;

  if (giayThuongVong > 0) {
    h.giay_kiem = (h.giay_kiem || 0) + giayThuongVong;
  }
  if (giayThuongKyLuc > 0) {
    h.giay_thuong_ky_luc = (h.giay_thuong_ky_luc || 0) + giayThuongKyLuc;
  }

  let qMoi = kt.q;
  if (giayThuong > 0) {
    qMoi = dieuChinhQuyChoi(qMoi, giayThuong, null, now).quy;
    await ghiQuyChoi(env, gd, qMoi);
  }

  if (kq.lap_ky_luc && !kq.nghi_gian_lan) {
    tienDo.ky_luc_wpm = kq.ky_luc_moi;
    tienDo.ky_luc_luc = now;
    tienDo.tong_giay_ky_luc = (tienDo.tong_giay_ky_luc || 0) + giayThuongKyLuc;
  }

  tienDo.lich_su_go_phim.unshift({
    gophim_id: gp.gophim_id,
    luc: now,
    loai: gp.loai,
    ten_loai: gp.ten_loai,
    thoi_gian_s: kq.thoi_gian_s,
    so_tu_dung: kq.so_tu_dung,
    ky_tu_dung: kq.ky_tu_dung,
    phim_sai: kq.phim_sai,
    wpm: kq.wpm,
    chinh_xac: kq.chinh_xac,
    dat_muc_tieu: kq.dat_muc_tieu,
    lap_ky_luc: kq.lap_ky_luc,
    ky_luc_cu: kq.ky_luc_cu,
    ky_luc_moi: kq.ky_luc_moi,
    giay_thuong_vong: giayThuongVong,
    giay_thuong_ky_luc: giayThuongKyLuc,
    giay_thuong: giayThuong,
    cham_tran: chamTran,
    nghi_gian_lan: kq.nghi_gian_lan,
    ly_do_gian_lan: kq.ly_do_gian_lan,
  });
  if (tienDo.lich_su_go_phim.length > TOI_DA_LICH_SU_GO_PHIM) {
    tienDo.lich_su_go_phim = tienDo.lich_su_go_phim.slice(0, TOI_DA_LICH_SU_GO_PHIM);
  }

  // Xoa gophim_hien_tai ngay sau khi cham (chong double-claim!)
  await Promise.all([
    xoaGoPhimHienTai(env, gd),
    ghiTienDoGoPhim(env, gd, tienDo),
    (giayThuongVong > 0 || giayThuongKyLuc > 0) ? ghiHocThongKe(env, gd, tk) : Promise.resolve(),
  ]);

  let kqStreak = null;
  if (!kq.nghi_gian_lan && giayThuong > 0) {
    kqStreak = await apDungHocStreak(env, gd, now, {
      giay_hoc_them: giayThuong,
      giay_hoc_hom_nay: giayHocTrongNgayTuTk(tk, now),
      hoan_thanh_dau_truong: false,
      nguon: 'go_phim',
    }, { q: qMoi, tk });
    qMoi = kqStreak.q;
  }

  if (kq.nghi_gian_lan) {
    await ghiNhatKy(
      env, gd, null, 'hoc_toan',
      `Đua gõ phím (${gp.ten_loai}): phát hiện dấu hiệu bất thường (${kq.ly_do_gian_lan}) → 0p, không công nhận kỷ lục`,
      now,
    );
  } else if (giayThuong > 0) {
    const phan = [];
    if (giayThuongVong > 0) phan.push(`thưởng vòng +${dinhDangGiay(giayThuongVong)}`);
    if (giayThuongKyLuc > 0) phan.push(`🏆 kỷ lục mới ${kq.ky_luc_moi} WPM +${dinhDangGiay(giayThuongKyLuc)} ngoài trần`);
    await ghiNhatKy(
      env, gd, null, 'hoc_toan',
      `Đua gõ phím (${gp.ten_loai}): ${kq.wpm} WPM · ${kq.chinh_xac}% chính xác (${kq.so_tu_dung} mục/${kq.thoi_gian_s}s) → ${phan.join(' + ')} (quỹ còn ${dinhDangGiay(giayConLive(qMoi, now))})`,
      now,
    );
  }

  return json({
    ok: true,
    now,
    gophim_id: gp.gophim_id,
    loai: gp.loai,
    ten_loai: gp.ten_loai,
    thoi_gian_s: kq.thoi_gian_s,
    wpm: kq.wpm,
    chinh_xac: kq.chinh_xac,
    so_tu_dung: kq.so_tu_dung,
    ky_tu_dung: kq.ky_tu_dung,
    phim_sai: kq.phim_sai,
    muc_tieu_wpm: kq.muc_tieu_wpm,
    muc_tieu_chinh_xac: kq.muc_tieu_chinh_xac,
    dat_muc_tieu: kq.dat_muc_tieu,
    lap_ky_luc: kq.lap_ky_luc,
    ky_luc_cu: kq.ky_luc_cu,
    ky_luc_moi: kq.ky_luc_moi,
    giay_thuong_vong: giayThuongVong,
    giay_thuong_ky_luc: giayThuongKyLuc,
    thuong_van_giay: kq.thuong_van_giay,
    giay_thuong: giayThuong,
    cham_tran: chamTran,
    nghi_gian_lan: kq.nghi_gian_lan,
    ly_do_gian_lan: kq.ly_do_gian_lan,
    quy_choi_giay: giayConLive(qMoi, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    streak: kqStreak ? kqStreak.tom_tat : undefined,
    streak_su_kien: kqStreak ? kqStreak.su_kien : null,
  });
}

async function hocBaiMoi(env, gd, cfg, body, reqIp = '') {
  if (!cfg.bat) return loi('Bố mẹ đang tạm tắt mục bài tập Toán', 403);
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) {
      return json({ loi: ktMang.ly_do, o_nha: false, ly_do_mang: ktMang.ly_do, ngoai_mang_nha: true }, 403);
    }
  }
  const [ch, tk, { phien: phienCu, goc: phienGoc }, mucDoCd, tnGanDay, soOnLai] = await Promise.all([
    docCauHinh(env, gd),
    docHocThongKe(env, gd),
    docHocPhienGoc(env, gd),
    docMucDoChuyenDe(env, gd),
    docTnGanDay(env, gd),
    docOnLai(env, gd),
  ]);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  if (q.dang_choi) return loi(LOI_DANG_GIO_CHOI, 409);

  const cdLm = await docVaCapNhatCheDoLamBai(env, gd, now, false);
  if (cfg.bat_buoc_khoa_lam_bai !== false) {
    if (!cdLm.bat) {
      return json({ loi: 'Cần bật Chế độ làm bài (khoá các web khác) trước khi lấy đề', can_khoa_lam_bai: true }, 403);
    }
    if (!daXacNhanKhoaLamBai(cdLm, now)) {
      return json({ loi: 'Đang chờ máy tính của con xác nhận đã khoá các web khác…', dang_cho_may_khoa: true }, 423);
    }
  }
  if (cdLm.bat) {
    cdLm.hoat_dong_cuoi = now;
    await ghiCheDoLamBai(env, gd, cdLm);
  }

  const traCauDangLam = (p, them = {}) => json({
    now,
    bai: baiChoCon(p, cfg),
    giu_bai_cu: true,
    ...them,
    doi_bai: tomTatDoiBai(p, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    che_do_lam_bai: tomTatCheDoLamBai(cdLm, now),
  });

  const cdHoatDong = dsChuyenDeHoatDong(cfg);
  // Cau chua xong phai duoc lam, xem loi giai, hoac doi bang mot luot doi bai.
  // Bo da tat chuyen de cua cau do, hoac cau da bi bo khoi kho, thi bo qua, khong tinh luot.
  const chuaXong = !!phienCu && phienCu.trang_thai === 'dang_lam' && cdHoatDong.includes(phienCu.chuyen_de) && conTrongKho(phienCu);
  // Phai kem dung bai_id dang lam: bam hai lan hoac tab cu thi khong ton them luot.
  const muonDoi = chuaXong && body.doi_bai === true && body.bai_id === phienCu.bai_id;
  const soDaDoi = soLanDoiBai(phienCu, now);
  if (muonDoi && soDaDoi >= TOI_DA_DOI_BAI_NGAY) return traCauDangLam(phienCu, { het_luot_doi: true });
  if (chuaXong && !muonDoi) return traCauDangLam(phienCu);
  // Cau da bo khi roi trang hoac thoat: con co the da hoi AI, nen phai ra cau khac va khong "lam bai tuong tu".
  const cauDaBo = phienCu?.trang_thai === 'da_huy' ? phienCu : null;
  const giongBaiTruoc = !!body.giong_bai_truoc && !cauDaBo;

  // Cau sai den han: hoi truoc, nhung luon xen mot cau moi giua hai cau hoi lai.
  const duocHoiLai = !giongBaiTruoc && !cauDaBo && !phienCu?.hoi_lai;
  const cdDuocHoi = cdHoatDong.filter((ma) => (cdHoatDong.includes(body.chuyen_de)
    ? ma === body.chuyen_de
    : !body.mon || thongTinChuyenDe(ma)?.mon === String(body.mon)));
  const cauHen = duocHoiLai ? cauDenHan(chiCauConTrongKho(soOnLai, conTrongKho), cdDuocHoi, now) : null;

  let cd = '';
  let dangBai = '';
  if (cauHen) {
    cd = cauHen.chuyen_de;
    dangBai = cauHen.dang_bai;
  } else if (giongBaiTruoc && phienCu) {
    cd = cdHoatDong.includes(phienCu.chuyen_de) ? phienCu.chuyen_de : chonChuyenDeTheoMon(cfg, tk);
    if (phienCu.kieu !== 'trac_nghiem' && cd === phienCu.chuyen_de && conTrongKho(phienCu)) dangBai = phienCu.dang_bai || '';
  } else if (body.chuyen_de && cdHoatDong.includes(body.chuyen_de)) {
    cd = body.chuyen_de;
  } else if (body.mon) {
    cd = chonChuyenDeTheoMon(cfg, tk, { monChiDinh: String(body.mon) });
  } else {
    cd = chonChuyenDeTheoMon(cfg, tk);
  }

  // Cau vua dua dung dau danh sach, ke ca khi so gan day chua kip ghi.
  const daDua = phienCu && phienCu.kieu === 'trac_nghiem' && phienCu.chuyen_de === cd ? [phienCu.dang_bai] : [];
  const loaiTruDang = [...new Set([...daDua, ...(Array.isArray(tnGanDay[cd]) ? tnGanDay[cd] : [])])];
  const doKhoChon = chonDoKhoChoBai(cfg, mucDoCd, cd);
  const raDe = (seed) => sinhBaiTap({ chuyen_de: cd, do_kho: doKhoChon, dang_bai: dangBai, loai_tru_dang: loaiTruDang, seed });
  let hatGiong = taoHatGiong();
  let bai = raDe(hatGiong);
  if (cauHen && cauHen.hat_giong && bai.kieu !== 'trac_nghiem') {
    // Nhap so: cung dang nhung phai khac so voi lan con lam sai (dang chi co mot bo so thi danh hoi lai y nguyen)
    const lanSai = raDe(cauHen.hat_giong);
    for (let thu = 0; thu < 8 && bai.de_bai === lanSai.de_bai && bai.svg === lanSai.svg; thu++) {
      hatGiong = taoHatGiong();
      bai = raDe(hatGiong);
    }
  }
  // Dang nhap so khong nam trong loaiTruDang: boc lai toi khi ra dang khac cau vua bo.
  for (let thu = 0; cauDaBo && thu < 40 && bai.dang_bai === cauDaBo.dang_bai; thu++) {
    hatGiong = taoHatGiong();
    bai = raDe(hatGiong);
  }
  let deBai = bai.de_bai;
  if (cfg.bat_ai && bai.bai_loi_van && bai.du_kien_ai) {
    const bt = await bienTauLoiVanAI(env, gd, bai, now);
    if (bt && bt.de_bai) deBai = bt.de_bai;
  }

  const phien = {
    bai_id: crypto.randomUUID(),
    mon: bai.mon || 'toan',
    ten_mon: bai.ten_mon || 'Toán 7',
    kieu: bai.kieu || 'nhap',
    chuyen_de: bai.chuyen_de,
    ten_chuyen_de: bai.ten_chuyen_de,
    hoc_ky: bai.hoc_ky,
    do_kho: bai.do_kho,
    dang_bai: bai.dang_bai,
    hat_giong: hatGiong,
    hoi_lai: !!cauHen,
    de_bai: deBai,
    svg: bai.svg,
    don_vi: bai.don_vi,
    kieu_dap_an: bai.kieu_dap_an,
    lua_chon: bai.lua_chon || null,
    lua_chon_sai_da_chon: [],
    tai_lieu: bai.tai_lieu || layTaiLieuChuyenDe(bai.chuyen_de),
    dap_an: bai.dap_an,
    dap_an_hien_thi: bai.dap_an_hien_thi,
    goi_y_1: bai.goi_y_1,
    goi_y_2: bai.goi_y_2,
    loi_giai: bai.loi_giai,
    muc_goi_y: 0,
    so_lan_sai: 0,
    trang_thai: 'dang_lam',
    da_thuong: false,
    giay_thuong: 0,
    bat_dau_luc: now,
    tao_luc: now,
    doi_ngay: ngayVN(now),
    doi_so: soDaDoi + (muonDoi ? 1 : 0),
  };
  if (!(await ghiHocPhien(env, gd, phien, phienGoc))) {
    // Yeu cau khac vua doi cau truoc: tra ve cau dang co, khong tinh them luot.
    const hienTai = await docHocPhien(env, gd);
    if (hienTai && hienTai.trang_thai === 'dang_lam') return traCauDangLam(hienTai);
    return loi('Đề bài vừa được đổi ở nơi khác, con bấm lại nhé', 409);
  }
  if (phien.kieu === 'trac_nghiem') await ghiTnGanDay(env, gd, themTnGanDay(tnGanDay, cd, phien.dang_bai));
  if (muonDoi) {
    const homNay = ngayVN(now);
    if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
    tk.ngay[homNay].so_doi_bai = (tk.ngay[homNay].so_doi_bai || 0) + 1;
    await ghiHocThongKe(env, gd, tk);
    await ghiNhatKy(env, gd, null, 'hoc_toan', `Con đổi bài lần ${phien.doi_so}/${TOI_DA_DOI_BAI_NGAY} hôm nay (bỏ câu ${phienCu.ten_mon || 'Toán 7'}: ${phienCu.ten_chuyen_de})`, now);
  }
  return json({
    now,
    bai: baiChoCon(phien, cfg),
    cau_da_bo: cauDaBo ? { ly_do: cauDaBo.huy_ly_do || 'phien_cu', hoi_lai: !!cauDaBo.huy_ly_do } : undefined,
    doi_bai: tomTatDoiBai(phien, now),
    hom_nay: tomTatHomNay(tk, cfg, now),
    che_do_lam_bai: tomTatCheDoLamBai(cdLm, now),
  });
}

async function hocGoiY(env, gd, cfg, body, reqIp = '') {
  if (!cfg.bat) return loi('Bố mẹ đang tạm tắt mục bài tập Toán', 403);
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) {
      return json({ loi: ktMang.ly_do, o_nha: false, ly_do_mang: ktMang.ly_do, ngoai_mang_nha: true }, 403);
    }
  }
  const [ch, { phien, goc: phienGoc }] = await Promise.all([docCauHinh(env, gd), docHocPhienGoc(env, gd)]);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  if (q.dang_choi) return loi(LOI_DANG_GIO_CHOI, 409);

  const cdLm = await docVaCapNhatCheDoLamBai(env, gd, now, false);
  if (cfg.bat_buoc_khoa_lam_bai !== false && (!cdLm.bat || !daXacNhanKhoaLamBai(cdLm, now))) {
    return json({ loi: 'Máy tính bị mất trạng thái khoá web làm bài — hãy vào lại chế độ làm bài', mat_khoa_lam_bai: true }, 423);
  }
  if (!phien || phien.bai_id !== body.bai_id) return loi('Không tìm thấy bài tập đang làm', 404);
  if (phien.trang_thai !== 'dang_lam') return loi('Bài này đã hoàn thành rồi', 409);

  const mucMoi = Math.min(2, (Number(phien.muc_goi_y) || 0) + 1);
  phien.muc_goi_y = mucMoi;
  if (!(await ghiHocPhien(env, gd, phien, phienGoc))) return loi('Câu này vừa thay đổi, con bấm lại nhé', 409);
  if (cdLm.bat) {
    cdLm.hoat_dong_cuoi = now;
    await ghiCheDoLamBai(env, gd, cdLm);
  }

  const res = {
    bai_id: phien.bai_id,
    muc_goi_y: mucMoi,
    goi_y_1: phien.goi_y_1,
    thuong_du_kien: tinhThuongBai(cfg, phien),
  };
  if (mucMoi >= 2) res.goi_y_2 = phien.goi_y_2;
  return json(res);
}

function soLieuCuaBai(tk, phien, now) {
  const homNay = ngayVN(now);
  if (!tk.ngay[homNay]) tk.ngay[homNay] = THONG_KE_NGAY_MAC_DINH();
  const h = tk.ngay[homNay];
  if (!tk.theo_chuyen_de[phien.chuyen_de]) {
    tk.theo_chuyen_de[phien.chuyen_de] = {
      dung: 0, sai: 0, tu_lam: 0, dung_goi_y: 0,
      tong_giay_hop_le: 0, so_bai_giay_hop_le: 0, nhanh_nhat_giay: null, so_qua_nhanh: 0,
    };
  }
  const stCd = tk.theo_chuyen_de[phien.chuyen_de];
  const kieuBai = phien.kieu || 'nhap';
  const infoCd = thongTinChuyenDe(phien.chuyen_de);
  const maMon = phien.mon || (infoCd ? infoCd.mon : 'toan');
  const tenMon = phien.ten_mon || (infoCd ? infoCd.ten_mon : 'Toán 7');
  return { h, stCd, kieuBai, maMon, tenMon };
}

// Ghi cau da xong vao thong ke. Tra ve null neu yeu cau khac da cham hoac bo cau nay truoc.
async function ghiNhanKetThucBai(env, gd, cfg, ctx, laDung, mucGoiY, giayThuong) {
  const { phien, phienGoc, tk, mucDoCu, now, xemLoiGiai, boDo, h, stCd, kieuBai, maMon, tenMon } = ctx;
  const thoiGianGiay = tinhThoiGianLamBaiGiay(phien.bat_dau_luc || phien.tao_luc, now);
  const quaNhanh = laQuaNhanh({
    do_kho: phien.do_kho,
    thoi_gian_giay: thoiGianGiay,
    dung: laDung,
    goi_y: mucGoiY,
    kieu: kieuBai,
  });
  phien.thoi_gian_giay = thoiGianGiay;
  phien.qua_nhanh = quaNhanh;
  // Ghi phien "da xong" TRUOC khi cong thuong, va chi khi chua ai cham cau nay: bam hai lan khong thuong hai lan.
  if (!(await ghiHocPhien(env, gd, phien, phienGoc))) return null;

  if (thoiGianGiay <= GIOI_HAN_OUTLIER_GIAY) {
    h.tong_giay_hop_le = (h.tong_giay_hop_le || 0) + thoiGianGiay;
    h.so_bai_giay_hop_le = (h.so_bai_giay_hop_le || 0) + 1;
    stCd.tong_giay_hop_le = (stCd.tong_giay_hop_le || 0) + thoiGianGiay;
    stCd.so_bai_giay_hop_le = (stCd.so_bai_giay_hop_le || 0) + 1;
    if (laDung && (!stCd.nhanh_nhat_giay || thoiGianGiay < stCd.nhanh_nhat_giay)) {
      stCd.nhanh_nhat_giay = thoiGianGiay;
    }
  }
  if (quaNhanh) {
    h.so_qua_nhanh = (h.so_qua_nhanh || 0) + 1;
    stCd.so_qua_nhanh = (stCd.so_qua_nhanh || 0) + 1;
  }

  if (!Array.isArray(tk.lich_su_bai)) tk.lich_su_bai = [];
  tk.lich_su_bai.unshift({
    luc: now,
    mon: maMon,
    ten_mon: tenMon,
    kieu: kieuBai,
    chuyen_de: phien.chuyen_de,
    ten_chuyen_de: phien.ten_chuyen_de,
    dang_bai: phien.dang_bai,
    muc_do: phien.do_kho,
    thoi_gian_giay: thoiGianGiay,
    dung: laDung,
    goi_y: mucGoiY,
    qua_nhanh: quaNhanh,
    xem_loi_giai: xemLoiGiai || undefined,
    bo_do: boDo || undefined,
    phut_thuong: Math.round((giayThuong / 60) * 100) / 100,
    giay_thuong: giayThuong,
  });
  if (tk.lich_su_bai.length > TOI_DA_LICH_SU_BAI) {
    tk.lich_su_bai = tk.lich_su_bai.slice(0, TOI_DA_LICH_SU_BAI);
  }

  let thayDoiCap = null;
  let fastTrack = null;
  if (cfg.tu_dong_do_kho) {
    const capNhat = capNhatMucDoChuyenDe(mucDoCu, {
      chuyen_de: phien.chuyen_de,
      ten_chuyen_de: phien.ten_chuyen_de,
      do_kho: phien.do_kho,
      kieu: kieuBai,
      thoi_gian_giay: thoiGianGiay,
      dung: laDung,
      goi_y: mucGoiY,
      qua_nhanh: quaNhanh,
      luc: now,
    }, cfg);
    thayDoiCap = capNhat.thay_doi_cap;
    let mucDoMoi = capNhat.muc_do_chuyen_de;
    if (laDung) {
      const ft = apDungNangBacCheoToanMon(mucDoMoi, tk.lich_su_bai, maMon, cfg, now);
      mucDoMoi = ft.muc_do_chuyen_de;
      fastTrack = ft.fast_track;
    }
    await ghiMucDoChuyenDe(env, gd, mucDoMoi);
    if (thayDoiCap) {
      await ghiNhatKy(env, gd, null, 'hoc_toan', `Độ khó ${tenMon} (${phien.ten_chuyen_de}): ${thayDoiCap.ly_do}`, now);
    }
    if (fastTrack) {
      await ghiNhatKy(env, gd, null, 'hoc_toan', `${fastTrack.ly_do} (đã nâng ${fastTrack.so_chuyen_de} chuyên đề)`, now);
    }
  }
  return { thoiGianGiay, quaNhanh, thayDoiCap, fastTrack };
}

// Cau ket thuc ma con chua lam duoc: sai het luot, xem loi giai, hoac bo do.
async function ketThucKhongLamDuoc(env, gd, cfg, ctx) {
  const { h, stCd } = ctx;
  if (ctx.xemLoiGiai || ctx.boDo) h.so_xem_loi_giai = (h.so_xem_loi_giai || 0) + 1;
  else h.so_bai_sai_het = (h.so_bai_sai_het || 0) + 1;
  h.chuoi_dung = 0;
  stCd.sai = (stCd.sai || 0) + 1;
  return ghiNhanKetThucBai(env, gd, cfg, ctx, false, Number(ctx.phien.muc_goi_y) || 0, 0);
}

// xemLoiGiai = true: con chon xem loi giai thay vi tra loi. Cau ket thuc, khong thuong, tinh la chua lam duoc.
async function hocNop(env, gd, cfg, body, reqIp = '', xemLoiGiai = false) {
  if (!cfg.bat) return loi('Bố mẹ đang tạm tắt mục bài tập Toán', 403);
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) {
      return json({ loi: ktMang.ly_do, o_nha: false, ly_do_mang: ktMang.ly_do, ngoai_mang_nha: true }, 403);
    }
  }
  const [ch, { phien, goc: phienGoc }] = await Promise.all([docCauHinh(env, gd), docHocPhienGoc(env, gd)]);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  if (q.dang_choi) return loi(LOI_DANG_GIO_CHOI, 409);

  const cdLm = await docVaCapNhatCheDoLamBai(env, gd, now, false);
  if (cfg.bat_buoc_khoa_lam_bai !== false && (!cdLm.bat || !daXacNhanKhoaLamBai(cdLm, now))) {
    return json({ loi: 'Máy tính bị mất trạng thái khoá web làm bài — không thể chấm thưởng lúc này. Hãy vào lại chế độ làm bài.', mat_khoa_lam_bai: true }, 423);
  }
  if (cdLm.bat) {
    cdLm.hoat_dong_cuoi = now;
    await ghiCheDoLamBai(env, gd, cdLm);
  }

  if (!phien || phien.bai_id !== body.bai_id) return loi('Không tìm thấy bài tập đang làm', 404);
  if (phien.trang_thai !== 'dang_lam' || phien.da_thuong) return loi('Bài này đã được chấm xong rồi', 409);

  const maxLuot = toiDaLuot(phien);
  const traLoi = String(body.tra_loi ?? '').trim().slice(0, 120);
  const kq = xemLoiGiai ? { dung: false, hop_le: true, gia_tri: null } : chamBaiTap(phien, traLoi);
  if (!kq.hop_le) {
    return json({
      dung: false,
      hop_le: false,
      loi_dinh_dang: kq.ly_do || 'Đáp số không đúng định dạng',
      so_lan_sai: phien.so_lan_sai,
      toi_da_luot: maxLuot,
      con_luot: Math.max(0, maxLuot - phien.so_lan_sai),
    });
  }

  const [tk, mucDoCu] = await Promise.all([docHocThongKe(env, gd), docMucDoChuyenDe(env, gd)]);
  const ctx = { phien, phienGoc, tk, mucDoCu, now, xemLoiGiai, ...soLieuCuaBai(tk, phien, now) };
  const { h, stCd, kieuBai, maMon, tenMon } = ctx;

  if (kq.dung) {
    const muc = Number(phien.muc_goi_y) || 0;
    const thuongGoc = tinhThuongBai(cfg, phien);
    const conTran = Math.max(0, cfg.tran_ngay_giay - (h.giay_kiem || 0));
    const giayThuong = Math.min(thuongGoc, conTran);
    const chamTran = thuongGoc > 0 && giayThuong < thuongGoc;

    phien.trang_thai = 'da_xong';
    phien.da_thuong = true;
    phien.giay_thuong = giayThuong;

    h.giay_kiem = (h.giay_kiem || 0) + giayThuong;
    h.so_bai_dung = (h.so_bai_dung || 0) + 1;
    if (muc === 0) h.tu_lam = (h.tu_lam || 0) + 1;
    else if (muc === 1) h.dung_goi_y_1 = (h.dung_goi_y_1 || 0) + 1;
    else h.dung_goi_y_2 = (h.dung_goi_y_2 || 0) + 1;
    h.chuoi_dung = (h.chuoi_dung || 0) + 1;
    if (h.chuoi_dung > (h.chuoi_max || 0)) h.chuoi_max = h.chuoi_dung;

    stCd.dung = (stCd.dung || 0) + 1;
    if (muc === 0) stCd.tu_lam = (stCd.tu_lam || 0) + 1;
    else stCd.dung_goi_y = (stCd.dung_goi_y || 0) + 1;

    const ketThuc = await ghiNhanKetThucBai(env, gd, cfg, ctx, true, muc, giayThuong);
    if (!ketThuc) return loi('Bài này đã được chấm xong rồi', 409);
    const { thoiGianGiay, quaNhanh, thayDoiCap, fastTrack } = ketThuc;
    if (phien.hoi_lai) {
      const soOnLai = await docOnLai(env, gd);
      if (ghiCauDung(soOnLai, phien, now)) await ghiOnLai(env, gd, soOnLai);
    }

    // Cong thang vao quy_choi bang ham chuan.
    let qMoi = q;
    if (giayThuong > 0) {
      qMoi = dieuChinhQuyChoi(qMoi, giayThuong, null, now).quy;
      await ghiQuyChoi(env, gd, qMoi);
      const nhanGoiY = muc === 0 ? 'tự làm' : `gợi ý ${muc}`;
      await ghiNhatKy(env, gd, null, 'hoc_toan', `Con làm đúng ${tenMon} (${phien.ten_chuyen_de}, ${nhanGoiY}, ${thoiGianGiay}s) → +${dinhDangGiay(giayThuong)} vào quỹ chơi (còn ${dinhDangGiay(giayConLive(qMoi, now))})`, now);
    }
    await ghiHocThongKe(env, gd, tk);

    const kqStreak = await apDungHocStreak(env, gd, now, {
      giay_hoc_them: giayThuong,
      giay_hoc_hom_nay: giayHocTrongNgayTuTk(tk, now),
      hoan_thanh_dau_truong: false,
      nguon: 'luyen_le',
    }, { q: qMoi, tk });
    qMoi = kqStreak.q;

    const outDung = {
      dung: true,
      giay_thuong: giayThuong,
      cham_tran: chamTran,
      thoi_gian_giay: thoiGianGiay,
      qua_nhanh: quaNhanh,
      thay_doi_cap: thayDoiCap,
      fast_track: fastTrack,
      dap_an_hien_thi: phien.dap_an_hien_thi,
      loi_giai: phien.loi_giai,
      quy_choi_giay: giayConLive(qMoi, now),
      hom_nay: tomTatHomNay(tk, cfg, now),
      streak: kqStreak.tom_tat,
      streak_su_kien: kqStreak.su_kien,
    };
    if (kieuBai === 'trac_nghiem') outDung.dap_an_dung_ma = phien.dap_an;
    return json(outDung);
  }

  // TRA LOI SAI
  if (!xemLoiGiai) phien.so_lan_sai = (Number(phien.so_lan_sai) || 0) + 1;
  if (kieuBai === 'trac_nghiem' && kq.gia_tri) {
    if (!Array.isArray(phien.lua_chon_sai_da_chon)) phien.lua_chon_sai_da_chon = [];
    if (!phien.lua_chon_sai_da_chon.includes(kq.gia_tri)) phien.lua_chon_sai_da_chon.push(kq.gia_tri);
  }
  if (xemLoiGiai || phien.so_lan_sai >= maxLuot) {
    phien.trang_thai = 'da_xong';
    phien.da_thuong = true;
    phien.giay_thuong = 0;
    if (xemLoiGiai) phien.xem_loi_giai = true;
    const ketThuc = await ketThucKhongLamDuoc(env, gd, cfg, ctx);
    if (!ketThuc) return loi('Bài này đã được chấm xong rồi', 409);
    const { thoiGianGiay, quaNhanh, thayDoiCap } = ketThuc;
    if (phien.dang_bai) {
      const conChon = kieuBai === 'trac_nghiem'
        ? (phien.lua_chon || []).find((o) => o.ma === kq.gia_tri)?.noi_dung
        : traLoi;
      await ghiOnLai(env, gd, ghiCauSai(await docOnLai(env, gd), { ...phien, mon: maMon, kieu: kieuBai, tra_loi: xemLoiGiai ? '' : conChon }, now));
    }
    await ghiHocThongKe(env, gd, tk);
    const outHet = {
      dung: false,
      het_luot: true,
      xem_loi_giai: xemLoiGiai || undefined,
      so_lan_sai: phien.so_lan_sai,
      toi_da_luot: maxLuot,
      con_luot: 0,
      thoi_gian_giay: thoiGianGiay,
      qua_nhanh: quaNhanh,
      thay_doi_cap: thayDoiCap,
      dap_an_hien_thi: phien.dap_an_hien_thi,
      loi_giai: phien.loi_giai,
      cho_lam_tuong_tu: kieuBai !== 'trac_nghiem',
      hom_nay: tomTatHomNay(tk, cfg, now),
    };
    if (kieuBai === 'trac_nghiem') {
      outHet.dap_an_dung_ma = phien.dap_an;
      outHet.lua_chon_sai_da_chon = phien.lua_chon_sai_da_chon || [];
    }
    return json(outHet);
  }

  if (!(await ghiHocPhien(env, gd, phien, phienGoc))) return loi('Câu này vừa được chấm rồi', 409);
  let giaiThich = giaiThichLoiSaiTong(phien, kq.gia_tri || traLoi);
  let nguon = 'code';
  if (cfg.bat_ai) {
    const rAi = await giaiThichLoiSaiAI(env, gd, phien, kq.gia_tri || traLoi, now);
    giaiThich = rAi.text;
    nguon = rAi.nguon;
  }
  return json({
    dung: false,
    het_luot: false,
    so_lan_sai: phien.so_lan_sai,
    toi_da_luot: maxLuot,
    con_luot: maxLuot - phien.so_lan_sai,
    thuong_du_kien: tinhThuongBai(cfg, phien),
    lua_chon_sai_da_chon: kieuBai === 'trac_nghiem' ? (phien.lua_chon_sai_da_chon || []) : undefined,
    nhac_doc_bai_hoc: kieuBai === 'trac_nghiem',
    giai_thich: giaiThich,
    nguon_giai_thich: nguon,
  });
}

async function hocBoTongQuan(env, gd, url) {
  const now = Date.now();
  const [cfg, tk, luotAi, ch, mucDoCd, mangMay, tienDoDt, tienDoOChu, tienDoGoPhim, soOnLai] = await Promise.all([
    docHocCauHinh(env, gd),
    docHocThongKe(env, gd),
    docLuotAIHomNay(env, gd, now),
    docCauHinh(env, gd),
    docMucDoChuyenDe(env, gd),
    docMangMay(env, gd),
    docTienDoDauTruong(env, gd),
    docTienDoOChu(env, gd),
    docTienDoGoPhim(env, gd),
    docOnLai(env, gd),
  ]);
  const tkOChu = thongKeOChu(tienDoOChu.lich_su_ochu);
  const tkGoPhim = thongKeGoPhim(tienDoGoPhim);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const cdLm = await docVaCapNhatCheDoLamBai(env, gd, now, q.dang_choi);
  const stStreak = await docVaDoiChieuStreak(env, gd, now);
  const streakTomTat = tomTatStreak(stStreak, now, giayHocTrongNgayTuTk(tk, now));
  const ktMangMay = kiemTraMangONha(cfg, mangMay, '', now);
  const homNay = tomTatHomNay(tk, cfg, now);
  // 7 ngay gan nhat
  const bayNgay = [];
  for (let i = 6; i >= 0; i--) {
    const d = ngayVN(now - i * 864e5);
    const r = (tk.ngay && tk.ngay[d]) || THONG_KE_NGAY_MAC_DINH();
    bayNgay.push({ ngay: d, giay_kiem: r.giay_kiem || 0, so_bai_dung: r.so_bai_dung || 0, tu_lam: r.tu_lam || 0, so_bai_sai_het: r.so_bai_sai_het || 0 });
  }
  const capSan = capSanTheoCauHinh(cfg);
  const theoCd = TAT_CA_CHUYEN_DE.map((c) => {
    const s = (tk.theo_chuyen_de && tk.theo_chuyen_de[c.ma]) || { dung: 0, sai: 0, tu_lam: 0, dung_goi_y: 0 };
    const md = mucDoCd && mucDoCd[c.ma];
    const tong = (s.dung || 0) + (s.sai || 0);
    const capNum = md && Number.isInteger(md.cap) && md.cap >= 1 && md.cap <= 4
      ? Math.max(md.cap, capSan)
      : capKhoiDauTheoCauHinh(cfg.do_kho, cfg.san_do_kho);
    const capHienTai = cfg.tu_dong_do_kho
      ? (CAP_DO_KHO[capNum] || 'van_dung')
      : (SAN_DO_KHO_HOP_LE.includes(cfg.do_kho) ? cfg.do_kho : (CAP_DO_KHO[capNum] || 'van_dung'));
    const soHopLe = s.so_bai_giay_hop_le || 0;
    const tbGiay = soHopLe > 0 ? Math.round((s.tong_giay_hop_le || 0) / soHopLe) : null;
    const soQuaNhanh = s.so_qua_nhanh || 0;
    const tyLeQuaNhanh = tong > 0 ? Math.round((soQuaNhanh * 100) / tong) : 0;
    const nguong = NGUONG_QUA_NHANH_GIAY[capHienTai] || 45;
    const canhBaoQuaDe = tong >= 3 && (tyLeQuaNhanh >= 50 || (tbGiay !== null && tbGiay <= nguong && (s.dung || 0) * 2 > tong));
    return {
      ma: c.ma,
      ten: c.ten,
      mon: c.mon,
      ten_mon: c.ten_mon,
      bieu_tuong: c.bieu_tuong,
      hoc_ky: c.hoc_ky,
      so_bai: tong,
      so_dung: s.dung || 0,
      dung: s.dung || 0,
      sai: s.sai || 0,
      tu_lam: s.tu_lam || 0,
      dung_goi_y: s.dung_goi_y || 0,
      ti_le_dung: tong > 0 ? Math.round(((s.dung || 0) * 100) / tong) : null,
      tb_giay: tbGiay,
      nhanh_nhat_giay: s.nhanh_nhat_giay || null,
      so_qua_nhanh: soQuaNhanh,
      ty_le_qua_nhanh: tyLeQuaNhanh,
      cap_hien_tai: capHienTai,
      canh_bao_qua_de: canhBaoQuaDe,
      ly_do_cap: (md && md.ly_do_cap) || '',
      thay_doi_cap_luc: (md && md.thay_doi_cap_luc) || 0,
    };
  });
  const danhGia = danhGiaTocDoChung({ hom_nay: homNay, thong_ke_chuyen_de: theoCd });
  return json({
    now,
    cau_hinh: cfg,
    che_do_lam_bai: tomTatCheDoLamBai(cdLm, now),
    mang_may: {
      wifi_ssid: mangMay.wifi_ssid,
      gateway_mac: mangMay.gateway_mac,
      ip_cong_khai: mangMay.ip_cong_khai,
      cap_nhat_luc: mangMay.cap_nhat_luc,
      may_id: mangMay.may_id,
      o_nha: ktMangMay.hop_le,
      ly_do_mang: ktMangMay.ly_do,
    },
    link_hoc: `${url.origin}/hoc?ma=${cfg.ma_hoc}`,
    co_gemini_key: !!String(env.GEMINI_API_KEY || '').trim(),
    gemini_model: String(env.GEMINI_MODEL || GEMINI_MODEL_MAC_DINH),
    ai_hom_nay: { dem: luotAi.dem, toi_da: TOI_DA_AI_NGAY },
    hom_nay: homNay,
    streak: streakTomTat,
    tb_giay_hom_nay: homNay.tb_giay_hom_nay,
    so_qua_nhanh_hom_nay: homNay.so_qua_nhanh_hom_nay,
    danh_gia_chung: danhGia.nhan,
    trang_thai_toc_do: danhGia.trang_thai,
    nguong_qua_nhanh: NGUONG_QUA_NHANH_GIAY,
    nguong_qua_nhanh_trac_nghiem: NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY,
    bay_ngay: bayNgay,
    thong_ke_chuyen_de: theoCd,
    theo_chuyen_de: theoCd,
    lich_su_bai: (tk.lich_su_bai || []).slice(0, TOI_DA_LICH_SU_BAI),
    cau_hay_sai: dsCauHaySai(chiCauConTrongKho(soOnLai, conTrongKho), dsChuyenDeHoatDong(cfg)),
    cap_goi_20: tienDoDt.cap_goi_20,
    ly_do_cap_goi_20: tienDoDt.ly_do_cap_goi_20,
    so_goi_20_thap_lien_tiep: tienDoDt.so_goi_20_thap_lien_tiep,
    lich_su_goi: tienDoDt.lich_su_goi,
    danh_sach_goi: danhSachGoiChoClient(tienDoDt),
    lich_su_ochu: tienDoOChu.lich_su_ochu,
    so_bang_ochu: tkOChu.so_bang_ochu,
    tong_luot_ochu: tkOChu.tong_luot_ochu,
    tb_giay_ochu: tkOChu.tb_giay_ochu,
    ky_luc_wpm: tkGoPhim.ky_luc_wpm,
    ky_luc_luc: tkGoPhim.ky_luc_luc,
    tong_giay_ky_luc: tienDoGoPhim.tong_giay_ky_luc || 0,
    so_van_go_phim: tkGoPhim.so_van_go_phim,
    tb_wpm: tkGoPhim.tb_wpm,
    tb_chinh_xac: tkGoPhim.tb_chinh_xac,
    lich_su_go_phim: tkGoPhim.lich_su_go_phim,
    danh_sach_mon: MON_HOC,
    danh_sach_chuyen_de: TAT_CA_CHUYEN_DE,
  });
}

async function hocBoCaiDat(req, env, gd, url) {
  const b = await docBody(req);
  const now = Date.now();
  const cu = await docHocCauHinh(env, gd);
  const r = chuanHoaHocCauHinhTong(b, cu);
  if (r.loi) return loi(r.loi);
  const cfg = r.cau_hinh;
  const maCu = cu.ma_hoc;
  if (b.doi_ma_hoc === true) {
    cfg.ma_hoc = await capMaHocMoi(env);
  }
  await ghiHocCauHinh(env, gd, cfg, maCu);

  // Cho phep bo me chinh hoac dat lai cap_goi_20 (Lv.1..Lv.10)
  let cap20GhiChu = '';
  if (b.dat_lai_cap_goi_20 === true || b.cap_goi_20 !== undefined) {
    const capMoi = b.dat_lai_cap_goi_20 === true ? 1 : Number(b.cap_goi_20);
    if (!Number.isInteger(capMoi) || capMoi < 1 || capMoi > CAP_GOI_20_MAX) {
      return loi(`Cấp độ gói 20 phút phải là số nguyên từ 1 đến ${CAP_GOI_20_MAX}`, 400);
    }
    const td = await docTienDoDauTruong(env, gd);
    td.cap_goi_20 = capMoi;
    td.so_goi_20_thap_lien_tiep = 0;
    td.cap_nhat_luc = now;
    td.ly_do_cap_goi_20 = capMoi === 1 ? 'Bố mẹ đặt lại về Lv.1' : `Bố mẹ điều chỉnh lên Lv.${capMoi}`;
    await ghiTienDoDauTruong(env, gd, td);
    cap20GhiChu = `, Gói 20p đặt Lv.${capMoi}`;
  }

  // Cho phep bo me dat lai hoac chinh ky_luc_wpm (0..160)
  let kyLucGhiChu = '';
  if (b.dat_lai_ky_luc_wpm === true || b.ky_luc_wpm !== undefined) {
    const klMoi = b.dat_lai_ky_luc_wpm === true ? 0 : Number(b.ky_luc_wpm);
    if (!Number.isInteger(klMoi) || klMoi < 0 || klMoi > WPM_TOI_DA_HOP_LE) {
      return loi(`Kỷ lục WPM phải là số nguyên từ 0 đến ${WPM_TOI_DA_HOP_LE}`, 400);
    }
    const tdGp = await docTienDoGoPhim(env, gd);
    tdGp.ky_luc_wpm = klMoi;
    tdGp.ky_luc_luc = klMoi > 0 ? now : 0;
    await ghiTienDoGoPhim(env, gd, tdGp);
    kyLucGhiChu = `, kỷ lục gõ phím đặt ${klMoi} WPM`;
  }

  await ghiNhatKy(env, gd, null, 'hoc_toan', `Bố mẹ lưu cài đặt bài tập (${cfg.mon_bat.length} môn, Toán ${cfg.ty_le_toan}%): ${cfg.bat ? 'BẬT' : 'tắt'}, ${cfg.chuyen_de.length} chuyên đề, trần ${Math.round(cfg.tran_ngay_giay / 60)}p/ngày, khoá web làm bài ${cfg.bat_buoc_khoa_lam_bai ? 'BẬT' : 'tắt'}, chỉ học ở nhà ${cfg.chi_hoc_o_nha ? 'BẬT' : 'tắt'}${b.doi_ma_hoc ? ' (đã đổi mã học)' : ''}${cap20GhiChu}${kyLucGhiChu}`, now);
  return hocBoTongQuan(env, gd, url);
}

async function hocBoLuuMangNha(req, env, gd, url) {
  const b = await docBody(req);
  const now = Date.now();
  const [cu, mangMay] = await Promise.all([docHocCauHinh(env, gd), docMangMay(env, gd)]);
  if (!mangMay.cap_nhat_luc || (now - mangMay.cap_nhat_luc) > HAN_MANG_MAY_MS) {
    return loi('Chưa nhận được kết nối mạng gần đây từ máy con — hãy mở máy tính đang ở nhà và đợi ~30 giây rồi thử lại.', 400);
  }
  if (!mangMay.gateway_mac && !mangMay.ip_cong_khai && !mangMay.wifi_ssid) {
    return loi('Máy con chưa báo thông tin Wi-Fi, Router MAC hay IP mạng.', 400);
  }
  const wifiMoi = mangMay.wifi_ssid
    ? chuanHoaDsWifi([...(cu.wifi_cho_phep || []), mangMay.wifi_ssid])
    : (cu.wifi_cho_phep || []);
  const macMoi = mangMay.gateway_mac
    ? chuanHoaDsMac([...(cu.router_mac_nha || []), mangMay.gateway_mac])
    : (cu.router_mac_nha || []);
  const ipMoi = mangMay.ip_cong_khai || cu.ip_nha_cho_phep || '';
  const r = chuanHoaHocCauHinhTong({
    ...cu,
    chi_hoc_o_nha: b.bat_chi_hoc_o_nha === true ? true : cu.chi_hoc_o_nha,
    wifi_cho_phep: wifiMoi,
    router_mac_nha: macMoi,
    ip_nha_cho_phep: ipMoi,
  }, cu);
  if (r.loi) return loi(r.loi);
  await ghiHocCauHinh(env, gd, r.cau_hinh, cu.ma_hoc);
  const chiTiet = [
    mangMay.wifi_ssid ? `Wi-Fi "${mangMay.wifi_ssid}"` : '',
    mangMay.gateway_mac ? `MAC ${mangMay.gateway_mac}` : '',
    mangMay.ip_cong_khai ? `IP ${mangMay.ip_cong_khai}` : '',
  ].filter(Boolean).join(', ');
  await ghiNhatKy(env, gd, mangMay.may_id || null, 'hoc_toan', `Bố mẹ lưu mạng nhà hiện tại (${chiTiet})`, now);
  return hocBoTongQuan(env, gd, url);
}

async function hocBoMoKhoaLamBai(env, gd, url) {
  const now = Date.now();
  const res = await huyCheDoLamBaiVaBaiDo(env, gd, now, 'bo_mo');
  if (res.da_tat || res.da_huy_bai_do) {
    await ghiNhatKy(env, gd, null, 'lam_bai', 'Bố mẹ tắt chế độ khoá web làm bài từ điện thoại', now);
  }
  return hocBoTongQuan(env, gd, url);
}

async function hocBoDatDoKhoTatCa(req, env, gd, url) {
  const b = await docBody(req);
  const cap = String(b.cap || '').trim();
  if (!['van_dung', 'nang_cao', 'thu_thach'].includes(cap)) {
    return loi('Mức độ cần đặt phải là van_dung, nang_cao hoặc thu_thach', 400);
  }
  const now = Date.now();
  const capNum = DO_KHO_SANG_CAP[cap];
  const tenCap = TEN_DO_KHO[cap];
  const [cuCfg, mucDoCu] = await Promise.all([docHocCauHinh(env, gd), docMucDoChuyenDe(env, gd)]);
  const mucDoMoi = mucDoCu && typeof mucDoCu === 'object' ? { ...mucDoCu } : {};
  const lyDo = `Bố mẹ đẩy tất cả chuyên đề lên ${tenCap}`;
  for (const cd of TAT_CA_CHUYEN_DE) {
    mucDoMoi[cd.ma] = {
      cap: capNum,
      gan_nhat: [],
      thay_doi_cap_luc: now,
      ly_do_cap: lyDo,
    };
  }
  await ghiMucDoChuyenDe(env, gd, mucDoMoi);

  const capNhatSan = b.cap_nhat_san !== false;
  if (capNhatSan || !cuCfg.tu_dong_do_kho) {
    const r = chuanHoaHocCauHinhTong({
      ...cuCfg,
      san_do_kho: capNhatSan ? cap : cuCfg.san_do_kho,
      do_kho: cuCfg.tu_dong_do_kho ? cuCfg.do_kho : cap,
    }, cuCfg);
    if (!r.loi) await ghiHocCauHinh(env, gd, r.cau_hinh, cuCfg.ma_hoc);
  }
  await ghiNhatKy(env, gd, null, 'hoc_toan', `${lyDo}${capNhatSan ? ` (sàn độ khó = ${tenCap})` : ''}`, now);
  return hocBoTongQuan(env, gd, url);
}

async function hocStreakTrangThai(env, gd) {
  const now = Date.now();
  const [tk, st] = await Promise.all([docHocThongKe(env, gd), docVaDoiChieuStreak(env, gd, now)]);
  return json({
    ok: true,
    now,
    streak: tomTatStreak(st, now, giayHocTrongNgayTuTk(tk, now)),
  });
}

async function hocBoStreakKhoiPhuc(req, env, gd, url) {
  const b = await docBody(req);
  const now = Date.now();
  const st = await docStreak(env, gd);
  const r = boKhoiPhucHoacChinhStreak(st, b, now);
  if (r.loi) return loi(r.loi, 400);
  await ghiStreak(env, gd, r.streak);
  const moTa = r.la_khoi_phuc
    ? `Bố mẹ khôi phục chuỗi học tập ${r.chuoi_moi} ngày`
    : `Bố mẹ chỉnh chuỗi học tập từ ${r.chuoi_cu} → ${r.chuoi_moi} ngày`;
  await ghiNhatKy(env, gd, null, 'hoc_toan', `Streak: ${moTa}`, now);
  return hocBoTongQuan(env, gd, url);
}

async function hocBoStreakTangKhien(env, gd, url) {
  const now = Date.now();
  const st = await docStreak(env, gd);
  const r = boTangKhienBang(st, now);
  if (r.loi) return loi(r.loi, 400);
  await ghiStreak(env, gd, r.streak);
  await ghiNhatKy(env, gd, null, 'hoc_toan', `Streak: Bố mẹ tặng +1 Khiên băng (hiện có ${r.streak.khien_bang}/2)`, now);
  return hocBoTongQuan(env, gd, url);
}

// ---------- Dong hanh tuoi moi lon: Check-in cam xuc, Hop thu 2 chieu & Goc hoi dap khoa hoc (KV `tam_ly_con`) ----------

async function docTamLyCon(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'tam_ly_con')).first();
  if (!r) return chuanHoaTamLy(null);
  try { return chuanHoaTamLy(JSON.parse(r.v)); } catch { return chuanHoaTamLy(null); }
}

async function ghiTamLyCon(env, gd, st) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'tam_ly_con'), JSON.stringify(chuanHoaTamLy(st))).run();
}

async function kiemTraCoBaiDangMo(env, gd, now) {
  const [phien, goi, ochu, hangman, gophim] = await Promise.all([
    docHocPhien(env, gd),
    docGoiHienTai(env, gd),
    docOChuHienTai(env, gd),
    docHangmanHienTai(env, gd),
    docGoPhimHienTai(env, gd),
  ]);
  if (goi && !goi.da_chot && now < (goi.het_gio_luc || 0)) return { dang_mo: true, loai: 'dau_truong' };
  if (ochu) return { dang_mo: true, loai: 'o_chu' };
  if (hangman) return { dang_mo: true, loai: 'hangman' };
  if (gophim) return { dang_mo: true, loai: 'go_phim' };
  if (phien && phien.trang_thai === 'dang_lam') return { dang_mo: true, loai: 'bai_dang_lam' };
  return { dang_mo: false, loai: '' };
}

async function hocTamLyTrangThai(env, gd, cfg, reqIp = '') {
  const now = Date.now();
  const [st, mangMay, baiMo] = await Promise.all([
    docTamLyCon(env, gd),
    docMangMay(env, gd),
    kiemTraCoBaiDangMo(env, gd, now),
  ]);
  const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
  return json(tomTatTamLyChoCon(st, now, {
    o_nha: ktMang.hop_le,
    ly_do_mang: ktMang.ly_do,
    dang_co_bai_mo: baiMo.dang_mo,
    loai_bai_mo: baiMo.loai,
  }));
}

async function hocTamLyCheckin(env, ctx, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) return json({ loi: ktMang.ly_do, can_o_nha: true, o_nha: false }, 403);
  }
  const cu = await docTamLyCon(env, gd);
  const kq = ghiNhanCheckin(cu, String(body?.muc || '').trim(), now);
  if (kq.loi) return loi(kq.loi, 400);

  await ghiTamLyCon(env, gd, kq.data);
  for (const p of kq.push_can_gui) {
    baoSep(env, ctx, gd, { tieu_de: p.tieu_de, noi_dung: p.noi_dung, the: p.the });
  }
  const baiMo = await kiemTraCoBaiDangMo(env, gd, now);
  return json({
    ok: true,
    checkin: kq.checkin,
    chuoi_cang_thang: kq.chuoi_cang_thang,
    da_gui_push: kq.push_can_gui.map((p) => p.loai),
    ...tomTatTamLyChoCon(kq.data, now, {
      o_nha: true,
      ly_do_mang: '',
      dang_co_bai_mo: baiMo.dang_mo,
      loai_bai_mo: baiMo.loai,
    }),
  });
}

async function hocTamLyNhanBo(env, ctx, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) return json({ loi: ktMang.ly_do, can_o_nha: true, o_nha: false }, 403);
  }
  const cu = await docTamLyCon(env, gd);
  const kq = themTinNhanCon(cu, body?.noi_dung, now);
  if (kq.loi) return loi(kq.loi, kq.status || 400);

  await ghiTamLyCon(env, gd, kq.data);
  baoSep(env, ctx, gd, kq.push);
  const baiMo = await kiemTraCoBaiDangMo(env, gd, now);
  return json({
    ok: true,
    tin: kq.tin,
    ...tomTatTamLyChoCon(kq.data, now, {
      o_nha: true,
      ly_do_mang: '',
      dang_co_bai_mo: baiMo.dang_mo,
      loai_bai_mo: baiMo.loai,
    }),
  });
}

async function hocTamLyDaDoc(env, gd, body) {
  const now = Date.now();
  const cu = await docTamLyCon(env, gd);
  const moi = danhDauConDaDocHoiAm(cu, body?.id ? String(body.id) : '');
  await ghiTamLyCon(env, gd, moi);
  const tt = tomTatTamLyChoCon(moi, now);
  return json({ ok: true, so_hoi_am_chua_doc: tt.so_hoi_am_chua_doc, tin_nhan: tt.tin_nhan });
}

async function hocTamLyHoiKhoaHoc(env, ctx, gd, cfg, body, reqIp = '') {
  const now = Date.now();
  if (cfg.chi_hoc_o_nha) {
    const mangMay = await docMangMay(env, gd);
    const ktMang = kiemTraMangONha(cfg, mangMay, reqIp, now);
    if (!ktMang.hop_le) return json({ loi: ktMang.ly_do, can_o_nha: true, o_nha: false }, 403);
  }
  let st = await docTamLyCon(env, gd);
  if (!st.bat_hoi_tuoi_teen) {
    return loi('Bố mẹ đang tạm tắt Góc hỏi đáp khoa học tuổi mới lớn.', 403);
  }

  // Lop 1 chong gian lan bai tap: cam mo hoi dap khi dang co bat ky phien bai tap/tro choi chua nop nao!
  const baiMo = await kiemTraCoBaiDangMo(env, gd, now);
  if (baiMo.dang_mo) {
    return json({
      loi: 'Hãy nộp hoặc hoàn thành câu đang làm trước khi mở Góc hỏi đáp nhé.',
      dang_co_bai_mo: true,
      loai_bai_mo: baiMo.loai,
    }, 409);
  }

  const cauHoi = String(body?.cau_hoi || '').trim();
  if (cauHoi.length < 5) return loi('Câu hỏi cần ít nhất 5 ký tự nhé.', 400);
  if (cauHoi.length > 600) return loi('Câu hỏi tối đa 600 ký tự nhé.', 400);

  const daHoi = soLuotHoiHomNay(st, now);
  if (daHoi >= TOI_DA_HOI_KHOA_HOC_NGAY) {
    return loi(`Hôm nay con đã dùng hết ${TOI_DA_HOI_KHOA_HOC_NGAY} lượt hỏi đáp khoa học rồi — hẹn con ngày mai hoặc nhắn riêng cho bố nhé!`, 429);
  }

  const aiKq = await hoiKhoaHocTuoiTeenAI(env, cauHoi, {
    fetchImpl: (env && env._fetchAI) || globalThis.fetch,
  });

  // QUYEN RIENG TU: KHONG bao gio luu noi dung cau_hoi/tra_loi binh thuong vao KV phia bo!
  st = tangBoDemHoiKhoaHoc(st, now);

  if (aiKq.co_do) {
    const cbRes = themCanhBaoAnToan(st, {
      loai_co_do: aiKq.loai_co_do,
      tom_tat_an_toan: aiKq.tom_tat_an_toan,
      nguon: aiKq.nguon_co_do || 'ai',
    }, now);
    st = cbRes.data;
    baoSep(env, ctx, gd, {
      tieu_de: '🚨 Cảnh báo an toàn từ Góc hỏi đáp',
      noi_dung: 'Hệ thống phát hiện dấu hiệu cần bố quan tâm ngay — mở Quản lý con để xem tóm tắt an toàn',
      the: 'tam-ly-co-do',
    });
  }

  await ghiTamLyCon(env, gd, st);
  const moiDem = soLuotHoiHomNay(st, now);
  return json({
    ok: true,
    tra_loi: aiKq.tra_loi,
    tu_choi_bai_tap: aiKq.tu_choi_bai_tap,
    co_do: aiKq.co_do,
    nguon: aiKq.nguon,
    so_luot_hoi_hom_nay: moiDem,
    toi_da_luot_hoi_ngay: TOI_DA_HOI_KHOA_HOC_NGAY,
    con_luot_hoi_hom_nay: Math.max(0, TOI_DA_HOI_KHOA_HOC_NGAY - moiDem),
  });
}

async function hocBoTamLy(env, gd) {
  const now = Date.now();
  const st = await docTamLyCon(env, gd);
  return json(tomTatTamLyChoBo(st, now, {
    co_gemini_key: !!String(env.GEMINI_API_KEY || '').trim(),
  }));
}

async function hocBoTamLyTraLoi(req, env, gd) {
  const b = await docBody(req);
  const now = Date.now();
  const cu = await docTamLyCon(env, gd);
  const kq = boTraLoiTinNhan(cu, {
    id: b.id,
    tra_loi: b.tra_loi,
    noi_truc_tiep: b.noi_truc_tiep === true,
  }, now);
  if (kq.loi) return loi(kq.loi, kq.status || 400);
  await ghiTamLyCon(env, gd, kq.data);
  return json(tomTatTamLyChoBo(kq.data, now, {
    co_gemini_key: !!String(env.GEMINI_API_KEY || '').trim(),
  }));
}

async function hocBoTamLyCauHinh(req, env, gd) {
  const b = await docBody(req);
  const now = Date.now();
  const st = await docTamLyCon(env, gd);
  if (typeof b.bat_hoi_tuoi_teen === 'boolean') {
    st.bat_hoi_tuoi_teen = b.bat_hoi_tuoi_teen;
  }
  if (b.da_xem_canh_bao_id) {
    const id = String(b.da_xem_canh_bao_id);
    for (const c of st.canh_bao_an_toan) {
      if (id === '*' || c.id === id) c.da_xem = true;
    }
  }
  await ghiTamLyCon(env, gd, st);
  return json(tomTatTamLyChoBo(st, now, {
    co_gemini_key: !!String(env.GEMINI_API_KEY || '').trim(),
  }));
}

// ---------- Cap nhat tu xa (OTA) trong bang cai_dat (khong can migration D1) ----------
const CAP_NHAT_MAC_DINH = {
  tu_dong_cap_nhat: false,
  yeu_cau_cap_nhat: null,
  trang_thai_cap_nhat: null,
};
const TRANG_THAI_OTA_HOP_LE = new Set(['cho_may', 'dang_tai', 'dang_cai', 'thanh_cong', 'that_bai', 'da_rollback']);
const TRANG_THAI_OTA_DANG_CHAY = new Set(['cho_may', 'dang_tai', 'dang_cai']);

async function docPhatHanh(env) {
  const macDinh = {
    manifest_url: String(env.OTA_MANIFEST_URL || MANIFEST_URL_MAC_DINH),
    manifest_signed: null,
    phien_ban: '',
    ngay: '',
    ghi_chu: '',
    cap_nhat_luc: 0,
  };
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind('cap_nhat_phat_hanh').first();
  if (!r) return macDinh;
  try {
    const p = JSON.parse(r.v);
    return {
      manifest_url: typeof p.manifest_url === 'string' ? p.manifest_url : macDinh.manifest_url,
      manifest_signed: p.manifest_signed && typeof p.manifest_signed.manifest === 'string' && typeof p.manifest_signed.sig === 'string' ? p.manifest_signed : null,
      phien_ban: String(p.phien_ban || ''),
      ngay: String(p.ngay || ''),
      ghi_chu: String(p.ghi_chu || ''),
      cap_nhat_luc: Number(p.cap_nhat_luc) || 0,
    };
  } catch {
    return macDinh;
  }
}
async function ghiPhatHanh(env, ph) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind('cap_nhat_phat_hanh', JSON.stringify(ph)).run();
}
async function docCapNhat(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'cap_nhat')).first();
  if (!r) return { ...CAP_NHAT_MAC_DINH };
  try {
    const c = JSON.parse(r.v);
    return {
      tu_dong_cap_nhat: c.tu_dong_cap_nhat === true,
      yeu_cau_cap_nhat: c.yeu_cau_cap_nhat && typeof c.yeu_cau_cap_nhat === 'object' ? c.yeu_cau_cap_nhat : null,
      trang_thai_cap_nhat: c.trang_thai_cap_nhat && typeof c.trang_thai_cap_nhat === 'object' ? c.trang_thai_cap_nhat : null,
    };
  } catch {
    return { ...CAP_NHAT_MAC_DINH };
  }
}
async function ghiCapNhat(env, gd, cn) {
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'cap_nhat'), JSON.stringify(cn)).run();
}

function tomTatPhatHanh(ph) {
  return {
    manifest_url: ph.manifest_url || '',
    co_manifest_inline: !!ph.manifest_signed,
    phien_ban: ph.phien_ban || '',
    ngay: ph.ngay || '',
    ghi_chu: ph.ghi_chu || '',
    cap_nhat_luc: ph.cap_nhat_luc || 0,
  };
}

function tinhLenhCapNhatChoMay(phatHanh, cn, mayVer, now) {
  if (soSanhSemVer(mayVer, PHIEN_BAN_OTA_TOI_THIEU) < 0) return null;
  const yc = cn.yeu_cau_cap_nhat;
  if (yc && (yc.manifest_signed || yc.manifest_url)) {
    // Qua 24 gio chua xong thi khong gui lai nua; hoac may da len dung ban dich.
    if (yc.yeu_cau_luc && now - yc.yeu_cau_luc < 24 * 3600e3) {
      if (!yc.phien_ban_dich || soSanhSemVer(yc.phien_ban_dich, mayVer) > 0) {
        return {
          yeu_cau_luc: yc.yeu_cau_luc,
          phien_ban_dich: yc.phien_ban_dich || '',
          manifest_url: yc.manifest_url || '',
          manifest_signed: yc.manifest_signed || null,
          tu_dong: false,
        };
      }
    }
  }
  if (cn.tu_dong_cap_nhat && (phatHanh.manifest_signed || phatHanh.manifest_url) && phatHanh.phien_ban && soSanhSemVer(phatHanh.phien_ban, mayVer) > 0) {
    // Khong tu dong lap lai neu ban nay vua that_bai hoac da_rollback.
    const st = cn.trang_thai_cap_nhat;
    if (st && (st.trang_thai === 'that_bai' || st.trang_thai === 'da_rollback') && st.phien_ban === phatHanh.phien_ban) {
      return null;
    }
    return {
      yeu_cau_luc: phatHanh.cap_nhat_luc || now,
      phien_ban_dich: phatHanh.phien_ban,
      manifest_url: phatHanh.manifest_url || '',
      manifest_signed: phatHanh.manifest_signed || null,
      tu_dong: true,
    };
  }
  return null;
}

async function luuTrangThaiCapNhatTuMay(env, gd, may, b, now) {
  const tt = String(b.trang_thai || '').trim();
  if (!TRANG_THAI_OTA_HOP_LE.has(tt)) return null;
  const cn = await docCapNhat(env, gd);
  const pb = String(b.phien_ban || '').slice(0, 32);
  const pbCu = String(b.phien_ban_cu || '').slice(0, 32);
  const td = String(b.thong_diep || '').trim().slice(0, 300);
  cn.trang_thai_cap_nhat = {
    trang_thai: tt,
    phien_ban: pb,
    phien_ban_cu: pbCu,
    thong_diep: td,
    may,
    luc: now,
    yeu_cau_luc: Number(b.yeu_cau_luc) || 0,
  };
  if (tt === 'thanh_cong' || tt === 'that_bai' || tt === 'da_rollback') {
    cn.yeu_cau_cap_nhat = null;
  }
  await ghiCapNhat(env, gd, cn);
  const moTa = td || `Cập nhật ${pb || ''}: ${tt}`;
  await ghiNhatKy(env, gd, may, 'cap_nhat', moTa, now);
  return cn;
}
async function ghiNhatKy(env, gd, may, loai, noiDung, ts = Date.now()) {
  await env.DB.prepare('INSERT INTO nhat_ky(gd,ts,may,loai,noi_dung) VALUES(?,?,?,?,?)').bind(gd, ts, may, loai, noiDung).run();
}
const docGiaDinh = (env, gd) => env.DB.prepare('SELECT * FROM gia_dinh WHERE id=?').bind(gd).first();

// Gui thong bao nhung khong de loi push lam hong yeu cau chinh.
function baoSep(env, ctx, gd, tin) {
  const p = guiPush(env, tin, gd).catch((e) => console.log('push loi', e));
  if (ctx && ctx.waitUntil) ctx.waitUntil(p);
}

function bang(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

// ---------- Dang nhap dien thoai ----------
async function chuKy(pin) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('quanlycon-ok-v1'));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function docCookie(req, ten) {
  for (const phan of (req.headers.get('cookie') || '').split(';')) {
    const [k, ...v] = phan.trim().split('=');
    if (k === ten) return decodeURIComponent(v.join('='));
  }
  return null;
}
const HAN_PHIEN_S = 60 * 60 * 24 * 180;

// Tra ve so gia dinh cua dien thoai dang goi, 0 = chua dang nhap.
async function duocVao(req, env) {
  const s = docCookie(req, 'qlc_s');
  if (s) {
    const r = await env.DB.prepare('SELECT gd FROM phien WHERE bam=? AND tao_luc>?').bind(await bam(s), Date.now() - HAN_PHIEN_S * 1000).first();
    if (r) return r.gd;
  }
  // Cookie kieu cu (truoc khi co nhieu gia dinh) van vao duoc gia dinh 1 — cho toi khi gia dinh 1 doi PIN tren web.
  const cu = docCookie(req, 'qlc_ok');
  if (cu && env.PIN && bang(cu, await chuKy(env.PIN))) {
    const g = await docGiaDinh(env, 1);
    if (g && !g.pin_bam) return 1;
  }
  return 0;
}

async function moPhien(env, gd, thanJson) {
  const s = taoPhien();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO phien(bam,gd,tao_luc) VALUES(?,?,?)').bind(await bam(s), gd, now),
    env.DB.prepare('DELETE FROM phien WHERE tao_luc < ?').bind(now - HAN_PHIEN_S * 1000),
  ]);
  return json(thanJson, 200, { 'set-cookie': `qlc_s=${s}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HAN_PHIEN_S}` });
}

const coPin = (g, env) => !!(g.pin_bam || (g.id === 1 && env.PIN));
async function dungPin(g, env, pin) {
  if (g.pin_bam) return bang((await bamPin(pin, g.pin_muoi)).bam, g.pin_bam);
  if (g.id === 1 && env.PIN) return bang(pin, env.PIN);
  return false;
}

// Chan doan PIN: 5 lan sai / 15 phut / gia dinh => khoa 15 phut (dung chung cho dang nhap va doi PIN).
async function docSaiPin(env, gd) {
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'sai_pin')).first();
  return r ? JSON.parse(r.v).filter((t) => Date.now() - t < 15 * 60e3) : [];
}
async function ghiSaiPin(env, gd, sai, viec) {
  sai.push(Date.now());
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(khoaCaiDat(gd, 'sai_pin'), JSON.stringify(sai)).run();
  await ghiNhatKy(env, gd, null, 'pin_sai', `${viec} sai PIN (${sai.length}/5)`);
}

// { pin, ma_gd? }. Khong co ma_gd => gia dinh 1 (dien thoai cu cua nha chu).
async function dangNhap(req, env) {
  const { pin, ma_gd } = await docBody(req);
  const ma = String(ma_gd || '').trim().toLowerCase();
  const g = ma ? await env.DB.prepare('SELECT * FROM gia_dinh WHERE ma=?').bind(ma).first() : await docGiaDinh(env, 1);
  if (!g) return loi('Sai mã gia đình hoặc PIN', 401);
  if (!coPin(g, env)) return loi('Gia đình này chưa đặt PIN — mở link đặt lại PIN người mời gửi, hoặc quét mã QR trên máy con', 409);
  const sai = await docSaiPin(env, g.id);
  if (sai.length >= 5) return loi('Sai quá 5 lần, thử lại sau 15 phút', 429);
  if (!(await dungPin(g, env, String(pin || '')))) {
    await ghiSaiPin(env, g.id, sai, 'Đăng nhập');
    return loi(ma ? 'Sai mã gia đình hoặc PIN' : 'Sai PIN', 401);
  }
  return moPhien(env, g.id, { ok: true, ma_gd: g.ma });
}

async function dangXuat(req, env) {
  const s = docCookie(req, 'qlc_s');
  if (s) await env.DB.prepare('DELETE FROM phien WHERE bam=?').bind(await bam(s)).run();
  return json({ ok: true }, 200, { 'set-cookie': 'qlc_s=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' });
}

// { pin_cu, pin_moi }: doi xong thi dang xuat moi dien thoai khac cua gia dinh (ai biet PIN cu cung bi day ra).
async function doiPin(req, env, gd) {
  const { pin_cu, pin_moi } = await docBody(req);
  const g = await docGiaDinh(env, gd);
  if (coPin(g, env)) {
    const sai = await docSaiPin(env, gd);
    if (sai.length >= 5) return loi('Sai quá 5 lần, thử lại sau 15 phút', 429);
    if (!(await dungPin(g, env, String(pin_cu || '')))) {
      await ghiSaiPin(env, gd, sai, 'Đổi PIN');
      return loi('PIN cũ không đúng', 401);
    }
  }
  const l = pinHopLe(pin_moi);
  if (l) return loi(l);
  const h = await bamPin(String(pin_moi));
  const s = docCookie(req, 'qlc_s');
  await env.DB.batch([
    env.DB.prepare('UPDATE gia_dinh SET pin_bam=?, pin_muoi=? WHERE id=?').bind(h.bam, h.muoi, gd),
    env.DB.prepare('DELETE FROM phien WHERE gd=? AND bam!=?').bind(gd, s ? await bam(s) : ''),
  ]);
  await ghiNhatKy(env, gd, null, 'doi_pin', 'Bố mẹ đổi PIN — các điện thoại khác phải đăng nhập lại');
  // Dien thoai dang dung cookie kieu cu (qlc_ok) => cap phien moi de khong bi day ra.
  return s ? json({ ok: true }) : moPhien(env, gd, { ok: true });
}

// ---------- Danh sach gia dinh + dat lai PIN (chi nha chu) ----------
const HAN_DAT_LAI_MS = 24 * 3600e3;
async function dsGiaDinh(env) {
  const now = Date.now();
  const { results } = await env.DB.prepare(`SELECT g.id, g.ma, g.ten, g.tao_luc, g.pin_bam IS NOT NULL AS co_pin, g.cho_chup,
      (SELECT COUNT(*) FROM may WHERE may.gd = g.id) AS so_may,
      (SELECT group_concat(COALESCE(NULLIF(ten,''), id), ', ') FROM may WHERE may.gd = g.id) AS ten_may,
      (SELECT MAX(lan_cuoi) FROM may WHERE may.gd = g.id) AS lan_cuoi,
      (SELECT COUNT(*) FROM phien WHERE phien.gd = g.id AND phien.tao_luc > ?) AS so_dien_thoai,
      (SELECT COUNT(*) FROM ma_ghep WHERE ma_ghep.gd = g.id AND da_dung = 0 AND het_han > ?) AS ma_cho
    FROM gia_dinh g WHERE g.id != 1 ORDER BY g.tao_luc DESC`).bind(now - HAN_PHIEN_S * 1000, now).all();
  return json({ gia_dinh: results, now });
}
// Xoa PIN cua gia dinh do + cap link ghep 24 gio: mo link => dat PIN moi. Dien thoai dang dang nhap van dung tiep.
async function datLaiPin(req, env, url) {
  const { gd } = await docBody(req);
  const id = Number(gd);
  const g = id > 1 ? await docGiaDinh(env, id) : null;
  if (!g) return loi('Không thấy gia đình', 404);
  await env.DB.prepare('UPDATE gia_dinh SET pin_bam=NULL, pin_muoi=NULL WHERE id=?').bind(id).run();
  const ma = await taoGhep(env, id, HAN_DAT_LAI_MS);
  await ghiNhatKy(env, id, null, 'dat_lai_pin', 'Người quản lý server tạo link đặt lại PIN (24 giờ)');
  await ghiNhatKy(env, 1, null, 'dat_lai_pin', `Tạo link đặt lại PIN cho ${g.ten || g.ma}`);
  return json({ link: `${url.origin}/#ghep=${ma}`, het_han: Date.now() + HAN_DAT_LAI_MS });
}

// ---------- Ma ghep (QR luc cai) ----------
async function taoGhep(env, gd, han = HAN_GHEP_MS) {
  const ma = taoMaGhep();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO ma_ghep(bam,gd,het_han) VALUES(?,?,?)').bind(await bam(ma), gd, now + han),
    env.DB.prepare('DELETE FROM ma_ghep WHERE het_han < ?').bind(now - 864e5),
  ]);
  return ma;
}
async function docGhep(env, ma) {
  if (typeof ma !== 'string' || ma.length < 16 || ma.length > 64) return null;
  return env.DB.prepare('SELECT g.bam, g.gd, g.het_han, g.da_dung FROM ma_ghep g WHERE g.bam=?').bind(await bam(ma)).first();
}
const lyDoGhepHong = (r, now) => (!r ? 'Mã QR không đúng' : r.da_dung ? 'Mã QR này đã được quét rồi — trên máy con chạy lại "quanlycon.exe ghep" (quyền Admin) để lấy mã mới' : r.het_han < now ? 'Mã đã hết hạn — trên máy con chạy lại "quanlycon.exe ghep" (quyền Admin), hoặc nhờ người mời gửi link mới' : '');

async function xemGhep(req, env) {
  const { ma } = await docBody(req);
  const r = await docGhep(env, ma);
  const ly = lyDoGhepHong(r, Date.now());
  if (ly) return loi(ly, 410);
  const g = await docGiaDinh(env, r.gd);
  return json({ can_dat_pin: !coPin(g, env) });
}

// { ma, pin? }: gia dinh chua co PIN thi dat PIN ngay luc nay.
async function ghep(req, env) {
  const { ma, pin } = await docBody(req);
  const now = Date.now();
  const r = await docGhep(env, ma);
  const ly = lyDoGhepHong(r, now);
  if (ly) return loi(ly, 410);
  const g = await docGiaDinh(env, r.gd);
  const datPin = !coPin(g, env);
  if (datPin) {
    const l = pinHopLe(pin);
    if (l) return loi(l);
  }
  const dung = await env.DB.prepare('UPDATE ma_ghep SET da_dung=1 WHERE bam=? AND da_dung=0 AND het_han>=?').bind(r.bam, now).run();
  if (!dung.meta.changes) return loi('Mã QR này đã được quét rồi', 410);
  if (datPin) {
    const h = await bamPin(String(pin));
    await env.DB.prepare('UPDATE gia_dinh SET pin_bam=?, pin_muoi=? WHERE id=? AND pin_bam IS NULL').bind(h.bam, h.muoi, g.id).run();
  }
  await ghiNhatKy(env, g.id, null, 'ghep', datPin ? 'Ghép điện thoại và đặt PIN' : 'Thêm một điện thoại bằng mã QR');
  return moPhien(env, g.id, { ok: true, ma_gd: g.ma });
}

// ---------- Ma moi (chi nha chu) ----------
// Lan dung dau tao gia dinh moi; moi lan cai mot may tru mot luot (toi da 2 may, 7 ngay).
async function dangKy(req, env, ctx) {
  const b = await docBody(req);
  const ma = chuanHoaMaMoi(b.ma_moi);
  const now = Date.now();
  const m = ma ? await env.DB.prepare('SELECT * FROM ma_moi WHERE ma=?').bind(ma).first() : null;
  const ly = lyDoMaMoiHong(m, now);
  if (ly) return loi(ly, 403);
  const lay = await env.DB.prepare('UPDATE ma_moi SET da_dung=da_dung+1 WHERE ma=? AND da_dung<toi_da AND thu_hoi=0 AND het_han>=?').bind(ma, now).run();
  if (!lay.meta.changes) return loi('Mã mời đã dùng đủ số máy', 403);
  if (!m.gd) {
    // Nha duoc moi cung chup man hinh (Sep chot 27/11/2026); anh chi gia dinh do xem duoc (moi truy van anh loc theo gd).
    const t = await env.DB.prepare('INSERT INTO gia_dinh(ma,ten,tao_luc,ma_moi,cho_chup) VALUES(?,?,?,?,1)').bind(taoMaGiaDinh(), m.ten || '', now, ma).run();
    await env.DB.prepare('UPDATE ma_moi SET gd=? WHERE ma=? AND gd IS NULL').bind(t.meta.last_row_id, ma).run();
  }
  const { gd } = await env.DB.prepare('SELECT gd FROM ma_moi WHERE ma=?').bind(ma).first();
  const khoa = taoKhoaMay();
  const may = taoIdMay();
  const ten = String(b.ten || '').slice(0, 64);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO khoa_may(bam,gd,may,tao_luc) VALUES(?,?,?,?)').bind(await bam(khoa), gd, may, now),
    env.DB.prepare('INSERT INTO may(id,gd,ten,phien_ban,lan_cuoi,dang_chan,ghi_chu) VALUES(?,?,?,?,?,0,?)')
      .bind(may, gd, ten, String(b.phien_ban || '').slice(0, 32), now, 'vừa cài'),
    env.DB.prepare('INSERT INTO nhat_ky(gd,ts,may,loai,noi_dung) VALUES(?,?,?,?,?)').bind(gd, now, may, 'cai', `Cài phần mềm lên máy ${ten || may} bằng mã mời`),
    env.DB.prepare('INSERT INTO nhat_ky(gd,ts,may,loai,noi_dung) VALUES(1,?,NULL,?,?)').bind(now, 'moi', `Mã mời ${ma}${m.ten ? ' (' + m.ten + ')' : ''} vừa cài máy thứ ${m.da_dung + 1}/${m.toi_da}`),
  ]);
  baoSep(env, ctx, 1, { tieu_de: `Mã mời ${m.ten || ma} vừa được dùng`, noi_dung: `Cài máy ${ten || may} (máy thứ ${m.da_dung + 1}/${m.toi_da})`, the: 'moi-' + ma });
  const g = await docGiaDinh(env, gd);
  return json({ token: khoa, may, ma_ghep: await taoGhep(env, gd), ma_gd: g.ma });
}

async function dsMoi(env) {
  const { results } = await env.DB.prepare(`SELECT m.ma, m.ten, m.tao_luc, m.het_han, m.toi_da, m.da_dung, m.thu_hoi, m.gd,
      (SELECT COUNT(*) FROM may WHERE may.gd = m.gd) AS so_may,
      (SELECT MAX(lan_cuoi) FROM may WHERE may.gd = m.gd) AS lan_cuoi,
      (SELECT pin_bam IS NOT NULL FROM gia_dinh WHERE id = m.gd) AS da_ghep
    FROM ma_moi m ORDER BY m.tao_luc DESC LIMIT 100`).all();
  return json({ moi: results, now: Date.now() });
}
async function taoMoi(req, env) {
  const { ten } = await docBody(req);
  const t = String(ten || '').trim().slice(0, 60);
  if (!t) return loi('Ghi tên người nhận để sau này biết mã nào của ai');
  const now = Date.now();
  let ma = '';
  for (let i = 0; i < 5 && !ma; i++) {
    const thu = taoMaMoi();
    const r = await env.DB.prepare('INSERT OR IGNORE INTO ma_moi(ma,ten,tao_luc,het_han,toi_da) VALUES(?,?,?,?,?)').bind(thu, t, now, now + HAN_MOI_MS, TOI_DA_MAY_MOI).run();
    if (r.meta.changes) ma = thu;
  }
  if (!ma) return loi('Không tạo được mã, thử lại', 500);
  await ghiNhatKy(env, 1, null, 'moi', `Tạo mã mời ${ma} cho ${t}`);
  return dsMoi(env);
}
async function thuHoiMoi(req, env) {
  const { ma } = await docBody(req);
  const m = chuanHoaMaMoi(ma);
  const r = await env.DB.prepare('UPDATE ma_moi SET thu_hoi=1 WHERE ma=?').bind(m).run();
  if (!r.meta.changes) return loi('Không thấy mã', 404);
  await ghiNhatKy(env, 1, null, 'moi', `Thu hồi mã mời ${m}`);
  return dsMoi(env);
}

// ---------- Yeu cau ----------
// Danh dau het han lazily (khong can cron).
async function donHetHan(env, now) {
  await env.DB.batch([
    env.DB.prepare("UPDATE yeu_cau SET trang_thai='het_han', xu_ly_luc=? WHERE trang_thai='cho' AND loai='chay' AND ts < ?").bind(now, now - HAN_CHAY_MS),
    env.DB.prepare("UPDATE yeu_cau SET trang_thai='het_han', xu_ly_luc=? WHERE trang_thai='cho' AND loai='gio' AND ts < ?").bind(now, now - HAN_GIO_MS),
  ]);
}

async function docQuyTac(env, gd) {
  const { results } = await env.DB.prepare('SELECT id,ts,loai,gia_tri,ten,cho_phep FROM quy_tac WHERE gd=? ORDER BY id DESC').bind(gd).all();
  return results;
}

// ---------- Ban gui xuong may con ----------
async function banChoMay(env, gd, g, ch, q, now, capNhatLenh = null, hocBat = true, serverHost = '', serverOrigin = '', cheDoLamBai = null) {
  const mien = new Set();
  const url = new Set();
  const exe = new Set();
  const tieuDe = new Set();
  for (const n of DANH_MUC) {
    if (!ch.nen_tang.includes(n.ma)) continue;
    (n.tu_khoa || []).forEach((k) => tieuDe.add(k.toLowerCase()));
    n.mien.forEach((m) => { mien.add(m); url.add(m); });
    n.exe.forEach((e) => exe.add(e.toLowerCase()));
  }
  for (const w of ch.web_khac) {
    url.add(w);
    const host = w.split('/')[0];
    if (!w.includes('/')) { mien.add(host); if (!host.startsWith('www.')) mien.add('www.' + host); }
  }
  const qt = await docQuyTac(env, gd);
  // YouTube theo kenh: may con chi noi YouTube cho trinh duyet co extension dang chay (xem agent/kenhyt.go).
  const yt = DANH_MUC.find((n) => n.ma === 'youtube');
  const coYT = !!yt && ch.nen_tang.includes('youtube');
  const kenh = coYT ? await dsKenh(env, gd) : [];
  const { results: qd } = await env.DB.prepare(
    "SELECT id,loai,trang_thai,xu_ly_phut AS phut FROM yeu_cau WHERE gd=? AND trang_thai!='cho' AND xu_ly_luc > ?").bind(gd, now - 15 * 60e3).all();
  const choChup = !!g.cho_chup;
  const urlCho = danhSachCho(ch);
  // Tu dong cho phep /hoc va /api/hoc trong che do chi_cho_phep khi bat bai tap Toan (chay ngay tren agent 1.8.0!).
  if (urlCho.length > 0 && hocBat && serverHost) {
    for (const pHoc of [`${serverHost}/hoc`, `${serverHost}/api/hoc`]) {
      if (!urlCho.includes(pHoc)) urlCho.push(pHoc);
    }
  }
  return {
    now,
    bat: ch.bat,
    ten_mien: [...mien].sort(),
    url_chan: [...url].sort(),
    tien_trinh: [...exe].sort(),
    url_cho: urlCho, // agent >= 1.5.3: chan "*" + URLAllowlist trong gio chan
    tieu_de_chan: [...tieuDe].sort(), // agent >= 1.5.2: tab co tieu de khop trong gio chan => dong trinh duyet
    giai_lao: ch.giai_lao,
    gio_khoa: ch.gio_khoa || [],
    dong_trinh_duyet: ch.dong_trinh_duyet,
    mo_tam_den: ch.mo_tam_den,
    khoa_luc: ch.khoa_luc,
    quy_choi: q,
    khoa_cai: ch.khoa_cai,
    // cho_chup=0: chu server tat chup rieng nha nay. Agent >= 1.5 doc tat_chup.
    chup_phut: choChup ? ch.chup_phut : 0,
    chup_luc: choChup ? ch.chup_luc : 0,
    tat_chup: !choChup,
    cho_thu_muc: qt.filter((q) => q.cho_phep && q.loai === 'thu_muc').map((q) => q.gia_tri),
    cho_hash: qt.filter((q) => q.cho_phep && q.loai === 'hash').map((q) => q.gia_tri),
    cam_hash: qt.filter((q) => !q.cho_phep && q.loai === 'hash').map((q) => q.gia_tri),
    quyet_dinh: qd,
    mien_theo_kenh: coYT && kenh.length ? yt.mien_theo_kenh : [],
    kenh_cho: kenh.map(({ id, handle, ten }) => ({ id, handle, ten })),
    // Ma extension tren Chrome Web Store / Edge Add-ons (wrangler.toml [vars]). Trong => khong ep cai.
    ext_chrome: String(env.EXT_CHROME || ''),
    ext_edge: String(env.EXT_EDGE || ''),
    // Ban 10 (1.8.0+) — lenh cap nhat tu xa (OTA) neu co
    cap_nhat: capNhatLenh || null,
    // Ban 30 (1.9.0+) — chan web nguoi lon + co bac moi luc + tim kiem an toan. Agent cu bo qua truong nay.
    loc_xau: { bat: locXauDangBat(ch), ngoai_le: [...LOC_XAU_GAN_NHAM, ...(ch.loc_xau_ngoai_le || [])], them: LOC_XAU_THEM },
    // Ban 12 (1.8.2+) — che do khoa web tuyet doi khi lam bai Toan (chong dung AI)
    che_do_lam_bai: {
      bat: !!(cheDoLamBai && cheDoLamBai.bat),
      bat_luc: cheDoLamBai && cheDoLamBai.bat ? cheDoLamBai.bat_luc : 0,
      het_han_luc: cheDoLamBai && cheDoLamBai.bat ? (cheDoLamBai.hoat_dong_cuoi || cheDoLamBai.bat_luc) + HAN_LAM_BAI_MS : 0,
      url_cho: cheDoLamBai && cheDoLamBai.bat && serverOrigin ? [`${serverOrigin}/hoc`, `${serverOrigin}/api/hoc`] : [],
      url_hoc: serverOrigin ? `${serverOrigin}/hoc` : '',
    },
  };
}

// ---------- Kenh YouTube duoc xem trong gio chan ----------
const TOI_DA_KENH = 100;
async function dsKenh(env, gd) {
  try {
    const { results } = await env.DB.prepare('SELECT id,ten,handle,ts FROM kenh_yt WHERE gd=? ORDER BY ts').bind(gd).all();
    return results;
  } catch (e) {
    // Quen chay migration 0005 khi deploy => khong lam hong ca trang (YouTube van chan han).
    if (/no such table/i.test(String(e && e.message))) return [];
    throw e;
  }
}

async function themKenh(req, env, gd) {
  const { link } = await docBody(req);
  const k = await traKenh(String(link || '').slice(0, 500));
  if (k.loi) return loi(k.loi);
  const dem = await env.DB.prepare('SELECT COUNT(*) n FROM kenh_yt WHERE gd=?').bind(gd).first();
  const cu = await env.DB.prepare('SELECT id FROM kenh_yt WHERE gd=? AND id=?').bind(gd, k.id).first();
  if (!cu && dem.n >= TOI_DA_KENH) return loi(`Tối đa ${TOI_DA_KENH} kênh`);
  await env.DB.prepare(`INSERT INTO kenh_yt(gd,id,ten,handle,ts) VALUES(?,?,?,?,?)
    ON CONFLICT(gd,id) DO UPDATE SET ten=excluded.ten, handle=excluded.handle`).bind(gd, k.id, k.ten, k.handle, Date.now()).run();
  if (!cu) await ghiNhatKy(env, gd, null, 'kenh', `Bố mẹ cho xem kênh YouTube ${k.ten || k.handle || k.id}`);
  return trangThai(env, gd);
}

async function xoaKenh(req, env, gd) {
  const { id } = await docBody(req);
  const r = await env.DB.prepare('SELECT ten,handle FROM kenh_yt WHERE gd=? AND id=?').bind(gd, String(id || '')).first();
  if (!r) return loi('Không thấy kênh', 404);
  await env.DB.prepare('DELETE FROM kenh_yt WHERE gd=? AND id=?').bind(gd, String(id)).run();
  await ghiNhatKy(env, gd, null, 'kenh', `Bố mẹ bỏ kênh YouTube ${r.ten || r.handle || id}`);
  return trangThai(env, gd);
}

// Tra ve { gd, may } (may = null voi secret AGENT_TOKEN cu: lay id may tu than yeu cau) hoac null.
async function xacThucMay(req, env) {
  const auth = req.headers.get('authorization') || '';
  if (env.AGENT_TOKEN && bang(auth, 'Bearer ' + env.AGENT_TOKEN)) return { gd: 1, may: null };
  const m = /^Bearer ([0-9a-f]{64})$/.exec(auth);
  if (!m) return null;
  return env.DB.prepare('SELECT gd, may FROM khoa_may WHERE bam=?').bind(await bam(m[1])).first();
}

async function mayHoi(req, env, ctx, xt) {
  const body = await docBody(req);
  const gd = xt.gd;
  const id = xt.may || String(body.id || 'may-con').slice(0, 64);
  const now = Date.now();
  await donHetHan(env, now);
  const [ch, g] = await Promise.all([docCauHinh(env, gd), docGiaDinh(env, gd)]);
  let q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const chanNay = dangChan({ ...ch, quy_choi: q }, now);

  const mangMayMoi = chuanHoaMangMay({
    wifi_ssid: body.wifi_ssid,
    gateway_mac: body.gateway_mac,
    ip_cong_khai: layIpClient(req),
    cap_nhat_luc: now,
    may_id: id,
  });
  const lenh = [
    // WHERE gd: may cua nha nay khong ghi de duoc dong may cua nha khac.
    env.DB.prepare(`INSERT INTO may(id,gd,ten,phien_ban,lan_cuoi,dang_chan,ghi_chu) VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET ten=excluded.ten, phien_ban=excluded.phien_ban, lan_cuoi=excluded.lan_cuoi,
      dang_chan=excluded.dang_chan, ghi_chu=excluded.ghi_chu WHERE may.gd=excluded.gd`)
      .bind(id, gd, String(body.ten || '').slice(0, 64), String(body.phien_ban || '').slice(0, 32), now, chanNay ? 1 : 0,
        String(body.ghi_chu || '').slice(0, 300)),
    env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
      .bind(khoaCaiDat(gd, 'mang_may'), JSON.stringify(mangMayMoi)),
  ];
  const suKien = Array.isArray(body.su_kien) ? body.su_kien.slice(0, 50) : [];
  let soPushVuotRao = 0;
  for (const s of suKien) {
    const ts = Number(s.ts);
    const loai = String(s.loai || 'khac').slice(0, 32);
    const nd = String(s.noi_dung || '').slice(0, 300);
    lenh.push(env.DB.prepare('INSERT INTO nhat_ky(gd,ts,may,loai,noi_dung) VALUES(?,?,?,?,?)')
      .bind(gd, Number.isFinite(ts) && Math.abs(ts - now) < 7 * 864e5 ? ts : now, id, loai, nd));
    // Chi bao bo me nhung su kien can xu ly (dung dich vu bat thuong, dau hieu vuot rao chiem quyen).
    if (loai === 'dung_tay') baoSep(env, ctx, gd, { tieu_de: '⚠️ Phần mềm trên máy con bị dừng', noi_dung: nd + ' — không phải do tắt máy. Nếu không phải bố mẹ làm thì kiểm tra máy.', the: 'dung' });
    if (loai === 'canh_bao_vuot_rao' && soPushVuotRao < 2) {
      soPushVuotRao++;
      baoSep(env, ctx, gd, { tieu_de: '🚨 Cảnh báo dấu hiệu vượt rào trên máy con', noi_dung: nd, the: 'vuot-rao' });
    }
  }
  const hd = Array.isArray(body.hoat_dong) ? body.hoat_dong.slice(0, 200) : [];
  for (const h of hd) {
    const ts = Number(h.ts);
    if (!Number.isFinite(ts) || Math.abs(ts - now) > 7 * 864e5) continue;
    lenh.push(env.DB.prepare('INSERT INTO hoat_dong(gd,ts,may,exe,tieu_de,ranh) VALUES(?,?,?,?,?,?)')
      .bind(gd, ts, id, String(h.exe || '').slice(0, 80), String(h.tieu_de || '').slice(0, 300), Number(h.ranh) || 0));
  }
  if (Math.random() < 0.02) lenh.push(env.DB.prepare('DELETE FROM hoat_dong WHERE ts < ?').bind(now - 30 * 864e5));
  await env.DB.batch(lenh);
  const mayVer = String(body.phien_ban || '').slice(0, 32);
  if (body.trang_thai_cap_nhat && typeof body.trang_thai_cap_nhat === 'object') {
    await luuTrangThaiCapNhatTuMay(env, gd, id, body.trang_thai_cap_nhat, now);
  }
  const [phatHanh, cn, hocCfg] = await Promise.all([docPhatHanh(env), docCapNhat(env, gd), docHocCauHinhKhongTao(env, gd)]);
  let doiCn = false;
  if (cn.yeu_cau_cap_nhat && cn.yeu_cau_cap_nhat.phien_ban_dich && soSanhSemVer(mayVer, cn.yeu_cau_cap_nhat.phien_ban_dich) >= 0) {
    cn.yeu_cau_cap_nhat = null;
    doiCn = true;
  }
  // Lan bao thanh_cong rieng co the mat (may ngu ngay sau khi khoi dong ban moi, 18/12/2026).
  // Chinh may do da chay dung ban dich => chot thanh_cong tai day.
  const stCn = cn.trang_thai_cap_nhat;
  if (stCn && TRANG_THAI_OTA_DANG_CHAY.has(stCn.trang_thai) && stCn.phien_ban && (!stCn.may || stCn.may === id)
    && soSanhSemVer(mayVer, stCn.phien_ban) >= 0) {
    cn.trang_thai_cap_nhat = {
      ...stCn,
      trang_thai: 'thanh_cong',
      thong_diep: `Máy đã chạy bản ${mayVer} (server tự xác nhận, máy chưa kịp báo xong)`,
      may: id,
      luc: now,
    };
    doiCn = true;
  }
  if (doiCn) await ghiCapNhat(env, gd, cn);
  const capNhatLenh = tinhLenhCapNhatChoMay(phatHanh, cn, mayVer, now);
  let cdLm = await docVaCapNhatCheDoLamBai(env, gd, now, q.dang_choi);
  if (cdLm.bat) {
    cdLm = await capNhatNhipMay(env, gd, cdLm, now, body, id);
    if (!cdLm.bat) q = await docVaCapNhatQuyChoi(env, gd, ch, now); // goi Dau truong vua chot co the da cong phut
  }
  const uReq = new URL(req.url);
  return json(await banChoMay(env, gd, g, ch, q, now, capNhatLenh, hocCfg.bat !== false, uReq.host, uReq.origin, cdLm));
}

async function mayCapNhat(req, env, xt) {
  const b = await docBody(req);
  const gd = xt.gd;
  const may = xt.may || String(b.may || 'may-con').slice(0, 64);
  const now = Date.now();
  const cn = await luuTrangThaiCapNhatTuMay(env, gd, may, b, now);
  if (!cn) return loi('Trạng thái cập nhật không hợp lệ');
  return json({ ok: true, trang_thai_cap_nhat: cn.trang_thai_cap_nhat, now });
}

// Agent bao bat_dau / tam_dung / dong_bo quy phut choi.
async function mayQuyChoi(req, env, xt) {
  const b = await docBody(req);
  const gd = xt.gd;
  const may = xt.may || String(b.may || 'may-con').slice(0, 64);
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  const dangKhoa = dangGioKhoa(ch, now);
  const q0 = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const hd = String(b.hanh_dong || '');

  if (hd === 'bat_dau') {
    const r = batDauQuyChoi(q0, now, dangKhoa);
    if (r.loi) return json({ loi: r.loi, quy_choi: r.quy, now }, 400);
    if (r.doi) {
      await ghiQuyChoi(env, gd, r.quy);
      await huyCheDoLamBaiVaBaiDo(env, gd, now, 'choi');
      await ghiNhatKy(env, gd, may, 'quy_choi', `Con bắt đầu dùng quỹ chơi (còn ${dinhDangGiay(r.quy.giay_con)})`, now);
    }
    return json({ ok: true, quy_choi: r.quy, now });
  }
  if (hd === 'tam_dung') {
    const r = tamDungQuyChoi(q0, now);
    if (r.doi) {
      await ghiQuyChoi(env, gd, r.quy);
      const lyDo = String(b.ly_do || '').trim().slice(0, 120);
      const nd = lyDo
        ? `${lyDo} (giữ lại ${dinhDangGiay(r.quy.giay_con)})`
        : `Con tạm dừng quỹ chơi (giữ lại ${dinhDangGiay(r.quy.giay_con)})`;
      await ghiNhatKy(env, gd, may, 'quy_choi', nd, now);
    }
    return json({ ok: true, quy_choi: r.quy, now });
  }
  if (hd === 'dong_bo') {
    const capNhatMay = Number(b.cap_nhat_luc) || 0;
    let q = q0;
    // Chi nhan trang thai offline moi hon server; khong bao gio cho may con tu tang so giay vuot qua server.
    if (q.bat && capNhatMay > q.cap_nhat_luc) {
      const svCon = giayConLive(q, now);
      if (b.dang_choi === true && !dangKhoa) {
        const hetMay = Number(b.het_luc) || 0;
        const conMay = hetMay > now ? Math.ceil((hetMay - now) / 1000) : Math.max(0, Math.trunc(Number(b.giay_con) || 0));
        const rem = Math.min(svCon, Math.max(0, conMay));
        if (rem > 0) {
          q = { ...q, dang_choi: true, giay_con: rem, het_luc: now + rem * 1000, cap_nhat_luc: now };
        } else {
          q = { ...q, dang_choi: false, giay_con: 0, het_luc: 0, cap_nhat_luc: now };
        }
      } else {
        const giayMay = Math.max(0, Math.trunc(Number(b.giay_con) || 0));
        const rem = Math.min(svCon, giayMay);
        q = { ...q, dang_choi: false, giay_con: rem, het_luc: 0, cap_nhat_luc: now };
      }
      await ghiQuyChoi(env, gd, q);
      const lyDo = String(b.ly_do || '').trim().slice(0, 120);
      await ghiNhatKy(env, gd, may, 'quy_choi', lyDo ? `${lyDo} (còn ${dinhDangGiay(giayConLive(q, now))})` : `Đồng bộ quỹ chơi từ máy con (còn ${dinhDangGiay(giayConLive(q, now))})`, now);
    }
    return json({ ok: true, quy_choi: q, now });
  }
  return loi('Hành động quỹ chơi không hợp lệ');
}

// May con gui yeu cau: { loai:'gio', phut, ly_do } | { loai:'chay', ten, duong_dan, sha256, kich_thuoc }
async function mayXin(req, env, ctx, xt) {
  const b = await docBody(req);
  const now = Date.now();
  const gd = xt.gd;
  const may = xt.may || String(b.may || 'may-con').slice(0, 64);
  await donHetHan(env, now);
  if (b.loai === 'gio') {
    const phut = Number(b.phut);
    if (![15, 30, 60].includes(phut)) return loi('Chỉ xin 15, 30 hoặc 60 phút');
    const dangCho = await env.DB.prepare("SELECT id FROM yeu_cau WHERE gd=? AND loai='gio' AND trang_thai='cho'").bind(gd).first();
    if (dangCho) return json({ id: dangCho.id, trang_thai: 'cho', ghi_chu: 'Đã có một yêu cầu đang chờ bố mẹ trả lời' });
    const dem = await env.DB.prepare("SELECT COUNT(*) n FROM yeu_cau WHERE gd=? AND loai='gio' AND ts > ?").bind(gd, now - 864e5).first();
    if (dem.n >= TOI_DA_XIN_GIO_NGAY) return loi(`Hôm nay đã xin ${dem.n} lần rồi`, 429);
    const id = crypto.randomUUID();
    const lyDo = String(b.ly_do || '').trim().slice(0, 200);
    await env.DB.prepare("INSERT INTO yeu_cau(id,gd,ts,may,loai,phut,ly_do) VALUES(?,?,?,?,'gio',?,?)").bind(id, gd, now, may, phut, lyDo).run();
    await ghiNhatKy(env, gd, may, 'xin_gio', `Con xin thêm ${phut} phút${lyDo ? ': ' + lyDo : ''}`);
    baoSep(env, ctx, gd, { tieu_de: `Con xin thêm ${phut} phút`, noi_dung: lyDo || '(không ghi lý do)', the: 'gio' });
    return json({ id, trang_thai: 'cho' });
  }
  if (b.loai === 'chay') {
    const sha = String(b.sha256 || '').toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(sha)) return loi('Thiếu sha256');
    const cu = await env.DB.prepare("SELECT id FROM yeu_cau WHERE gd=? AND loai='chay' AND trang_thai='cho' AND sha256=?").bind(gd, sha).first();
    if (cu) return json({ id: cu.id, trang_thai: 'cho' }); // cung file dang cho => khong bao lai
    const id = crypto.randomUUID();
    const ten = String(b.ten || '').slice(0, 120);
    const dd = String(b.duong_dan || '').slice(0, 400);
    const kt = Number(b.kich_thuoc) || 0;
    await env.DB.prepare("INSERT INTO yeu_cau(id,gd,ts,may,loai,ten,duong_dan,sha256,kich_thuoc) VALUES(?,?,?,?,'chay',?,?,?,?)")
      .bind(id, gd, now, may, ten, dd, sha, kt).run();
    await ghiNhatKy(env, gd, may, 'xin_chay', `Con mở phần mềm lạ ${ten} (${(kt / 1048576).toFixed(1)} MB), đang chờ duyệt`);
    baoSep(env, ctx, gd, { tieu_de: `Con mở phần mềm lạ: ${ten}`, noi_dung: `${dd}\nChờ duyệt tối đa 2 phút, quá hạn tự huỷ.`, the: 'chay-' + id });
    return json({ id, trang_thai: 'cho' });
  }
  return loi('Loại yêu cầu không hợp lệ');
}

// ---------- API dien thoai ----------
async function trangThai(env, gd) {
  const now = Date.now();
  await donHetHan(env, now);
  const [ch, g] = await Promise.all([docCauHinh(env, gd), docGiaDinh(env, gd)]);
  const q = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const [may, nk, yc, qt, sub, kenh, phatHanh, cn] = await Promise.all([
    env.DB.prepare('SELECT id,ten,phien_ban,lan_cuoi,dang_chan,ghi_chu FROM may WHERE gd=? ORDER BY lan_cuoi DESC').bind(gd).all(),
    env.DB.prepare('SELECT ts,may,loai,noi_dung FROM nhat_ky WHERE gd=? ORDER BY id DESC LIMIT 80').bind(gd).all(),
    env.DB.prepare("SELECT id,ts,loai,phut,ly_do,ten,duong_dan,kich_thuoc FROM yeu_cau WHERE gd=? AND trang_thai='cho' ORDER BY ts").bind(gd).all(),
    docQuyTac(env, gd),
    env.DB.prepare('SELECT COUNT(*) n FROM push_sub WHERE gd=?').bind(gd).first(),
    dsKenh(env, gd),
    docPhatHanh(env),
    docCapNhat(env, gd),
  ]);
  return json({
    now, cau_hinh: ch, quy_choi: q, dang_chan: dangChan({ ...ch, quy_choi: q }, now),
    dang_gio_khoa: dangGioKhoa(ch, now),
    danh_muc: DANH_MUC.map(({ ma, ten, nhom, mau, chu }) => ({ ma, ten, nhom, mau, chu })), nhom: NHOM,
    may: may.results, nhat_ky: nk.results, yeu_cau: yc.results, quy_tac: qt,
    han_chay_ms: HAN_CHAY_MS,
    push_khoa: env.VAPID_JWK ? khoaCongKhai(JSON.parse(env.VAPID_JWK)) : null,
    so_thiet_bi_bao: sub.n,
    kenh, co_extension: !!(env.EXT_CHROME || env.EXT_EDGE),
    gia_dinh: { ma: g.ma, ten: g.ten, la_chu: !!g.la_chu, cho_chup: !!g.cho_chup },
    cap_nhat: {
      phat_hanh: tomTatPhatHanh(phatHanh),
      tu_dong_cap_nhat: cn.tu_dong_cap_nhat,
      yeu_cau_cap_nhat: cn.yeu_cau_cap_nhat ? {
        yeu_cau_luc: cn.yeu_cau_cap_nhat.yeu_cau_luc,
        phien_ban_dich: cn.yeu_cau_cap_nhat.phien_ban_dich || '',
      } : null,
      trang_thai_cap_nhat: cn.trang_thai_cap_nhat,
    },
  });
}

async function luuCauHinh(req, env, gd) {
  const body = await docBody(req);
  const cu = await docCauHinh(env, gd);
  const { cau_hinh, loi: l } = chuanHoaCauHinh({ ...cu, ...body, mo_tam_den: cu.mo_tam_den, khoa_luc: cu.khoa_luc, chup_luc: cu.chup_luc }, MA_HOP_LE);
  if (l) return loi(l);
  await ghiCauHinh(env, gd, cau_hinh);
  await ghiNhatKy(env, gd, null, 'cau_hinh', `Bố mẹ lưu cài đặt: chặn ${cau_hinh.nen_tang.length} nền tảng, ${cau_hinh.web_khac.length} web khác, ${cau_hinh.giai_lao.length} khung giải lao, khoá cài ${cau_hinh.khoa_cai ? 'BẬT' : 'tắt'}${cau_hinh.bat ? '' : ' — ĐÃ TẮT chặn'}${cau_hinh.loc_xau ? '' : ' — ĐÃ TẮT chặn web người lớn & cờ bạc'}`);
  return trangThai(env, gd);
}

async function moTam(req, env, gd) {
  const { phut } = await docBody(req);
  const p = Number(phut);
  if (!Number.isInteger(p) || p < 0 || p > 240) return loi('Số phút 0–240');
  const ch = await docCauHinh(env, gd);
  ch.mo_tam_den = p === 0 ? 0 : Date.now() + p * 60e3;
  await ghiCauHinh(env, gd, ch);
  await ghiNhatKy(env, gd, null, 'mo_tam', p === 0 ? 'Bố mẹ chặn lại ngay' : `Bố mẹ mở tạm ${p} phút`);
  return trangThai(env, gd);
}

async function khoaNgay(env, gd) {
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  ch.khoa_luc = now;
  await ghiCauHinh(env, gd, ch);
  // Neu con dang dung quy choi => tu tam dung de bao luu so giay con du.
  const q0 = await docVaCapNhatQuyChoi(env, gd, ch, now);
  if (q0.dang_choi) {
    const r = tamDungQuyChoi(q0, now);
    if (r.doi) await ghiQuyChoi(env, gd, r.quy);
  }
  await ghiNhatKy(env, gd, null, 'khoa', 'Bố mẹ bấm khoá màn hình');
  return trangThai(env, gd);
}

// ---------- Quy phut choi (dien thoai bo me) ----------
async function luuCaiDatQuyChoi(req, env, gd) {
  const b = await docBody(req);
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  const q0 = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const r = caiDatQuyChoi(q0, { bat: b.bat, phut_ngay: b.phut_ngay, tran_phut: b.tran_phut }, now);
  if (r.loi) return loi(r.loi);
  await ghiQuyChoi(env, gd, r.quy);
  const tran = r.quy.tran_phut > 0 ? `trần ${r.quy.tran_phut}p` : 'không giới hạn';
  await ghiNhatKy(env, gd, null, 'quy_choi', `Bố mẹ lưu quỹ chơi: ${r.quy.bat ? 'BẬT' : 'tắt'}, +${r.quy.phut_ngay}p/ngày, ${tran} (còn ${dinhDangGiay(giayConLive(r.quy, now))})`, now);
  return trangThai(env, gd);
}

async function boBatDauQuyChoi(env, gd) {
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  const q0 = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const r = batDauQuyChoi(q0, now, dangGioKhoa(ch, now));
  if (r.loi) return loi(r.loi);
  if (r.doi) {
    await ghiQuyChoi(env, gd, r.quy);
    await huyCheDoLamBaiVaBaiDo(env, gd, now, 'choi');
    await ghiNhatKy(env, gd, null, 'quy_choi', `Bố mẹ bắt đầu quỹ chơi cho con (còn ${dinhDangGiay(r.quy.giay_con)})`, now);
  }
  return trangThai(env, gd);
}

async function boTamDungQuyChoi(env, gd) {
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  const q0 = await docVaCapNhatQuyChoi(env, gd, ch, now);
  const r = tamDungQuyChoi(q0, now);
  if (r.doi) {
    await ghiQuyChoi(env, gd, r.quy);
    await ghiNhatKy(env, gd, null, 'quy_choi', `Bố mẹ dừng quỹ chơi ngay (giữ lại ${dinhDangGiay(r.quy.giay_con)})`, now);
  }
  return trangThai(env, gd);
}

async function boDieuChinhQuyChoi(req, env, gd) {
  const b = await docBody(req);
  const now = Date.now();
  const ch = await docCauHinh(env, gd);
  const q0 = await docVaCapNhatQuyChoi(env, gd, ch, now);
  let r, moTa;
  if (b.dat_phut !== undefined && b.dat_phut !== null && b.dat_phut !== '') {
    const p = Number(b.dat_phut);
    if (!Number.isInteger(p) || p < 0 || p > 100000) return loi('Số phút đặt không hợp lệ');
    r = dieuChinhQuyChoi(q0, 0, p * 60, now);
    moTa = `đặt ${p} phút`;
  } else {
    const p = Number(b.them_phut);
    if (!Number.isInteger(p) || p === 0 || p < -600 || p > 600) return loi('Số phút điều chỉnh phải từ -600 đến +600');
    r = dieuChinhQuyChoi(q0, p * 60, null, now);
    moTa = `${p > 0 ? '+' : ''}${p} phút`;
  }
  await ghiQuyChoi(env, gd, r.quy);
  await ghiNhatKy(env, gd, null, 'quy_choi', `Bố mẹ điều chỉnh quỹ chơi: ${moTa} (còn ${dinhDangGiay(giayConLive(r.quy, now))})`, now);
  return trangThai(env, gd);
}

// ---------- Cap nhat tu xa (dien thoai bo me) ----------
async function yeuCauCapNhat(env, gd) {
  const now = Date.now();
  const [mayRes, phatHanh, cn] = await Promise.all([
    env.DB.prepare('SELECT id,ten,phien_ban,lan_cuoi FROM may WHERE gd=? ORDER BY lan_cuoi DESC').bind(gd).all(),
    docPhatHanh(env),
    docCapNhat(env, gd),
  ]);
  const may = mayRes.results && mayRes.results[0];
  if (!may) return loi('Chưa có máy con nào kết nối');
  if (soSanhSemVer(may.phien_ban, PHIEN_BAN_OTA_TOI_THIEU) < 0) {
    return loi(`Máy con đang chạy bản ${may.phien_ban || 'cũ'} (dưới ${PHIEN_BAN_OTA_TOI_THIEU}) chưa hỗ trợ cập nhật từ xa — cần cài tay bản ${PHIEN_BAN_OTA_TOI_THIEU} một lần đầu.`);
  }
  if (!phatHanh.manifest_signed && !phatHanh.manifest_url) {
    return loi('Server chưa cấu hình bản phát hành cập nhật');
  }
  if (phatHanh.phien_ban && soSanhSemVer(phatHanh.phien_ban, may.phien_ban) <= 0) {
    return loi(`Máy con đã ở phiên bản mới nhất (${may.phien_ban})`);
  }
  cn.yeu_cau_cap_nhat = {
    yeu_cau_luc: now,
    phien_ban_dich: phatHanh.phien_ban || '',
    manifest_url: phatHanh.manifest_url || '',
    manifest_signed: phatHanh.manifest_signed || null,
  };
  cn.trang_thai_cap_nhat = {
    trang_thai: 'cho_may',
    phien_ban: phatHanh.phien_ban || '',
    phien_ban_cu: may.phien_ban || '',
    thong_diep: `Đã gửi lệnh cập nhật${phatHanh.phien_ban ? ' lên bản ' + phatHanh.phien_ban : ''} — đang chờ máy con nhận (trong ~30 giây)`,
    may: may.id,
    luc: now,
    yeu_cau_luc: now,
  };
  await ghiCapNhat(env, gd, cn);
  await ghiNhatKy(env, gd, may.id, 'cap_nhat', `Bố mẹ bấm cập nhật phần mềm${phatHanh.phien_ban ? ' lên bản ' + phatHanh.phien_ban : ''}`, now);
  return trangThai(env, gd);
}

async function caiDatCapNhat(req, env, gd) {
  const b = await docBody(req);
  const cn = await docCapNhat(env, gd);
  cn.tu_dong_cap_nhat = b.tu_dong_cap_nhat === true;
  await ghiCapNhat(env, gd, cn);
  await ghiNhatKy(env, gd, null, 'cap_nhat', `Bố mẹ ${cn.tu_dong_cap_nhat ? 'BẬT' : 'TẮT'} tự động cập nhật khi có bản mới`);
  return trangThai(env, gd);
}

async function luuPhatHanh(req, env, gd) {
  const g = await docGiaDinh(env, gd);
  if (!g || !g.la_chu) return loi('Chỉ chủ server được dùng mục này', 403);
  const b = await docBody(req);
  const cu = await docPhatHanh(env);
  const r = chuanHoaPhatHanh(b, cu);
  if (r.loi) return loi(r.loi);
  await ghiPhatHanh(env, r.phat_hanh);
  const moTa = r.phat_hanh.manifest_signed
    ? `Chủ server cập nhật bản phát hành ${r.phat_hanh.phien_ban} (manifest đã ký)`
    : `Chủ server đặt nguồn cập nhật ${r.phat_hanh.phien_ban || ''} (${r.phat_hanh.manifest_url})`;
  await ghiNhatKy(env, gd, null, 'cap_nhat', moTa);
  return trangThai(env, gd);
}

// { quyet: 'dong_y'|'tu_choi', phut?, luon?: bool }
async function xuLyYeuCau(req, env, gd, id) {
  const b = await docBody(req);
  const now = Date.now();
  await donHetHan(env, now);
  const yc = await env.DB.prepare('SELECT * FROM yeu_cau WHERE id=? AND gd=?').bind(id, gd).first();
  if (!yc) return loi('Không thấy yêu cầu', 404);
  if (yc.trang_thai !== 'cho') return loi(yc.trang_thai === 'het_han' ? 'Yêu cầu đã quá hạn' : 'Yêu cầu đã được trả lời', 409);
  const dongY = b.quyet === 'dong_y';
  if (!dongY && b.quyet !== 'tu_choi') return loi('quyet phải là dong_y hoặc tu_choi');
  let phut = null;
  let ghi = '';
  if (yc.loai === 'gio') {
    if (dongY) {
      phut = Number(b.phut) || yc.phut;
      if (!Number.isInteger(phut) || phut < 5 || phut > 240) return loi('Số phút 5–240');
      const ch = await docCauHinh(env, gd);
      ch.mo_tam_den = Math.max(now, ch.mo_tam_den || 0) + phut * 60e3;
      await ghiCauHinh(env, gd, ch);
      ghi = `Bố mẹ cho thêm ${phut} phút`;
    } else ghi = 'Bố mẹ không cho thêm giờ';
  } else {
    const luon = !!b.luon;
    if (luon) {
      const qt = dongY ? quyTacTuDuongDan(yc.duong_dan, yc.sha256) : { loai: 'hash', gia_tri: yc.sha256 };
      if (qt) {
        await env.DB.prepare(`INSERT INTO quy_tac(gd,ts,loai,gia_tri,ten,cho_phep) VALUES(?,?,?,?,?,?)
          ON CONFLICT(gd,loai,gia_tri) DO UPDATE SET cho_phep=excluded.cho_phep, ten=excluded.ten, ts=excluded.ts`)
          .bind(gd, now, qt.loai, qt.gia_tri, yc.ten, dongY ? 1 : 0).run();
      }
    }
    ghi = `Bố mẹ ${dongY ? 'cho' : 'không cho'} chạy ${yc.ten}${luon ? (dongY ? ' (luôn cho phép)' : ' (cấm luôn)') : ' (lần này)'}`;
  }
  await env.DB.prepare('UPDATE yeu_cau SET trang_thai=?, xu_ly_luc=?, xu_ly_phut=? WHERE id=? AND gd=?')
    .bind(dongY ? 'dong_y' : 'tu_choi', now, phut, id, gd).run();
  await ghiNhatKy(env, gd, yc.may, 'tra_loi', ghi);
  return trangThai(env, gd);
}

async function xoaQuyTac(req, env, gd) {
  const { id } = await docBody(req);
  const r = await env.DB.prepare('SELECT ten,loai,cho_phep FROM quy_tac WHERE id=? AND gd=?').bind(Number(id), gd).first();
  if (!r) return loi('Không thấy', 404);
  await env.DB.prepare('DELETE FROM quy_tac WHERE id=? AND gd=?').bind(Number(id), gd).run();
  await ghiNhatKy(env, gd, null, 'quy_tac', `Bố mẹ bỏ quy tắc ${r.cho_phep ? 'cho phép' : 'cấm'} ${r.ten || ''}`);
  return trangThai(env, gd);
}

async function dangKyPush(req, env, gd) {
  const { subscription: s, ten } = await docBody(req);
  if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || !s.keys?.p256dh || !s.keys?.auth) return loi('Đăng ký không hợp lệ');
  // Mot dien thoai chi nhan thong bao cua gia dinh dang dang nhap gan nhat.
  await env.DB.prepare(`INSERT INTO push_sub(endpoint,p256dh,auth,ts,ten,gd) VALUES(?,?,?,?,?,?)
    ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh, auth=excluded.auth, ts=excluded.ts, gd=excluded.gd`)
    .bind(s.endpoint, s.keys.p256dh, s.keys.auth, Date.now(), String(ten || '').slice(0, 80), gd).run();
  return json({ ok: true });
}

// ---------- Anh chup man hinh + hoat dong ----------
const GIU_ANH_MS = 7 * 864e5;
const TOI_DA_ANH = 1800 * 1024; // D1 gioi han 2MB moi dong

// Khoang [tu, den) cua mot ngay theo gio VN, ngay dang YYYY-MM-DD (mac dinh hom nay).
function khoangNgay(url) {
  let n = url.searchParams.get('ngay');
  if (!n || !/^\d{4}-\d{2}-\d{2}$/.test(n)) n = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const tu = Date.parse(n + 'T00:00:00+07:00');
  return [tu, tu + 864e5];
}

async function mayGuiAnh(req, env, url, xt) {
  const g = await docGiaDinh(env, xt.gd);
  if (!g || !g.cho_chup) return loi('Server này không nhận ảnh chụp màn hình của gia đình bạn', 403);
  let buf = new Uint8Array(await req.arrayBuffer());
  // Agent >= 1.3: than = [anh nho][anh goc], header x-nho-len = do dai anh nho.
  let nho = null;
  const lenNho = Number(req.headers.get('x-nho-len') || 0);
  if (lenNho > 0 && lenNho < buf.length) {
    nho = buf.slice(0, lenNho);
    buf = buf.slice(lenNho);
    if (nho[0] !== 0xff || nho[1] !== 0xd8) nho = null;
  }
  if (buf.length < 100 || buf.length > TOI_DA_ANH || buf[0] !== 0xff || buf[1] !== 0xd8) return loi('Ảnh không hợp lệ hoặc quá lớn');
  const now = Date.now();
  let ts = Number(url.searchParams.get('ts'));
  if (!Number.isFinite(ts) || Math.abs(ts - now) > 864e5) ts = now;
  await env.DB.batch([
    env.DB.prepare('INSERT INTO anh(gd,ts,may,ly_do,kich_thuoc,cua_so,jpeg,nho) VALUES(?,?,?,?,?,?,?,?)')
      .bind(xt.gd, ts, xt.may || String(url.searchParams.get('may') || '').slice(0, 64), String(url.searchParams.get('ly_do') || '').slice(0, 120),
        buf.length, String(url.searchParams.get('cua_so') || '').slice(0, 300), buf, nho),
    env.DB.prepare('DELETE FROM anh WHERE ts < ?').bind(now - GIU_ANH_MS),
  ]);
  return json({ ok: true });
}

async function chupNgay(env, gd) {
  const g = await docGiaDinh(env, gd);
  if (!g.cho_chup) return loi('Chụp màn hình không bật cho gia đình này', 403);
  const ch = await docCauHinh(env, gd);
  ch.chup_luc = Date.now();
  await ghiCauHinh(env, gd, ch);
  return json({ ok: true });
}

async function dsAnh(env, gd, url) {
  const [tu, den] = khoangNgay(url);
  const { results } = await env.DB.prepare('SELECT id,ts,ly_do,kich_thuoc,cua_so FROM anh WHERE gd=? AND ts>=? AND ts<? ORDER BY ts DESC').bind(gd, tu, den).all();
  return json({ anh: results });
}

// ?nho => anh thu nho (anh cu chua co thi tra anh goc).
async function xemAnh(env, gd, id, nho) {
  const r = await env.DB.prepare(nho ? 'SELECT COALESCE(nho, jpeg) AS jpeg FROM anh WHERE id=? AND gd=?' : 'SELECT jpeg FROM anh WHERE id=? AND gd=?').bind(id, gd).first();
  if (!r) return loi('Không thấy ảnh', 404);
  const b = r.jpeg instanceof ArrayBuffer ? new Uint8Array(r.jpeg) : Uint8Array.from(r.jpeg);
  return new Response(b, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=604800' } });
}

async function dsHoatDong(env, gd, url) {
  const [tu, den] = khoangNgay(url);
  const { results } = await env.DB.prepare('SELECT ts,exe,tieu_de,ranh FROM hoat_dong WHERE gd=? AND ts>=? AND ts<? ORDER BY ts').bind(gd, tu, den).all();
  return json({ hoat_dong: results });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p.startsWith('/api/may/')) {
        const xt = await xacThucMay(req, env);
        if (!xt) return loi('Sai khoá máy', 401);
        if (p === '/api/may/hoi' && req.method === 'POST') return await mayHoi(req, env, ctx, xt);
        if (p === '/api/may/quy-choi' && req.method === 'POST') return await mayQuyChoi(req, env, xt);
        if (p === '/api/may/cap-nhat' && req.method === 'POST') return await mayCapNhat(req, env, xt);
        if (p === '/api/may/xin' && req.method === 'POST') return await mayXin(req, env, ctx, xt);
        if (p === '/api/may/anh' && req.method === 'POST') return await mayGuiAnh(req, env, url, xt);
        // Ma QR ghep dien thoai: chi ai doc duoc khoa may (SYSTEM/Admin tren may con) moi lay duoc.
        if (p === '/api/may/ma-ghep' && req.method === 'POST') return json({ ma_ghep: await taoGhep(env, xt.gd) });
        return loi('Không có API này', 404);
      }
      if (p.startsWith('/api/hoc/')) {
        const bodyHoc = req.method === 'POST' ? await docBody(req) : null;
        const xtHoc = await xacThucMaHoc(req, env, url, bodyHoc);
        if (!xtHoc) return loi('Mã học bài không đúng', 401);
        const reqIp = layIpClient(req);
        const coNhip = req.headers.get('x-nhip') === '1';
        if (req.method === 'POST' && !coNhip) await boLuatRoiTrang(env, xtHoc.gd);
        if (p === '/api/hoc/nhip' && req.method === 'POST') return await hocNhip(env, xtHoc.gd);
        if (p === '/api/hoc/trang-thai' && req.method === 'GET') return await hocTrangThai(env, xtHoc.gd, xtHoc.cfg, reqIp);
        if (p === '/api/hoc/streak' && req.method === 'GET') return await hocStreakTrangThai(env, xtHoc.gd);
        if (p === '/api/hoc/bat-dau-phien' && req.method === 'POST') return await hocBatDauPhien(env, xtHoc.gd, xtHoc.cfg, reqIp, coNhip);
        if (p === '/api/hoc/ket-thuc-phien' && req.method === 'POST') return await hocKetThucPhien(env, xtHoc.gd);
        if (p === '/api/hoc/bai-moi' && req.method === 'POST') return await hocBaiMoi(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/goi-y' && req.method === 'POST') return await hocGoiY(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/nop' && req.method === 'POST') return await hocNop(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/xem-loi-giai' && req.method === 'POST') return await hocNop(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp, true);
        if (p === '/api/hoc/goi/bat-dau' && req.method === 'POST') return await hocGoiBatDau(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/goi/mo-cau' && req.method === 'POST') return await hocGoiMoCau(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/goi/tra-loi' && req.method === 'POST') return await hocGoiTraLoi(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/goi/ket-thuc' && req.method === 'POST') return await hocGoiKetThuc(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/ochu/bat-dau' && req.method === 'POST') return await hocOChuBatDau(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/ochu/goi-y' && req.method === 'POST') return await hocOChuGoiY(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/ochu/kiem-tra' && req.method === 'POST') return await hocOChuKiemTra(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/ochu/bo-cuoc' && req.method === 'POST') return await hocOChuBoCuoc(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/hangman/bat-dau' && req.method === 'POST') return await hocHangmanBatDau(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/hangman/doan' && req.method === 'POST') return await hocHangmanDoan(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/hangman/goi-y' && req.method === 'POST') return await hocHangmanGoiY(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/gophim/bat-dau' && req.method === 'POST') return await hocGoPhimBatDau(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/gophim/nop' && req.method === 'POST') return await hocGoPhimNop(env, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/tam-ly/trang-thai' && req.method === 'GET') return await hocTamLyTrangThai(env, xtHoc.gd, xtHoc.cfg, reqIp);
        if (p === '/api/hoc/tam-ly/checkin' && req.method === 'POST') return await hocTamLyCheckin(env, ctx, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/tam-ly/nhan-bo' && req.method === 'POST') return await hocTamLyNhanBo(env, ctx, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        if (p === '/api/hoc/tam-ly/da-doc' && req.method === 'POST') return await hocTamLyDaDoc(env, xtHoc.gd, bodyHoc || {});
        if (p === '/api/hoc/tam-ly/hoi-khoa-hoc' && req.method === 'POST') return await hocTamLyHoiKhoaHoc(env, ctx, xtHoc.gd, xtHoc.cfg, bodyHoc || {}, reqIp);
        return loi('Không có API này', 404);
      }
      if (p === '/api/dang-nhap' && req.method === 'POST') return await dangNhap(req, env);
      if (p === '/api/dang-xuat' && req.method === 'POST') return await dangXuat(req, env);
      if (p === '/api/dang-ky' && req.method === 'POST') return await dangKy(req, env, ctx);
      if (p === '/api/ghep/xem' && req.method === 'POST') return await xemGhep(req, env);
      if (p === '/api/ghep' && req.method === 'POST') return await ghep(req, env);
      if (p.startsWith('/api/')) {
        const gd = await duocVao(req, env);
        if (!gd) return loi('Chưa đăng nhập', 401);
        if (p === '/api/trang-thai' && req.method === 'GET') return await trangThai(env, gd);
        if (p === '/api/cau-hinh' && req.method === 'POST') return await luuCauHinh(req, env, gd);
        if (p === '/api/mo-tam' && req.method === 'POST') return await moTam(req, env, gd);
        if (p === '/api/khoa' && req.method === 'POST') return await khoaNgay(env, gd);
        if (p === '/api/quy-choi/cai-dat' && req.method === 'POST') return await luuCaiDatQuyChoi(req, env, gd);
        if (p === '/api/quy-choi/bat-dau' && req.method === 'POST') return await boBatDauQuyChoi(env, gd);
        if (p === '/api/quy-choi/tam-dung' && req.method === 'POST') return await boTamDungQuyChoi(env, gd);
        if (p === '/api/quy-choi/dieu-chinh' && req.method === 'POST') return await boDieuChinhQuyChoi(req, env, gd);
        if (p === '/api/hoc-bo/tong-quan' && req.method === 'GET') return await hocBoTongQuan(env, gd, url);
        if (p === '/api/hoc-bo/cai-dat' && req.method === 'POST') return await hocBoCaiDat(req, env, gd, url);
        if (p === '/api/hoc-bo/dat-do-kho-tat-ca' && req.method === 'POST') return await hocBoDatDoKhoTatCa(req, env, gd, url);
        if (p === '/api/hoc-bo/luu-mang-nha' && req.method === 'POST') return await hocBoLuuMangNha(req, env, gd, url);
        if (p === '/api/hoc-bo/mo-khoa-lam-bai' && req.method === 'POST') return await hocBoMoKhoaLamBai(env, gd, url);
        if (p === '/api/hoc-bo/streak' && req.method === 'GET') return await hocStreakTrangThai(env, gd);
        if (p === '/api/hoc-bo/streak/khoi-phuc' && req.method === 'POST') return await hocBoStreakKhoiPhuc(req, env, gd, url);
        if (p === '/api/hoc-bo/streak/tang-khien' && req.method === 'POST') return await hocBoStreakTangKhien(env, gd, url);
        if (p === '/api/hoc-bo/tam-ly' && req.method === 'GET') return await hocBoTamLy(env, gd);
        if (p === '/api/hoc-bo/tam-ly/tra-loi' && req.method === 'POST') return await hocBoTamLyTraLoi(req, env, gd);
        if (p === '/api/hoc-bo/tam-ly/cau-hinh' && req.method === 'POST') return await hocBoTamLyCauHinh(req, env, gd);
        if (p === '/api/cap-nhat/yeu-cau' && req.method === 'POST') return await yeuCauCapNhat(env, gd);
        if (p === '/api/cap-nhat/cai-dat' && req.method === 'POST') return await caiDatCapNhat(req, env, gd);
        if (p === '/api/cap-nhat/phat-hanh' && req.method === 'POST') return await luuPhatHanh(req, env, gd);
        const m = /^\/api\/yeu-cau\/([0-9a-f-]{36})$/.exec(p);
        if (m && req.method === 'POST') return await xuLyYeuCau(req, env, gd, m[1]);
        if (p === '/api/quy-tac/xoa' && req.method === 'POST') return await xoaQuyTac(req, env, gd);
        if (p === '/api/kenh/them' && req.method === 'POST') return await themKenh(req, env, gd);
        if (p === '/api/kenh/xoa' && req.method === 'POST') return await xoaKenh(req, env, gd);
        if (p === '/api/chup' && req.method === 'POST') return await chupNgay(env, gd);
        if (p === '/api/anh' && req.method === 'GET') return await dsAnh(env, gd, url);
        const ma = /^\/api\/anh\/(\d+)$/.exec(p);
        if (ma && req.method === 'GET') return await xemAnh(env, gd, Number(ma[1]), url.searchParams.has('nho'));
        if (p === '/api/hoat-dong' && req.method === 'GET') return await dsHoatDong(env, gd, url);
        if (p === '/api/push/dang-ky' && req.method === 'POST') return await dangKyPush(req, env, gd);
        if (p === '/api/push/thu' && req.method === 'POST')
          return json({ kq: await guiPush(env, { tieu_de: 'Thử thông báo', noi_dung: 'Điện thoại này sẽ nhận yêu cầu từ máy con.', the: 'thu' }, gd) });
        if (p === '/api/doi-pin' && req.method === 'POST') return await doiPin(req, env, gd);
        if (p.startsWith('/api/moi') || p.startsWith('/api/gia-dinh')) {
          const g = await docGiaDinh(env, gd);
          if (!g || !g.la_chu) return loi('Chỉ chủ server được dùng mục này', 403);
          if (p === '/api/gia-dinh' && req.method === 'GET') return await dsGiaDinh(env);
          if (p === '/api/gia-dinh/dat-lai-pin' && req.method === 'POST') return await datLaiPin(req, env, url);
          if (p === '/api/moi' && req.method === 'GET') return await dsMoi(env);
          if (p === '/api/moi' && req.method === 'POST') return await taoMoi(req, env);
          if (p === '/api/moi/thu-hoi' && req.method === 'POST') return await thuHoiMoi(req, env);
        }
        return loi('Không có API này', 404);
      }
      return env.ASSETS.fetch(req);
    } catch (e) {
      return loi('Lỗi server: ' + (e && e.message), 500);
    }
  },
};

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NGUONG_THAP_LUA_GIAY,
  KHIEN_MAC_DINH,
  KHIEN_TOI_DA,
  streakMacDinh,
  chuanHoaStreak,
  tinhThuongMocChuoi,
  bacNgonLua,
  dauTruongHoanThanhHopLe,
  doiChieuStreak,
  ghiNhanHocStreak,
  boKhoiPhucHoacChinhStreak,
  boTangKhienBang,
  tomTatStreak,
  congNgayISO,
} from '../src/streak.js';
import { ngayVN } from '../src/luat.js';
import worker from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');

function taoEnvGia() {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([
    [1, { id: 1, ma: 'aaaaaaaaaa', ten: 'Nha 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }],
  ]);
  const phien = new Map();

  function prepare(sql) {
    const s = sql.replace(/\s+/g, ' ').trim();
    return {
      _args: [],
      bind(...args) { this._args = args; return this; },
      async first() {
        const a = this._args;
        if (s.startsWith('SELECT v FROM cai_dat WHERE k=?')) {
          const v = caiDat.get(a[0]);
          return v === undefined ? null : { v };
        }
        if (s.startsWith('SELECT * FROM gia_dinh WHERE id=?')) return giaDinh.get(a[0]) || null;
        if (s.startsWith('SELECT gd FROM phien WHERE bam=?')) {
          const r = phien.get(a[0]);
          return r && r.tao_luc > a[1] ? { gd: r.gd } : null;
        }
        if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: 0 };
        return null;
      },
      async all() {
        if (s.includes('FROM may WHERE gd=?')) return { results: [...may.values()].filter((m) => m.gd === this._args[0]) };
        if (s.includes('FROM nhat_ky WHERE gd=?')) return { results: nhatKy.filter((n) => n.gd === this._args[0]).slice().reverse() };
        if (s.includes('FROM push_sub WHERE gd=?')) return { results: [] };
        return { results: [] };
      },
      async run() {
        const a = this._args;
        if (s.startsWith('UPDATE cai_dat SET v=? WHERE k=? AND v=?')) {
          if (caiDat.get(a[1]) !== a[2]) return { meta: { changes: 0 } };
          caiDat.set(a[1], a[0]);
          return { meta: { changes: 1 } };
        }
        if (s.startsWith('INSERT INTO cai_dat(k,v)')) caiDat.set(a[0], a[1]);
        else if (s.startsWith('DELETE FROM cai_dat WHERE k=?')) caiDat.delete(a[0]);
        else if (s.startsWith('INSERT INTO nhat_ky')) nhatKy.push({ gd: a[0], ts: a[1], may: a[2], loai: a[3], noi_dung: a[4] });
        else if (s.startsWith('INSERT INTO phien')) phien.set(a[0], { gd: a[1], tao_luc: a[2] });
        else if (s.startsWith('INSERT INTO may')) {
          may.set(a[0], { id: a[0], gd: a[1], ten: a[2], phien_ban: a[3], lan_cuoi: a[4], dang_chan: a[5], ghi_chu: a[6] });
        }
        return { meta: { changes: 1 } };
      },
    };
  }

  return {
    PIN: '246810',
    AGENT_TOKEN: 'tok-agent-streak-test',
    DB: {
      prepare,
      async batch(stmts) {
        const out = [];
        for (const st of stmts) out.push(await st.run());
        return out;
      },
    },
    ASSETS: { fetch: async () => new Response('ok') },
    _caiDat: caiDat,
    _nhatKy: nhatKy,
  };
}

async function goi(env, urlPath, { method = 'POST', body, cookie, token, maHoc, ip } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers['cookie'] = cookie;
  if (token) headers['authorization'] = `Bearer ${token}`;
  if (maHoc) headers['x-ma-hoc'] = maHoc;
  if (ip) headers['CF-Connecting-IP'] = ip;
  const req = new Request('https://quanly.example.test' + urlPath, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, { waitUntil() {} });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') || '' };
}

async function khoiTaoHoc(env, them = {}) {
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];
  await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 0, tran_phut: 0 } });
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const maHoc = tq.data.cau_hinh.ma_hoc;
  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq.data.cau_hinh, bat_buoc_khoa_lam_bai: false, chi_hoc_o_nha: false, bat_ai: false, ...them },
  });
  return { cookie, maHoc };
}

// ---------- 1. Unit tests: Diep kien thap lua, Dau truong hop le, Bac ngon lua ----------

test('Streak unit: mac dinh co 1 Khien bang, < 600s khong thap lua, >= 600s thap lua dung 1 lan/ngay', () => {
  const t1 = Date.parse('2026-12-10T10:00:00+07:00');
  let st = streakMacDinh();
  assert.equal(st.chuoi_hien_tai, 0);
  assert.equal(st.khien_bang, KHIEN_MAC_DINH);
  assert.equal(st.khien_bang, 1);

  // Hoc 9 phut (540s) => chua thap lua
  let r = ghiNhanHocStreak(st, { giay_hoc_them: 540, nguon: 'luyen_le' }, t1);
  assert.equal(r.vua_thap_lua, false);
  assert.equal(r.streak.chuoi_hien_tai, 0);
  st = r.streak;

  // Hoc them 60s => tong 600s (10 phut) => thap lua!
  r = ghiNhanHocStreak(st, { giay_hoc_them: 60, nguon: 'ochu' }, t1 + 60e3);
  assert.equal(r.vua_thap_lua, true);
  assert.equal(r.streak.chuoi_hien_tai, 1);
  assert.equal(r.streak.ky_luc_chuoi, 1);
  assert.equal(r.su_kien.ly_do_thap_lua, 'phut');
  st = r.streak;

  // Hoc them 300s trong cung ngay => KHONG tang chuoi lan 2
  r = ghiNhanHocStreak(st, { giay_hoc_them: 300, nguon: 'go_phim' }, t1 + 120e3);
  assert.equal(r.vua_thap_lua, false);
  assert.equal(r.streak.chuoi_hien_tai, 1);
  assert.equal(r.giay_thuong_streak, 0);
});

test('Streak unit: Dau truong hop le (lam du 20 cau & dung tu 10) thap lua ke ca <10p; nop som/rong/duoi 10 dung KHONG thap lua', () => {
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'hoan_thanh', so_cau_da_lam: 20, tong_cau: 20, so_dung: 10 }), true);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'hoan_thanh', so_cau_da_lam: 20, tong_cau: 20, so_dung: 9 }), false);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'hoan_thanh', so_cau_da_lam: 20, tong_cau: 20, so_dung: 1 }), false);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'nop_som', so_cau_da_lam: 12, tong_cau: 20, so_dung: 12 }), false);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'hoan_thanh', so_cau_da_lam: 20, tong_cau: 20, so_dung: 0 }), false);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'nop_som', so_cau_da_lam: 0, tong_cau: 20, so_dung: 0 }), false);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'nop_som', so_cau_da_lam: 5, tong_cau: 20, so_dung: 5 }), false);
  assert.equal(dauTruongHoanThanhHopLe({ ly_do_ket_thuc: 'het_gio', so_cau_da_lam: 12, tong_cau: 20, so_dung: 10 }), false);

  const t = Date.parse('2026-12-10T15:00:00+07:00');
  const r = ghiNhanHocStreak(streakMacDinh(), { giay_hoc_them: 240, hoan_thanh_dau_truong: true, nguon: 'dau_truong' }, t);
  assert.equal(r.vua_thap_lua, true);
  assert.equal(r.streak.chuoi_hien_tai, 1);
  assert.equal(r.su_kien.ly_do_thap_lua, 'dau_truong');
});

// ---------- 2. Unit tests: Khien bang dong bang tu dong, Idempotent, Dut chuoi & Luu chuoi_truoc_khi_dut ----------

test('Streak unit: tu dong bang bang Khien bang (khong tru cho hom nay), idempotent khi goi lap, dut chuoi khi het khien', () => {
  const d10 = Date.parse('2026-12-10T14:00:00+07:00');
  const d11 = Date.parse('2026-12-11T14:00:00+07:00');
  const d12Sang = Date.parse('2026-12-12T08:00:00+07:00');
  const d13Sang = Date.parse('2026-12-13T09:00:00+07:00');
  const d13Toi = Date.parse('2026-12-13T23:55:00+07:00');
  const d14Sang = Date.parse('2026-12-14T00:05:00+07:00');

  let st = streakMacDinh(); // khien_bang = 1
  st = ghiNhanHocStreak(st, { giay_hoc_them: 600 }, d10).streak; // chuoi 1
  st = ghiNhanHocStreak(st, { giay_hoc_them: 600 }, d11).streak; // chuoi 2
  assert.equal(st.chuoi_hien_tai, 2);
  assert.equal(st.khien_bang, 1);

  // Ngay 12 chua hoc (hom nay dang dien ra) => KHONG tru khien!
  const dc12 = doiChieuStreak(st, d12Sang);
  assert.equal(dc12.doi, false);
  assert.equal(dc12.streak.khien_bang, 1);
  assert.equal(dc12.streak.chuoi_hien_tai, 2);

  // Sang ngay 13 (da bo lo ngay 12) => tu dong bang ngay 12, tru 1 khien (1 -> 0), giu nguyen chuoi = 2!
  const dc13a = doiChieuStreak(dc12.streak, d13Sang);
  assert.equal(dc13a.doi, true);
  assert.equal(dc13a.streak.khien_bang, 0);
  assert.equal(dc13a.streak.chuoi_hien_tai, 2);
  assert.equal(dc13a.streak.lich_su_ngay['2026-12-12'].trang_thai, 'dong_bang');
  assert.equal(dc13a.su_kien[0].loai, 'dong_bang');

  // IDEMPOTENT: goi doiChieuStreak them nhieu lan trong cung ngay 13 => khong doi, khong dut!
  const dc13b = doiChieuStreak(dc13a.streak, d13Toi);
  assert.equal(dc13b.doi, false);
  assert.equal(dc13b.streak.khien_bang, 0);
  assert.equal(dc13b.streak.chuoi_hien_tai, 2);

  // Sang ngay 14 00:05 (da bo lo ngay 13, het khien) => dut chuoi ve 0, luu chuoi_truoc_khi_dut = 2, ngay_dut = 2026-12-13!
  const dc14 = doiChieuStreak(dc13b.streak, d14Sang);
  assert.equal(dc14.doi, true);
  assert.equal(dc14.streak.chuoi_hien_tai, 0);
  assert.equal(dc14.streak.chuoi_truoc_khi_dut, 2);
  assert.equal(dc14.streak.ngay_dut, '2026-12-13');
  assert.equal(dc14.streak.ky_luc_chuoi, 2);

  // Goi lai ngay 14 => idempotent
  const dc14b = doiChieuStreak(dc14.streak, d14Sang + 3600e3);
  assert.equal(dc14b.doi, false);
  assert.equal(dc14b.streak.chuoi_truoc_khi_dut, 2);
});

// ---------- 3. Unit tests: Thuong moc 3/7/14/21/28/30/60 ngay & tran Khien toi da 2 ----------

test('Streak unit: moc 3/7/14/21/28/30/60 dung phut thuong & khien bang toi da 2, khong cong trung khi khoi phuc', () => {
  assert.deepEqual(tinhThuongMocChuoi(3), { phut_thuong: 5, giay_thuong: 300, them_khien: 0, ten_moc: 'Mốc 3 ngày liên tiếp' });
  assert.deepEqual(tinhThuongMocChuoi(7), { phut_thuong: 10, giay_thuong: 600, them_khien: 1, ten_moc: 'Mốc 7 ngày liên tiếp' });
  assert.deepEqual(tinhThuongMocChuoi(14), { phut_thuong: 15, giay_thuong: 900, them_khien: 1, ten_moc: 'Mốc 14 ngày liên tiếp' });
  assert.deepEqual(tinhThuongMocChuoi(21), { phut_thuong: 0, giay_thuong: 0, them_khien: 1, ten_moc: 'Mốc 21 ngày liên tiếp' });
  assert.deepEqual(tinhThuongMocChuoi(28), { phut_thuong: 0, giay_thuong: 0, them_khien: 1, ten_moc: 'Mốc 28 ngày liên tiếp' });
  assert.deepEqual(tinhThuongMocChuoi(30), { phut_thuong: 30, giay_thuong: 1800, them_khien: 0, ten_moc: 'Mốc 30 ngày liên tiếp' });
  assert.deepEqual(tinhThuongMocChuoi(60), { phut_thuong: 30, giay_thuong: 1800, them_khien: 0, ten_moc: 'Mốc 60 ngày liên tiếp' });

  // Chay lien tuc 60 ngay tu 2026-10-01
  let st = streakMacDinh(); // bat dau 1 khien
  const baseDay = '2026-10-01';
  const mocNhan = {};
  for (let i = 0; i < 60; i++) {
    const d = congNgayISO(baseDay, i);
    const ms = Date.parse(d + 'T18:00:00+07:00');
    const r = ghiNhanHocStreak(st, { giay_hoc_them: 600 }, ms);
    assert.equal(r.vua_thap_lua, true);
    st = r.streak;
    assert.ok(st.khien_bang <= KHIEN_TOI_DA, 'Khien khong bao gio vuot qua 2');
    if (r.moc_dat_duoc) {
      mocNhan[r.moc_dat_duoc] = { phut: r.phut_thuong_streak, khien: r.them_khien, day: r.khien_da_day };
    }
  }
  assert.equal(st.chuoi_hien_tai, 60);
  assert.equal(st.ky_luc_chuoi, 60);
  assert.equal(mocNhan[3].phut, 5);
  assert.equal(mocNhan[7].phut, 10);
  assert.equal(mocNhan[7].khien, 1); // 1 -> 2
  assert.equal(mocNhan[14].phut, 15);
  assert.equal(mocNhan[14].khien, 0); // da day 2/2
  assert.equal(mocNhan[14].day, true);
  assert.equal(mocNhan[21].phut, 0);
  assert.equal(mocNhan[28].phut, 0);
  assert.equal(mocNhan[30].phut, 30);
  assert.equal(mocNhan[60].phut, 30);
  assert.equal(st.tong_giay_thuong_streak, (5 + 10 + 15 + 30 + 30) * 60);

  // Kiem chong cong trung sau khi dut & bo khoi phuc:
  // Gia lap chuoi 7 ngay (da nhan moc 3 va 7), het khien => dut => bo khoi phuc ve 6 => hom sau len 7 KHONG nhan lai 10p!
  let st2 = streakMacDinh();
  st2.khien_bang = 0;
  for (let i = 0; i < 7; i++) {
    const d = congNgayISO('2026-11-01', i);
    st2 = ghiNhanHocStreak(st2, { giay_hoc_them: 600 }, Date.parse(d + 'T17:00:00+07:00')).streak;
  }
  assert.equal(st2.chuoi_hien_tai, 7);
  assert.equal(st2.khien_bang, 1); // nhan +1 khien o ngay 7
  assert.deepEqual(st2.moc_da_thuong, [3, 7]);
  // Bo lo 2 ngay (ngay 8 dong bang, ngay 9 dut)
  const dc10 = doiChieuStreak(st2, Date.parse('2026-11-10T09:00:00+07:00'));
  assert.equal(dc10.streak.chuoi_hien_tai, 0);
  assert.equal(dc10.streak.chuoi_truoc_khi_dut, 7);
  // Bo chinh ve 6 de con hoc tiep len 7 => moc 7 da nhan trong moc_truoc_khi_dut nen TUYET DOI KHONG cong trung!
  const kp6 = boKhoiPhucHoacChinhStreak(dc10.streak, { chuoi: 6 }, Date.parse('2026-11-10T10:00:00+07:00'));
  assert.equal(kp6.streak.chuoi_hien_tai, 6);
  const hoc10 = ghiNhanHocStreak(kp6.streak, { giay_hoc_them: 600 }, Date.parse('2026-11-10T11:00:00+07:00'));
  assert.equal(hoc10.streak.chuoi_hien_tai, 7);
  assert.equal(hoc10.giay_thuong_streak, 0, 'Khong duoc cong trung thuong moc 7 sau khi bo khoi phuc!');
  assert.equal(hoc10.them_khien, 0);
});

// ---------- 4. Unit tests: Ranh gioi UTC+7 (23:59 -> 00:00), canh bao sau 20:00, bac ngon lua & lich T2-CN ----------

test('Streak unit: ranh gioi UTC+7 23:59 -> 00:00, canh bao sau 20:00 VN, bac ngon lua va lich tuan T2-CN', () => {
  // 23:59:50 gio VN ngay 2026-12-14 = 16:59:50 UTC ngay 2026-12-14
  const truocNuaDem = Date.parse('2026-12-14T23:59:50+07:00');
  // 00:00:10 gio VN ngay 2026-12-15 = 17:00:10 UTC ngay 2026-12-14 (van la ngay 14 theo UTC nhung LA NGAY 15 theo UTC+7!)
  const sauNuaDem = Date.parse('2026-12-15T00:00:10+07:00');
  assert.equal(ngayVN(truocNuaDem), '2026-12-14');
  assert.equal(ngayVN(sauNuaDem), '2026-12-15');

  let st = streakMacDinh();
  st = ghiNhanHocStreak(st, { giay_hoc_them: 600 }, truocNuaDem).streak;
  assert.equal(st.chuoi_hien_tai, 1);
  assert.equal(st.ngay_hoc_cuoi, '2026-12-14');

  // Chi 20 giay sau da sang ngay 15 theo gio VN => thap lua len chuoi 2!
  st = ghiNhanHocStreak(st, { giay_hoc_them: 600 }, sauNuaDem).streak;
  assert.equal(st.chuoi_hien_tai, 2);
  assert.equal(st.ngay_hoc_cuoi, '2026-12-15');

  // Canh bao toi sau 20:00 UTC+7
  const t1959 = Date.parse('2026-12-16T19:59:00+07:00');
  const t2000 = Date.parse('2026-12-16T20:00:00+07:00');
  const tt1959 = tomTatStreak(st, t1959, 240);
  assert.equal(tt1959.canh_bao_toi, false);
  const tt2000 = tomTatStreak(st, t2000, 240);
  assert.equal(tt2000.canh_bao_toi, true);
  assert.match(tt2000.thong_diep_nhac_toi, /20:00/);
  assert.match(tt2000.thong_diep_nhac_toi, /6 phút/);

  // Da thap lua luc 20:30 => tat canh bao toi
  const st16 = ghiNhanHocStreak(st, { giay_hoc_them: 600 }, Date.parse('2026-12-16T20:30:00+07:00')).streak;
  const tt2030 = tomTatStreak(st16, Date.parse('2026-12-16T20:30:00+07:00'), 600);
  assert.equal(tt2030.canh_bao_toi, false);
  assert.equal(tt2030.lich_tuan.length, 7);
  assert.deepEqual(tt2030.lich_tuan.map((d) => d.thu), ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
  assert.equal(tt2030.lich_7_ngay.length, 7);

  // Kiem du 6 bac ngon lua
  assert.equal(bacNgonLua(0).ma, 'tat');
  assert.equal(bacNgonLua(1).ma, 'cam');
  assert.equal(bacNgonLua(3).ma, 'do_cam');
  assert.equal(bacNgonLua(7).ma, 'xanh_lam');
  assert.equal(bacNgonLua(14).ma, 'tim');
  assert.equal(bacNgonLua(30).ma, 'vang_ruc');
});

// ---------- 5. Worker API integration: Chong lach (Check-in / Hop thu / Hoi dap / Tai lieu / Bo cong tay) & Cong don nhieu che do ----------

test('Worker API: Check-in, Hop thu, Hoi khoa hoc, Tai lieu, Bo cong tay KHONG thap lua; cong don >=10p tu nhieu che do thap lua', async () => {
  const env = taoEnvGia();
  // Giu co dinh muc Van dung (he so 100%) de moi cau dung +120s
  const { cookie, maHoc } = await khoiTaoHoc(env, { do_kho: 'van_dung', tu_dong_do_kho: false });

  // 1) Check-in cam xuc, Nhan rieng cho Bo, Hoi khoa hoc, Bo cong tay +20p quy choi => KHONG thap lua!
  const ci = await goi(env, '/api/hoc/tam-ly/checkin', { maHoc, body: { muc: 'rat_on' } });
  assert.equal(ci.status, 200);
  const nt = await goi(env, '/api/hoc/tam-ly/nhan-bo', { maHoc, body: { noi_dung: 'Hom nay con hoc vui lam bo oi!' } });
  assert.equal(nt.status, 200);
  const hd = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', { maHoc, body: { cau_hoi: 'Vi sao tuoi day thi hay buon ngu?' } });
  assert.equal(hd.status, 200);
  const bc = await goi(env, '/api/quy-choi/dieu-chinh', { cookie, body: { them_phut: 20 } });
  assert.equal(bc.status, 200);

  // Mo 1 bai (xem tai lieu) nhung chua nop => KHONG thap lua
  const bm0 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bm0.status, 200);

  const st0 = await goi(env, '/api/hoc/streak', { method: 'GET', maHoc });
  assert.equal(st0.status, 200);
  assert.equal(st0.data.streak.chuoi_hien_tai, 0);
  assert.equal(st0.data.streak.da_thap_lua_hom_nay, false);
  assert.equal(st0.data.streak.giay_hoc_hom_nay, 0);
  assert.equal(st0.data.streak.khien_bang, 1);

  // 2) Lam dung 3 bai Luyen tung cau (+120s x 3 = 360s = 6p) => chua du 10p!
  for (let i = 0; i < 3; i++) {
    const bm = i === 0 ? bm0 : await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
    const phien = JSON.parse(env._caiDat.get('hoc_phien'));
    const nop = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm.data.bai.bai_id, tra_loi: phien.dap_an } });
    assert.equal(nop.status, 200);
    assert.equal(nop.data.dung, true);
    assert.equal(nop.data.streak.da_thap_lua_hom_nay, false);
    assert.equal(nop.data.streak_su_kien, null);
  }

  // 3) Hoan thanh 1 bang O chu Vua (+240s = 4p) => cong don 360 + 240 = 600s (10p) => THAP LUA!
  const ocStart = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, body: { loai: 'vua' } });
  assert.equal(ocStart.status, 200);
  const ocServer = JSON.parse(env._caiDat.get('ochu_hien_tai'));
  const ocWin = await goi(env, '/api/hoc/ochu/kiem-tra', { maHoc, body: { ochu_id: ocServer.ochu_id, o_dien: ocServer.o_dap_an } });
  assert.equal(ocWin.status, 200);
  assert.equal(ocWin.data.hoan_thanh, true);
  assert.equal(ocWin.data.streak.da_thap_lua_hom_nay, true);
  assert.equal(ocWin.data.streak.chuoi_hien_tai, 1);
  assert.equal(ocWin.data.streak.giay_hoc_hom_nay, 600);
  assert.ok(ocWin.data.streak_su_kien && ocWin.data.streak_su_kien.vua_thap_lua === true);

  // 4) Lam them 1 bai nua trong cung ngay => KHONG cong trung chuoi
  const bmExtra = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  const pExtra = JSON.parse(env._caiDat.get('hoc_phien'));
  const nopExtra = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmExtra.data.bai.bai_id, tra_loi: pExtra.dap_an } });
  assert.equal(nopExtra.data.streak.chuoi_hien_tai, 1);
  assert.equal(nopExtra.data.streak_su_kien, null);
});

// ---------- 6. Worker API integration: Dau truong nop som rong KHONG thap lua; hoan thanh 20/20 thap lua & thuong moc NGOAI tran 20p/ngay ----------

test('Worker API: Dau truong nop som rong KHONG thap lua; hoan thanh 20/20 thap lua; moc 3/7/14/30 cong phut NGOAI tran 1200s', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoHoc(env);

  // A) Bam bat dau Dau truong roi Nop som ngay (0 cau) => KHONG thap lua!
  const g0 = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_10' } });
  assert.equal(g0.status, 200);
  const nopSom = await goi(env, '/api/hoc/goi/ket-thuc', { maHoc, body: { goi_id: g0.data.goi.goi_id } });
  assert.equal(nopSom.status, 200);
  assert.equal(nopSom.data.streak.da_thap_lua_hom_nay, false);
  assert.equal(nopSom.data.streak.chuoi_hien_tai, 0);

  // B) Seed streak dang o 2 ngay (hoc hom qua) VA h.giay_kiem = 1200s (DA KICH TRAN 20p/ngay!)
  // Sau do con hoan thanh tron ven 1 tran Dau truong Goi 10p (dung 10/20 => 300s < 600s, bi cat tran con 0s)
  // => Van thap lua cham moc 3 ngay va NHAN DU +5 phut (+300s) NGOAI TRAN 20p/ngay!
  const homNay = ngayVN(Date.now());
  const homQua = congNgayISO(homNay, -1);
  env._caiDat.set('hoc_streak', JSON.stringify({
    ...streakMacDinh(),
    chuoi_hien_tai: 2,
    ky_luc_chuoi: 2,
    khien_bang: 1,
    ngay_hoc_cuoi: homQua,
    ngay_kiem_tra_cuoi: homQua,
    lich_su_ngay: {
      [homQua]: { trang_thai: 'hoc', giay_hoc: 600, so_tran_dau_truong: 0, thap_lua_luc: Date.now() - 86400e3, ly_do_thap_lua: 'phut' },
    },
  }));
  // Dat quy choi = 1200s va h.giay_kiem = 1200s (da kich tran 20 phut/ngay!)
  await goi(env, '/api/quy-choi/dieu-chinh', { cookie, body: { dat_phut: 20 } });
  env._caiDat.set('hoc_thong_ke', JSON.stringify({
    ngay: {
      [homNay]: { giay_kiem: 1200, giay_thuong_ky_luc: 0, giay_thuong_streak: 0, so_bai_dung: 10 },
    },
    theo_chuyen_de: {},
    lich_su_bai: [],
  }));

  const g1 = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_10' } });
  assert.equal(g1.status, 200);
  const goiId = g1.data.goi.goi_id;
  let kqCuoi = null;
  for (let i = 1; i <= 20; i++) {
    const mo = await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: false } });
    assert.equal(mo.status, 200);
    const goiSrv = JSON.parse(env._caiDat.get('goi_hien_tai'));
    const dungId = goiSrv.cau_hien_tai.dap_an_dung_id;
    const saiId = goiSrv.cau_hien_tai.lua_chon.find((o) => o.id !== dungId).id;
    // Tra loi dung 10 cau dau, sai 10 cau sau => diem < 10p, bi tran 1200s => giay_cong = 0
    const tl = await goi(env, '/api/hoc/goi/tra-loi', {
      maHoc,
      body: { goi_id: goiId, lua_chon_id: i <= 10 ? dungId : saiId },
    });
    assert.equal(tl.status, 200);
    kqCuoi = tl.data;
  }

  assert.equal(kqCuoi.da_ket_thuc, true);
  assert.equal(kqCuoi.tong_ket.giay_cong, 0, 'Thuong tran thuong bi kep tran 1200s');
  assert.equal(kqCuoi.streak.chuoi_hien_tai, 3, 'Hoan thanh 20/20 Dau truong thap lua len moc 3 ngay!');
  assert.equal(kqCuoi.streak_su_kien.vua_thap_lua, true);
  assert.equal(kqCuoi.streak_su_kien.phut_thuong_streak, 5);
  assert.equal(kqCuoi.streak_su_kien.giay_thuong_streak, 300);
  // QUAN TRONG: Quy choi tang tu 1200s len 1500s (+5p NGOAI tran 20p/ngay!), h.giay_kiem van giu 1200s!
  assert.equal(kqCuoi.quy_choi_giay, 1500);
  assert.equal(kqCuoi.hom_nay.giay_kiem, 1200);
  assert.equal(kqCuoi.hom_nay.giay_thuong_streak, 300);

  // C) Kiem thuong moc 7 ngay (+10p = +600s NGOAI tran + 1 Khien bang) khi da kich tran 1200s!
  const homTruoc = congNgayISO(homNay, -1);
  env._caiDat.set('hoc_streak', JSON.stringify({
    ...streakMacDinh(),
    chuoi_hien_tai: 6,
    ky_luc_chuoi: 6,
    khien_bang: 1,
    ngay_hoc_cuoi: homTruoc,
    ngay_kiem_tra_cuoi: homTruoc,
    moc_da_thuong: [3],
  }));
  const bm7 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  const p7 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop7 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm7.data.bai.bai_id, tra_loi: p7.dap_an } });
  assert.equal(nop7.status, 200);
  assert.equal(nop7.data.giay_thuong, 0, 'Da kich tran 1200s nen bai le +0s');
  assert.equal(nop7.data.streak.chuoi_hien_tai, 7);
  assert.equal(nop7.data.streak.khien_bang, 2, 'Moc 7 ngay tang +1 Khien (1 -> 2)');
  assert.equal(nop7.data.streak_su_kien.phut_thuong_streak, 10);
  assert.equal(nop7.data.quy_choi_giay, 2100, '1500 + 600s (+10p moc 7 ngay) NGOAI tran 1200s!');

  // D) Kiem thuong moc 14 ngay (+15p = +900s NGOAI tran) & moc 30 ngay (+30p = +1800s NGOAI tran) qua API!
  env._caiDat.set('hoc_streak', JSON.stringify({
    ...streakMacDinh(),
    chuoi_hien_tai: 13,
    ky_luc_chuoi: 13,
    khien_bang: 1,
    ngay_hoc_cuoi: homTruoc,
    ngay_kiem_tra_cuoi: homTruoc,
    moc_da_thuong: [3, 7],
  }));
  const bm14 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  const p14 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop14 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm14.data.bai.bai_id, tra_loi: p14.dap_an } });
  assert.equal(nop14.data.streak.chuoi_hien_tai, 14);
  assert.equal(nop14.data.streak.khien_bang, 2);
  assert.equal(nop14.data.streak_su_kien.phut_thuong_streak, 15);
  assert.equal(nop14.data.quy_choi_giay, 3000, '2100 + 900s (+15p moc 14 ngay) NGOAI tran!');

  env._caiDat.set('hoc_streak', JSON.stringify({
    ...streakMacDinh(),
    chuoi_hien_tai: 29,
    ky_luc_chuoi: 29,
    khien_bang: 2,
    ngay_hoc_cuoi: homTruoc,
    ngay_kiem_tra_cuoi: homTruoc,
    moc_da_thuong: [3, 7, 14, 21, 28],
  }));
  const bm30 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  const p30 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop30 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm30.data.bai.bai_id, tra_loi: p30.dap_an } });
  assert.equal(nop30.data.streak.chuoi_hien_tai, 30);
  assert.equal(nop30.data.streak.bac_lua.ma, 'vang_ruc');
  assert.equal(nop30.data.streak_su_kien.phut_thuong_streak, 30);
  assert.equal(nop30.data.quy_choi_giay, 4800, '3000 + 1800s (+30p moc 30 ngay) NGOAI tran!');
});

test('Worker API: Game ren go phim Arcade (+thuong vong & +ky luc WPM) cong don vao tien do thap lua Streak', async () => {
  const env = taoEnvGia();
  const { maHoc } = await khoiTaoHoc(env);

  // Lam 2 bai le (+240s = 4p) => chua du 10p
  for (let i = 0; i < 2; i++) {
    const bm = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
    const ph = JSON.parse(env._caiDat.get('hoc_phien'));
    await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm.data.bai.bai_id, tra_loi: ph.dap_an } });
  }

  // Choi 1 van Go phim Chuan dat >=30 WPM & pha ky luc ca nhan lan dau => +120s vong + 300s ky luc = +420s => tong 660s >= 600s => THAP LUA!
  const gpBd = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'chuan' } });
  assert.equal(gpBd.status, 200);
  const gpSrv = JSON.parse(env._caiDat.get('gophim_hien_tai'));
  // Lui bat_dau_luc ve 40 giay truoc de WPM hop le (~35-55 WPM, khong bi nghi gian lan)
  gpSrv.bat_dau_luc = Date.now() - 40000;
  env._caiDat.set('gophim_hien_tai', JSON.stringify(gpSrv));

  const daGo = gpSrv.danh_sach.slice(0, 22).map((item, idx) => ({ idx, text: item.text, ms: 1600 }));
  const gpNop = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: gpSrv.gophim_id, da_go: daGo, phim_sai: 0 },
  });
  assert.equal(gpNop.status, 200);
  assert.equal(gpNop.data.nghi_gian_lan, false);
  assert.equal(gpNop.data.dat_muc_tieu, true);
  assert.equal(gpNop.data.lap_ky_luc, true);
  assert.equal(gpNop.data.streak.da_thap_lua_hom_nay, true);
  assert.equal(gpNop.data.streak.chuoi_hien_tai, 1);
  assert.ok(gpNop.data.streak_su_kien && gpNop.data.streak_su_kien.vua_thap_lua === true);
});

// ---------- 7. Worker API integration: Phu huynh khoi phuc chuoi, chinh chuoi, tang khien & bao ve phan quyen ----------

test('Worker API phu huynh: tong-quan co streak, khoi phuc chuoi dut, chinh chuoi, tang khien toi da 2 & chan 401 khong auth', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoHoc(env);

  // Khong cookie / dung maHoc goi API bo => 401
  const noAuth = await goi(env, '/api/hoc-bo/streak/tang-khien', { body: {} });
  assert.equal(noAuth.status, 401);
  const childAuth = await goi(env, '/api/hoc-bo/streak/khoi-phuc', { maHoc, body: { chuoi: 99 } });
  assert.equal(childAuth.status, 401);

  // Seed chuoi vua dut (5 ngay, het khien)
  const homNay = ngayVN(Date.now());
  const cach2 = congNgayISO(homNay, -2);
  env._caiDat.set('hoc_streak', JSON.stringify({
    ...streakMacDinh(),
    chuoi_hien_tai: 5,
    ky_luc_chuoi: 5,
    khien_bang: 0,
    ngay_hoc_cuoi: cach2,
    ngay_kiem_tra_cuoi: cach2,
    moc_da_thuong: [3],
  }));

  // Bo doc tong-quan => lazy reconcile tu dut chuoi ve 0, luu chuoi_truoc_khi_dut = 5!
  const tq1 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq1.status, 200);
  assert.equal(tq1.data.streak.chuoi_hien_tai, 0);
  assert.equal(tq1.data.streak.chuoi_truoc_khi_dut, 5);
  assert.equal(tq1.data.streak.khien_bang, 0);

  // Bo bam khoi phuc nhanh chuoi vua dut
  const kp = await goi(env, '/api/hoc-bo/streak/khoi-phuc', { cookie, body: { khoi_phuc_truoc_dut: true } });
  assert.equal(kp.status, 200);
  assert.equal(kp.data.streak.chuoi_hien_tai, 5);
  assert.equal(kp.data.streak.chuoi_truoc_khi_dut, 0);

  // Bo tang +1 Khien (0 -> 1 -> 2), lan thu 3 phai bao loi 400!
  const k1 = await goi(env, '/api/hoc-bo/streak/tang-khien', { cookie, body: {} });
  assert.equal(k1.status, 200);
  assert.equal(k1.data.streak.khien_bang, 1);

  const k2 = await goi(env, '/api/hoc-bo/streak/tang-khien', { cookie, body: {} });
  assert.equal(k2.status, 200);
  assert.equal(k2.data.streak.khien_bang, 2);

  const k3 = await goi(env, '/api/hoc-bo/streak/tang-khien', { cookie, body: {} });
  assert.equal(k3.status, 400);

  // Bo chinh chuoi cu the len 12 ngay
  const ch12 = await goi(env, '/api/hoc-bo/streak/khoi-phuc', { cookie, body: { chuoi: 12 } });
  assert.equal(ch12.status, 200);
  assert.equal(ch12.data.streak.chuoi_hien_tai, 12);
  assert.equal(ch12.data.streak.ky_luc_chuoi, 12);
});

// ---------- 8. UI hoc.html, index.html, demo.js: du thanh phan Streak, giu dai canh bao do & dung cu phap JS ----------

test('UI hoc.html, index.html va demo.js: du giao dien Streak, giu nguyen dai canh bao do cam dung AI & dung cu phap JS', () => {
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const idxHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  // Kiem tra cac phan tu Streak tren /hoc
  assert.ok(hocHtml.includes('id="theStreak"'));
  assert.ok(hocHtml.includes('id="stLichTuan"'));
  assert.ok(hocHtml.includes('id="stKhien"'));
  assert.ok(hocHtml.includes('id="stNhacToi"'));
  assert.ok(hocHtml.includes('id="stAnMung"'));
  assert.ok(hocHtml.includes('streakFanfare'));
  // Giu nguyen dai canh bao do cam dung AI o cuoi trang
  assert.ok(hocHtml.includes('Con không được sử dụng trợ giúp bên ngoài, bao gồm tất cả các model AI từ máy tính/điện thoại hay bất kỳ nguồn nào khác, nếu bị phát hiện sẽ phạt nặng'));

  // Kiem tra cac phan tu Streak tren dashboard /
  assert.ok(idxHtml.includes('id="hocStreakBox"'));
  assert.ok(idxHtml.includes('id="hocStLich7"'));
  assert.ok(idxHtml.includes('id="nutStKhoiPhucNhanh"'));
  assert.ok(idxHtml.includes('id="nutStChinhChuoi"'));
  assert.ok(idxHtml.includes('id="nutStTangKhien"'));
  assert.ok(idxHtml.includes('hoc-bo/streak/khoi-phuc'));
  assert.ok(idxHtml.includes('hoc-bo/streak/tang-khien'));

  // Kiem tra demo.js
  assert.ok(demoJs.includes('hoc-bo/streak/khoi-phuc'));
  assert.ok(demoJs.includes('hoc-bo/streak/tang-khien'));

  // Kiem tra cu phap toan bo <script> cua hoc.html, index.html va demo.js
  const checkScripts = (html, name) => {
    const matches = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(matches.length >= 1, `${name} phai co inline script`);
    for (let i = 0; i < matches.length; i++) {
      assert.doesNotThrow(() => new Function(matches[i][1]), `${name} script #${i} loi cu phap`);
    }
  };
  checkScripts(hocHtml, 'hoc.html');
  checkScripts(idxHtml, 'index.html');
  assert.doesNotThrow(() => new Function(demoJs), 'demo.js loi cu phap');
});

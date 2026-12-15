import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NGUONG_QUA_NHANH_GIAY,
  NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY,
  chamDapAn,
  laQuaNhanh,
} from '../src/toan7.js';
import {
  CHUYEN_DE_MO_RONG,
  TAI_LIEU_MO_RONG,
  demSoMauMoRong,
  sinhBaiMoRong,
} from '../src/mon_mo_rong.js';
import {
  MON_HOC,
  TAT_CA_CHUYEN_DE,
  CHUYEN_DE_TAT_CA_MAC_DINH,
  chuanHoaHocCauHinhTong,
  chonChuyenDeTheoMon,
  sinhBaiTap,
  chamBaiTap,
  tinhThuongBai,
  toiDaLuot,
} from '../src/hoc_tap.js';
import { coLoDapAn, giaiThichLoiSaiAI } from '../src/gia_su_ai.js';
import worker from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');

// ---------- Helper DB gia cho Worker API ----------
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
    AGENT_TOKEN: 'tok-agent-test-4mon',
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

async function goi(env, urlPath, { method = 'POST', body, cookie, token, maHoc } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers['cookie'] = cookie;
  if (token) headers['authorization'] = `Bearer ${token}`;
  if (maHoc) headers['x-ma-hoc'] = maHoc;
  const req = new Request('https://quanly.example.test' + urlPath, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, { waitUntil() {} });
  const data = await res.json();
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

function giaLapBatDau(env, giayTruoc) {
  const p = JSON.parse(env._caiDat.get('hoc_phien'));
  p.bat_dau_luc = Date.now() - giayTruoc * 1000;
  p.tao_luc = p.bat_dau_luc;
  env._caiDat.set('hoc_phien', JSON.stringify(p));
  return p;
}

// ---------- 1. Du 4 mon, 15 chuyen de, >= 90 mau mo rong, 100% co tai_lieu o ca 3 bac ----------

test('4 mon (15 chuyen de): sinh de hop le o CA 3 bac, 100% co tai_lieu day du, khong NaN/undefined', () => {
  assert.equal(MON_HOC.length, 5);
  assert.equal(TAT_CA_CHUYEN_DE.length, 18);
  assert.equal(CHUYEN_DE_MO_RONG.length, 6);
  assert.ok(demSoMauMoRong() >= 90, `can it nhat 90 mau 3 mon moi, hien co ${demSoMauMoRong()}`);

  const bacList = ['co_ban', 'van_dung', 'nang_cao'];
  for (const cd of TAT_CA_CHUYEN_DE) {
    for (const dk of bacList) {
      const dangGap = new Set();
      for (let i = 0; i < 12; i++) {
        const bai = sinhBaiTap({ chuyen_de: cd.ma, do_kho: dk, seed: 2000 + i * 53 + cd.ma.length * 17 + dk.length * 7 });
        assert.equal(bai.chuyen_de, cd.ma);
        assert.equal(bai.mon, cd.mon);
        assert.equal(bai.do_kho, dk, `${cd.ma}: phai ra dung bac ${dk}`);
        assert.ok(bai.de_bai && bai.de_bai.length >= 15, `${cd.ma}/${dk}: de_bai qua ngan`);
        assert.ok(bai.goi_y_1 && bai.goi_y_1.length >= 12, `${cd.ma}/${dk}: thieu goi_y_1`);
        assert.ok(bai.goi_y_2 && bai.goi_y_2.length >= 12, `${cd.ma}/${dk}: thieu goi_y_2`);
        assert.ok(bai.loi_giai && bai.loi_giai.length >= 15, `${cd.ma}/${dk}: thieu loi_giai`);

        // 100% bai PHAI co Bai hoc tham khao (tai_lieu) day du!
        assert.ok(bai.tai_lieu && typeof bai.tai_lieu === 'object', `${cd.ma}: thieu tai_lieu`);
        assert.ok(bai.tai_lieu.tieu_de && bai.tai_lieu.tieu_de.length >= 8, `${cd.ma}: thieu tai_lieu.tieu_de`);
        assert.ok(bai.tai_lieu.tom_tat && bai.tai_lieu.tom_tat.length >= 20, `${cd.ma}: thieu tai_lieu.tom_tat`);
        assert.ok(Array.isArray(bai.tai_lieu.diem_chinh) && bai.tai_lieu.diem_chinh.length >= 4, `${cd.ma}: tai_lieu.diem_chinh qua it`);
        assert.ok(bai.tai_lieu.vi_du && bai.tai_lieu.vi_du.length >= 20, `${cd.ma}: thieu tai_lieu.vi_du`);

        const gop = [
          bai.de_bai, bai.goi_y_1, bai.goi_y_2, bai.loi_giai, bai.dap_an, bai.dap_an_hien_thi,
          bai.tai_lieu.tieu_de, bai.tai_lieu.tom_tat, ...bai.tai_lieu.diem_chinh, bai.tai_lieu.vi_du,
          ...(bai.lua_chon || []).map((x) => x.noi_dung),
        ].join(' ');
        assert.ok(!/\bNaN\b|\bundefined\b|\bInfinity\b/.test(gop), `${cd.ma}/${dk} chua NaN/undefined/Infinity`);

        if (bai.kieu === 'trac_nghiem') {
          assert.equal(bai.lua_chon.length, 4, `${cd.ma}/${bai.dang_bai}: trac_nghiem phai co dung 4 lua chon`);
          assert.deepEqual(bai.lua_chon.map((x) => x.ma), ['A', 'B', 'C', 'D']);
          assert.match(bai.dap_an, /^[A-D]$/);
          // Khong co truong la_dung/dung tren lua_chon!
          for (const opt of bai.lua_chon) {
            assert.equal(opt.dung, undefined);
            assert.equal(opt.la_dung, undefined);
          }
          const kq = chamBaiTap(bai, bai.dap_an);
          assert.equal(kq.dung, true, `${cd.ma}/${bai.dang_bai}: dap_an khong khop chamBaiTap`);
        } else {
          const kq = chamBaiTap(bai, bai.dap_an);
          assert.equal(kq.dung, true, `${cd.ma}/${bai.dang_bai}: dap_an "${bai.dap_an}" khong khop chamBaiTap`);
        }
        dangGap.add(bai.dang_bai);
      }
      assert.ok(dangGap.size >= 2, `${cd.ma}/${dk}: can >= 2 mau khac nhau`);
    }
  }
});

// ---------- 2. Bo sinh dong + xao tron dap an trac nghiem + cham don vi linh hoat ----------

test('trac_nghiem xao tron vi tri dap an dung ngau nhien va chamDapAn chiu don vi gio/nam/vat ly/tai chinh', () => {
  const viTriDung = new Set();
  for (let s = 1; s <= 40; s++) {
    const b = sinhBaiMoRong({ chuyen_de: 'ls_the_gioi', dang_bai: 'lstg_que_huong_phuc_hung_cb', seed: s * 97 });
    viTriDung.add(b.dap_an);
  }
  assert.ok(viTriDung.size >= 3, `xao tron 40 lan phai ra nhieu chu cai khac nhau, hien co ${[...viTriDung]}`);

  // Bo sinh dong tao nhieu bien the de bai khac nhau
  const deMuiGio = new Set();
  const deTocDo = new Set();
  const deTaiChinh = new Set();
  for (let s = 1; s <= 25; s++) {
    deMuiGio.add(sinhBaiMoRong({ chuyen_de: 'xh_dia_ly', dang_bai: 'xh_mui_gio_cb', seed: s * 31 }).de_bai);
    deTocDo.add(sinhBaiMoRong({ chuyen_de: 'kh_vat_ly_hoa', dang_bai: 'kh_tinh_toc_do_cb', seed: s * 37 }).de_bai);
    deTaiChinh.add(sinhBaiMoRong({ chuyen_de: 'xh_doi_song', dang_bai: 'xh_lai_tiet_kiem_vd', seed: s * 41 }).de_bai);
  }
  assert.ok(deMuiGio.size >= 6, 'bo sinh mui gio phai tao nhieu bien the');
  assert.ok(deTocDo.size >= 6, 'bo sinh toc do phai tao nhieu bien the');
  assert.ok(deTaiChinh.size >= 6, 'bo sinh tai chinh phai tao nhieu bien the');

  // Don vi linh hoat
  assert.equal(chamDapAn('14 giờ', '14', 'gio').dung, true);
  assert.equal(chamDapAn('14h', '14', 'gio').dung, true);
  assert.equal(chamDapAn('14:00', '14', 'gio').dung, true);
  assert.equal(chamDapAn('năm 1010', '1010', 'nam').dung, true);
  assert.equal(chamDapAn('1010 năm', '1010', 'nam').dung, true);
  assert.equal(chamDapAn('72 km/h', '72', 'so').dung, true);
  assert.equal(chamDapAn('20 m/s', '20', 'so').dung, true);
  assert.equal(chamDapAn('300 người/km²', '300', 'so').dung, true);
  assert.equal(chamDapAn('23 amu', '23', 'so').dung, true);
});

// ---------- 3. Phan bo mon theo mon_bat & ty_le_toan + tuong thich nguoc cau hinh cu ----------

test('phan bo mon theo mon_bat & ty_le_toan va tuong thich nguoc cau hinh cu chua co mon_bat', () => {
  // Tuong thich nguoc: ban ghi KV cu chi co 5 chuyen de Toan, chua co mon_bat => tu bat 4 mon + 6 chuyen de moi!
  const banCu = {
    bat: true,
    chuyen_de: ['so_huu_ti', 'so_thuc', 'goc_song_song', 'tam_giac', 'thong_ke'],
    do_kho: 'tu_dong',
    tu_dong_do_kho: true,
    thuong_khong_goi_y: 120,
    thuong_goi_y_1: 60,
    thuong_goi_y_2: 30,
    tran_ngay_giay: 1200,
  };
  const rCu = chuanHoaHocCauHinhTong(banCu, banCu);
  assert.equal(rCu.loi, undefined);
  assert.deepEqual(rCu.cau_hinh.mon_bat, ['toan', 'lich_su', 'khoa_hoc', 'xa_hoi', 'tuoi_moi_lon']);
  assert.equal(rCu.cau_hinh.ty_le_toan, 50);
  assert.deepEqual(rCu.cau_hinh.chuyen_de, CHUYEN_DE_TAT_CA_MAC_DINH);

  // Chi bat Lich su => 100% Lich su
  const cfgChiLs = chuanHoaHocCauHinhTong({
    mon_bat: ['lich_su'],
    ty_le_toan: 50,
    chuyen_de: ['ls_viet_nam', 'ls_the_gioi'],
  }).cau_hinh;
  for (let i = 0; i < 40; i++) {
    const cd = chonChuyenDeTheoMon(cfgChiLs, null, { seed: 100 + i });
    assert.ok(cd === 'ls_viet_nam' || cd === 'ls_the_gioi', `chi bat Lich su nhung ra ${cd}`);
  }

  // Bat ca 4 mon voi ty_le_toan = 50% => sinh du ca 4 mon va Toan ~50%
  const cfg4Mon = chuanHoaHocCauHinhTong({
    mon_bat: ['toan', 'lich_su', 'khoa_hoc', 'xa_hoi'],
    ty_le_toan: 50,
    chuyen_de: CHUYEN_DE_TAT_CA_MAC_DINH,
  }).cau_hinh;
  const demMon = { toan: 0, lich_su: 0, khoa_hoc: 0, xa_hoi: 0 };
  for (let i = 0; i < 300; i++) {
    const cd = chonChuyenDeTheoMon(cfg4Mon, null, { seed: 500 + i * 13 });
    const info = TAT_CA_CHUYEN_DE.find((x) => x.ma === cd);
    demMon[info.mon]++;
  }
  assert.ok(demMon.toan >= 115 && demMon.toan <= 185, `Toan phai ~50% (150/300), thuc te ${demMon.toan}`);
  assert.ok(demMon.lich_su >= 25, `Lich su qua it: ${demMon.lich_su}`);
  assert.ok(demMon.khoa_hoc >= 25, `Khoa hoc qua it: ${demMon.khoa_hoc}`);
  assert.ok(demMon.xa_hoi >= 25, `Xa hoi qua it: ${demMon.xa_hoi}`);

  // ty_le_toan = 0% => 0 bai Toan, 100% mon mo rong
  const cfg0Toan = { ...cfg4Mon, ty_le_toan: 0 };
  for (let i = 0; i < 50; i++) {
    const cd = chonChuyenDeTheoMon(cfg0Toan, null, { seed: 900 + i });
    const info = TAT_CA_CHUYEN_DE.find((x) => x.ma === cd);
    assert.notEqual(info.mon, 'toan');
  }
});

// ---------- 4. Xem Bai hoc tham khao KHONG giam thuong + trac_nghiem chong F12 + luot 1/2 + phat 50% ----------

test('Worker API: tai_lieu mien phi 0% giam thuong, trac_nghiem chong F12, dung lan 1 (120s), sai lan 1 giam 50% (60s), sai lan 2 dong bai (0s)', async (t) => {
  // Co dinh hat giong: kh_sinh_vu_tru muc van_dung co ca mau nhap so, boc ngau nhien thi luc do luc xanh.
  let buoc = 5;
  t.mock.method(crypto, 'getRandomValues', (mang) => {
    for (let i = 0; i < mang.length; i++) {
      buoc = (Math.imul(buoc, 1664525) + 1013904223) >>> 0;
      mang[i] = buoc;
    }
    return mang;
  });
  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];

  await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 0, tran_phut: 0 } });
  const tq0 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const maHoc = tq0.data.cau_hinh.ma_hoc;
  assert.equal(tq0.data.danh_sach_mon.length, 5);
  assert.equal(tq0.data.danh_sach_chuyen_de.length, 18);

  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq0.data.cau_hinh, bat_buoc_khoa_lam_bai: false, bat_ai: false },
  });

  // 1) Lay bai Toan => co tai_lieu mien phi; xem tai_lieu va nop dung KHONG goi goi-y => an du 120s!
  const bmToan = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmToan.status, 200);
  assert.ok(bmToan.data.bai.tai_lieu && bmToan.data.bai.tai_lieu.tieu_de);
  assert.equal(bmToan.data.bai.muc_goi_y, 0);
  // Goi trang-thai (mo phong reload / doc tai_lieu) cung co tai_lieu va khong lo dap an
  const tt = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.ok(tt.data.bai_hien_tai.tai_lieu && tt.data.bai_hien_tai.tai_lieu.diem_chinh.length >= 4);
  assert.equal(tt.data.bai_hien_tai.dap_an, undefined);

  const pToan = JSON.parse(env._caiDat.get('hoc_phien'));
  const nopToan = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmToan.data.bai.bai_id, tra_loi: pToan.dap_an } });
  assert.equal(nopToan.status, 200);
  assert.equal(nopToan.data.dung, true);
  assert.equal(nopToan.data.giay_thuong, 120, 'xem Bai hoc tham khao KHONG duoc giam phut thuong!');
  assert.equal(nopToan.data.quy_choi_giay, 120);

  // 2) Lay bai trac_nghiem (kh_sinh_vu_tru - co_ban 100% la trac_nghiem): kiem chong F12 + dung ngay lan 1 (120s)
  const bmMc1 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'kh_sinh_vu_tru' } });
  assert.equal(bmMc1.status, 200);
  const b1 = bmMc1.data.bai;
  assert.equal(b1.kieu, 'trac_nghiem');
  assert.equal(b1.mon, 'khoa_hoc');
  assert.equal(b1.toi_da_luot, 2);
  assert.equal(b1.con_luot, 2);
  assert.equal(b1.lua_chon.length, 4);
  assert.ok(b1.tai_lieu && b1.tai_lieu.tieu_de);
  // CHONG F12 TUYET DOI:
  assert.equal(b1.dap_an, undefined);
  assert.equal(b1.dap_an_hien_thi, undefined);
  assert.equal(b1.dap_an_dung_ma, undefined);
  assert.equal(b1.loi_giai, undefined);
  assert.equal(b1.goi_y_1, undefined);
  for (const o of b1.lua_chon) {
    assert.deepEqual(Object.keys(o).sort(), ['ma', 'noi_dung']);
  }

  const pMc1 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nopMc1 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: b1.bai_id, tra_loi: pMc1.dap_an } });
  assert.equal(nopMc1.status, 200);
  assert.equal(nopMc1.data.dung, true);
  assert.equal(nopMc1.data.giay_thuong, 120);
  assert.equal(nopMc1.data.dap_an_dung_ma, pMc1.dap_an);
  assert.equal(nopMc1.data.quy_choi_giay, 240);

  // 3) Trac nghiem: sai lan 1 => giam 50% (con 60s), nhac doc tai lieu; bam trung dap an sai => hop_le:false; chon dung lan 2 => +60s!
  const bmMc2 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'kh_sinh_vu_tru' } });
  const pMc2 = JSON.parse(env._caiDat.get('hoc_phien'));
  const maSai1 = pMc2.lua_chon.find((o) => o.ma !== pMc2.dap_an).ma;

  const saiLan1 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmMc2.data.bai.bai_id, tra_loi: maSai1 } });
  assert.equal(saiLan1.status, 200);
  assert.equal(saiLan1.data.dung, false);
  assert.equal(saiLan1.data.het_luot, false);
  assert.equal(saiLan1.data.con_luot, 1);
  assert.equal(saiLan1.data.thuong_du_kien, 60);
  assert.equal(saiLan1.data.nhac_doc_bai_hoc, true);
  assert.deepEqual(saiLan1.data.lua_chon_sai_da_chon, [maSai1]);
  assert.equal(saiLan1.data.loi_giai, undefined);

  // Bam lai chinh dap an sai do => hop_le:false (khong mat luot)
  const bamTrung = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmMc2.data.bai.bai_id, tra_loi: maSai1 } });
  assert.equal(bamTrung.data.hop_le, false);
  assert.equal(bamTrung.data.con_luot, 1);

  // Chon dung lan 2 => an dung 60s (50% cua 120s)!
  const dungLan2 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmMc2.data.bai.bai_id, tra_loi: pMc2.dap_an } });
  assert.equal(dungLan2.data.dung, true);
  assert.equal(dungLan2.data.giay_thuong, 60);
  assert.equal(dungLan2.data.quy_choi_giay, 300);

  // 4) Trac nghiem: sai 2 lan => dong bai 0s + hien loi giai + dap_an_dung_ma!
  const bmMc3 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'kh_sinh_vu_tru' } });
  const pMc3 = JSON.parse(env._caiDat.get('hoc_phien'));
  const haiSai = pMc3.lua_chon.filter((o) => o.ma !== pMc3.dap_an).map((o) => o.ma);

  const l1 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmMc3.data.bai.bai_id, tra_loi: haiSai[0] } });
  assert.equal(l1.data.het_luot, false);
  const l2 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmMc3.data.bai.bai_id, tra_loi: haiSai[1] } });
  assert.equal(l2.data.dung, false);
  assert.equal(l2.data.het_luot, true);
  assert.equal(l2.data.con_luot, 0);
  assert.ok(l2.data.loi_giai && l2.data.dap_an_hien_thi);
  assert.equal(l2.data.dap_an_dung_ma, pMc3.dap_an);

  // Kiem cong thuc tinhThuongBai voi goi y + sai lan 1
  assert.equal(toiDaLuot({ kieu: 'trac_nghiem' }), 2);
  assert.equal(toiDaLuot({ kieu: 'nhap' }), 3);
  const cfgMau = { thuong_khong_goi_y: 120, thuong_goi_y_1: 60, thuong_goi_y_2: 30 };
  assert.equal(tinhThuongBai(cfgMau, { kieu: 'trac_nghiem', muc_goi_y: 0, so_lan_sai: 0 }), 120);
  assert.equal(tinhThuongBai(cfgMau, { kieu: 'trac_nghiem', muc_goi_y: 0, so_lan_sai: 1 }), 60);
  assert.equal(tinhThuongBai(cfgMau, { kieu: 'trac_nghiem', muc_goi_y: 1, so_lan_sai: 1 }), 30);
  assert.equal(tinhThuongBai(cfgMau, { kieu: 'trac_nghiem', muc_goi_y: 2, so_lan_sai: 1 }), 15);
});

// ---------- 5. Do toc do & tu tang/ha bac do kho tren 3 mon moi ----------

test('do toc do & tu nang/ha bac do kho hoat dong muot tren 3 mon moi (nguong rieng 4 bac cho trac_nghiem)', async () => {
  // Kiem tra nguong rieng trac_nghiem (15s/25s/40s/55s) vs nhap (25s/45s/75s/110s)
  assert.deepEqual(NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY, { co_ban: 15, van_dung: 25, nang_cao: 40, thu_thach: 55 });
  assert.deepEqual(NGUONG_QUA_NHANH_GIAY, { co_ban: 25, van_dung: 45, nang_cao: 75, thu_thach: 110 });
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 15, dung: true, goi_y: 0, kieu: 'trac_nghiem' }), true);
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 18, dung: true, goi_y: 0, kieu: 'trac_nghiem' }), false);
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 18, dung: true, goi_y: 0, kieu: 'nhap' }), true);

  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];
  const tq0 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const maHoc = tq0.data.cau_hinh.ma_hoc;
  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq0.data.cau_hinh, bat_buoc_khoa_lam_bai: false, bat_ai: false },
  });

  // Mac dinh khoi diem van_dung: lam 2 bai Lich su VN nhanh (15s, 18s) => tu nang len nang_cao!
  let last = null;
  for (const giay of [15, 18]) {
    const bm = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'ls_viet_nam' } });
    assert.equal(bm.data.bai.do_kho, 'van_dung');
    assert.equal(bm.data.bai.mon, 'lich_su');
    const p = giaLapBatDau(env, giay);
    const nop = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm.data.bai.bai_id, tra_loi: p.dap_an } });
    assert.equal(nop.data.dung, true);
    assert.equal(nop.data.qua_nhanh, true);
    last = nop.data;
  }
  assert.ok(last.thay_doi_cap && last.thay_doi_cap.huong === 'tang' && last.thay_doi_cap.len === 'nang_cao');

  // Bai tiep theo o ls_viet_nam PHAI la nang_cao!
  const bmNc = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'ls_viet_nam' } });
  assert.equal(bmNc.data.bai.do_kho, 'nang_cao');

  // Kiem /api/hoc-bo/tong-quan hien dung ten mon trong thong_ke_chuyen_de & lich_su_bai
  const tq1 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const stLs = tq1.data.thong_ke_chuyen_de.find((c) => c.ma === 'ls_viet_nam');
  assert.equal(stLs.mon, 'lich_su');
  assert.equal(stLs.ten_mon, 'Lịch sử');
  assert.equal(stLs.cap_hien_tai, 'nang_cao');
  assert.equal(tq1.data.lich_su_bai[0].mon, 'lich_su');
  assert.equal(tq1.data.lich_su_bai[0].ten_mon, 'Lịch sử');
});

// ---------- 6. Gia su AI cho 3 mon moi: chan lo dap an trac_nghiem ----------

test('gia_su_ai: ho tro 4 mon & chan lo dap an trac_nghiem (ca chu cai lan noi dung dap an dung)', async () => {
  const env = taoEnvGia();
  env.GEMINI_API_KEY = 'fake-key-test';
  const bai = {
    mon: 'lich_su',
    ten_mon: 'Lịch sử',
    kieu: 'trac_nghiem',
    chuyen_de: 'ls_the_gioi',
    ten_chuyen_de: 'Lịch sử Thế giới',
    de_bai: 'Quốc gia khởi phát Phục hưng?',
    lua_chon: [
      { ma: 'A', noi_dung: 'Na Uy' },
      { ma: 'B', noi_dung: 'Ý (Italy)' },
      { ma: 'C', noi_dung: 'Nga' },
      { ma: 'D', noi_dung: 'Anh' },
    ],
    dap_an: 'B',
    tai_lieu: TAI_LIEU_MO_RONG.ls_the_gioi,
  };

  assert.equal(coLoDapAn('Đáp án đúng là B nhé con!', bai), true);
  assert.equal(coLoDapAn('Phong trào này bắt đầu từ Ý (Italy) đấy!', bai), true);
  assert.equal(coLoDapAn('Na Uy ở Bắc Âu không phải trung tâm thương mại La Mã xưa; con mở Bài học tham khảo xem lại bán đảo Nam Âu nhé!', bai), false);

  const rLo = await giaiThichLoiSaiAI(env, 1, bai, 'A', Date.now(), {
    fetchImpl: async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Con hãy chọn đáp án B mới đúng nhé!' }] } }],
    }), { status: 200 }),
  });
  assert.equal(rLo.nguon, 'code');

  const rSach = await giaiThichLoiSaiAI(env, 1, bai, 'A', Date.now(), {
    fetchImpl: async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Na Uy nằm ở vùng Bắc Âu lạnh giá, không phải cái nôi của di sản Hy Lạp – La Mã cổ đại. Con mở lại Bài học tham khảo để xem vùng bán đảo Nam Âu nhé!' }] } }],
    }), { status: 200 }),
  });
  assert.equal(rSach.nguon, 'ai');
});

// ---------- 7. Kiem tra hoc.html (canh bao do nhap nhay nguyen van) & cu phap JS tat ca HTML ----------

test('hoc.html chua dung nguyen van dai canh bao do nhap nhay va toan bo <script> cua hoc.html / index.html / demo.js dung cu phap', () => {
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  const CANH_BAO_NGUYEN_VAN = 'Con không được sử dụng trợ giúp bên ngoài, bao gồm tất cả các model AI từ máy tính/điện thoại hay bất kỳ nguồn nào khác, nếu bị phát hiện sẽ phạt nặng';
  assert.ok(hocHtml.includes(CANH_BAO_NGUYEN_VAN), 'hoc.html PHAI chua dung nguyen van canh bao chong gian lan');
  assert.match(hocHtml, /@keyframes\s+canhBaoDo/, 'hoc.html phai co hieu ung nhap nhay @keyframes canhBaoDo');
  assert.match(hocHtml, /#dc2626/i, 'dai canh bao phai co nen do');
  assert.match(hocHtml, /color:\s*#ffffff/i, 'dai canh bao phai co chu trang');
  assert.match(hocHtml, /padding-bottom:\s*10\dpx/, 'body phai co padding-bottom tranh che nut nop bai');
  assert.ok(hocHtml.includes('0% giảm thưởng'), 'hoc.html phai hien ro nhan 0% giam thuong cho Bai hoc tham khao');

  assert.ok(indexHtml.includes('Bài tập đổi phút thưởng (Toán 7 &amp; Mở rộng)'), 'index.html phai doi tieu de sang 4 mon');
  assert.ok(indexHtml.includes('hocMonLuoi') && indexHtml.includes('hocTyLeToan'), 'index.html phai co chon 4 mon & ti le Toan');

  // Kiem tra cu phap tat ca <script> trong hoc.html, index.html va demo.js
  for (const [ten, html] of [['hoc.html', hocHtml], ['index.html', indexHtml]]) {
    const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(matches.length >= 1, `${ten} phai co the <script>`);
    for (let i = 0; i < matches.length; i++) {
      assert.doesNotThrow(() => new Function(matches[i][1]), `Loi cu phap JS trong ${ten} <script>#${i}`);
    }
  }
  assert.doesNotThrow(() => new Function(demoJs), 'Loi cu phap JS trong demo.js');
});

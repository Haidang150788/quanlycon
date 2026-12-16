import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CAP_DO_KHO,
  DO_KHO_SANG_CAP,
  NGUONG_QUA_NHANH_GIAY,
  NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY,
  HOC_CAU_HINH_MAC_DINH,
  chuanHoaHocCauHinh,
  chamDapAn,
  laQuaNhanh,
  capNhatMucDoChuyenDe,
  chonDoKhoChoBai,
} from '../src/toan7.js';
import {
  TAT_CA_CHUYEN_DE,
  HOC_CAU_HINH_TONG_MAC_DINH,
  chuanHoaHocCauHinhTong,
  sinhBaiTap,
  chamBaiTap,
  apDungNangBacCheoToanMon,
} from '../src/hoc_tap.js';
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
    AGENT_TOKEN: 'tok-agent-test-tt',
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

// ---------- 1. Sinh >= 25 bai bac thu_thach cho TAT CA 15/15 chuyen de cua 4 mon ----------

test('thu_thach: sinh >= 25 bai cho TAT CA 15/15 chuyen de (4 mon), dap an chuan, du tai_lieu/goi_y/loi_giai, SVG hop le', () => {
  assert.equal(TAT_CA_CHUYEN_DE.length, 18);
  assert.deepEqual(CAP_DO_KHO, { 1: 'co_ban', 2: 'van_dung', 3: 'nang_cao', 4: 'thu_thach' });
  assert.deepEqual(DO_KHO_SANG_CAP, { co_ban: 1, van_dung: 2, nang_cao: 3, thu_thach: 4 });

  const canSvg = new Set(['goc_song_song', 'tam_giac', 'thong_ke', 'hinh_khoi']);

  for (const cd of TAT_CA_CHUYEN_DE) {
    const dangGap = new Set();
    let demSvg = 0;
    let demNhap = 0;

    for (let i = 0; i < 25; i++) {
      const bai = sinhBaiTap({
        chuyen_de: cd.ma,
        do_kho: 'thu_thach',
        seed: 9000 + i * 79 + cd.ma.length * 29,
      });

      assert.equal(bai.chuyen_de, cd.ma);
      assert.equal(bai.mon, cd.mon);
      assert.equal(bai.do_kho, 'thu_thach', `${cd.ma}#${i}: phai sinh dung bac thu_thach`);
      assert.ok(bai.dang_bai && bai.dang_bai.length >= 6, `${cd.ma}#${i}: thieu dang_bai`);
      assert.ok(bai.de_bai && bai.de_bai.length >= 25, `${cd.ma}#${i}: de_bai qua ngan`);
      assert.ok(bai.goi_y_1 && bai.goi_y_1.length >= 15, `${cd.ma}#${i}: thieu goi_y_1`);
      assert.ok(bai.goi_y_2 && bai.goi_y_2.length >= 15, `${cd.ma}#${i}: thieu goi_y_2`);
      assert.ok(bai.loi_giai && bai.loi_giai.length >= 20, `${cd.ma}#${i}: thieu loi_giai`);
      assert.ok(bai.dap_an !== undefined && bai.dap_an !== null && String(bai.dap_an).trim() !== '');

      // Du Bai hoc tham khao mien phi
      assert.ok(bai.tai_lieu && bai.tai_lieu.tieu_de && bai.tai_lieu.tom_tat);
      assert.ok(Array.isArray(bai.tai_lieu.diem_chinh) && bai.tai_lieu.diem_chinh.length >= 5, `${cd.ma}: tai_lieu can phong phu cho thu_thach`);

      const gop = [
        bai.de_bai, bai.goi_y_1, bai.goi_y_2, bai.loi_giai, bai.dap_an, bai.dap_an_hien_thi,
        bai.svg || '', bai.tai_lieu.tieu_de, bai.tai_lieu.tom_tat, ...bai.tai_lieu.diem_chinh,
        ...(bai.lua_chon || []).map((x) => x.noi_dung),
      ].join(' ');
      assert.ok(!/\bNaN\b|\bundefined\b|\bInfinity\b/.test(gop), `${cd.ma}#${i} (${bai.dang_bai}): chua NaN/undefined/Infinity`);

      if (bai.kieu === 'trac_nghiem') {
        assert.equal(bai.lua_chon.length, 4);
        assert.deepEqual(bai.lua_chon.map((x) => x.ma), ['A', 'B', 'C', 'D']);
        assert.match(bai.dap_an, /^[A-D]$/);
        for (const opt of bai.lua_chon) {
          assert.equal(opt.dung, undefined);
          assert.equal(opt.la_dung, undefined);
        }
        assert.equal(chamBaiTap(bai, bai.dap_an).dung, true, `${cd.ma}/${bai.dang_bai}: trac_nghiem khong khop`);
      } else {
        demNhap++;
        assert.equal(chamBaiTap(bai, bai.dap_an).dung, true, `${cd.ma}/${bai.dang_bai}: dap_an "${bai.dap_an}" khong khop`);
      }

      if (bai.svg) {
        assert.ok(bai.svg.includes('<svg') && bai.svg.includes('</svg>'), `${cd.ma}#${i}: SVG khong hop le`);
        assert.ok(!/<script/i.test(bai.svg), `${cd.ma}#${i}: SVG cam chua script`);
        demSvg++;
      }
      dangGap.add(bai.dang_bai);
    }

    assert.ok(dangGap.size >= 2, `${cd.ma}: can it nhat 2 dang thu_thach khac nhau (hien chi co ${[...dangGap].join(', ')})`);
    if (canSvg.has(cd.ma)) {
      assert.equal(demSvg, 25, `${cd.ma}: tat ca bai thu_thach phai co SVG (${demSvg}/25)`);
    }
    // Chuyen de hoc thuat o bac thu_thach phai co bai tu tinh toan nhieu buoc (nhap).
    // Rieng Lich su thi nguoc lai: bai nhap so chi co the la hoi nam, nen khong duoc co.
    if (cd.mon === 'lich_su') {
      assert.equal(demNhap, 0, `${cd.ma}: bac thu_thach khong duoc bat tinh nam`);
    } else if (cd.mon !== 'tuoi_moi_lon') {
      assert.ok(demNhap >= 1, `${cd.ma}: bac thu_thach can co bai tu tinh toan (nhap)`);
    }
  }

  // Kiem chamDapAn voi cac don vi moi (°C, kcal, the ky, phut, m)
  assert.equal(chamDapAn('16 °C', '16', 'so').dung, true);
  assert.equal(chamDapAn('7,5°C', '7.5', 'so').dung, true);
  assert.equal(chamDapAn('576 kcal', '576', 'so').dung, true);
  assert.equal(chamDapAn('thế kỷ 15', '15', 'so').dung, true);
  assert.equal(chamDapAn('15 thế kỷ', '15', 'so').dung, true);
  assert.equal(chamDapAn('30 phút', '30', 'so').dung, true);
});

// ---------- 2. San do kho mac dinh = 'van_dung', khong bao gio ha duoi san ----------

test('san_do_kho = van_dung mac dinh: chuyen de moi sinh ngay van_dung, ban cu cap=1 nang len san, ha bac khong tut duoi san', () => {
  assert.equal(HOC_CAU_HINH_MAC_DINH.san_do_kho, 'van_dung');
  assert.equal(HOC_CAU_HINH_TONG_MAC_DINH.san_do_kho, 'van_dung');

  // Cau hinh cu chua co san_do_kho => tu mac dinh 'van_dung'
  const rCu = chuanHoaHocCauHinhTong({ do_kho: 'tu_dong' }, { do_kho: 'tu_dong' });
  assert.equal(rCu.loi, undefined);
  assert.equal(rCu.cau_hinh.san_do_kho, 'van_dung');

  // Tu choi san_do_kho khong hop le
  assert.ok(chuanHoaHocCauHinh({ san_do_kho: 'sieu_de' }).loi);
  assert.ok(chuanHoaHocCauHinhTong({ san_do_kho: 'sieu_kho' }).loi);

  // Chuyen de moi (chua co trong muc_do_chuyen_de) sinh ngay 'van_dung'
  const cfgMacDinh = HOC_CAU_HINH_TONG_MAC_DINH;
  assert.equal(chonDoKhoChoBai(cfgMacDinh, {}, 'so_thuc'), 'van_dung');
  // Chuyen de tu KV cu dang o cap 1 => tu nang len san 'van_dung'!
  assert.equal(chonDoKhoChoBai(cfgMacDinh, { so_thuc: { cap: 1 } }, 'so_thuc'), 'van_dung');
  // Neu dat san = 'nang_cao' => chuyen de cap 2 cung sinh ngay 'nang_cao'
  const cfgSanNc = { ...cfgMacDinh, san_do_kho: 'nang_cao' };
  assert.equal(chonDoKhoChoBai(cfgSanNc, { so_thuc: { cap: 2 } }, 'so_thuc'), 'nang_cao');

  // Ha bac KHONG BAO GIO tut duoi san_do_kho = 'van_dung'
  let md = { so_thuc: { cap: 2, gan_nhat: [] } };
  const t0 = 1_700_000_000_000;
  for (let i = 1; i <= 4; i++) {
    const r = capNhatMucDoChuyenDe(md, {
      chuyen_de: 'so_thuc', ten_chuyen_de: 'Số thực', do_kho: 'van_dung',
      thoi_gian_giay: 120, dung: false, goi_y: 2, luc: t0 + i * 1000,
    }, cfgMacDinh);
    md = r.muc_do_chuyen_de;
    assert.equal(r.thay_doi_cap, null, 'khong duoc ha duoi san_do_kho = van_dung');
    assert.equal(md.so_thuc.cap, 2);
  }

  // Tuong tu khi san_do_kho = 'nang_cao': sai 3/3 o nang_cao van giu cap 3!
  let mdNc = { tam_giac: { cap: 3, gan_nhat: [] } };
  for (let i = 1; i <= 3; i++) {
    const r = capNhatMucDoChuyenDe(mdNc, {
      chuyen_de: 'tam_giac', ten_chuyen_de: 'Tam giác', do_kho: 'nang_cao',
      thoi_gian_giay: 140, dung: false, goi_y: 2, luc: t0 + i * 1000,
    }, cfgSanNc);
    mdNc = r.muc_do_chuyen_de;
    assert.equal(r.thay_doi_cap, null);
    assert.equal(mdNc.tam_giac.cap, 3);
  }
});

// ---------- 3. Leo bac nhanh: 1 bai co_ban -> van_dung, 2 bai nhanh -> nang_cao -> thu_thach + Global Fast-Track ----------

test('leo bac nhanh 4 bac & Global Fast-Track (nang bac cheo toan mon sau 4 bai nhanh lien tiep)', () => {
  assert.deepEqual(NGUONG_QUA_NHANH_GIAY, { co_ban: 25, van_dung: 45, nang_cao: 75, thu_thach: 110 });
  assert.deepEqual(NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY, { co_ban: 15, van_dung: 25, nang_cao: 40, thu_thach: 55 });

  const t0 = 1_700_000_000_000;
  const cfgSanCb = { do_kho: 'tu_dong', san_do_kho: 'co_ban', tu_dong_do_kho: true };

  // a) O co_ban: 2 bai cham dung khong goi y => van len van_dung
  let s1 = {};
  let r = capNhatMucDoChuyenDe(s1, { chuyen_de: 'tam_giac', do_kho: 'co_ban', thoi_gian_giay: 40, dung: true, goi_y: 0, luc: t0 + 1000 }, cfgSanCb);
  s1 = r.muc_do_chuyen_de;
  assert.equal(s1.tam_giac.cap, 1);
  r = capNhatMucDoChuyenDe(s1, { chuyen_de: 'tam_giac', do_kho: 'co_ban', thoi_gian_giay: 42, dung: true, goi_y: 0, luc: t0 + 2000 }, cfgSanCb);
  s1 = r.muc_do_chuyen_de;
  assert.equal(s1.tam_giac.cap, 2);
  assert.equal(r.thay_doi_cap.len, 'van_dung');

  // b) O van_dung: 2 bai nhanh (<=45s) => nang_cao; o nang_cao: 2 bai nhanh (<=75s) => thu_thach
  const cfgVd = { do_kho: 'tu_dong', san_do_kho: 'van_dung', tu_dong_do_kho: true };
  let s2 = {};
  r = capNhatMucDoChuyenDe(s2, { chuyen_de: 'so_huu_ti', do_kho: 'van_dung', thoi_gian_giay: 30, dung: true, goi_y: 0, luc: t0 + 1000 }, cfgVd);
  s2 = r.muc_do_chuyen_de;
  assert.equal(s2.so_huu_ti.cap, 2);
  r = capNhatMucDoChuyenDe(s2, { chuyen_de: 'so_huu_ti', do_kho: 'van_dung', thoi_gian_giay: 44, dung: true, goi_y: 0, luc: t0 + 2000 }, cfgVd);
  s2 = r.muc_do_chuyen_de;
  assert.equal(s2.so_huu_ti.cap, 3);
  assert.equal(r.thay_doi_cap.len, 'nang_cao');

  r = capNhatMucDoChuyenDe(s2, { chuyen_de: 'so_huu_ti', do_kho: 'nang_cao', thoi_gian_giay: 60, dung: true, goi_y: 0, luc: t0 + 3000 }, cfgVd);
  s2 = r.muc_do_chuyen_de;
  assert.equal(s2.so_huu_ti.cap, 3);
  r = capNhatMucDoChuyenDe(s2, { chuyen_de: 'so_huu_ti', do_kho: 'nang_cao', thoi_gian_giay: 75, dung: true, goi_y: 0, luc: t0 + 4000 }, cfgVd);
  s2 = r.muc_do_chuyen_de;
  assert.equal(s2.so_huu_ti.cap, 4);
  assert.equal(r.thay_doi_cap.len, 'thu_thach');

  // c) Global Fast-Track: 4 bai gan nhat cung mon Toan o 4 chuyen de KHAC NHAU, 4/4 dung khong goi y va 3/4 qua nhanh
  const lichSu = [
    { luc: t0 + 4000, mon: 'toan', chuyen_de: 'tam_giac', dung: true, goi_y: 0, qua_nhanh: true },
    { luc: t0 + 3000, mon: 'toan', chuyen_de: 'goc_song_song', dung: true, goi_y: 0, qua_nhanh: false },
    { luc: t0 + 2000, mon: 'toan', chuyen_de: 'so_thuc', dung: true, goi_y: 0, qua_nhanh: true },
    { luc: t0 + 1000, mon: 'toan', chuyen_de: 'so_huu_ti', dung: true, goi_y: 0, qua_nhanh: true },
  ];
  const mdBanDau = {
    so_huu_ti: { cap: 4, gan_nhat: [] }, // da o thu_thach => giu nguyen 4
    ls_viet_nam: { cap: 2, gan_nhat: [] }, // mon khac => khong bi anh huong
  };
  const ft = apDungNangBacCheoToanMon(mdBanDau, lichSu, 'toan', cfgVd, t0 + 4000);
  assert.ok(ft.fast_track, 'phai kich hoat Global Fast-Track cho mon Toan');
  assert.equal(ft.fast_track.mon, 'toan');
  assert.equal(ft.fast_track.so_chuyen_de, 8, '8/9 chuyen de Toan (tru so_huu_ti da bac 4) phai len bac 3');
  assert.equal(ft.muc_do_chuyen_de.so_thuc.cap, 3);
  assert.equal(ft.muc_do_chuyen_de.goc_song_song.cap, 3);
  assert.equal(ft.muc_do_chuyen_de.tam_giac.cap, 3);
  assert.equal(ft.muc_do_chuyen_de.thong_ke.cap, 3);
  assert.equal(ft.muc_do_chuyen_de.so_huu_ti.cap, 4, 'khong duoc ha chuyen de da o thu_thach');
  assert.equal(ft.muc_do_chuyen_de.ls_viet_nam.cap, 2, 'khong duoc anh huong mon khac');

  // Goi lai ngay voi them 1 bai nhanh => khong tai kich hoat cho den khi co 4 bai moi
  const ft2 = apDungNangBacCheoToanMon(ft.muc_do_chuyen_de, [
    { luc: t0 + 5000, mon: 'toan', chuyen_de: 'thong_ke', dung: true, goi_y: 0, qua_nhanh: true },
    ...lichSu,
  ], 'toan', cfgVd, t0 + 5000);
  assert.equal(ft2.fast_track, null);
});

// ---------- 4. Worker API: Global Fast-Track end-to-end, POST /api/hoc-bo/dat-do-kho-tat-ca & chong F12 o thu_thach ----------

test('Worker API: dat-do-kho-tat-ca, Global Fast-Track qua HTTP va chong F12 lo dap an o bac thu_thach', async () => {
  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];

  const tq0 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq0.status, 200);
  const maHoc = tq0.data.cau_hinh.ma_hoc;
  assert.equal(tq0.data.cau_hinh.san_do_kho, 'van_dung');
  // Moi chuyen de moi phai hien thi cap_hien_tai = 'van_dung'
  for (const c of tq0.data.thong_ke_chuyen_de) {
    assert.equal(c.cap_hien_tai, 'van_dung', `${c.ma} phai khoi diem van_dung`);
  }

  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq0.data.cau_hinh, bat_buoc_khoa_lam_bai: false, bat_ai: false },
  });

  // 1) Lam 4 bai nhanh lien tiep o 4 chuyen de KHAC NHAU cua mon Toan => Global Fast-Track day toan bo mon Toan len nang_cao!
  let lastNop = null;
  for (const cd of ['so_huu_ti', 'so_thuc', 'goc_song_song', 'tam_giac']) {
    const bm = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: cd } });
    assert.equal(bm.status, 200);
    assert.equal(bm.data.bai.do_kho, 'van_dung');
    const p = giaLapBatDau(env, 20);
    const nop = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm.data.bai.bai_id, tra_loi: p.dap_an } });
    assert.equal(nop.status, 200);
    assert.equal(nop.data.dung, true);
    assert.equal(nop.data.qua_nhanh, true);
    lastNop = nop.data;
  }
  assert.ok(lastNop.fast_track, 'bai thu 4 phai kich hoat fast_track toan mon Toan');
  assert.equal(lastNop.fast_track.mon, 'toan');
  assert.equal(lastNop.fast_track.so_chuyen_de, 9);

  // Chuyen de thong_ke (chua lam bai nao!) gio cung phai sinh ngay nang_cao!
  const bmTk = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'thong_ke' } });
  assert.equal(bmTk.data.bai.do_kho, 'nang_cao');
  await goi(env, '/api/hoc/xem-loi-giai', { maHoc, body: { bai_id: bmTk.data.bai.bai_id } }); // ket thuc cau nay moi duoc lay cau khac

  // 2) Kiem tra quyen & validate cua POST /api/hoc-bo/dat-do-kho-tat-ca
  const unauth = await goi(env, '/api/hoc-bo/dat-do-kho-tat-ca', { body: { cap: 'nang_cao' } });
  assert.equal(unauth.status, 401);
  const badCap = await goi(env, '/api/hoc-bo/dat-do-kho-tat-ca', { cookie, body: { cap: 'co_ban' } });
  assert.equal(badCap.status, 400);

  // 3) Bo bam day tat ca 15 chuyen de len 'nang_cao'
  const dayNc = await goi(env, '/api/hoc-bo/dat-do-kho-tat-ca', { cookie, body: { cap: 'nang_cao' } });
  assert.equal(dayNc.status, 200);
  assert.equal(dayNc.data.cau_hinh.san_do_kho, 'nang_cao');
  for (const c of dayNc.data.thong_ke_chuyen_de) {
    assert.equal(c.cap_hien_tai, 'nang_cao', `${c.ma} phai len nang_cao`);
  }

  // 4) Bo bam day tat ca 15 chuyen de len 'thu_thach' (cap_nhat_san: false => giu nguyen san 'nang_cao')
  const dayTt = await goi(env, '/api/hoc-bo/dat-do-kho-tat-ca', { cookie, body: { cap: 'thu_thach', cap_nhat_san: false } });
  assert.equal(dayTt.status, 200);
  assert.equal(dayTt.data.cau_hinh.san_do_kho, 'nang_cao', 'cap_nhat_san: false phai giu nguyen san_do_kho');
  for (const c of dayTt.data.thong_ke_chuyen_de) {
    assert.equal(c.cap_hien_tai, 'thu_thach', `${c.ma} phai len thu_thach`);
  }

  // 5) Lay bai thu_thach o ca 4 mon -> kiem tra chong F12 tuyet doi (khong lo dap_an, loi_giai, goi_y)
  for (const cd of ['so_huu_ti', 'ls_viet_nam', 'kh_vat_ly_hoa', 'xh_dia_ly']) {
    const bm = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: cd } });
    assert.equal(bm.status, 200);
    const b = bm.data.bai;
    assert.equal(b.do_kho, 'thu_thach', `${cd} phai ra bai thu_thach`);
    assert.equal(b.dap_an, undefined);
    assert.equal(b.dap_an_hien_thi, undefined);
    assert.equal(b.dap_an_dung_ma, undefined);
    assert.equal(b.loi_giai, undefined);
    assert.equal(b.goi_y_1, undefined);
    assert.equal(b.goi_y_2, undefined);
    assert.ok(b.tai_lieu && b.tai_lieu.diem_chinh.length >= 5);
    if (b.lua_chon) {
      for (const o of b.lua_chon) assert.deepEqual(Object.keys(o).sort(), ['ma', 'noi_dung']);
    }
    await goi(env, '/api/hoc/xem-loi-giai', { maHoc, body: { bai_id: b.bai_id } }); // ket thuc cau nay moi duoc lay cau khac
  }
});

// ---------- 5. UI 4 bac + san_do_kho + 2 nut day nhanh + cu phap JS ----------

test('UI index.html, hoc.html, demo.js: du 4 bac (thu_thach), san_do_kho, 2 nut day nhanh va dung cu phap JS', () => {
  const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  assert.ok(indexHtml.includes('hocSanDoKho'), 'index.html phai co o chon san do kho');
  assert.ok(indexHtml.includes('nutHocDayNangCao'), 'index.html phai co nut day len Nang cao');
  assert.ok(indexHtml.includes('nutHocDayThuThach'), 'index.html phai co nut day len Thu thach');
  assert.ok(indexHtml.includes('hoc-bo/dat-do-kho-tat-ca'), 'index.html phai goi endpoint dat-do-kho-tat-ca');
  assert.ok(indexHtml.includes('🏆 Thử thách'), 'index.html phai hien huy hieu Thu thach');

  assert.ok(hocHtml.includes('.tag.tt'), 'hoc.html phai co style huy hieu .tag.tt');
  assert.ok(hocHtml.includes('.level-banner.tt'), 'hoc.html phai co style chuc mung len bac Thu thach');
  assert.ok(hocHtml.includes('🏆 Thử thách'), 'hoc.html phai hien huy hieu Thu thach');

  assert.ok(demoJs.includes('hoc-bo/dat-do-kho-tat-ca'), 'demo.js phai ho tro hoc-bo/dat-do-kho-tat-ca');
  assert.ok(demoJs.includes('thu_thach'), 'demo.js phai co mau bac thu_thach');

  for (const [ten, html] of [['index.html', indexHtml], ['hoc.html', hocHtml]]) {
    const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(matches.length >= 1);
    for (let i = 0; i < matches.length; i++) {
      assert.doesNotThrow(() => new Function(matches[i][1]), `Loi cu phap JS trong ${ten} <script>#${i}`);
    }
  }
  assert.doesNotThrow(() => new Function(demoJs), 'Loi cu phap JS trong demo.js');
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chamDapAn } from '../src/toan7.js';
import { TAT_CA_CHUYEN_DE, sinhBaiTap, HOC_CAU_HINH_TONG_MAC_DINH } from '../src/hoc_tap.js';
import {
  GOI_DAU_TRUONG,
  TONG_CAU_GOI,
  THOI_GIAN_GOI_GIAY,
  TOI_DA_SAO,
  chuyenSangTracNghiem,
  tinhDiemCauGoi,
  capNhatCapGoi20,
  sinhCauChoGoi,
  goiChoCon,
} from '../src/dau_truong.js';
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
    AGENT_TOKEN: 'tok-agent-dt-test',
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
  const data = await res.json();
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

async function khoiTaoBoVaCon(env, { batKhoa = true, chiONha = false, tranNgayGiay = 1200 } = {}) {
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: env.PIN } });
  const cookie = dn.setCookie.split(';')[0];

  // Bat quy_choi voi 300s san co de kiem tra khong tru am quy cu
  await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 0, tran_phut: 0 } });
  await goi(env, '/api/quy-choi/dieu-chinh', { cookie, body: { dat_phut: 5 } });

  const tq0 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const maHoc = tq0.data.cau_hinh.ma_hoc;
  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: {
      ...tq0.data.cau_hinh,
      bat: true,
      bat_buoc_khoa_lam_bai: batKhoa,
      chi_hoc_o_nha: chiONha,
      wifi_cho_phep: chiONha ? ['WifiNha'] : [],
      tran_ngay_giay: tranNgayGiay,
    },
  });

  if (batKhoa) {
    // Bat che do lam bai va xac nhan khoa tu may con
    if (chiONha) {
      await goi(env, '/api/may/hoi', {
        token: env.AGENT_TOKEN,
        ip: '203.0.113.10',
        body: { ten: 'MayTest', phien_ban: '1.8.6', wifi_ssid: 'WifiNha', gateway_mac: 'aa:bb:cc:11:22:33' },
      });
    }
    const rBd = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, ip: chiONha ? '203.0.113.10' : undefined, body: {} });
    assert.equal(rBd.status, 200);
    await goi(env, '/api/may/hoi', {
      token: env.AGENT_TOKEN,
      ip: chiONha ? '203.0.113.10' : undefined,
      body: {
        ten: 'MayTest',
        phien_ban: '1.8.6',
        da_khoa_lam_bai: true,
        lam_bai_bat_luc: rBd.data.che_do_lam_bai.bat_luc,
        wifi_ssid: chiONha ? 'WifiNha' : '',
        gateway_mac: chiONha ? 'aa:bb:cc:11:22:33' : '',
      },
    });
  }

  return { cookie, maHoc };
}

// ---------- 1. Fuzz-test chuyenSangTracNghiem tren ca 4 mon / 15 chuyen de x 4 bac x 3 muc siet nhieu ----------
test('chuyenSangTracNghiem: fuzz-test 900+ cau (ca phan so, so am, goc, tap_so |x|, nam, gio, %) luon du 4 lua chon doc nhat & dung 1 dap an', () => {
  assert.equal(GOI_DAU_TRUONG.goi_10.thuong_cau_giay, 30);
  assert.equal(GOI_DAU_TRUONG.goi_15.thuong_cau_giay, 45);
  assert.equal(GOI_DAU_TRUONG.goi_20.thuong_cau_giay, 60);
  assert.equal(TONG_CAU_GOI, 20);
  assert.equal(THOI_GIAN_GOI_GIAY, 600);
  assert.equal(TOI_DA_SAO, 2);

  let tongKiem = 0;
  let coPhanSo = 0;
  let coTapSo = 0;
  let coGoc = 0;
  let coAm = 0;

  for (const cd of TAT_CA_CHUYEN_DE) {
    for (const dk of ['co_ban', 'van_dung', 'nang_cao', 'thu_thach']) {
      for (let i = 0; i < 6; i++) {
        const bai = sinhBaiTap({ chuyen_de: cd.ma, do_kho: dk, seed: `dt_${cd.ma}_${dk}_${i}` });
        if (String(bai.dap_an).includes('/')) coPhanSo++;
        if (bai.kieu_dap_an === 'tap_so') coTapSo++;
        if (bai.kieu_dap_an === 'goc') coGoc++;
        if (String(bai.dap_an).startsWith('-')) coAm++;

        for (const siet of [1, 2, 3]) {
          const tn = chuyenSangTracNghiem(bai, siet);
          assert.equal(tn.lua_chon.length, 4, `${cd.ma}/${dk}: phai co 4 lua chon`);
          assert.deepEqual(tn.lua_chon.map((o) => o.id), ['A', 'B', 'C', 'D']);
          assert.ok(['A', 'B', 'C', 'D'].includes(tn.dap_an_dung_id));

          const normSet = new Set(tn.lua_chon.map((o) => o.text.trim().toLowerCase().replace(/\s+/g, ' ')));
          assert.equal(normSet.size, 4, `${cd.ma}/${dk}: 4 lua chon bi trung: ${JSON.stringify(tn.lua_chon)}`);
          for (const opt of tn.lua_chon) {
            assert.ok(opt.text.length > 0 && !/NaN|undefined|Infinity/i.test(opt.text), `Option loi: ${opt.text}`);
          }

          if (bai.kieu === 'nhap') {
            const khop = tn.lua_chon.filter((o) => chamDapAn(o.text, bai.dap_an, bai.kieu_dap_an).dung);
            assert.equal(khop.length, 1, `${cd.ma}/${dk}/${bai.dang_bai}: phai co DUNG 1 dap an khop chamDapAn, thay ${khop.length} (${JSON.stringify(tn.lua_chon)})`);
            assert.equal(khop[0].id, tn.dap_an_dung_id);
          }
          tongKiem++;
        }
      }
    }
  }
  assert.ok(tongKiem >= 900);
  assert.ok(coPhanSo > 0 && coTapSo > 0 && coGoc > 0 && coAm > 0, 'Fuzz phai phu du phan so, tap_so, goc va so am');

  // Kiem tra sinhCauChoGoi cho ca 3 goi + cap_goi_20 Lv.3
  const c20 = sinhCauChoGoi({ cfg: HOC_CAU_HINH_TONG_MAC_DINH, loai_goi: 'goi_20', cap_goi_20: 3, seed: 'c20_test' });
  assert.equal(c20.do_kho, 'thu_thach');
  assert.equal(c20.do_siet_nhieu, 3);
  assert.equal(c20.lua_chon.length, 4);
});

// ---------- 2. Logic tinh diem, kep >= 0s & tu dong nang/ha cap_goi_20 ----------
test('tinhDiemCauGoi & capNhatCapGoi20: dung luat 3 goi (30/45/60s), sao x2/-1, kep >= 0s, tu nang/ha cap_goi_20', () => {
  // Goi 10p (+30s / sao +60s / -30s)
  assert.deepEqual(tinhDiemCauGoi({ dung: true, co_sao: false, thuong_cau_giay: 30, diem_hien_tai: 0 }), { delta_giay: 30, diem_giay: 30 });
  assert.deepEqual(tinhDiemCauGoi({ dung: true, co_sao: true, thuong_cau_giay: 30, diem_hien_tai: 30 }), { delta_giay: 60, diem_giay: 90 });
  assert.deepEqual(tinhDiemCauGoi({ dung: false, co_sao: true, thuong_cau_giay: 30, diem_hien_tai: 10 }), { delta_giay: -30, diem_giay: 0 });
  // Goi 15p (+45s / sao +90s / -45s)
  assert.deepEqual(tinhDiemCauGoi({ dung: true, co_sao: true, thuong_cau_giay: 45, diem_hien_tai: 45 }), { delta_giay: 90, diem_giay: 135 });
  assert.deepEqual(tinhDiemCauGoi({ dung: false, co_sao: true, thuong_cau_giay: 45, diem_hien_tai: 0 }), { delta_giay: -45, diem_giay: 0 });
  // Goi 20p (+60s / sao +120s / -60s)
  assert.deepEqual(tinhDiemCauGoi({ dung: true, co_sao: true, thuong_cau_giay: 60, diem_hien_tai: 60 }), { delta_giay: 120, diem_giay: 180 });
  assert.deepEqual(tinhDiemCauGoi({ dung: false, co_sao: false, thuong_cau_giay: 60, diem_hien_tai: 180 }), { delta_giay: 0, diem_giay: 180 });

  // Tu nang cap_goi_20: 20/20 -> Lv.2
  let td = { cap_goi_20: 1, ly_do_cap_goi_20: '', so_goi_20_thap_lien_tiep: 0, lich_su_goi: [] };
  let r = capNhatCapGoi20(td, { loai_goi: 'goi_20', so_dung: 20, tong_cau: 20, tong_thoi_gian_giay: 420 }, 1000);
  assert.equal(r.tien_do.cap_goi_20, 2);
  assert.equal(r.thay_doi_cap_goi_20.huong, 'tang');
  assert.match(r.tien_do.ly_do_cap_goi_20, /Lv\.2.*20\/20/);

  // 18/20 trong <= 5 phut (290s <= 300s) -> Lv.3
  r = capNhatCapGoi20(r.tien_do, { loai_goi: 'goi_20', so_dung: 18, tong_cau: 20, tong_thoi_gian_giay: 290 }, 2000);
  assert.equal(r.tien_do.cap_goi_20, 3);
  assert.equal(r.thay_doi_cap_goi_20.huong, 'tang');

  // 18/20 nhung > 5 phut (360s) -> giu nguyen Lv.3
  r = capNhatCapGoi20(r.tien_do, { loai_goi: 'goi_20', so_dung: 18, tong_cau: 20, tong_thoi_gian_giay: 360 }, 3000);
  assert.equal(r.tien_do.cap_goi_20, 3);
  assert.equal(r.thay_doi_cap_goi_20, null);

  // < 10/20 lan 1 -> chua ha, dem = 1
  r = capNhatCapGoi20(r.tien_do, { loai_goi: 'goi_20', so_dung: 8, tong_cau: 20, tong_thoi_gian_giay: 500 }, 4000);
  assert.equal(r.tien_do.cap_goi_20, 3);
  assert.equal(r.tien_do.so_goi_20_thap_lien_tiep, 1);

  // < 10/20 lan 2 lien tiep -> ha xuong Lv.2 va reset dem
  r = capNhatCapGoi20(r.tien_do, { loai_goi: 'goi_20', so_dung: 9, tong_cau: 20, tong_thoi_gian_giay: 500 }, 5000);
  assert.equal(r.tien_do.cap_goi_20, 2);
  assert.equal(r.tien_do.so_goi_20_thap_lien_tiep, 0);
  assert.equal(r.thay_doi_cap_goi_20.huong, 'giam');

  // Goi 10p/15p khong anh huong cap_goi_20
  r = capNhatCapGoi20(r.tien_do, { loai_goi: 'goi_15', so_dung: 20, tong_cau: 20, tong_thoi_gian_giay: 100 }, 6000);
  assert.equal(r.tien_do.cap_goi_20, 2);
  assert.equal(r.thay_doi_cap_goi_20, null);
});

// ---------- 3. Luong chong gian lan Ngoi sao hi vong, F12 & F5 reload ----------
test('Worker API: chong xem de truoc khi dat sao, khong lo dap an (F12), chan qua 2 sao, F5 phuc hoi dung trang thai', async () => {
  const env = taoEnvGia();
  const { maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true });

  // Bat dau goi 15p -> chua co de bai!
  const bd = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_15' } });
  assert.equal(bd.status, 200);
  const goiId = bd.data.goi.goi_id;
  assert.equal(bd.data.goi.trang_thai_cau, 'cho_dat_sao');
  assert.equal(bd.data.goi.cau_hien_tai, null);
  assert.equal(bd.data.goi.sao_con_lai, 2);
  assert.equal(bd.data.goi.thuong_cau_giay, 45);
  assert.ok(!JSON.stringify(bd.data).includes('dap_an_dung_id'));

  // Khong cho goi /bat-dau lan 2 de reset dong ho khi dang co goi chua xong
  const bd2 = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_10' } });
  assert.equal(bd2.status, 409);

  // Mo cau 1 voi dat_sao = true
  const mo1 = await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: true } });
  assert.equal(mo1.status, 200);
  assert.equal(mo1.data.co_sao, true);
  assert.equal(mo1.data.sao_con_lai, 1);
  assert.equal(mo1.data.cau.lua_chon.length, 4);
  // CHONG F12: tuyet doi khong lo dap an / loi giai
  assert.equal(mo1.data.cau.dap_an_dung_id, undefined);
  assert.equal(mo1.data.cau.dap_an_hien_thi, undefined);
  assert.equal(mo1.data.cau.loi_giai, undefined);
  assert.ok(!JSON.stringify(mo1.data).includes('dap_an_dung_id'));

  // Khong cho goi /mo-cau lan nua de doi cau khi da mo cau 1
  const mo1Lai = await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: false } });
  assert.equal(mo1Lai.status, 409);

  // F5 reload -> /api/hoc/trang-thai phuc hoi dung cau 1 nhung VAN khong lo dap an
  const tt = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(tt.status, 200);
  assert.equal(tt.data.goi_hien_tai.goi_id, goiId);
  assert.equal(tt.data.goi_hien_tai.cau_so, 1);
  assert.equal(tt.data.goi_hien_tai.trang_thai_cau, 'dang_tra_loi');
  assert.equal(tt.data.goi_hien_tai.cau_hien_tai.co_sao, true);
  assert.equal(tt.data.goi_hien_tai.cau_hien_tai.dap_an_dung_id, undefined);
  assert.ok(!JSON.stringify(tt.data).includes('dap_an_dung_id'));

  // Tra loi SAI cau 1 co sao -> -45s nhung kep >= 0s (khong tru am!)
  const sv1 = JSON.parse(env._caiDat.get('goi_hien_tai'));
  const saiId = ['A', 'B', 'C', 'D'].find((id) => id !== sv1.cau_hien_tai.dap_an_dung_id);
  const tl1 = await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiId, lua_chon_id: saiId } });
  assert.equal(tl1.status, 200);
  assert.equal(tl1.data.dung, false);
  assert.equal(tl1.data.delta_giay, -45);
  assert.equal(tl1.data.diem_giay, 0);
  assert.equal(tl1.data.goi.cau_so, 2);

  // Mo cau 2 voi sao thu 2 -> tra loi DUNG -> +90s
  const mo2 = await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: true } });
  assert.equal(mo2.status, 200);
  assert.equal(mo2.data.sao_con_lai, 0);
  const sv2 = JSON.parse(env._caiDat.get('goi_hien_tai'));
  const tl2 = await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiId, lua_chon_id: sv2.cau_hien_tai.dap_an_dung_id } });
  assert.equal(tl2.status, 200);
  assert.equal(tl2.data.dung, true);
  assert.equal(tl2.data.delta_giay, 90);
  assert.equal(tl2.data.diem_giay, 90);

  // Cau 3 co tinh dat sao lan 3 -> bi chan 400!
  const mo3Sao = await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: true } });
  assert.equal(mo3Sao.status, 400);

  // Tra loi dung them 9 cau thuong (9 x 45s) cho du 10/20 cau dung -> du dieu kien thuong
  for (let i = 0; i < 9; i++) {
    await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: false } });
    const s = JSON.parse(env._caiDat.get('goi_hien_tai'));
    await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiId, lua_chon_id: s.cau_hien_tai.dap_an_dung_id } });
  }

  // Nop som -> cong dung 90 + 405 = 495s vao quy_choi (tu 300s len 795s)
  const kt = await goi(env, '/api/hoc/goi/ket-thuc', { maHoc, body: { goi_id: goiId } });
  assert.equal(kt.status, 200);
  assert.equal(kt.data.tong_ket.giay_cong, 495);
  assert.equal(kt.data.quy_choi_giay, 795);

  // Chong double-claim: goi /ket-thuc lan 2 -> 409!
  const kt2 = await goi(env, '/api/hoc/goi/ket-thuc', { maHoc, body: { goi_id: goiId } });
  assert.equal(kt2.status, 409);
});

// ---------- 4. Het gio 10 phut & thoat che do lam bai giua chung ----------
test('Worker API: het gio 10 phut (cau dang mo co sao bi tru) va thoat phien / bat dau choi tu chot goi', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true });

  // Kich ban A: het gio khi dang mo cau 2 co sao (cau 1 da dung +60s)
  const bd = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_20' } });
  const goiId = bd.data.goi.goi_id;
  await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: false } });
  const sv1 = JSON.parse(env._caiDat.get('goi_hien_tai'));
  await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiId, lua_chon_id: sv1.cau_hien_tai.dap_an_dung_id } });
  await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: true } });

  // Tua het_gio_luc ve qua khu 5 giay
  const sv2 = JSON.parse(env._caiDat.get('goi_hien_tai'));
  sv2.het_gio_luc = Date.now() - 5000;
  env._caiDat.set('goi_hien_tai', JSON.stringify(sv2));

  // Goi /tra-loi sau khi het gio -> tu chot, cau dang mo co sao bi tru -60s => 60 - 60 = 0s, quy cu 300s giu nguyen!
  const tlTre = await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiId, lua_chon_id: sv2.cau_hien_tai.dap_an_dung_id } });
  assert.equal(tlTre.status, 200);
  assert.equal(tlTre.data.het_gio, true);
  assert.equal(tlTre.data.tong_ket.mat_sao_dang_mo, true);
  assert.equal(tlTre.data.tong_ket.sao_thua, 1);
  assert.equal(tlTre.data.tong_ket.diem_giay, 0);
  assert.equal(tlTre.data.tong_ket.giay_cong, 0);
  assert.equal(tlTre.data.tong_ket.quy_choi_giay, 300);

  // Kich ban B: con dang mo cau 11 co sao (da co 300s tu 10 cau dung goi_10) -> bam Thoat che do lam bai -> tu chot va tru -30s => con +270s!
  const bdB = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_10' } });
  const goiIdB = bdB.data.goi.goi_id;
  for (let i = 0; i < 10; i++) {
    await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiIdB, dat_sao: false } });
    const s = JSON.parse(env._caiDat.get('goi_hien_tai'));
    await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiIdB, lua_chon_id: s.cau_hien_tai.dap_an_dung_id } });
  }
  await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiIdB, dat_sao: true } });

  const thoat = await goi(env, '/api/hoc/ket-thuc-phien', { maHoc, body: {} });
  assert.equal(thoat.status, 200);
  assert.equal(thoat.data.da_chot_goi, true);
  assert.equal(thoat.data.goi_vua_chot.mat_sao_dang_mo, true);
  assert.equal(thoat.data.goi_vua_chot.diem_giay, 270); // 300 - 30 = 270s
  assert.equal(thoat.data.goi_vua_chot.giay_cong, 270);
  assert.equal(thoat.data.goi_vua_chot.quy_choi_giay, 570);
  assert.equal(env._caiDat.get('goi_hien_tai'), undefined);

  // Kich ban C: Bo bam Bat dau choi khi con dang thi goi do -> tu chot goi
  const rBd = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, body: {} });
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { ten: 'MayTest', phien_ban: '1.8.6', da_khoa_lam_bai: true, lam_bai_bat_luc: rBd.data.che_do_lam_bai.bat_luc },
  });
  const bdC = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_10' } });
  await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: bdC.data.goi.goi_id, dat_sao: false } });
  const sC = JSON.parse(env._caiDat.get('goi_hien_tai'));
  await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: bdC.data.goi.goi_id, lua_chon_id: sC.cau_hien_tai.dap_an_dung_id } });
  const batChoi = await goi(env, '/api/quy-choi/bat-dau', { cookie, body: {} });
  assert.equal(batChoi.status, 200);
  assert.equal(env._caiDat.get('goi_hien_tai'), undefined);
});

// ---------- 5. Hoan thanh du 20 cau Goi 20p -> kep tran ngay 1200s, tu nang Lv.1 -> Lv.2, bo dat lai Lv.1 ----------
test('Worker API: hoan thanh 20/20 Goi 20p -> kep tran ngay 1200s, tu nang Lv.2, hien trong tong-quan va bo dat lai Lv.1', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: false, tranNgayGiay: 1200 });

  const bd = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_20' } });
  assert.equal(bd.status, 200);
  const goiId = bd.data.goi.goi_id;
  assert.equal(bd.data.goi.cap_goi_20, 1);

  let kqCuoi = null;
  for (let i = 1; i <= 20; i++) {
    const datSao = i <= 2; // dat du 2 sao cho cau 1 va cau 2
    const mo = await goi(env, '/api/hoc/goi/mo-cau', { maHoc, body: { goi_id: goiId, dat_sao: datSao } });
    assert.equal(mo.status, 200);
    const sv = JSON.parse(env._caiDat.get('goi_hien_tai'));
    const tl = await goi(env, '/api/hoc/goi/tra-loi', { maHoc, body: { goi_id: goiId, lua_chon_id: sv.cau_hien_tai.dap_an_dung_id } });
    assert.equal(tl.status, 200);
    kqCuoi = tl.data;
  }

  // 18 cau thuong x 60s + 2 cau sao x 120s = 1320s -> kep tran ngay 1200s!
  assert.equal(kqCuoi.da_ket_thuc, true);
  assert.equal(kqCuoi.tong_ket.so_dung, 20);
  assert.equal(kqCuoi.tong_ket.sao_thang, 2);
  assert.equal(kqCuoi.tong_ket.diem_giay, 1320);
  assert.equal(kqCuoi.tong_ket.giay_cong, 1200);
  assert.equal(kqCuoi.tong_ket.cham_tran, true);
  assert.equal(kqCuoi.quy_choi_giay, 1500); // 300s cu + 1200s moi
  assert.equal(kqCuoi.tong_ket.cap_goi_20_moi, 2);
  assert.equal(kqCuoi.tong_ket.thay_doi_cap_goi_20.huong, 'tang');

  // Kiem tra GET /api/hoc-bo/tong-quan co cap_goi_20 = 2 & lich_su_goi
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq.status, 200);
  assert.equal(tq.data.cap_goi_20, 2);
  assert.match(tq.data.ly_do_cap_goi_20, /Lv\.2/);
  assert.equal(tq.data.lich_su_goi.length, 1);
  assert.equal(tq.data.lich_su_goi[0].so_dung, 20);
  assert.equal(tq.data.lich_su_goi[0].giay_cong, 1200);

  // Bo bam Dat lai Lv.1
  const rs = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq.data.cau_hinh, dat_lai_cap_goi_20: true },
  });
  assert.equal(rs.status, 200);
  assert.equal(rs.data.cap_goi_20, 1);
  assert.match(rs.data.ly_do_cap_goi_20, /Lv\.1/);
});

// ---------- 6. Bao ve tich hop: chan dang_choi, ngoai Wi-Fi nha, chua khoa web, sai ma hoc ----------
test('Worker API bao ve Dau truong: chan khi dang_choi (409), ngoai Wi-Fi nha (403), chua khoa web (403/423), sai ma (401)', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: false, chiONha: true });

  // Sai ma hoc -> 401
  const r401 = await goi(env, '/api/hoc/goi/bat-dau', { maHoc: 'ZZZZZZ', body: { goi: 'goi_10' } });
  assert.equal(r401.status, 401);

  // Ngoai Wi-Fi nha (IP 4G khac) -> 403
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    ip: '203.0.113.10',
    body: { ten: 'MayTest', phien_ban: '1.8.6', wifi_ssid: 'WifiNha', gateway_mac: 'aa:bb:cc:11:22:33' },
  });
  const rNgoai = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, ip: '198.51.100.77', body: { goi: 'goi_10' } });
  assert.equal(rNgoai.status, 403);
  assert.equal(rNgoai.data.ngoai_mang_nha, true);

  // Dang trong gio choi -> 409
  await goi(env, '/api/quy-choi/bat-dau', { cookie, body: {} });
  const rChoi = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, ip: '203.0.113.10', body: { goi: 'goi_10' } });
  assert.equal(rChoi.status, 409);
  await goi(env, '/api/quy-choi/tam-dung', { cookie, body: {} });

  // Bat buoc khoa web lam bai nhung chua bat -> 403; da bat nhung may chua xac nhan -> 423
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  await goi(env, '/api/hoc-bo/cai-dat', { cookie, body: { ...tq.data.cau_hinh, bat_buoc_khoa_lam_bai: true } });
  const rChuaBat = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, ip: '203.0.113.10', body: { goi: 'goi_10' } });
  assert.equal(rChuaBat.status, 403);
  assert.equal(rChuaBat.data.can_khoa_lam_bai, true);

  await goi(env, '/api/hoc/bat-dau-phien', { maHoc, ip: '203.0.113.10', body: {} });
  const rChoMay = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, ip: '203.0.113.10', body: { goi: 'goi_10' } });
  assert.equal(rChoMay.status, 423);
  assert.equal(rChoMay.data.dang_cho_may_khoa, true);
});

// ---------- 7. Kiem tra UI & cu phap JS trong hoc.html, index.html, demo.js ----------
test('UI hoc.html, index.html va demo.js co du Dau truong 3 goi, Web Audio countdown, dai canh bao do va dung cu phap JS', () => {
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const idxHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  // hoc.html: tab Dau truong, 3 goi, Ngoi sao hi vong, Web Audio API countdown, canh bao do nguyen van
  for (const needle of [
    'tabDauTruong', 'tabLuyenLe', 'data-goi="goi_10"', 'data-goi="goi_15"', 'data-goi="goi_20"',
    'nutMoCauSao', 'nutMoCauThuong', 'dtDongHo', 'AudioContext', 'countdownBeep', 'goi/bat-dau',
    'goi/mo-cau', 'goi/tra-loi', 'goi/ket-thuc',
    'Con không được sử dụng trợ giúp bên ngoài, bao gồm tất cả các model AI từ máy tính/điện thoại hay bất kỳ nguồn nào khác, nếu bị phát hiện sẽ phạt nặng',
  ]) {
    assert.ok(hocHtml.includes(needle), `hoc.html thieu: ${needle}`);
  }

  // index.html & demo.js: muc Dau truong goi 20 cau, cap_goi_20, nut Dat lai Lv.1, 10 goi gan nhat
  for (const needle of ['hocDauTruongBox', 'hocCapGoi20Badge', 'nutDatLaiCap20', 'hocLichSuGoiDs', 'dat_lai_cap_goi_20']) {
    assert.ok(idxHtml.includes(needle), `index.html thieu: ${needle}`);
  }
  assert.ok(demoJs.includes('lich_su_goi') && demoJs.includes('cap_goi_20') && demoJs.includes('dat_lai_cap_goi_20'));

  // Kiem cu phap JS cho toan bo <script> trong hoc.html, index.html va demo.js
  for (const [name, html] of [['hoc.html', hocHtml], ['index.html', idxHtml]]) {
    const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 1, `${name} khong co <script>`);
    for (const m of scripts) {
      if (!m[1].trim()) continue;
      new Function(m[1]);
    }
  }
  new Function(demoJs);
});

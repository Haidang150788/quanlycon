import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHUYEN_DE_TOAN7,
  CHUYEN_DE_MAC_DINH,
  sinhBaiToan7,
  chamDapAn,
  giaiThichLoiSaiCode,
  chuanHoaHocCauHinh,
} from '../src/toan7.js';
import {
  TOI_DA_AI_NGAY,
  coLoDapAn,
  giaiThichLoiSaiAI,
  bienTauLoiVanAI,
} from '../src/gia_su_ai.js';
import worker from '../src/index.js';

// ---------- 1. Bo sinh bai tap Toan lop 7 (ca 9 chuyen de) ----------

test('co du 9 chuyen de Toan 7 (5 HK1 mac dinh bat + 4 HK2 mo rong)', () => {
  assert.equal(CHUYEN_DE_TOAN7.length, 9);
  const hk1 = CHUYEN_DE_TOAN7.filter((c) => c.hoc_ky === 1);
  const hk2 = CHUYEN_DE_TOAN7.filter((c) => c.hoc_ky === 2);
  assert.equal(hk1.length, 5);
  assert.equal(hk2.length, 4);
  assert.deepEqual(
    CHUYEN_DE_MAC_DINH,
    ['so_huu_ti', 'so_thuc', 'goc_song_song', 'tam_giac', 'thong_ke']
  );
});

test('sinh >= 25 bai cho MOI chuyen de: du de/goi_y/loi_giai, khong NaN/undefined, dap so khop chamDapAn, SVG hop le', () => {
  const canSvg = new Set(['goc_song_song', 'tam_giac', 'thong_ke', 'hinh_khoi']);
  for (const cd of CHUYEN_DE_TOAN7) {
    let demCoBan = 0;
    let demVanDung = 0;
    let demSvg = 0;
    for (let i = 0; i < 30; i++) {
      const doKho = i < 15 ? 'co_ban' : 'van_dung';
      const bai = sinhBaiToan7({ chuyen_de: cd.ma, do_kho: doKho, seed: 1000 + i * 37 + cd.ma.length * 13 });
      assert.equal(bai.chuyen_de, cd.ma);
      assert.ok(bai.dang_bai && typeof bai.dang_bai === 'string', `${cd.ma}: thieu dang_bai`);
      assert.ok(bai.de_bai && bai.de_bai.length >= 10, `${cd.ma}: de_bai qua ngan`);
      assert.ok(bai.goi_y_1 && bai.goi_y_1.length >= 10, `${cd.ma}: thieu goi_y_1`);
      assert.ok(bai.goi_y_2 && bai.goi_y_2.length >= 10, `${cd.ma}: thieu goi_y_2`);
      assert.ok(bai.loi_giai && bai.loi_giai.length >= 15, `${cd.ma}: thieu loi_giai`);
      assert.ok(bai.dap_an !== undefined && bai.dap_an !== null && String(bai.dap_an).trim() !== '', `${cd.ma}: thieu dap_an`);

      const gop = [bai.de_bai, bai.goi_y_1, bai.goi_y_2, bai.loi_giai, bai.dap_an, bai.dap_an_hien_thi, bai.svg || ''].join(' ');
      assert.ok(!/\bNaN\b|\bundefined\b|\bInfinity\b/.test(gop), `${cd.ma}#${i} chua NaN/undefined/Infinity: ${gop.slice(0, 200)}`);

      // Dap an cua chinh bai do PHAI qua chamDapAn
      const kq1 = chamDapAn(String(bai.dap_an), bai.dap_an, bai.kieu_dap_an);
      assert.equal(kq1.dung, true, `${cd.ma}#${i} (${bai.dang_bai}): dap_an "${bai.dap_an}" khong khop chamDapAn`);

      if (bai.do_kho === 'co_ban') demCoBan++;
      if (bai.do_kho === 'van_dung') demVanDung++;
      if (bai.svg) {
        assert.ok(bai.svg.includes('<svg') && bai.svg.includes('</svg>'), `${cd.ma}#${i}: SVG khong hop le`);
        assert.ok(!/<script/i.test(bai.svg), `${cd.ma}#${i}: SVG khong duoc chua script`);
        demSvg++;
      }
    }
    assert.ok(demCoBan >= 10, `${cd.ma}: thieu bai co_ban`);
    assert.ok(demVanDung >= 10, `${cd.ma}: thieu bai van_dung`);
    if (canSvg.has(cd.ma)) {
      assert.ok(demSvg >= 15, `${cd.ma}: can sinh SVG minh hoa (hien co ${demSvg}/30)`);
    }
  }
});

test('giong_bai_truoc (dang_bai) sinh lai dung dang bai nhung doi so', () => {
  const b1 = sinhBaiToan7({ chuyen_de: 'so_huu_ti', do_kho: 'co_ban', seed: 42 });
  const b2 = sinhBaiToan7({ chuyen_de: b1.chuyen_de, dang_bai: b1.dang_bai, do_kho: b1.do_kho, seed: 999 });
  assert.equal(b2.chuyen_de, b1.chuyen_de);
  assert.equal(b2.dang_bai, b1.dang_bai);
  assert.notEqual(b2.de_bai, b1.de_bai);
});

// ---------- 2. Bo cham dap so thong minh (chamDapAn) ----------

test('chamDapAn: so nguyen am/duong, phan so chua rut gon, dau phay VN, Unicode minus, tien to x =', () => {
  assert.equal(chamDapAn('-5', '-5', 'so').dung, true);
  assert.equal(chamDapAn('−5', '-5', 'so').dung, true); // Unicode minus
  assert.equal(chamDapAn('x = -5', '-5', 'so').dung, true);
  assert.equal(chamDapAn('+5', '5', 'so').dung, true);

  // Phan so chua rut gon / da rut gon / so thap phan tuong duong
  assert.equal(chamDapAn('-6/8', '-3/4', 'so').dung, true);
  assert.equal(chamDapAn('3/-4', '-3/4', 'so').dung, true);
  assert.equal(chamDapAn('-0.75', '-3/4', 'so').dung, true);
  assert.equal(chamDapAn('-0,75', '-3/4', 'so').dung, true);
  assert.equal(chamDapAn('- 3 / 4', '-3/4', 'so').dung, true);
  assert.equal(chamDapAn('1,25', '5/4', 'so').dung, true);
  assert.equal(chamDapAn('1.25', '1.25', 'so').dung, true);

  // Sai hoac khong hop le
  assert.equal(chamDapAn('3/4', '-3/4', 'so').dung, false);
  assert.equal(chamDapAn('5/0', '5', 'so').dung, false);
  assert.equal(chamDapAn('5/0', '5', 'so').hop_le, false);
  assert.equal(chamDapAn('', '5', 'so').hop_le, false);
  assert.equal(chamDapAn('abc', '5', 'so').hop_le, false);
});

test('chamDapAn: tap_so (2 nghiem gia tri tuyet doi) khong phu thuoc thu tu va chiu nhieu cach viet', () => {
  assert.equal(chamDapAn('5; -1', '-1;5', 'tap_so').dung, true);
  assert.equal(chamDapAn('-1; 5', '-1;5', 'tap_so').dung, true);
  assert.equal(chamDapAn('-1, 5', '-1;5', 'tap_so').dung, true);
  assert.equal(chamDapAn('5 và -1', '-1;5', 'tap_so').dung, true);
  assert.equal(chamDapAn('x = -1 hoặc x = 5', '-1;5', 'tap_so').dung, true);
  assert.equal(chamDapAn('{-1; 5}', '-1;5', 'tap_so').dung, true);
  // Phan so trong tap_so
  assert.equal(chamDapAn('1,5; -0,5', '-1/2;3/2', 'tap_so').dung, true);
  // Chi nhap 1 nghiem => SAI
  assert.equal(chamDapAn('5', '-1;5', 'tap_so').dung, false);
  assert.equal(chamDapAn('5; 5', '-1;5', 'tap_so').dung, false);
  assert.equal(chamDapAn('5; 1', '-1;5', 'tap_so').dung, false);
});

test('chamDapAn: don vi goc va phan tram', () => {
  assert.equal(chamDapAn('60°', '60', 'goc').dung, true);
  assert.equal(chamDapAn('60 độ', '60', 'goc').dung, true);
  assert.equal(chamDapAn('60 do', '60', 'goc').dung, true);
  assert.equal(chamDapAn('60', '60', 'goc').dung, true);
  assert.equal(chamDapAn('120°', '60', 'goc').dung, false);

  assert.equal(chamDapAn('25%', '25', 'phan_tram').dung, true);
  assert.equal(chamDapAn('25 %', '25', 'phan_tram').dung, true);
  assert.equal(chamDapAn('25', '25', 'phan_tram').dung, true);
  assert.equal(chamDapAn('25,5%', '25.5', 'phan_tram').dung, true);
});

test('giaiThichLoiSaiCode nhan dien loi sai pho bien (nguoc dau, thieu 1 nghiem |x|) va KHONG lo dap so', () => {
  const baiDau = { chuyen_de: 'so_huu_ti', de_bai: 'Tính: -3 + (-4)', dap_an: '-7', kieu_dap_an: 'so', goi_y_1: 'Cộng hai số âm.' };
  const gtDau = giaiThichLoiSaiCode(baiDau, '7');
  assert.match(gtDau, /dấu/i);
  assert.equal(coLoDapAn(gtDau, baiDau), false);

  const baiAbs = { chuyen_de: 'so_thuc', de_bai: 'Tìm x biết |x - 2| = 3', dap_an: '-1;5', kieu_dap_an: 'tap_so', goi_y_1: 'Xét hai trường hợp.' };
  const gtAbs = giaiThichLoiSaiCode(baiAbs, '5');
  assert.match(gtAbs, /2|hai|trường hợp|nghiệm/i);
  assert.equal(coLoDapAn(gtAbs, baiAbs), false);
});

// ---------- 3. Gia su AI Gemini Flash (mock fetch, KHONG dot API that) ----------

function taoEnvGia() {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([
    [1, { id: 1, ma: 'aaaaaaaaaa', ten: 'Nha 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }],
    [2, { id: 2, ma: 'bbbbbbbbbb', ten: 'Nha 2', la_chu: 0, cho_chup: 1, pin_bam: null, pin_muoi: null }],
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
        if (s.startsWith('INSERT INTO cai_dat(k,v)')) {
          caiDat.set(a[0], a[1]);
        } else if (s.startsWith('DELETE FROM cai_dat WHERE k=?')) {
          caiDat.delete(a[0]);
        } else if (s.startsWith('INSERT INTO nhat_ky')) {
          nhatKy.push({ gd: a[0], ts: a[1], may: a[2], loai: a[3], noi_dung: a[4] });
        } else if (s.startsWith('INSERT INTO phien')) {
          phien.set(a[0], { gd: a[1], tao_luc: a[2] });
        } else if (s.startsWith('INSERT INTO may')) {
          may.set(a[0], { id: a[0], gd: a[1], ten: a[2], phien_ban: a[3], lan_cuoi: a[4], dang_chan: a[5], ghi_chu: a[6] });
        }
        return { meta: { changes: 1 } };
      },
    };
  }

  return {
    PIN: '246810',
    AGENT_TOKEN: 'tok-agent-test-123',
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

test('gia_su_ai: thieu GEMINI_API_KEY fallback code ngay lap tuc, khong goi fetch', async () => {
  const env = taoEnvGia();
  let goiFetch = 0;
  const bai = { chuyen_de: 'so_huu_ti', de_bai: 'Tìm x: 2x + 3 = 13', dap_an: '5', kieu_dap_an: 'so', goi_y_1: 'Chuyển vế +3 thành -3.' };
  const r = await giaiThichLoiSaiAI(env, 1, bai, '8', Date.now(), {
    fetchImpl: async () => { goiFetch++; throw new Error('khong duoc goi'); },
  });
  assert.equal(goiFetch, 0);
  assert.equal(r.nguon, 'code');
  assert.ok(r.text.length >= 10);
});

test('gia_su_ai: loi mang / timeout fallback muot ve code', async () => {
  const env = taoEnvGia();
  env.GEMINI_API_KEY = 'fake-test-key';
  const bai = { chuyen_de: 'goc_song_song', de_bai: 'Hai góc kề bù, góc thứ nhất là 65°. Tính góc còn lại.', dap_an: '115', kieu_dap_an: 'goc', goi_y_1: 'Tổng hai góc kề bù là 180°.' };
  const r = await giaiThichLoiSaiAI(env, 1, bai, '25', Date.now(), {
    fetchImpl: async () => { throw new Error('network down'); },
  });
  assert.equal(r.nguon, 'code');
  assert.ok(r.text.length >= 10);
});

test('gia_su_ai: chan lo dap an neu Gemini lo mieng nhac dap so, va chap nhan khi hop le', async () => {
  const env = taoEnvGia();
  env.GEMINI_API_KEY = 'fake-test-key';
  const bai = { chuyen_de: 'so_huu_ti', de_bai: 'Tìm x biết 3x - 4 = 17', dap_an: '7', kieu_dap_an: 'so', goi_y_1: 'Chuyển -4 sang vế phải thành +4.' };

  // Ca 1: AI lo dap so "7" => bi chan, fallback code
  const rLo = await giaiThichLoiSaiAI(env, 1, bai, '4', Date.now(), {
    fetchImpl: async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Con chuyển -4 sang thành +4 được 21, chia 3 ra 7 nhé!' }] } }],
    }), { status: 200 }),
  });
  assert.equal(rLo.nguon, 'code');
  assert.equal(coLoDapAn(rLo.text, bai), false);

  // Ca 2: AI giai thich chuan khong lo dap so => chap nhan 'ai'
  const rTot = await giaiThichLoiSaiAI(env, 1, bai, '4', Date.now(), {
    fetchImpl: async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Khi chuyển số hạng -4 sang vế phải, con nhớ đổi dấu trừ thành dấu cộng rồi mới chia cho 3 nhé!' }] } }],
    }), { status: 200 }),
  });
  assert.equal(rTot.nguon, 'ai');
  assert.match(rTot.text, /đổi dấu/);
});

test('gia_su_ai: cong gioi han 60 luot/ngay o code — vuot nguong tu fallback khong goi API', async () => {
  const env = taoEnvGia();
  env.GEMINI_API_KEY = 'fake-test-key';
  const now = Date.parse('2026-12-11T10:00:00+07:00');
  env._caiDat.set('hoc_ai_luot', JSON.stringify({ ngay: '2026-12-11', dem: TOI_DA_AI_NGAY }));

  let goiFetch = 0;
  const bai = { chuyen_de: 'so_huu_ti', de_bai: 'Tìm x: 2x = 18', dap_an: '9', kieu_dap_an: 'so', goi_y_1: 'Chia hai vế cho 2.' };
  const r = await giaiThichLoiSaiAI(env, 1, bai, '36', now, {
    fetchImpl: async () => { goiFetch++; return new Response('{}', { status: 200 }); },
  });
  assert.equal(goiFetch, 0);
  assert.equal(r.nguon, 'code');
});

test('gia_su_ai: bienTauLoiVanAI giu nguyen so lieu bat buoc, sai so lieu => fallback de goc', async () => {
  const env = taoEnvGia();
  env.GEMINI_API_KEY = 'fake-test-key';
  const bai = {
    chuyen_de: 'so_huu_ti',
    de_bai: 'Một cửa hàng bán áo giá 200 nghìn đồng, giảm 15%. Hỏi giá sau giảm là bao nhiêu nghìn đồng?',
    dap_an: '170',
    kieu_dap_an: 'so',
    bai_loi_van: true,
    du_kien_ai: { so_bat_buoc: ['200', '15%'], tom_tat: 'giá gốc 200 nghìn đồng, giảm 15%, hỏi giá sau giảm' },
  };

  // AI bi bia sai so (doi 15% thanh 20%) => phai fallback ve de goc
  const rSaiSo = await bienTauLoiVanAI(env, 1, bai, Date.now(), {
    fetchImpl: async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify({ de_bai: 'Một đôi giày giá 200 nghìn đồng được giảm 20%. Hỏi giá sau giảm là bao nhiêu?' }) }] } }],
    }), { status: 200 }),
  });
  assert.equal(rSaiSo.nguon, 'code');
  assert.equal(rSaiSo.de_bai, bai.de_bai);

  // AI giu du so lieu 200 va 15%, khong lo 170 => chap nhan
  const rDung = await bienTauLoiVanAI(env, 1, bai, Date.now(), {
    fetchImpl: async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify({ de_bai: 'Một quả bóng đá có giá niêm yết 200 nghìn đồng, hôm nay cửa hàng giảm giá 15%. Hỏi cần trả bao nhiêu nghìn đồng?' }) }] } }],
    }), { status: 200 }),
  });
  assert.equal(rDung.nguon, 'ai');
  assert.match(rDung.de_bai, /200/);
  assert.match(rDung.de_bai, /15%/);
});

// ---------- 4. Worker API /api/hoc-bo/*, /api/hoc/*, cong thang quy_choi, chong gian lan & allowlist ----------

async function goi(env, path, { method = 'POST', body, cookie, token, maHoc } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers['cookie'] = cookie;
  if (token) headers['authorization'] = `Bearer ${token}`;
  if (maHoc) headers['x-ma-hoc'] = maHoc;
  const req = new Request('https://quanly.example.test' + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, { waitUntil() {} });
  const data = await res.json();
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

test('Worker API hoc toan: phan quyen, chong F12, thuong 120/60/30s, chong double-submit, tran 1200s, cong quy_choi, allowlist /hoc', async () => {
  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  assert.equal(dn.status, 200);
  const cookie = dn.setCookie.split(';')[0];

  // Bat quy_choi (10p = 600s) va chi_cho_phep
  await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 10, tran_phut: 0 } });
  await goi(env, '/api/cau-hinh', { cookie, body: { bat: true, chi_cho_phep: true, web_cho: ['google.com'] } });

  // 1. Bo mo /api/hoc-bo/tong-quan => tu sinh ma_hoc 6 ky tu + 5 chuyen de HK1 Toan + 6 chuyen de 3 mon mo rong mac dinh
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq.status, 200);
  const maHoc = tq.data.cau_hinh.ma_hoc;
  assert.match(maHoc, /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/);
  for (const cdMacDinh of CHUYEN_DE_MAC_DINH) {
    assert.ok(tq.data.cau_hinh.chuyen_de.includes(cdMacDinh), `phai bat mac dinh chuyen de Toan ${cdMacDinh}`);
  }
  assert.deepEqual(tq.data.cau_hinh.mon_bat, ['toan', 'lich_su', 'khoa_hoc', 'xa_hoi', 'tuoi_moi_lon']);
  assert.equal(tq.data.cau_hinh.ty_le_toan, 50);
  assert.equal(tq.data.cau_hinh.thuong_khong_goi_y, 120);
  assert.equal(tq.data.cau_hinh.thuong_goi_y_1, 60);
  assert.equal(tq.data.cau_hinh.thuong_goi_y_2, 30);
  assert.equal(tq.data.cau_hinh.tran_ngay_giay, 1200);

  // 2. Bao mat phan quyen: ma_hoc KHONG vao duoc API cua bo; ma_hoc sai bi 401 tren /api/hoc/*
  const vaoBo = await goi(env, '/api/trang-thai', { method: 'GET', maHoc });
  assert.equal(vaoBo.status, 401);
  const vaoHocBo = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', maHoc });
  assert.equal(vaoHocBo.status, 401);
  const maSai = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc: 'XXXXXX' });
  assert.equal(maSai.status, 401);

  // 3. Auto-allowlist trong /api/may/hoi: tu dong cho phep host/hoc va host/api/hoc (khong can cap nhat agent 1.8.0!)
  const hoi1 = await goi(env, '/api/may/hoi', { token: env.AGENT_TOKEN, body: { id: 'mac-1', phien_ban: '1.8.0' } });
  assert.equal(hoi1.status, 200);
  assert.ok(hoi1.data.url_cho.includes('quanly.example.test/hoc'), 'url_cho phai tu them /hoc');
  assert.ok(hoi1.data.url_cho.includes('quanly.example.test/api/hoc'), 'url_cho phai tu them /api/hoc');

  // Bat phien lam bai (Exam Lock Mode) va may con xac nhan khoa truoc khi lay de
  const bdPhien = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, body: {} });
  assert.equal(bdPhien.status, 200);
  const batLuc = bdPhien.data.che_do_lam_bai.bat_luc;
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-1', phien_ban: '1.8.2', da_khoa_lam_bai: true, lam_bai_bat_luc: batLuc },
  });

  // 4. Con lay bai moi => chong F12: TUYET DOI KHONG co dap_an, dap_an_hien_thi, loi_giai, goi_y_1, goi_y_2
  const bm1 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bm1.status, 200);
  const bai1 = bm1.data.bai;
  assert.ok(bai1.bai_id && bai1.de_bai);
  assert.equal(bai1.dap_an, undefined);
  assert.equal(bai1.dap_an_hien_thi, undefined);
  assert.equal(bai1.loi_giai, undefined);
  assert.equal(bai1.goi_y_1, undefined);
  assert.equal(bai1.goi_y_2, undefined);

  const ttCon = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(ttCon.status, 200);
  assert.equal(ttCon.data.bai_hien_tai.dap_an, undefined);
  assert.equal(ttCon.data.bai_hien_tai.loi_giai, undefined);

  // Lay dap an that tu KV phia server (chi trong unit test!) de kiem thu nop dung
  const phien1 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop1 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bai1.bai_id, tra_loi: phien1.dap_an } });
  assert.equal(nop1.status, 200);
  assert.equal(nop1.data.dung, true);
  assert.equal(nop1.data.giay_thuong, 120); // Tu lam khong goi y => +120s
  assert.ok(nop1.data.loi_giai);
  assert.equal(nop1.data.quy_choi_giay, 720); // 600 + 120 = 720s

  // Chong double-submit cung bai_id!
  const nopLap = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bai1.bai_id, tra_loi: phien1.dap_an } });
  assert.equal(nopLap.status, 409);
  const quySauLap = JSON.parse(env._caiDat.get('quy_choi'));
  assert.equal(quySauLap.giay_con, 720);

  // 5. Dung Goi y 1 => +60s; dung Goi y 2 => +30s
  const bm2 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'goc_song_song' } });
  const gy1 = await goi(env, '/api/hoc/goi-y', { maHoc, body: { bai_id: bm2.data.bai.bai_id } });
  assert.equal(gy1.status, 200);
  assert.equal(gy1.data.muc_goi_y, 1);
  assert.ok(gy1.data.goi_y_1);
  assert.equal(gy1.data.goi_y_2, undefined);
  assert.equal(gy1.data.thuong_du_kien, 60);
  const phien2 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop2 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm2.data.bai.bai_id, tra_loi: phien2.dap_an } });
  assert.equal(nop2.data.dung, true);
  assert.equal(nop2.data.giay_thuong, 60);
  assert.equal(nop2.data.quy_choi_giay, 780); // 720 + 60

  // Dung Goi y 2 => +30s (phai dang tam dung quy_choi; dang_choi==true bi chan de chong dung AI)
  const bm3 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'tam_giac' } });
  await goi(env, '/api/hoc/goi-y', { maHoc, body: { bai_id: bm3.data.bai.bai_id } });
  const gy2 = await goi(env, '/api/hoc/goi-y', { maHoc, body: { bai_id: bm3.data.bai.bai_id } });
  assert.equal(gy2.data.muc_goi_y, 2);
  assert.ok(gy2.data.goi_y_2);
  assert.equal(gy2.data.thuong_du_kien, 30);
  const phien3 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop3 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm3.data.bai.bai_id, tra_loi: phien3.dap_an } });
  assert.equal(nop3.data.dung, true);
  assert.equal(nop3.data.giay_thuong, 30);
  assert.equal(nop3.data.quy_choi_giay, 810); // 780 + 30

  // 6. Sai 3 lan => 0s + tra loi_giai + cho lam bai tuong tu
  const bm4 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_thuc' } });
  for (let lan = 1; lan <= 2; lan++) {
    const s = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm4.data.bai.bai_id, tra_loi: '999999' } });
    assert.equal(s.status, 200);
    assert.equal(s.data.dung, false);
    assert.equal(s.data.so_lan_sai, lan);
    assert.equal(s.data.het_luot, false);
    assert.equal(s.data.loi_giai, undefined);
    assert.ok(s.data.giai_thich);
  }
  const s3 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm4.data.bai.bai_id, tra_loi: '999999' } });
  assert.equal(s3.status, 200);
  assert.equal(s3.data.dung, false);
  assert.equal(s3.data.het_luot, true);
  assert.ok(s3.data.loi_giai);
  assert.equal(s3.data.cho_lam_tuong_tu, true);

  // 7. Tran ngay: dat tran_ngay_giay = 240s (da kiem 210s = 120+60+30) => bai dung tiep theo chi cong toi da 30s!
  const cdMoi = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: {
      bat: true,
      chuyen_de: CHUYEN_DE_MAC_DINH,
      do_kho: 'hon_hop',
      thuong_khong_goi_y: 120,
      thuong_goi_y_1: 60,
      thuong_goi_y_2: 30,
      tran_ngay_giay: 240,
      bat_ai: false,
    },
  });
  assert.equal(cdMoi.status, 200);
  const bm5 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'thong_ke' } });
  const phien5 = JSON.parse(env._caiDat.get('hoc_phien'));
  const nop5 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm5.data.bai.bai_id, tra_loi: phien5.dap_an } });
  assert.equal(nop5.data.dung, true);
  assert.equal(nop5.data.giay_thuong, 30); // Kep dung tran 240 - 210 = 30s!
  assert.equal(nop5.data.cham_tran, true);

  // 8. Doi ma hoc => ma cu bi tu choi ngay lap tuc
  const doiMa = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...cdMoi.data.cau_hinh, doi_ma_hoc: true },
  });
  assert.equal(doiMa.status, 200);
  assert.notEqual(doiMa.data.cau_hinh.ma_hoc, maHoc);
  const cuBiTuChoi = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(cuBiTuChoi.status, 401);
  const moiVaoDuoc = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc: doiMa.data.cau_hinh.ma_hoc });
  assert.equal(moiVaoDuoc.status, 200);

  // 9. giong_bai_truoc: true giu cung dang_bai & chuyen_de nhung tao bai_id moi
  const maMoi = doiMa.data.cau_hinh.ma_hoc;
  const g1 = await goi(env, '/api/hoc/bai-moi', { maHoc: maMoi, body: { chuyen_de: 'tam_giac' } });
  await goi(env, '/api/hoc/xem-loi-giai', { maHoc: maMoi, body: { bai_id: g1.data.bai.bai_id } }); // ket thuc cau nay moi duoc lay cau khac
  const g2 = await goi(env, '/api/hoc/bai-moi', { maHoc: maMoi, body: { giong_bai_truoc: true } });
  assert.equal(g2.status, 200);
  assert.equal(g2.data.bai.chuyen_de, g1.data.bai.chuyen_de);
  assert.equal(g2.data.bai.dang_bai, g1.data.bai.dang_bai);
  assert.notEqual(g2.data.bai.bai_id, g1.data.bai.bai_id);

  // 10. Tat bai tap (bat: false) => /api/may/hoi khong con them /hoc vao url_cho va /api/hoc/bai-moi tra 403
  await goi(env, '/api/hoc-bo/cai-dat', { cookie, body: { ...doiMa.data.cau_hinh, bat: false } });
  const hoiTat = await goi(env, '/api/may/hoi', { token: env.AGENT_TOKEN, body: { id: 'mac-1', phien_ban: '1.8.0' } });
  assert.equal(hoiTat.data.url_cho.includes('quanly.example.test/hoc'), false);
  const biTat = await goi(env, '/api/hoc/bai-moi', { maHoc: maMoi, body: {} });
  assert.equal(biTat.status, 403);
});

test('chuanHoaHocCauHinh bao loi khi du lieu sai va chap nhan cau hinh hop le', () => {
  const rLoi = chuanHoaHocCauHinh({ chuyen_de: [] });
  assert.ok(rLoi.loi);
  const rOk = chuanHoaHocCauHinh({
    bat: true,
    chuyen_de: ['so_huu_ti', 'ti_le'],
    do_kho: 'van_dung',
    thuong_khong_goi_y: 120,
    thuong_goi_y_1: 60,
    thuong_goi_y_2: 30,
    tran_ngay_giay: 1200,
    bat_ai: true,
  });
  assert.equal(rOk.loi, undefined);
  assert.deepEqual(rOk.cau_hinh.chuyen_de, ['so_huu_ti', 'ti_le']);
});

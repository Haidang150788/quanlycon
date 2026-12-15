import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KHO_TU_O_CHU,
  CHU_DE_O_CHU,
  TAI_LIEU_O_CHU,
  O_CHU_CAU_HINH,
  HANGMAN_CAU_HINH,
  taoBangOChu,
  oChuChoCon,
  hangmanChoCon,
} from '../src/o_chu_anh.js';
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
    AGENT_TOKEN: 'tok-agent-ochu-test',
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

// Kiem toan bo bat bien cua 1 luoi O chu (lien thong, khong dinh song song, khop chu giao cat, danh so chuan).
function kiemTraBatBienLuoi(bang, soTuKyVong, maxSize) {
  assert.equal(bang.so_tu, soTuKyVong);
  assert.equal(bang.ngang.length + bang.doc.length, soTuKyVong);
  assert.ok(bang.ngang.length >= 1 && bang.doc.length >= 1, 'Phai co it nhat 1 tu ngang va 1 tu doc');
  assert.ok(bang.hang >= 2 && bang.hang <= maxSize, `hang=${bang.hang} vuot ${maxSize}`);
  assert.ok(bang.cot >= 2 && bang.cot <= maxSize, `cot=${bang.cot} vuot ${maxSize}`);

  // 1. Kiem moi tu nam gon trong luoi va khop chinh xac o_dap_an
  const oByCell = new Map();
  for (const t of bang.ngang) {
    for (let i = 0; i < t.do_dai; i++) {
      const k = `${t.r},${t.c + i}`;
      assert.equal(bang.o_dap_an[k], t.tu[i], `Lech chu cai ngang ${t.tu} tai ${k}`);
      if (!oByCell.has(k)) oByCell.set(k, []);
      oByCell.get(k).push(`ngang:${t.so}`);
    }
  }
  for (const t of bang.doc) {
    for (let i = 0; i < t.do_dai; i++) {
      const k = `${t.r + i},${t.c}`;
      assert.equal(bang.o_dap_an[k], t.tu[i], `Lech chu cai doc ${t.tu} tai ${k}`);
      if (!oByCell.has(k)) oByCell.set(k, []);
      oByCell.get(k).push(`doc:${t.so}`);
    }
  }
  assert.equal(oByCell.size, bang.tong_so_o);
  assert.equal(bang.o_trang.length, bang.tong_so_o);

  // 2. Kiem DO THI LIEN THONG DUY NHAT (BFS qua cac o trang)
  const allKeys = [...oByCell.keys()];
  const visited = new Set([allKeys[0]]);
  const q = [allKeys[0]];
  while (q.length) {
    const cur = q.shift();
    const [r, c] = cur.split(',').map(Number);
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nk = `${r + dr},${c + dc}`;
      if (oByCell.has(nk) && !visited.has(nk)) {
        visited.add(nk);
        q.push(nk);
      }
    }
  }
  assert.equal(visited.size, oByCell.size, 'Luoi O chu bi tach thanh nhieu thanh phan roi rac!');

  // 3. Kiem KHONG CO 2 TU SONG SONG DINH SAT NHAU / CHUOI CHU LA:
  // Moi chuoi lien tiep >= 2 o theo hang ngang PHAI trung khop 1-1 voi danh sach ngang;
  // Moi chuoi lien tiep >= 2 o theo cot doc PHAI trung khop 1-1 voi danh sach doc!
  const seqNgang = [];
  for (let r = 0; r < bang.hang; r++) {
    let c = 0;
    while (c < bang.cot) {
      if (!bang.o_dap_an[`${r},${c}`]) { c++; continue; }
      let len = 0;
      let word = '';
      while (c + len < bang.cot && bang.o_dap_an[`${r},${c + len}`]) {
        word += bang.o_dap_an[`${r},${c + len}`];
        len++;
      }
      if (len >= 2) seqNgang.push(`${r},${c}:${word}`);
      c += len;
    }
  }
  const seqDoc = [];
  for (let c = 0; c < bang.cot; c++) {
    let r = 0;
    while (r < bang.hang) {
      if (!bang.o_dap_an[`${r},${c}`]) { r++; continue; }
      let len = 0;
      let word = '';
      while (r + len < bang.hang && bang.o_dap_an[`${r + len},${c}`]) {
        word += bang.o_dap_an[`${r + len},${c}`];
        len++;
      }
      if (len >= 2) seqDoc.push(`${r},${c}:${word}`);
      r += len;
    }
  }
  const expNgang = bang.ngang.map((t) => `${t.r},${t.c}:${t.tu}`).sort();
  const expDoc = bang.doc.map((t) => `${t.r},${t.c}:${t.tu}`).sort();
  assert.deepEqual(seqNgang.sort(), expNgang, 'Phat hien chuoi ngang la hoac dinh song song!');
  assert.deepEqual(seqDoc.sort(), expDoc, 'Phat hien chuoi doc la hoac dinh song song!');

  // 4. Kiem danh so tang dan tu tren xuong duoi, trai sang phai
  let prevSo = 0;
  for (const o of bang.o_trang) {
    if (o.so > 0) {
      assert.equal(o.so, prevSo + 1, 'Danh so Crossword khong lien tuc theo thu tu dong-cot');
      prevSo = o.so;
    }
  }
}

// ---------- 1. Chat luong kho tu vung ----------
test('Kho tu vung O chu: >= 220 tu, khong trung, chi A-Z 4-12 ky tu, du 6 chu de, goi_y_en khong lo dap an', () => {
  assert.ok(KHO_TU_O_CHU.length >= 220, `Chi co ${KHO_TU_O_CHU.length} tu (< 220)`);
  const seen = new Set();
  const topicSet = new Set();
  let demVua = 0;
  let demKho = 0;

  for (const item of KHO_TU_O_CHU) {
    assert.match(item.tu, /^[A-Z]{4,12}$/, `Tu khong hop le: ${item.tu}`);
    assert.ok(!seen.has(item.tu), `Tu bi trung lap: ${item.tu}`);
    seen.add(item.tu);
    assert.ok(item.muc === 'vua' || item.muc === 'kho', `Muc khong hop le: ${item.tu}`);
    if (item.muc === 'vua') demVua++; else demKho++;
    assert.ok(CHU_DE_O_CHU[item.chu_de], `Chu de la: ${item.chu_de}`);
    topicSet.add(item.chu_de);
    assert.ok(item.goi_y_en && item.goi_y_en.length >= 15, `Thieu goi_y_en: ${item.tu}`);
    assert.ok(item.goi_y_vi && item.goi_y_vi.length >= 2, `Thieu goi_y_vi: ${item.tu}`);
    assert.ok(item.giai_thich && item.giai_thich.length >= 10, `Thieu giai_thich: ${item.tu}`);
    assert.ok(!item.goi_y_en.toUpperCase().includes(item.tu), `goi_y_en lo dap an ${item.tu}: ${item.goi_y_en}`);
  }
  assert.equal(topicSet.size, 6, 'Phai du 6 chu de');
  assert.ok(demVua >= 100 && demKho >= 100, `Phan bo muc vua=${demVua}, kho=${demKho}`);
  assert.ok(TAI_LIEU_O_CHU.tieu_de && TAI_LIEU_O_CHU.diem_chinh.length >= 4);
});

// ---------- 2. Fuzz-test sinh 100 bang Vua (8 tu) & 100 bang Kho (12 tu) ----------
test('Fuzz-test 100 bang O chu Vua (8 tu) + 100 bang O chu Kho (12 tu): 100% lien thong, khong dinh song song, khop giao cat', () => {
  assert.equal(O_CHU_CAU_HINH.vua.diem_toi_da_giay, 240);
  assert.equal(O_CHU_CAU_HINH.kho.diem_toi_da_giay, 420);
  assert.equal(HANGMAN_CAU_HINH.hangman_vua.diem_toi_da_giay, 45);
  assert.equal(HANGMAN_CAU_HINH.hangman_kho.diem_toi_da_giay, 75);

  const t0 = performance.now();
  for (let i = 0; i < 100; i++) {
    const bang = taoBangOChu('vua');
    kiemTraBatBienLuoi(bang, 8, 13);
  }
  for (let i = 0; i < 100; i++) {
    const bang = taoBangOChu('kho');
    kiemTraBatBienLuoi(bang, 12, 15);
  }
  const avgMs = (performance.now() - t0) / 200;
  assert.ok(avgMs < 25, `Sinh luoi qua cham: TB ${avgMs.toFixed(2)}ms/bang`);
});

// ---------- 3. Crossword chong F12, goi y -15s khong tru dup, >= 50% o -> 0s ----------
test('Worker API Crossword: chong F12, goi y -15s khong tru dup va chong an san (>=50% o -> 0s)', async () => {
  const env = taoEnvGia();
  const { maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true });

  const bd = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, body: { loai: 'vua' } });
  assert.equal(bd.status, 200);
  assert.equal(bd.data.loai, 'vua');
  assert.equal(bd.data.thuong_hien_tai_giay, 240);
  assert.equal(bd.data.ngang.length + bd.data.doc.length, 8);

  // Doc dap an truc tiep trong KV de kiem chung chong F12
  const rawKv = JSON.parse(env._caiDat.get('ochu_hien_tai'));
  const bdStr = JSON.stringify(bd.data);
  assert.equal(bd.data.o_dap_an, undefined);
  for (const t of [...rawKv.ngang, ...rawKv.doc]) {
    assert.ok(!bdStr.includes(`"${t.tu}"`), `Response /bat-dau lo tu dap an ${t.tu}!`);
    assert.ok(!bdStr.includes(t.goi_y_vi), `Response /bat-dau lo goi_y_vi cua ${t.tu}!`);
  }

  // Kiem /trang-thai phuc hoi dung ochu_hien_tai va KHONG lo dap an
  const tt = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(tt.status, 200);
  assert.equal(tt.data.ochu_hien_tai.ochu_id, bd.data.ochu_id);
  const ttStr = JSON.stringify(tt.data.ochu_hien_tai);
  assert.equal(tt.data.ochu_hien_tai.o_dap_an, undefined);
  for (const t of [...rawKv.ngang, ...rawKv.doc]) {
    assert.ok(!ttStr.includes(`"${t.tu}"`), `trang-thai lo tu dap an ${t.tu}!`);
  }

  // Kiem tra 1 o sai -> KHONG tiet lo chu dung cua o sai
  const o0 = rawKv.o_trang[0];
  const k0 = `${o0.r},${o0.c}`;
  const chuSai = rawKv.o_dap_an[k0] === 'Z' ? 'A' : 'Z';
  const kt1 = await goi(env, '/api/hoc/ochu/kiem-tra', {
    maHoc,
    body: { ochu_id: bd.data.ochu_id, o_dien: { [k0]: chuSai } },
  });
  assert.equal(kt1.status, 200);
  assert.equal(kt1.data.hoan_thanh, false);
  assert.deepEqual(kt1.data.o_sai, [k0]);
  assert.equal(kt1.data.o_dap_an, undefined);

  // Mo 1 chu cai -> -15s (con 225s); mo lai dung o do -> KHONG tru dup!
  const gy1 = await goi(env, '/api/hoc/ochu/goi-y', {
    maHoc,
    body: { ochu_id: bd.data.ochu_id, kieu: 'chu_cai', r: o0.r, c: o0.c },
  });
  assert.equal(gy1.status, 200);
  assert.equal(gy1.data.chu, rawKv.o_dap_an[k0]);
  assert.equal(gy1.data.thuong_hien_tai_giay, 225);
  assert.equal(gy1.data.so_goi_y, 1);

  const gy1Dup = await goi(env, '/api/hoc/ochu/goi-y', {
    maHoc,
    body: { ochu_id: bd.data.ochu_id, kieu: 'chu_cai', r: o0.r, c: o0.c },
  });
  assert.equal(gy1Dup.status, 200);
  assert.equal(gy1Dup.data.da_mo_truoc, true);
  assert.equal(gy1Dup.data.thuong_hien_tai_giay, 225);
  assert.equal(gy1Dup.data.so_goi_y, 1);

  // Mo nghia tieng Viet -> -15s (con 210s); mo lai dung tu do -> KHONG tru dup!
  const tu0 = rawKv.ngang[0];
  const gyVi = await goi(env, '/api/hoc/ochu/goi-y', {
    maHoc,
    body: { ochu_id: bd.data.ochu_id, kieu: 'nghia_vi', huong: 'ngang', so: tu0.so },
  });
  assert.equal(gyVi.status, 200);
  assert.equal(gyVi.data.goi_y_vi, tu0.goi_y_vi);
  assert.equal(gyVi.data.thuong_hien_tai_giay, 210);

  const gyViDup = await goi(env, '/api/hoc/ochu/goi-y', {
    maHoc,
    body: { ochu_id: bd.data.ochu_id, kieu: 'nghia_vi', huong: 'ngang', so: tu0.so },
  });
  assert.equal(gyViDup.data.da_mo_truoc, true);
  assert.equal(gyViDup.data.thuong_hien_tai_giay, 210);

  // Mo >= 50% tong so o -> mat_thuong = true, thuong ve 0s!
  const canMo = Math.ceil(rawKv.tong_so_o / 2);
  let lastGy = gy1;
  for (let i = 1; i < canMo; i++) {
    const oi = rawKv.o_trang[i];
    lastGy = await goi(env, '/api/hoc/ochu/goi-y', {
      maHoc,
      body: { ochu_id: bd.data.ochu_id, kieu: 'chu_cai', r: oi.r, c: oi.c },
    });
  }
  assert.equal(lastGy.data.mat_thuong, true);
  assert.equal(lastGy.data.thuong_hien_tai_giay, 0);

  // Dien dung 100% bang nay van chi nhan 0s!
  const win0 = await goi(env, '/api/hoc/ochu/kiem-tra', {
    maHoc,
    body: { ochu_id: bd.data.ochu_id, o_dien: rawKv.o_dap_an },
  });
  assert.equal(win0.status, 200);
  assert.equal(win0.data.hoan_thanh, true);
  assert.equal(win0.data.mat_thuong, true);
  assert.equal(win0.data.giay_thuong, 0);
});

// ---------- 4. Crossword thang +240s/+420s, chung tran 1200s/ngay, chong double-claim, bo cuoc & tong-quan ----------
test('Worker API Crossword: thang Vua +240s, Kho +420s, kep chung tran 1200s voi Dau truong, chong double-claim va bo cuoc', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true, tranNgayGiay: 1200 });

  // 1) Thang bang Vua (0 goi y) -> +240s (quy choi tu 300s -> 540s)
  const bd1 = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, body: { loai: 'vua' } });
  const kv1 = JSON.parse(env._caiDat.get('ochu_hien_tai'));
  const w1 = await goi(env, '/api/hoc/ochu/kiem-tra', {
    maHoc,
    body: { ochu_id: bd1.data.ochu_id, o_dien: kv1.o_dap_an },
  });
  assert.equal(w1.status, 200);
  assert.equal(w1.data.hoan_thanh, true);
  assert.equal(w1.data.giay_thuong, 240);
  assert.equal(w1.data.quy_choi_giay, 540);
  assert.equal(w1.data.hom_nay.giay_kiem, 240);
  assert.equal(w1.data.tu_vung.length, 8);

  // Chong double-claim: nop lai cung ochu_id -> 404
  const dup = await goi(env, '/api/hoc/ochu/kiem-tra', {
    maHoc,
    body: { ochu_id: bd1.data.ochu_id, o_dien: kv1.o_dap_an },
  });
  assert.equal(dup.status, 404);

  // 2) Gia lap da kiem 1000s trong ngay (tu Dau truong / Luyen tung cau), thang bang Kho (420s) chi cong toi da 200s!
  const tkObj = JSON.parse(env._caiDat.get('hoc_thong_ke'));
  const homNayKey = Object.keys(tkObj.ngay)[0];
  tkObj.ngay[homNayKey].giay_kiem = 1000;
  env._caiDat.set('hoc_thong_ke', JSON.stringify(tkObj));

  const bd2 = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, body: { loai: 'kho' } });
  assert.equal(bd2.data.thuong_hien_tai_giay, 420);
  const kv2 = JSON.parse(env._caiDat.get('ochu_hien_tai'));
  const w2 = await goi(env, '/api/hoc/ochu/kiem-tra', {
    maHoc,
    body: { ochu_id: bd2.data.ochu_id, o_dien: kv2.o_dap_an },
  });
  assert.equal(w2.status, 200);
  assert.equal(w2.data.hoan_thanh, true);
  assert.equal(w2.data.thuong_bang_giay, 420);
  assert.equal(w2.data.giay_thuong, 200);
  assert.equal(w2.data.cham_tran, true);
  assert.equal(w2.data.hom_nay.giay_kiem, 1200);
  assert.equal(w2.data.quy_choi_giay, 740); // 540 + 200

  // 3) Bo cuoc -> 0s, tra day du dap an & tu vung, xoa ochu_hien_tai
  const bd3 = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, body: { loai: 'vua' } });
  const bc = await goi(env, '/api/hoc/ochu/bo-cuoc', { maHoc, body: { ochu_id: bd3.data.ochu_id } });
  assert.equal(bc.status, 200);
  assert.equal(bc.data.ket_qua, 'bo_cuoc');
  assert.equal(bc.data.giay_thuong, 0);
  assert.equal(bc.data.tu_vung.length, 8);
  assert.ok(bc.data.o_dap_an && Object.keys(bc.data.o_dap_an).length > 0);
  assert.equal(env._caiDat.get('ochu_hien_tai'), undefined);

  // 4) Dien thoai bo xem /api/hoc-bo/tong-quan thay lich_su_ochu, so_bang_ochu, tb_giay_ochu
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq.status, 200);
  assert.equal(tq.data.so_bang_ochu, 2);
  assert.equal(tq.data.lich_su_ochu.length, 3);
  assert.ok(Number.isFinite(tq.data.tb_giay_ochu));
});

// ---------- 5. Hangman: chong F12, doan dung/sai 6 mang, goi y -15s khong tru dup, chung tran 1200s ----------
test('Worker API Hangman: chong F12, mo du vi tri, goi y -15s khong tru dup, thua 6 mang 0s va thang kep tran 1200s', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true, tranNgayGiay: 1200 });

  // 1) Bat dau Hangman Kho (+75s), kiem chong F12
  const bd1 = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, body: { loai: 'hangman_kho' } });
  assert.equal(bd1.status, 200);
  assert.equal(bd1.data.loai, 'hangman_kho');
  assert.equal(bd1.data.sai, 0);
  assert.equal(bd1.data.toi_da_sai, 6);
  assert.equal(bd1.data.thuong_hien_tai_giay, 75);
  assert.equal(bd1.data.tu, undefined);

  const kv1 = JSON.parse(env._caiDat.get('hangman_hien_tai'));
  assert.ok(!JSON.stringify(bd1.data).includes(`"${kv1.tu}"`), 'Hangman /bat-dau lo dap an!');
  assert.ok(!JSON.stringify(bd1.data).includes(kv1.goi_y_vi), 'Hangman /bat-dau lo nghia tieng Viet!');
  assert.equal(bd1.data.o_chu.length, kv1.tu.length);
  assert.ok(bd1.data.o_chu.every((c) => c === '_'));

  // /trang-thai phuc hoi dung hangman_hien_tai va khong lo dap an
  const tt = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(tt.data.hangman_hien_tai.hangman_id, bd1.data.hangman_id);
  assert.ok(!JSON.stringify(tt.data.hangman_hien_tai).includes(`"${kv1.tu}"`));

  // Goi y nghia tieng Viet -> -15s (75 -> 60s), goi lan 2 KHONG tru dup!
  const gy1 = await goi(env, '/api/hoc/hangman/goi-y', { maHoc, body: { hangman_id: bd1.data.hangman_id } });
  assert.equal(gy1.status, 200);
  assert.equal(gy1.data.goi_y_vi, kv1.goi_y_vi);
  assert.equal(gy1.data.thuong_hien_tai_giay, 60);

  const gy2 = await goi(env, '/api/hoc/hangman/goi-y', { maHoc, body: { hangman_id: bd1.data.hangman_id } });
  assert.equal(gy2.data.da_mo_truoc, true);
  assert.equal(gy2.data.thuong_hien_tai_giay, 60);

  // Doan tung chu cai duy nhat trong tu -> mo du vi tri, doan lap KHONG tang sai, het chu -> THANG +60s!
  const uniqueLetters = [...new Set([...kv1.tu])];
  const firstCh = uniqueLetters[0];
  const gFirst = await goi(env, '/api/hoc/hangman/doan', {
    maHoc,
    body: { hangman_id: bd1.data.hangman_id, chu_cai: firstCh.toLowerCase() },
  });
  assert.equal(gFirst.status, 200);
  assert.equal(gFirst.data.co_chu, true);
  for (let i = 0; i < kv1.tu.length; i++) {
    if (kv1.tu[i] === firstCh) assert.equal(gFirst.data.o_chu[i], firstCh);
  }
  // Doan lap lai chu do -> no-op
  const gDup = await goi(env, '/api/hoc/hangman/doan', {
    maHoc,
    body: { hangman_id: bd1.data.hangman_id, chu_cai: firstCh },
  });
  assert.equal(gDup.data.da_doan_truoc, true);
  assert.equal(gDup.data.sai, 0);

  let lastRes = gFirst;
  for (let i = 1; i < uniqueLetters.length; i++) {
    lastRes = await goi(env, '/api/hoc/hangman/doan', {
      maHoc,
      body: { hangman_id: bd1.data.hangman_id, chu_cai: uniqueLetters[i] },
    });
  }
  assert.equal(lastRes.data.ket_thuc, true);
  assert.equal(lastRes.data.thang, true);
  assert.equal(lastRes.data.giay_thuong, 60);
  assert.equal(lastRes.data.tu, kv1.tu);
  assert.equal(lastRes.data.quy_choi_giay, 360); // 300 + 60
  assert.equal(lastRes.data.hom_nay.giay_kiem, 60);

  // Chong double-claim: doan tiep sau khi xong -> 404
  const afterDone = await goi(env, '/api/hoc/hangman/doan', {
    maHoc,
    body: { hangman_id: bd1.data.hangman_id, chu_cai: 'A' },
  });
  assert.equal(afterDone.status, 404);

  // 2) Thua 6 lan doan sai -> ket_qua = 'thua', giay_thuong = 0, hien dap an
  const bd2 = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, body: { loai: 'hangman_vua' } });
  const kv2 = JSON.parse(env._caiDat.get('hangman_hien_tai'));
  const wrongLetters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter((ch) => !kv2.tu.includes(ch)).slice(0, 6);
  let rLose = null;
  for (const wl of wrongLetters) {
    rLose = await goi(env, '/api/hoc/hangman/doan', {
      maHoc,
      body: { hangman_id: bd2.data.hangman_id, chu_cai: wl },
    });
  }
  assert.equal(rLose.data.ket_thuc, true);
  assert.equal(rLose.data.thang, false);
  assert.equal(rLose.data.ket_qua, 'thua');
  assert.equal(rLose.data.sai, 6);
  assert.equal(rLose.data.giay_thuong, 0);
  assert.equal(rLose.data.tu, kv2.tu);

  // 3) Kep tran ngay chung 1200s: gia lap hom nay da kiem 1180s -> thang Hangman Vua (45s) chi cong 20s!
  const tkObj = JSON.parse(env._caiDat.get('hoc_thong_ke'));
  const homNayKey = Object.keys(tkObj.ngay)[0];
  tkObj.ngay[homNayKey].giay_kiem = 1180;
  env._caiDat.set('hoc_thong_ke', JSON.stringify(tkObj));

  const bd3 = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, body: { loai: 'hangman_vua' } });
  const kv3 = JSON.parse(env._caiDat.get('hangman_hien_tai'));
  let rCap = null;
  for (const ch of [...new Set([...kv3.tu])]) {
    rCap = await goi(env, '/api/hoc/hangman/doan', {
      maHoc,
      body: { hangman_id: bd3.data.hangman_id, chu_cai: ch },
    });
  }
  assert.equal(rCap.data.thang, true);
  assert.equal(rCap.data.thuong_van_giay, 45);
  assert.equal(rCap.data.giay_thuong, 20);
  assert.equal(rCap.data.cham_tran, true);
  assert.equal(rCap.data.hom_nay.giay_kiem, 1200);

  // Kiem tong-quan bo me thay lich su chung cua ca Crossword & Hangman
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq.data.so_bang_ochu, 2);
  assert.equal(tq.data.lich_su_ochu.length, 3);
});

// ---------- 6. Bao ve: chan dang_choi (409), ngoai Wi-Fi nha (403), chua khoa web (403/423), sai ma (401) va huy khi thoat ----------
test('Worker API bao ve O chu & Hangman: chan dang_choi, ngoai Wi-Fi nha, chua khoa web va huy bang do khi thoat phien', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true, chiONha: true });

  // Sai ma -> 401
  const saiMa = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc: 'ZZZZZZ', body: { loai: 'vua' } });
  assert.equal(saiMa.status, 401);

  // Ngoai Wi-Fi nha (IP 4G khac may nha) -> 403
  const ngoaiNha1 = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, ip: '198.51.100.99', body: { loai: 'vua' } });
  assert.equal(ngoaiNha1.status, 403);
  const ngoaiNha2 = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, ip: '198.51.100.99', body: { loai: 'hangman_vua' } });
  assert.equal(ngoaiNha2.status, 403);

  // Dang co bang O chu + van Hangman -> thoat che do lam bai -> tu dong huy ca 2!
  const oc = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'vua' } });
  const hm = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'hangman_vua' } });
  assert.equal(oc.status, 200);
  assert.equal(hm.status, 200);

  const thoat = await goi(env, '/api/hoc/ket-thuc-phien', { maHoc, ip: '203.0.113.10', body: {} });
  assert.equal(thoat.status, 200);
  assert.equal(thoat.data.da_huy_ochu, true);
  assert.equal(thoat.data.da_huy_hangman, true);
  assert.equal(env._caiDat.get('ochu_hien_tai'), undefined);
  assert.equal(env._caiDat.get('hangman_hien_tai'), undefined);

  // Chua bat lai che do khoa lam bai -> 403
  const chuaKhoa1 = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'vua' } });
  assert.equal(chuaKhoa1.status, 403);
  assert.equal(chuaKhoa1.data.can_khoa_lam_bai, true);
  const chuaKhoa2 = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'hangman_vua' } });
  assert.equal(chuaKhoa2.status, 403);

  // Bat dau phien nhung may chua xac nhan khoa -> 423
  await goi(env, '/api/hoc/bat-dau-phien', { maHoc, ip: '203.0.113.10', body: {} });
  const choKhoa = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'vua' } });
  assert.equal(choKhoa.status, 423);

  // Dang trong gio choi -> 409
  await goi(env, '/api/quy-choi/bat-dau', { cookie, body: {} });
  const dangChoi1 = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'vua' } });
  assert.equal(dangChoi1.status, 409);
  const dangChoi2 = await goi(env, '/api/hoc/hangman/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'hangman_vua' } });
  assert.equal(dangChoi2.status, 409);
});

// ---------- 7. Kiem UI hoc.html, index.html, demo.js & cu phap toan bo <script> ----------
test('UI hoc.html, index.html, demo.js du 3 tab, Crossword + Hangman 6 net SVG, dai canh bao do va dung cu phap JS', () => {
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const idxHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  // 3 tab & cac thanh phan O chu + Hangman
  assert.ok(hocHtml.includes('id="tabDauTruong"'));
  assert.ok(hocHtml.includes('id="tabOChu"'));
  assert.ok(hocHtml.includes('id="tabLuyenLe"'));
  assert.ok(hocHtml.includes('data-ochu="vua"'));
  assert.ok(hocHtml.includes('data-ochu="kho"'));
  assert.ok(hocHtml.includes('data-hangman="hangman_vua"'));
  assert.ok(hocHtml.includes('data-hangman="hangman_kho"'));
  for (let i = 1; i <= 6; i++) {
    assert.ok(hocHtml.includes(`id="hmNet${i}"`), `Thieu net SVG Hangman #hmNet${i}`);
  }
  assert.ok(hocHtml.includes('Con không được sử dụng trợ giúp bên ngoài, bao gồm tất cả các model AI từ máy tính/điện thoại hay bất kỳ nguồn nào khác, nếu bị phát hiện sẽ phạt nặng'));

  // Trang dien thoai bo & demo.js
  assert.ok(idxHtml.includes('id="hocOChuBox"'));
  assert.ok(idxHtml.includes('lich_su_ochu'));
  assert.ok(idxHtml.includes('tb_giay_ochu'));
  assert.ok(demoJs.includes('lich_su_ochu'));
  assert.ok(demoJs.includes('so_bang_ochu'));

  // Kiem cu phap moi <script> trong hoc.html, index.html va demo.js
  const kiemScripts = (html, ten) => {
    const matches = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
    assert.ok(matches.length >= 1, `${ten} khong co the <script>`);
    for (const m of matches) {
      if (!m[1].trim()) continue;
      assert.doesNotThrow(() => new Function(m[1]), `Loi cu phap JS trong ${ten}`);
    }
  };
  kiemScripts(hocHtml, 'hoc.html');
  kiemScripts(idxHtml, 'index.html');
  assert.doesNotThrow(() => new Function(demoJs), 'Loi cu phap JS trong demo.js');
});

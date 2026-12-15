import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHUYEN_DE_TOAN7,
  HOC_CAU_HINH_MAC_DINH,
  NGUONG_QUA_NHANH_GIAY,
  GIOI_HAN_OUTLIER_GIAY,
  CAP_DO_KHO,
  chuanHoaHocCauHinh,
  sinhBaiToan7,
  chamDapAn,
  tinhThoiGianLamBaiGiay,
  laQuaNhanh,
  tinhTbGiayLocOutlier,
  capNhatMucDoChuyenDe,
  chonDoKhoChoBai,
  danhGiaTocDoChung,
} from '../src/toan7.js';
import worker from '../src/index.js';

// ---------- 1. Sinh bai tang nang_cao cho TAT CA 9 chuyen de ----------

test('nang_cao: sinh >= 20 bai cho MOI chuyen de (9/9), dap an chinh xac, du goi y & loi giai, SVG hop le', () => {
  const canSvg = new Set(['goc_song_song', 'tam_giac', 'thong_ke', 'hinh_khoi']);
  for (const cd of CHUYEN_DE_TOAN7) {
    const dangDaGap = new Set();
    let demSvg = 0;
    for (let i = 0; i < 25; i++) {
      const bai = sinhBaiToan7({
        chuyen_de: cd.ma,
        do_kho: 'nang_cao',
        seed: 5000 + i * 71 + cd.ma.length * 19,
      });
      assert.equal(bai.chuyen_de, cd.ma);
      assert.equal(bai.do_kho, 'nang_cao', `${cd.ma}#${i}: phai sinh do_kho = nang_cao`);
      assert.ok(bai.dang_bai && bai.dang_bai.length >= 4);
      assert.ok(bai.de_bai && bai.de_bai.length >= 20, `${cd.ma}#${i}: de_bai qua ngan`);
      assert.ok(bai.goi_y_1 && bai.goi_y_1.length >= 15, `${cd.ma}#${i}: thieu goi_y_1`);
      assert.ok(bai.goi_y_2 && bai.goi_y_2.length >= 15, `${cd.ma}#${i}: thieu goi_y_2`);
      assert.ok(bai.loi_giai && bai.loi_giai.length >= 20, `${cd.ma}#${i}: thieu loi_giai`);
      assert.ok(bai.dap_an !== undefined && bai.dap_an !== null && String(bai.dap_an).trim() !== '');

      const gop = [bai.de_bai, bai.goi_y_1, bai.goi_y_2, bai.loi_giai, bai.dap_an, bai.dap_an_hien_thi, bai.svg || ''].join(' ');
      assert.ok(!/\bNaN\b|\bundefined\b|\bInfinity\b/.test(gop), `${cd.ma}#${i} chua NaN/undefined/Infinity: ${gop.slice(0, 240)}`);

      const kq = chamDapAn(String(bai.dap_an), bai.dap_an, bai.kieu_dap_an);
      assert.equal(kq.dung, true, `${cd.ma}#${i} (${bai.dang_bai}): dap_an "${bai.dap_an}" khong khop chamDapAn`);

      dangDaGap.add(bai.dang_bai);
      if (bai.svg) {
        assert.ok(bai.svg.includes('<svg') && bai.svg.includes('</svg>'), `${cd.ma}#${i}: SVG khong hop le`);
        assert.ok(!/<script/i.test(bai.svg), `${cd.ma}#${i}: SVG khong duoc chua script`);
        demSvg++;
      }
    }
    assert.ok(dangDaGap.size >= 2, `${cd.ma}: can it nhat 2 dang nang_cao khac nhau (hien chi co ${[...dangDaGap].join(', ')})`);
    if (canSvg.has(cd.ma)) {
      assert.equal(demSvg, 25, `${cd.ma}: tat ca bai nang_cao can co SVG minh hoa (hien co ${demSvg}/25)`);
    }
  }
});

// ---------- 2. Cau hinh do kho 3 bac + tuong thich nguoc ----------

test('chuanHoaHocCauHinh: ho tro nang_cao & tu_dong, tuong thich nguoc cau hinh cu chua co tu_dong_do_kho', () => {
  assert.equal(HOC_CAU_HINH_MAC_DINH.do_kho, 'tu_dong');
  assert.equal(HOC_CAU_HINH_MAC_DINH.tu_dong_do_kho, true);

  // Cau hinh cu trong KV: do_kho = 'hon_hop', chua co truong tu_dong_do_kho => coi nhu true
  const rCu = chuanHoaHocCauHinh({ do_kho: 'hon_hop' }, { do_kho: 'hon_hop' });
  assert.equal(rCu.loi, undefined);
  assert.equal(rCu.cau_hinh.do_kho, 'hon_hop');
  assert.equal(rCu.cau_hinh.tu_dong_do_kho, true);

  // Cau hinh cu: do_kho = 'co_ban', chua co tu_dong_do_kho => coi nhu false
  const rCuCb = chuanHoaHocCauHinh({ do_kho: 'co_ban' }, { do_kho: 'co_ban' });
  assert.equal(rCuCb.loi, undefined);
  assert.equal(rCuCb.cau_hinh.tu_dong_do_kho, false);

  // Chap nhan 'nang_cao' va 'tu_dong'
  const rNc = chuanHoaHocCauHinh({ do_kho: 'nang_cao', tu_dong_do_kho: false });
  assert.equal(rNc.loi, undefined);
  assert.equal(rNc.cau_hinh.do_kho, 'nang_cao');
  assert.equal(rNc.cau_hinh.tu_dong_do_kho, false);

  const rTd = chuanHoaHocCauHinh({ do_kho: 'tu_dong', tu_dong_do_kho: true });
  assert.equal(rTd.loi, undefined);
  assert.equal(rTd.cau_hinh.do_kho, 'tu_dong');
  assert.equal(rTd.cau_hinh.tu_dong_do_kho, true);

  // Tu choi do kho la
  const rSai = chuanHoaHocCauHinh({ do_kho: 'sieu_kho' });
  assert.ok(rSai.loi);
});

// ---------- 3. Do thoi gian, loc outlier > 600s, nguong qua_nhanh ----------

test('tinhThoiGianLamBaiGiay & tinhTbGiayLocOutlier: toi thieu 1s va loai outlier > 600s', () => {
  assert.equal(GIOI_HAN_OUTLIER_GIAY, 600);
  const t0 = 1_700_000_000_000;
  assert.equal(tinhThoiGianLamBaiGiay(t0, t0), 1);
  assert.equal(tinhThoiGianLamBaiGiay(t0, t0 - 5000), 1);
  assert.equal(tinhThoiGianLamBaiGiay(t0, t0 + 18400), 18);
  assert.equal(tinhThoiGianLamBaiGiay(t0, t0 + 18600), 19);

  // Outlier 1200s (con di an com) bi loai khoi TB, con 15, 25, 20 => TB = 20
  assert.equal(tinhTbGiayLocOutlier([15, 1200, 25, 601, 20]), 20);
  // Dung moc 600s van hop le
  assert.equal(tinhTbGiayLocOutlier([600, 20]), 310);
  // Chi co outlier => null
  assert.equal(tinhTbGiayLocOutlier([700, 900]), null);
  assert.equal(tinhTbGiayLocOutlier([]), null);
});

test('laQuaNhanh: dung nguong 4 bac <=25s (co_ban), <=45s (van_dung), <=75s (nang_cao), <=110s (thu_thach) va CHI tinh khi dung khong goi y', () => {
  assert.deepEqual(NGUONG_QUA_NHANH_GIAY, { co_ban: 25, van_dung: 45, nang_cao: 75, thu_thach: 110 });

  // Co ban: <= 25s
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 25, dung: true, goi_y: 0 }), true);
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 26, dung: true, goi_y: 0 }), false);
  // Dung goi y 1 du chi mat 10s => KHONG tinh qua nhanh
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 10, dung: true, goi_y: 1 }), false);
  // Sai => KHONG tinh qua nhanh
  assert.equal(laQuaNhanh({ do_kho: 'co_ban', thoi_gian_giay: 5, dung: false, goi_y: 0 }), false);

  // Van dung: <= 45s
  assert.equal(laQuaNhanh({ do_kho: 'van_dung', thoi_gian_giay: 45, dung: true, goi_y: 0 }), true);
  assert.equal(laQuaNhanh({ do_kho: 'van_dung', thoi_gian_giay: 46, dung: true, goi_y: 0 }), false);

  // Nang cao: <= 75s
  assert.equal(laQuaNhanh({ do_kho: 'nang_cao', thoi_gian_giay: 75, dung: true, goi_y: 0 }), true);
  assert.equal(laQuaNhanh({ do_kho: 'nang_cao', thoi_gian_giay: 76, dung: true, goi_y: 0 }), false);

  // Thu thach: <= 110s
  assert.equal(laQuaNhanh({ do_kho: 'thu_thach', thoi_gian_giay: 110, dung: true, goi_y: 0 }), true);
  assert.equal(laQuaNhanh({ do_kho: 'thu_thach', thoi_gian_giay: 111, dung: true, goi_y: 0 }), false);
});

// ---------- 4. Co che tu dong tang / ha bac do kho theo chuyen de ----------

test('capNhatMucDoChuyenDe: leo bac nhanh 1->2->3->4 va tu ha khi sai/goi y 2 (khong thap hon san_do_kho)', () => {
  let state = {};
  const t0 = 1_700_000_000_000;

  // O co_ban: 1 bai dung nhanh khong goi y (<= 25s) => TU NANG NGAY 1 -> 2 (van_dung)
  let r = capNhatMucDoChuyenDe(state, { chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ', do_kho: 'co_ban', thoi_gian_giay: 12, dung: true, goi_y: 0, luc: t0 + 1000 });
  state = r.muc_do_chuyen_de;
  assert.ok(r.thay_doi_cap);
  assert.equal(r.thay_doi_cap.huong, 'tang');
  assert.equal(r.thay_doi_cap.tu, 'co_ban');
  assert.equal(r.thay_doi_cap.len, 'van_dung');
  assert.equal(state.so_huu_ti.cap, 2);
  assert.ok(state.so_huu_ti.ly_do_cap.includes('Vận dụng'));

  // 1 bai van_dung nhanh ngay sau khi len bac => KHONG nhay coc len 3
  r = capNhatMucDoChuyenDe(state, { chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ', do_kho: 'van_dung', thoi_gian_giay: 20, dung: true, goi_y: 0, luc: t0 + 2000 });
  state = r.muc_do_chuyen_de;
  assert.equal(r.thay_doi_cap, null);
  assert.equal(state.so_huu_ti.cap, 2);

  // Bai thu 2 van_dung nhanh lien tiep => TU NANG 2 -> 3 (nang_cao)
  r = capNhatMucDoChuyenDe(state, { chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ', do_kho: 'van_dung', thoi_gian_giay: 30, dung: true, goi_y: 0, luc: t0 + 3000 });
  state = r.muc_do_chuyen_de;
  assert.ok(r.thay_doi_cap);
  assert.equal(r.thay_doi_cap.huong, 'tang');
  assert.equal(r.thay_doi_cap.tu, 'van_dung');
  assert.equal(r.thay_doi_cap.len, 'nang_cao');
  assert.equal(state.so_huu_ti.cap, 3);

  // O bac 3, gap kho khan: 1 bai sai het + 1 bai dung goi y 1 + 1 bai dung goi y 2 => 2/3 bai kho => TU HA 3 -> 2
  r = capNhatMucDoChuyenDe(state, { chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ', do_kho: 'nang_cao', thoi_gian_giay: 90, dung: false, goi_y: 1, luc: t0 + 4000 });
  state = r.muc_do_chuyen_de;
  assert.equal(state.so_huu_ti.cap, 3);

  r = capNhatMucDoChuyenDe(state, { chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ', do_kho: 'nang_cao', thoi_gian_giay: 80, dung: true, goi_y: 1, luc: t0 + 5000 });
  state = r.muc_do_chuyen_de;
  assert.equal(state.so_huu_ti.cap, 3);

  r = capNhatMucDoChuyenDe(state, { chuyen_de: 'so_huu_ti', ten_chuyen_de: 'Số hữu tỉ', do_kho: 'nang_cao', thoi_gian_giay: 100, dung: true, goi_y: 2, luc: t0 + 6000 });
  state = r.muc_do_chuyen_de;
  assert.ok(r.thay_doi_cap);
  assert.equal(r.thay_doi_cap.huong, 'giam');
  assert.equal(r.thay_doi_cap.tu, 'nang_cao');
  assert.equal(r.thay_doi_cap.len, 'van_dung');
  assert.equal(state.so_huu_ti.cap, 2);

  // Test quy tac 3 bai van_dung lien tiep dung khong goi y du cham hon nguong => van tu nang len 3
  let state2 = {};
  for (let i = 1; i <= 3; i++) {
    const res = capNhatMucDoChuyenDe(state2, {
      chuyen_de: 'tam_giac',
      ten_chuyen_de: 'Tam giác',
      do_kho: 'van_dung',
      thoi_gian_giay: 70, // cham hon 45s
      dung: true,
      goi_y: 0,
      luc: t0 + i * 1000,
    });
    state2 = res.muc_do_chuyen_de;
    if (i < 3) assert.equal(state2.tam_giac.cap, 2);
    else {
      assert.equal(state2.tam_giac.cap, 3);
      assert.ok(res.thay_doi_cap && res.thay_doi_cap.huong === 'tang');
    }
  }
});

test('chonDoKhoChoBai ton trong khoa cung khi tat tu_dong_do_kho', () => {
  const md = { so_huu_ti: { cap: 3 } };
  assert.equal(chonDoKhoChoBai({ do_kho: 'tu_dong', tu_dong_do_kho: true }, md, 'so_huu_ti'), 'nang_cao');
  assert.equal(chonDoKhoChoBai({ do_kho: 'tu_dong', tu_dong_do_kho: true }, md, 'tam_giac'), 'van_dung');
  assert.equal(chonDoKhoChoBai({ do_kho: 'tu_dong', san_do_kho: 'co_ban', tu_dong_do_kho: true }, md, 'tam_giac'), 'co_ban');
  assert.equal(chonDoKhoChoBai({ do_kho: 'co_ban', tu_dong_do_kho: false }, md, 'so_huu_ti'), 'co_ban');
  assert.equal(chonDoKhoChoBai({ do_kho: 'nang_cao', tu_dong_do_kho: false }, md, 'tam_giac'), 'nang_cao');
  assert.equal(chonDoKhoChoBai({ do_kho: 'thu_thach', tu_dong_do_kho: false }, md, 'tam_giac'), 'thu_thach');
  assert.equal(CAP_DO_KHO[3], 'nang_cao');
  assert.equal(CAP_DO_KHO[4], 'thu_thach');

  const dgQuaDe = danhGiaTocDoChung({
    hom_nay: { so_bai_dung: 4, so_bai_sai_het: 0, dung_goi_y_2: 0, so_qua_nhanh_hom_nay: 3 },
    thong_ke_chuyen_de: [{ canh_bao_qua_de: true }],
  });
  assert.equal(dgQuaDe.trang_thai, 'qua_de');
  assert.match(dgQuaDe.nhan, /quá dễ/i);
});

// ---------- 5. Worker API integration: đo thời gian server, outlier, tự nâng/hạ bậc, khoá cứng, /api/hoc-bo/tong-quan ----------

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
    AGENT_TOKEN: 'tok-agent-test-speed',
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

function giaLapThoiGianBatDau(env, giayTruoc) {
  const p = JSON.parse(env._caiDat.get('hoc_phien'));
  p.bat_dau_luc = Date.now() - giayTruoc * 1000;
  p.tao_luc = p.bat_dau_luc;
  env._caiDat.set('hoc_phien', JSON.stringify(p));
  return p;
}

test('Worker API: do thoi gian server, loc outlier >600s, tu nang 1->2->3 va ha 3->2, khoa cung, tong-quan day du, khong lo dap an', async () => {
  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];

  // Tat bat_buoc_khoa_lam_bai de test luong hoc nhanh & sach, bat tu_dong_do_kho
  const tq0 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq0.status, 200);
  const maHoc = tq0.data.cau_hinh.ma_hoc;
  assert.equal(tq0.data.cau_hinh.do_kho, 'tu_dong');
  assert.equal(tq0.data.cau_hinh.tu_dong_do_kho, true);

  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq0.data.cau_hinh, bat_buoc_khoa_lam_bai: false, bat_ai: false },
  });

  // 1. Mac dinh san_do_kho = 'van_dung': lam 2 bai so_huu_ti (van_dung) trong 20s, 25s => tu nang len nang_cao!
  let lastNop = null;
  for (const giay of [20, 25]) {
    const bm = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
    assert.equal(bm.status, 200);
    assert.equal(bm.data.bai.do_kho, 'van_dung');
    assert.equal(bm.data.bai.dap_an, undefined);
    assert.equal(bm.data.bai.loi_giai, undefined);
    assert.ok(bm.data.bai.bat_dau_luc > 0);

    const p = giaLapThoiGianBatDau(env, giay);
    // Client co tinh gui thoi_gian_giay gia = 999 => server phai bo qua va tu tinh!
    const nop = await goi(env, '/api/hoc/nop', {
      maHoc,
      body: { bai_id: bm.data.bai.bai_id, tra_loi: p.dap_an, thoi_gian_giay: 999 },
    });
    assert.equal(nop.status, 200);
    assert.equal(nop.data.dung, true);
    assert.ok(Math.abs(nop.data.thoi_gian_giay - giay) <= 1, `server phai do ~${giay}s, nhan ${nop.data.thoi_gian_giay}s`);
    assert.equal(nop.data.qua_nhanh, true);
    lastNop = nop.data;
  }
  assert.ok(lastNop.thay_doi_cap, 'sau 2 bai van_dung qua nhanh phai tu nang len nang_cao');
  assert.equal(lastNop.thay_doi_cap.tu, 'van_dung');
  assert.equal(lastNop.thay_doi_cap.len, 'nang_cao');

  // 2. Bai tiep theo o so_huu_ti PHAI la nang_cao! Lam 2 bai trong 30s, 35s => tu nang len thu_thach!
  for (const giay of [30, 35]) {
    const bm = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
    assert.equal(bm.status, 200);
    assert.equal(bm.data.bai.do_kho, 'nang_cao');
    const p = giaLapThoiGianBatDau(env, giay);
    const nop = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm.data.bai.bai_id, tra_loi: p.dap_an } });
    assert.equal(nop.data.dung, true);
    assert.equal(nop.data.qua_nhanh, true);
    lastNop = nop.data;
  }
  assert.ok(lastNop.thay_doi_cap, 'sau 2 bai nang_cao qua nhanh phai tu nang len thu_thach');
  assert.equal(lastNop.thay_doi_cap.tu, 'nang_cao');
  assert.equal(lastNop.thay_doi_cap.len, 'thu_thach');

  // 3. Bai tiep theo o so_huu_ti PHAI la thu_thach! Gia lap 1 bai treo 900s (outlier > 600s) nop dung
  const bmTt = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmTt.status, 200);
  assert.equal(bmTt.data.bai.do_kho, 'thu_thach');
  const pOut = giaLapThoiGianBatDau(env, 900);
  const nopOut = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmTt.data.bai.bai_id, tra_loi: pOut.dap_an } });
  assert.equal(nopOut.data.dung, true);
  assert.ok(nopOut.data.thoi_gian_giay >= 899, 'phai luu thoi_gian_giay that >= 900s');
  assert.equal(nopOut.data.qua_nhanh, false);

  // Kiem tra /api/hoc-bo/tong-quan: outlier 900s co trong lich_su_bai nhung KHONG lam meo tb_giay!
  const tq1 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq1.status, 200);
  // TB cua [20, 25, 30, 35] = 110 / 4 = 28s (neu dinh 900s se len ~202s!)
  assert.ok(tq1.data.tb_giay_hom_nay >= 26 && tq1.data.tb_giay_hom_nay <= 30, `tb_giay_hom_nay=${tq1.data.tb_giay_hom_nay} phai loai outlier 900s`);
  assert.equal(tq1.data.so_qua_nhanh_hom_nay, 4);
  assert.match(tq1.data.danh_gia_chung, /quá dễ/i);
  assert.ok(Array.isArray(tq1.data.lich_su_bai) && tq1.data.lich_su_bai.length === 5);
  assert.ok(tq1.data.lich_su_bai[0].thoi_gian_giay >= 899, 'lich_su_bai van giu so giay that cua bai outlier');

  const stSht = tq1.data.thong_ke_chuyen_de.find((c) => c.ma === 'so_huu_ti');
  assert.ok(stSht);
  assert.equal(stSht.so_bai, 5);
  assert.equal(stSht.so_dung, 5);
  assert.equal(stSht.cap_hien_tai, 'thu_thach');
  assert.equal(stSht.canh_bao_qua_de, true);
  assert.ok(stSht.tb_giay >= 26 && stSht.tb_giay <= 30);
  assert.ok(stSht.nhanh_nhat_giay >= 19 && stSht.nhanh_nhat_giay <= 21);
  assert.equal(stSht.so_qua_nhanh, 4);
  assert.ok(stSht.ly_do_cap && stSht.ly_do_cap.includes('Thử thách'));

  // 4. Lam 2 bai thu_thach tiep theo that bai / dung goi y 2 (tong 3 bai o bac 4: 1 dung + 1 sai het + 1 dung goi y 2) => tu ha 4 -> 3!
  const bmSai = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmSai.data.bai.do_kho, 'thu_thach');
  giaLapThoiGianBatDau(env, 95);
  for (let i = 0; i < 3; i++) {
    await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmSai.data.bai.bai_id, tra_loi: '999999' } });
  }
  const bmGy2 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmGy2.data.bai.do_kho, 'thu_thach');
  await goi(env, '/api/hoc/goi-y', { maHoc, body: { bai_id: bmGy2.data.bai.bai_id } });
  await goi(env, '/api/hoc/goi-y', { maHoc, body: { bai_id: bmGy2.data.bai.bai_id } });
  const pGy2 = giaLapThoiGianBatDau(env, 85);
  const nopGy2 = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmGy2.data.bai.bai_id, tra_loi: pGy2.dap_an } });
  assert.ok(nopGy2.data.thay_doi_cap, 'phai tu ha tu thu_thach ve nang_cao');
  assert.equal(nopGy2.data.thay_doi_cap.huong, 'giam');
  assert.equal(nopGy2.data.thay_doi_cap.len, 'nang_cao');

  // Bai tiep theo se la nang_cao
  const bmSauHa = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmSauHa.data.bai.do_kho, 'nang_cao');
  await goi(env, '/api/hoc/xem-loi-giai', { maHoc, body: { bai_id: bmSauHa.data.bai.bai_id } }); // ket thuc cau nay moi duoc lay cau khac

  // 5. Bo khoa cung do_kho = 'co_ban' va tat tu_dong_do_kho => LUON ra co_ban, khong tu tang!
  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq1.data.cau_hinh, do_kho: 'co_ban', tu_dong_do_kho: false, bat_buoc_khoa_lam_bai: false, bat_ai: false },
  });
  for (let i = 0; i < 4; i++) {
    const bmKhoa = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'tam_giac' } });
    assert.equal(bmKhoa.data.bai.do_kho, 'co_ban');
    const p = giaLapThoiGianBatDau(env, 8);
    const nop = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bmKhoa.data.bai.bai_id, tra_loi: p.dap_an } });
    assert.equal(nop.data.thay_doi_cap, null, 'khi tat tu_dong_do_kho khong duoc tu nang bac');
  }
  const bmKhoa5 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'tam_giac' } });
  assert.equal(bmKhoa5.data.bai.do_kho, 'co_ban');
});

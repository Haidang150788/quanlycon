import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MON_TUOI_MOI_LON,
  CHUYEN_DE_TUOI_MOI_LON,
  TAI_LIEU_TUOI_MOI_LON,
  demSoMauTuoiMoiLon,
  layNganHangTuoiMoiLon,
  sinhBaiTuoiMoiLon,
} from '../src/tuoi_moi_lon.js';
import {
  MON_HOC,
  TAT_CA_CHUYEN_DE,
  chuanHoaHocCauHinhTong,
  sinhBaiTap,
  chamBaiTap,
} from '../src/hoc_tap.js';
import { sinhCauChoGoi } from '../src/dau_truong.js';
import {
  MUC_CAM_XUC,
  TOI_DA_HOI_KHOA_HOC_NGAY,
  phatHienCoDoTuKhoa,
  ghiNhanCheckin,
  tinhChuoiCangThang,
  hoiKhoaHocTuoiTeenAI,
} from '../src/tam_ly.js';
import { ngayVN } from '../src/luat.js';
import { b64u } from '../src/push.js';
import worker from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');

// ---------- Helper DB & Push gia cho Worker API ----------
async function taoEnvGiaVoiPush({ geminiKey = 'test-gemini-key', fetchAI = null } = {}) {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([
    [1, { id: 1, ma: 'aaaaaaaaaa', ten: 'Nha 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }],
  ]);
  const phien = new Map();

  // Tao VAPID key & thue bao push hop le de kiem tra Web Push that qua mock fetch
  const vapidKey = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const vapidJwk = JSON.stringify(await crypto.subtle.exportKey('jwk', vapidKey.privateKey));
  const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const uaPub = b64u.enc(new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey)));
  const auth = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
  const pushSubs = [{ gd: 1, endpoint: 'https://push.example.test/sub/tml', p256dh: uaPub, auth }];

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
        if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: pushSubs.length };
        return null;
      },
      async all() {
        if (s.includes('FROM push_sub WHERE gd=?')) return { results: pushSubs.filter((p) => p.gd === this._args[0]) };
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
    AGENT_TOKEN: 'tok-agent-test-tml',
    VAPID_JWK: vapidJwk,
    VAPID_SUB: 'mailto:test@example.com',
    GEMINI_API_KEY: geminiKey,
    _fetchAI: fetchAI,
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

async function goi(env, urlPath, { method = 'POST', body, cookie, token, maHoc, ip, pending = [] } = {}) {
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
  const res = await worker.fetch(req, env, { waitUntil: (p) => pending.push(p) });
  const data = await res.json();
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

async function dangNhapLayMaHoc(env, { tatKhoaLamBai = true } = {}) {
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  assert.equal(dn.status, 200);
  const cookie = dn.setCookie.split(';')[0];
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq.status, 200);
  const maHoc = tq.data.cau_hinh.ma_hoc;
  if (tatKhoaLamBai) {
    await goi(env, '/api/hoc-bo/cai-dat', {
      cookie,
      body: { ...tq.data.cau_hinh, bat_buoc_khoa_lam_bai: false, bat_ai: false },
    });
  }
  return { cookie, maHoc, cauHinh: tq.data.cau_hinh };
}

// ---------- 1. Mục A: Đủ 60+ câu hỏi (mỗi chuyên đề >= 20), đủ 3 bậc van_dung/nang_cao/thu_thach, không trùng đáp án, đủ bài học tham khảo ----------

test('Muc A tuoi_moi_lon: du 3 chuyen de, >= 60 cau (>=20/chuyen de), phu du van_dung/nang_cao/thu_thach, khong trung dap an, du tai_lieu', () => {
  assert.ok(MON_HOC.some((m) => m.ma === 'tuoi_moi_lon' && m.ten === MON_TUOI_MOI_LON.ten));
  assert.equal(CHUYEN_DE_TUOI_MOI_LON.length, 3);
  assert.deepEqual(
    CHUYEN_DE_TUOI_MOI_LON.map((c) => c.ma),
    ['tml_day_thi', 'tml_an_toan_mang', 'tml_tam_ly_nao'],
  );
  assert.ok(demSoMauTuoiMoiLon() >= 60, `can >= 60 cau hoi, hien co ${demSoMauTuoiMoiLon()}`);

  const kho = layNganHangTuoiMoiLon();
  const allDangBai = new Set();

  for (const cd of CHUYEN_DE_TUOI_MOI_LON) {
    // 1. Bai hoc tham khao chuan y khoa
    const tl = TAI_LIEU_TUOI_MOI_LON[cd.ma];
    assert.ok(tl && tl.tieu_de.length >= 15, `${cd.ma}: thieu tieu_de`);
    assert.ok(tl.tom_tat.length >= 30, `${cd.ma}: thieu tom_tat`);
    assert.ok(Array.isArray(tl.diem_chinh) && tl.diem_chinh.length >= 6, `${cd.ma}: can >= 6 diem_chinh`);
    assert.ok(tl.vi_du && tl.vi_du.length >= 30, `${cd.ma}: thieu vi_du`);

    // 2. Ngan hang cau hoi >= 20 cau moi chuyen de (va >= 20 trong 3 bac van_dung/nang_cao/thu_thach)
    const ds = kho[cd.ma];
    assert.ok(Array.isArray(ds) && ds.length >= 20, `${cd.ma}: can >= 20 cau, hien co ${ds?.length}`);
    const demBac = { co_ban: 0, van_dung: 0, nang_cao: 0, thu_thach: 0 };

    for (const mau of ds) {
      assert.ok(!allDangBai.has(mau.dang_bai), `trung dang_bai: ${mau.dang_bai}`);
      allDangBai.add(mau.dang_bai);
      assert.ok(Object.hasOwn(demBac, mau.do_kho), `do_kho la: ${mau.do_kho}`);
      demBac[mau.do_kho]++;

      assert.ok(mau.de_bai && mau.de_bai.length >= 30, `${mau.dang_bai}: de_bai qua ngan`);
      assert.equal(mau.lua_chon.length, 4, `${mau.dang_bai}: phai co 4 lua chon`);
      assert.ok(Number.isInteger(mau.dap_an) && mau.dap_an >= 0 && mau.dap_an <= 3);
      assert.ok(mau.goi_y_1 && mau.goi_y_1.length >= 20, `${mau.dang_bai}: thieu goi_y_1`);
      assert.ok(mau.goi_y_2 && mau.goi_y_2.length >= 20, `${mau.dang_bai}: thieu goi_y_2`);
      assert.ok(mau.loi_giai && mau.loi_giai.length >= 30, `${mau.dang_bai}: thieu loi_giai`);

      // Khong trung lap dap an trong cung 1 cau
      const normSet = new Set(mau.lua_chon.map((x) => x.trim().toLowerCase()));
      assert.equal(normSet.size, 4, `${mau.dang_bai}: co dap an trung lap`);

      // Sinh bai bang sinhBaiTap & cham thu
      const bai = sinhBaiTap({ chuyen_de: cd.ma, dang_bai: mau.dang_bai, seed: 1234 + allDangBai.size });
      assert.equal(bai.mon, 'tuoi_moi_lon');
      assert.equal(bai.kieu, 'trac_nghiem');
      assert.deepEqual(bai.lua_chon.map((o) => o.ma), ['A', 'B', 'C', 'D']);
      for (const o of bai.lua_chon) {
        assert.equal(o.la_dung, undefined);
        assert.equal(o.dung, undefined);
      }
      assert.equal(chamBaiTap(bai, bai.dap_an).dung, true);
    }

    assert.ok(demBac.van_dung >= 5, `${cd.ma}: thieu cau van_dung (${demBac.van_dung})`);
    assert.ok(demBac.nang_cao >= 5, `${cd.ma}: thieu cau nang_cao (${demBac.nang_cao})`);
    assert.ok(demBac.thu_thach >= 5, `${cd.ma}: thieu cau thu_thach (${demBac.thu_thach})`);
    assert.ok(demBac.van_dung + demBac.nang_cao + demBac.thu_thach >= 20, `${cd.ma}: can >= 20 cau tu van_dung tro len`);
  }

  // Tuong thich nguoc cau hinh gia dinh cu (4 mon, chua co tuoi_moi_lon) -> tu bat tuoi_moi_lon + 3 chuyen de!
  const cfg4MonCu = {
    bat: true,
    mon_bat: ['toan', 'lich_su', 'khoa_hoc', 'xa_hoi'],
    ty_le_toan: 50,
    chuyen_de: ['so_huu_ti', 'so_thuc', 'goc_song_song', 'tam_giac', 'thong_ke', 'ls_viet_nam', 'ls_the_gioi', 'kh_vat_ly_hoa', 'kh_sinh_vu_tru', 'xh_dia_ly', 'xh_doi_song'],
    do_kho: 'tu_dong',
    san_do_kho: 'van_dung',
    tu_dong_do_kho: true,
  };
  const rNang = chuanHoaHocCauHinhTong(cfg4MonCu, cfg4MonCu);
  assert.equal(rNang.loi, undefined);
  assert.ok(rNang.cau_hinh.mon_bat.includes('tuoi_moi_lon'), 'phai tu dong bat tuoi_moi_lon khi doc KV cu');
  assert.ok(rNang.cau_hinh.chuyen_de.includes('tml_day_thi'));
  assert.ok(rNang.cau_hinh.chuyen_de.includes('tml_an_toan_mang'));
  assert.ok(rNang.cau_hinh.chuyen_de.includes('tml_tam_ly_nao'));

  // Neu bo chu dong tat tuoi_moi_lon -> ton trong, khong tu bat lai
  const rTat = chuanHoaHocCauHinhTong(
    { ...rNang.cau_hinh, mon_bat: ['toan', 'lich_su', 'khoa_hoc', 'xa_hoi'] },
    rNang.cau_hinh,
  );
  assert.equal(rTat.cau_hinh.mon_bat.includes('tuoi_moi_lon'), false);
  const rDocLai = chuanHoaHocCauHinhTong(rTat.cau_hinh, rTat.cau_hinh);
  assert.equal(rDocLai.cau_hinh.mon_bat.includes('tuoi_moi_lon'), false);

  // Hoat dong tron tru trong Dau truong 3 goi
  const cfgChiTml = chuanHoaHocCauHinhTong({
    mon_bat: ['tuoi_moi_lon'],
    chuyen_de: ['tml_day_thi', 'tml_an_toan_mang', 'tml_tam_ly_nao'],
  }).cau_hinh;
  const cauDt = sinhCauChoGoi({ cfg: cfgChiTml, loai_goi: 'goi_15', seed: 777 });
  assert.equal(cauDt.mon, 'tuoi_moi_lon');
  assert.equal(cauDt.lua_chon.length, 4);
  assert.match(cauDt.dap_an_dung_id, /^[A-D]$/);
});

// ---------- 2. Mục B: Check-in cảm xúc 3 giây + Push khi `muon_noi_chuyen` hoặc chuỗi 3 ngày mệt/căng thẳng (chống spam 1/ngày) ----------

test('Muc B Check-in: cho check-in ngoai gio lam bai, ban Push ngay khi muon_noi_chuyen & khi chuoi >=3 ngay met/cang_thang (chong spam 1/ngay)', async () => {
  const env = await taoEnvGiaVoiPush();
  const { cookie, maHoc } = await dangNhapLayMaHoc(env, { tatKhoaLamBai: false }); // bat_buoc_khoa_lam_bai = true!

  const pushCalls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    pushCalls.push({ url: String(url), method: init?.method });
    return new Response('', { status: 201 });
  };

  try {
    // 1. Du chua bat che do lam bai (bat_buoc_khoa_lam_bai=true, chua khoa web), con van check-in duoc ngay!
    const pending1 = [];
    const r1 = await goi(env, '/api/hoc/tam-ly/checkin', {
      maHoc,
      body: { muc: 'muon_noi_chuyen' },
      pending: pending1,
    });
    assert.equal(r1.status, 200);
    await Promise.all(pending1);
    assert.equal(r1.data.checkin.muc, 'muon_noi_chuyen');
    assert.ok(r1.data.da_gui_push.includes('muon_noi_chuyen'));
    assert.equal(pushCalls.length, 1, 'chon muon_noi_chuyen phai ban Web Push ngay');

    // 2. Gia lap 2 ngay truoc (hom kia + hom qua) con deu bao hoi_met / cang_thang
    const now = Date.now();
    const stCu = JSON.parse(env._caiDat.get('tam_ly_con'));
    stCu.checkins = [
      { ngay: ngayVN(now - 2 * 864e5), muc: 'hoi_met', cap_nhat_luc: now - 2 * 864e5 },
      { ngay: ngayVN(now - 1 * 864e5), muc: 'cang_thang', cap_nhat_luc: now - 1 * 864e5 },
    ];
    stCu.canh_bao_chuoi_ngay = '';
    env._caiDat.set('tam_ly_con', JSON.stringify(stCu));

    // Hom nay con bam cang_thang -> du 3 ngay lien tiep -> ban Push canh bao chuoi!
    const pending2 = [];
    const r2 = await goi(env, '/api/hoc/tam-ly/checkin', {
      maHoc,
      body: { muc: 'cang_thang' },
      pending: pending2,
    });
    assert.equal(r2.status, 200);
    await Promise.all(pending2);
    assert.equal(r2.data.chuoi_cang_thang, 3);
    assert.ok(r2.data.da_gui_push.includes('chuoi_cang_thang'));
    assert.equal(pushCalls.length, 2, 'chuoi 3 ngay met/cang thang phai ban Web Push');

    // Con bam doi sang hoi_met cung ngay -> CHONG SPAM (toi da 1 canh bao chuoi / ngay)
    const pending3 = [];
    const r3 = await goi(env, '/api/hoc/tam-ly/checkin', {
      maHoc,
      body: { muc: 'hoi_met' },
      pending: pending3,
    });
    assert.equal(r3.status, 200);
    await Promise.all(pending3);
    assert.equal(r3.data.da_gui_push.length, 0, 'khong duoc ban lai canh bao chuoi trong cung 1 ngay');
    assert.equal(pushCalls.length, 2);

    // 3. Bo xem GET /api/hoc-bo/tam-ly -> thay bieu do 14 ngay + co_canh_bao_chuoi = true
    const bo = await goi(env, '/api/hoc-bo/tam-ly', { method: 'GET', cookie });
    assert.equal(bo.status, 200);
    assert.equal(bo.data.checkin_14_ngay.length, 14);
    assert.equal(bo.data.chuoi_cang_thang, 3);
    assert.equal(bo.data.co_canh_bao_chuoi, true);
    assert.equal(bo.data.checkin_hom_nay.muc, 'hoi_met');
  } finally {
    globalThis.fetch = origFetch;
  }
});

// ---------- 3. Mục B: Hộp thư 2 chiều "Nhắn riêng cho Bố" + Push + phản hồi + đánh dấu đã đọc ----------

test('Muc B Hop thu 2 chieu: con gui tin + ban Push + bo doc/tra loi + con doc xoa badge chua doc', async () => {
  const env = await taoEnvGiaVoiPush();
  const { cookie, maHoc } = await dangNhapLayMaHoc(env);

  const pushCalls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    pushCalls.push(String(url));
    return new Response('', { status: 201 });
  };

  try {
    // Tin qua ngan (<10 ky tu) -> 400
    const rNgan = await goi(env, '/api/hoc/tam-ly/nhan-bo', { maHoc, body: { noi_dung: 'Bo oi' } });
    assert.equal(rNgan.status, 400);

    // Con gui tin hop le -> luu + ban Push ngay
    const pending = [];
    const rGui = await goi(env, '/api/hoc/tam-ly/nhan-bo', {
      maHoc,
      body: { noi_dung: 'Bố ơi tối nay bố dành 15 phút nói chuyện với con về chuyện ở lớp nhé.' },
      pending,
    });
    assert.equal(rGui.status, 200);
    await Promise.all(pending);
    assert.equal(pushCalls.length, 1, 'con gui tin nhan rieng phai ban Web Push ngay ve bo');
    const tinId = rGui.data.tin.id;

    // Phia bo: thay 1 tin chua doc (bat buoc dang nhap PIN)
    const noAuth = await goi(env, '/api/hoc-bo/tam-ly', { method: 'GET' });
    assert.equal(noAuth.status, 401);

    const bo1 = await goi(env, '/api/hoc-bo/tam-ly', { method: 'GET', cookie });
    assert.equal(bo1.status, 200);
    assert.equal(bo1.data.so_tin_chua_doc, 1);
    assert.equal(bo1.data.tin_nhan[0].id, tinId);

    // Bo tra loi tin nhan
    const boRp = await goi(env, '/api/hoc-bo/tam-ly/tra-loi', {
      cookie,
      body: { id: tinId, tra_loi: 'Tối nay ăn cơm xong hai bố con mình ra ban công nói chuyện riêng nhé!' },
    });
    assert.equal(boRp.status, 200);
    assert.equal(boRp.data.so_tin_chua_doc, 0);
    assert.match(boRp.data.tin_nhan[0].bo_tra_loi, /ban công/);

    // Phia con: thay badge so_hoi_am_chua_doc = 1
    const con1 = await goi(env, '/api/hoc/tam-ly/trang-thai', { method: 'GET', maHoc });
    assert.equal(con1.status, 200);
    assert.equal(con1.data.so_hoi_am_chua_doc, 1);

    // Con goi /api/hoc/tam-ly/da-doc -> xoa badge ve 0
    const daDoc = await goi(env, '/api/hoc/tam-ly/da-doc', { maHoc, body: {} });
    assert.equal(daDoc.status, 200);
    assert.equal(daDoc.data.so_hoi_am_chua_doc, 0);

    // Bo danh dau "Da doc / se noi truc tiep" tren 1 tin thu hai
    const rGui2 = await goi(env, '/api/hoc/tam-ly/nhan-bo', {
      maHoc,
      body: { noi_dung: 'Con có thêm câu hỏi về bài kiểm tra tuần sau muốn hỏi bố.' },
    });
    assert.equal(rGui2.status, 200);
    const boDirect = await goi(env, '/api/hoc-bo/tam-ly/tra-loi', {
      cookie,
      body: { id: rGui2.data.tin.id, noi_truc_tiep: true },
    });
    assert.equal(boDirect.status, 200);
    assert.equal(boDirect.data.tin_nhan[0].bo_noi_truc_tiep, true);
  } finally {
    globalThis.fetch = origFetch;
  }
});

// ---------- 4. Mục C: Góc hỏi đáp khoa học — từ chối khi có bài đang mở (409), riêng tư 100%, cờ đỏ + Push, công tắc tắt & trần 15/ngày ----------

test('Muc C Goc hoi dap khoa hoc: chan 409 khi dang co bai mo (luyen le, dau truong, o chu), khong luu cau hoi thuong, co do ban Push, ton trong cong tac & tran 15/ngay', async () => {
  const aiCalls = [];
  let aiResponder = async () => new Response(JSON.stringify({
    candidates: [{
      content: {
        parts: [{
          text: JSON.stringify({
            tra_loi: 'Mộng tinh là hiện tượng sinh lý hoàn toàn bình thường ở tuổi dậy thì do hormone hoạt động, con cứ vệ sinh sạch sẽ và yên tâm nhé.',
            tu_choi_bai_tap: false,
            co_do: false,
            loai_co_do: '',
            tom_tat_an_toan: '',
          }),
        }],
      },
    }],
  }), { status: 200, headers: { 'content-type': 'application/json' } });

  const env = await taoEnvGiaVoiPush({
    geminiKey: 'fake-gemini-key-test',
    fetchAI: async (url, init) => {
      aiCalls.push({ url: String(url), body: init?.body });
      return aiResponder(url, init);
    },
  });
  const { cookie, maHoc } = await dangNhapLayMaHoc(env);

  const pushCalls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    pushCalls.push(String(url));
    return new Response('', { status: 201 });
  };

  try {
    // 1. Dang mo bai Luyen tung cau -> TU CHOI 409 (khong goi Gemini!)
    const baiMoi = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { mon: 'toan' } });
    assert.equal(baiMoi.status, 200);
    const chanLuyenLe = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Vì sao tuổi dậy thì hay bị vỡ giọng vậy ạ?' },
    });
    assert.equal(chanLuyenLe.status, 409);
    assert.match(chanLuyenLe.data.loi, /Hãy nộp hoặc hoàn thành câu đang làm/);
    assert.equal(chanLuyenLe.data.loai_bai_mo, 'bai_dang_lam');
    assert.equal(aiCalls.length, 0);

    // Xoa phien bai dang lam, mo Dau truong -> TU CHOI 409!
    env._caiDat.delete('hoc_phien');
    const dtBd = await goi(env, '/api/hoc/goi/bat-dau', { maHoc, body: { goi: 'goi_10' } });
    assert.equal(dtBd.status, 200);
    const chanDt = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Vì sao tuổi dậy thì hay bị nổi mụn trứng cá?' },
    });
    assert.equal(chanDt.status, 409);
    assert.equal(chanDt.data.loai_bai_mo, 'dau_truong');
    env._caiDat.delete('goi_hien_tai');

    // Mo O chu -> TU CHOI 409!
    const ocBd = await goi(env, '/api/hoc/ochu/bat-dau', { maHoc, body: { loai: 'vua' } });
    assert.equal(ocBd.status, 200);
    const chanOc = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Ngủ bao nhiêu tiếng mỗi đêm là tốt nhất cho chiều cao?' },
    });
    assert.equal(chanOc.status, 409);
    assert.equal(chanOc.data.loai_bai_mo, 'o_chu');
    env._caiDat.delete('ochu_hien_tai');

    // 2. Khong con bai nao mo -> hoi cau khoa hoc binh thuong thanh cong + QUYEN RIENG TU 100%!
    const cauHoiRiengTu = 'Bi mat rieng tu 99812: Vì sao tuổi dậy thì lại có hiện tượng mộng tinh vào ban đêm?';
    const rOk = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: cauHoiRiengTu },
    });
    assert.equal(rOk.status, 200);
    assert.equal(rOk.data.co_do, false);
    assert.equal(rOk.data.nguon, 'ai');
    assert.equal(rOk.data.so_luot_hoi_hom_nay, 1);
    assert.equal(rOk.data.con_luot_hoi_hom_nay, TOI_DA_HOI_KHOA_HOC_NGAY - 1);
    assert.equal(pushCalls.length, 0, 'cau hoi khoa hoc binh thuong KHONG duoc ban Push');

    // Kiem chung TUYET DOI KHONG luu noi dung cau hoi binh thuong vao KV phia bo hay nhat_ky!
    const rawKv = env._caiDat.get('tam_ly_con') || '';
    assert.ok(!rawKv.includes('99812'), 'CAM luu noi dung cau hoi thuong vao KV');
    assert.ok(!rawKv.includes('mộng tinh'), 'CAM luu noi dung cau hoi/tra loi thuong vao KV');
    const boXem = await goi(env, '/api/hoc-bo/tam-ly', { method: 'GET', cookie });
    assert.equal(boXem.status, 200);
    assert.equal(boXem.data.so_luot_hoi_hom_nay, 1);
    assert.equal(boXem.data.so_luot_hoi_tuan, 1);
    assert.equal(boXem.data.canh_bao_an_toan.length, 0);
    assert.ok(!JSON.stringify(boXem.data).includes('99812'));

    // 3. Phat hien CO DO AN TOAN (ca tu AI lan bo loc tu khoa du phong khi AI bo sot!)
    // Ca 3a: AI bo sot (tra co_do: false) nhung cau hoi chua tu khoa khan cap -> bo loc server VAN BAT & BAN PUSH!
    aiResponder = async () => new Response(JSON.stringify({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              tra_loi: 'Con hãy nói chuyện ngay với bố mẹ nhé.',
              tu_choi_bai_tap: false,
              co_do: false,
              loai_co_do: '',
              tom_tat_an_toan: '',
            }),
          }],
        },
      }],
    }), { status: 200, headers: { 'content-type': 'application/json' } });

    const pendingRed1 = [];
    const rRed1 = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Có người lạ trên game đang ép chụp ảnh nhạy cảm và tống tiền em' },
      pending: pendingRed1,
    });
    assert.equal(rRed1.status, 200);
    await Promise.all(pendingRed1);
    assert.equal(rRed1.data.co_do, true, 'bo loc tu khoa server phai bat co do ngay ca khi model bo sot');
    assert.equal(pushCalls.length, 1, 'phai ban Push khan ve dien thoai bo');

    // Ca 3b: AI phat hien co do qua JSON (khong trung tu khoa) -> VAN LUU CANH BAO & BAN PUSH!
    aiResponder = async () => new Response(JSON.stringify({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              tra_loi: 'Con không đơn độc đâu, hãy nói ngay với bố mẹ hoặc gọi Tổng đài 111 miễn phí 24/7 nhé.',
              tu_choi_bai_tap: false,
              co_do: true,
              loai_co_do: 'nguy_co_tam_ly_nang',
              tom_tat_an_toan: 'Con có biểu hiện suy sụp tâm lý kéo dài cần bố lắng nghe và hỗ trợ sớm.',
            }),
          }],
        },
      }],
    }), { status: 200, headers: { 'content-type': 'application/json' } });

    const pendingRed2 = [];
    const rRed2 = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Mấy tuần nay em thấy trống rỗng hoàn toàn và nghĩ không ai cần mình nữa' },
      pending: pendingRed2,
    });
    assert.equal(rRed2.status, 200);
    await Promise.all(pendingRed2);
    assert.equal(rRed2.data.co_do, true);
    assert.equal(pushCalls.length, 2);

    const boRed = await goi(env, '/api/hoc-bo/tam-ly', { method: 'GET', cookie });
    assert.equal(boRed.data.canh_bao_an_toan.length, 2);
    assert.equal(boRed.data.canh_bao_an_toan[0].loai_co_do, 'nguy_co_tam_ly_nang');
    assert.equal(boRed.data.canh_bao_an_toan[1].loai_co_do, 'xam_hai_du_do');

    // 4. Cong tac tat bat_hoi_tuoi_teen = false -> chan 403
    const boTat = await goi(env, '/api/hoc-bo/tam-ly/cau-hinh', {
      cookie,
      body: { bat_hoi_tuoi_teen: false },
    });
    assert.equal(boTat.status, 200);
    assert.equal(boTat.data.bat_hoi_tuoi_teen, false);

    const rBiTat = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Tại sao dopamine từ video ngắn làm mình khó tập trung?' },
    });
    assert.equal(rBiTat.status, 403);

    // Bat lai -> kiem tra gioi han 15 luot/ngay (hien da dung 3 luot -> dat len 15 de kiem 429)
    await goi(env, '/api/hoc-bo/tam-ly/cau-hinh', { cookie, body: { bat_hoi_tuoi_teen: true } });
    const stFull = JSON.parse(env._caiDat.get('tam_ly_con'));
    stFull.luot_hoi_ngay = { ngay: ngayVN(Date.now()), dem: TOI_DA_HOI_KHOA_HOC_NGAY };
    env._caiDat.set('tam_ly_con', JSON.stringify(stFull));

    const rVuot = await goi(env, '/api/hoc/tam-ly/hoi-khoa-hoc', {
      maHoc,
      body: { cau_hoi: 'Làm sao cải thiện giấc ngủ sâu ở tuổi dậy thì?' },
    });
    assert.equal(rVuot.status, 429);
  } finally {
    globalThis.fetch = origFetch;
  }
});

// ---------- 5. Unit test thuần: bộ lọc từ khoá cờ đỏ không dấu/có dấu & fallback khi thiếu GEMINI_API_KEY ----------

test('tam_ly.js: bo loc co do bat ca co dau lan khong dau, va fallback an toan khi thieu GEMINI_API_KEY', async () => {
  assert.equal(phatHienCoDoTuKhoa('Em thay muon tu tu qua').co_do, true);
  assert.equal(phatHienCoDoTuKhoa('Bạn ấy bị ép chụp ảnh khoả thân').co_do, true);
  assert.equal(phatHienCoDoTuKhoa('Con bị đánh hội đồng ở trường sợ đi học').co_do, true);
  assert.equal(phatHienCoDoTuKhoa('Vì sao tuổi dậy thì hay mọc mụn trứng cá?').co_do, false);

  // Fallback khong co GEMINI_API_KEY: cau hoi bai tap -> tu_choi_bai_tap = true; cau co do -> co_do = true + 111
  const fbBt = await hoiKhoaHocTuoiTeenAI({}, 'Giải phương trình tìm x giúp em với');
  assert.equal(fbBt.nguon, 'fallback');
  assert.equal(fbBt.tu_choi_bai_tap, true);
  assert.equal(fbBt.co_do, false);

  const fbCd = await hoiKhoaHocTuoiTeenAI({}, 'Em rất tuyệt vọng và muốn cắt tay');
  assert.equal(fbCd.nguon, 'fallback');
  assert.equal(fbCd.co_do, true);
  assert.match(fbCd.tra_loi, /111/);

  // Kiem tra bao ve Wi-Fi nha ap dung len /api/hoc/tam-ly/checkin
  const env = await taoEnvGiaVoiPush();
  const { cookie, maHoc, cauHinh } = await dangNhapLayMaHoc(env);
  await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...cauHinh, chi_hoc_o_nha: true, wifi_cho_phep: ['HomeNet'], ip_nha_cho_phep: '203.0.113.5' },
  });
  const rNgoai = await goi(env, '/api/hoc/tam-ly/checkin', {
    maHoc,
    ip: '198.51.100.99',
    body: { muc: 'rat_on' },
  });
  assert.equal(rNgoai.status, 403);
});

// ---------- 6. UI & Cú pháp: hoc.html giữ nguyên dải cảnh báo đỏ cấm AI, đủ check-in/hộp thư/hỏi khoa học; index.html & demo.js hợp lệ ----------

test('UI hoc.html, index.html va demo.js: giu nguyen dai canh bao do cam dung AI, du thanh phan tuoi moi lon va dung cu phap JS', () => {
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const idxHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  // Giu nguyen van dai canh bao do cam dung AI tren hoc.html!
  const canhBaoChuan = 'Con không được sử dụng trợ giúp bên ngoài, bao gồm tất cả các model AI từ máy tính/điện thoại hay bất kỳ nguồn nào khác, nếu bị phát hiện sẽ phạt nặng';
  assert.ok(hocHtml.includes(canhBaoChuan), 'hoc.html PHAI giu nguyen van dai canh bao do cam dung AI');

  for (const id of [
    'thanhTamLy', 'tmlMoodBtns', 'nutMoHopThuBo', 'nutMoHoiKhoaHoc',
    'modalHopThuBo', 'modalHoiKhoaHoc', 'camKetRiengTuBox', 'nutGuiTinBo', 'nutGuiCauHoiKhoaHoc',
    'mon-tuoi_moi_lon', 'tam-ly/checkin', 'tam-ly/nhan-bo', 'tam-ly/hoi-khoa-hoc',
  ]) {
    assert.ok(hocHtml.includes(id), `hoc.html thieu ${id}`);
  }
  assert.ok(
    hocHtml.includes('bố không đọc các câu hỏi bình thường của con'),
    'hoc.html phai hien cam ket quyen rieng tu minh bach',
  );

  for (const id of [
    'theTamLy', 'tmlChart14', 'tmlChuoiCanhBao', 'tmlDsTinBo',
    'tmlBatHoiTeen', 'tmlCanhBaoBox', 'Chưa có cảnh báo an toàn nào',
    'hoc-bo/tam-ly', 'hoc-bo/tam-ly/tra-loi', 'hoc-bo/tam-ly/cau-hinh',
  ]) {
    assert.ok(idxHtml.includes(id), `index.html thieu ${id}`);
  }

  for (const k of ['tuoi_moi_lon', 'tml_day_thi', 'tml_an_toan_mang', 'tml_tam_ly_nao', 'hoc-bo/tam-ly']) {
    assert.ok(demoJs.includes(k), `demo.js thieu ${k}`);
  }

  // Kiem cu phap 100% <script> trong hoc.html, index.html va demo.js
  for (const [ten, html] of [['hoc.html', hocHtml], ['index.html', idxHtml]]) {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(scripts.length > 0, `${ten} phai co script`);
    for (const m of scripts) {
      assert.doesNotThrow(() => new Function(m[1]), `${ten} co loi cu phap JS`);
    }
  }
  assert.doesNotThrow(() => new Function(demoJs), 'demo.js co loi cu phap JS');
});

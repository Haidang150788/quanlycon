import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dangChan,
  dangGioKhoa,
  chuanHoaCauHinh,
  chuanHoaQuyChoi,
  capNhatQuyChoi,
  giayConLive,
  batDauQuyChoi,
  tamDungQuyChoi,
  dieuChinhQuyChoi,
  caiDatQuyChoi,
  ngayVN,
} from '../src/luat.js';
import worker from '../src/index.js';

// Tao timestamp UTC tu ngay + gio VN (UTC+7), vd lucVN('2026-12-10', '20:30:00')
const lucVN = (ngay, gio = '00:00:00') => Date.parse(`${ngay}T${gio}+07:00`);

// ---------- 1. Logic thuan quy_choi trong luat.js ----------

test('ngayVN tinh dung theo Asia/Ho_Chi_Minh (+07:00) qua moc 00:00', () => {
  assert.equal(ngayVN(Date.parse('2026-12-10T16:59:59Z')), '2026-12-10'); // 23:59:59 VN
  assert.equal(ngayVN(Date.parse('2026-12-10T17:00:00Z')), '2026-12-11'); // 00:00:00 VN
});

test('cong quy lan dau khi bat + cong don nhieu ngay khong gioi han (tran_phut = 0)', () => {
  const t1 = lucVN('2026-12-10', '08:00:00');
  // Lan dau bat => cong ngay 10 phut (600s) va dat ngay_cong = 2026-12-10
  const r1 = caiDatQuyChoi(chuanHoaQuyChoi({}), { bat: true, phut_ngay: 10, tran_phut: 0 }, t1);
  assert.equal(r1.quy.bat, true);
  assert.equal(r1.quy.giay_con, 600);
  assert.equal(r1.quy.ngay_cong, '2026-12-10');

  // Goi lai trong cung ngay => KHONG cong dup
  const rSame = capNhatQuyChoi(r1.quy, lucVN('2026-12-10', '23:59:59'), false);
  assert.equal(rSame.quy.giay_con, 600);
  assert.equal(rSame.doi, false);

  // Qua 00:00 (+07:00) sang ngay 11 => cong +10 phut = 1200s
  const r2 = capNhatQuyChoi(r1.quy, lucVN('2026-12-11', '00:00:01'), false);
  assert.equal(r2.quy.giay_con, 1200);
  assert.equal(r2.quy.ngay_cong, '2026-12-11');
  assert.equal(r2.doi, true);

  // Bo qua 5 ngay lien (khong mo may tu 11 -> 16) => cong 5 * 600 = 3000s => tong 4200s (70 phut), khong bi cat tran
  const r3 = capNhatQuyChoi(r2.quy, lucVN('2026-12-16', '09:00:00'), false);
  assert.equal(r3.quy.giay_con, 4200);
  assert.equal(r3.quy.ngay_cong, '2026-12-16');
});

test('tran_phut > 0 kep quy toi da ca luc tam dung lan luc dang choi qua nua dem', () => {
  // Tam dung: co 25 phut (1500s), tran 30 phut (1800s), qua 2 ngay (+20p) => kep 1800s
  const qDung = chuanHoaQuyChoi({ bat: true, phut_ngay: 10, tran_phut: 30, giay_con: 1500, ngay_cong: '2026-12-10' });
  const rDung = capNhatQuyChoi(qDung, lucVN('2026-12-12', '07:00:00'), false);
  assert.equal(rDung.quy.giay_con, 1800);
  assert.equal(rDung.quy.ngay_cong, '2026-12-12');

  // Dang choi qua nua dem: luc 23:55 con 10 phut (het_luc = 00:05), tran 12 phut (720s).
  // Luc 00:01 ngay moi: con 4 phut + cong 10 phut = 14 phut => kep 12 phut (720s) tinh tu 00:01.
  const t0001 = lucVN('2026-12-11', '00:01:00');
  const qChoi = chuanHoaQuyChoi({
    bat: true, phut_ngay: 10, tran_phut: 12, giay_con: 600,
    ngay_cong: '2026-12-10', dang_choi: true, het_luc: lucVN('2026-12-11', '00:05:00'),
  });
  const rChoi = capNhatQuyChoi(qChoi, t0001, false);
  assert.equal(rChoi.quy.dang_choi, true);
  assert.equal(rChoi.quy.ngay_cong, '2026-12-11');
  assert.equal(giayConLive(rChoi.quy, t0001), 720);
  assert.equal(rChoi.quy.het_luc, t0001 + 720 * 1000);
});

test('bat dau, dem nguoc, tam dung bao luu giay va het gio tu bat chan lai', () => {
  const t0 = lucVN('2026-12-10', '15:00:00');
  const q0 = chuanHoaQuyChoi({ bat: true, phut_ngay: 10, tran_phut: 0, giay_con: 600, ngay_cong: '2026-12-10' });
  const chBase = { bat: true, giai_lao: [], mo_tam_den: 0, gio_khoa: [] };

  // Truoc khi bat dau => dang chan
  assert.equal(dangChan({ ...chBase, quy_choi: q0 }, t0), true);

  // Bat dau choi => het_luc = t0 + 600_000, khong chan
  const st = batDauQuyChoi(q0, t0, false);
  assert.equal(st.loi, undefined);
  assert.equal(st.quy.dang_choi, true);
  assert.equal(st.quy.het_luc, t0 + 600e3);
  assert.equal(dangChan({ ...chBase, quy_choi: st.quy }, t0 + 1000), false);
  assert.equal(giayConLive(st.quy, t0 + 1500), 599); // ceil((600000 - 1500)/1000) = 599

  // Tam dung sau 125.4 giay => floor((600000 - 125400)/1000) = 474 giay, bat chan lai ngay
  const td = tamDungQuyChoi(st.quy, t0 + 125400);
  assert.equal(td.quy.dang_choi, false);
  assert.equal(td.quy.het_luc, 0);
  assert.equal(td.quy.giay_con, 474);
  assert.equal(dangChan({ ...chBase, quy_choi: td.quy }, t0 + 125400), true);

  // Choi tiep roi chay qua han => het gio tu chot 0 va bat chan lai ngay
  const st2 = batDauQuyChoi(td.quy, t0 + 200e3, false);
  assert.equal(st2.quy.het_luc, t0 + 200e3 + 474e3);
  const het = capNhatQuyChoi(st2.quy, t0 + 200e3 + 474e3, false);
  assert.equal(het.quy.dang_choi, false);
  assert.equal(het.quy.giay_con, 0);
  assert.equal(het.quy.het_luc, 0);
  assert.equal(het.vuaHetGio, true);
  assert.equal(dangChan({ ...chBase, quy_choi: het.quy }, t0 + 200e3 + 474e3), true);

  // Het 00:00 => khong cho bat dau
  const khongDuoc = batDauQuyChoi(het.quy, t0 + 700e3, false);
  assert.match(khongDuoc.loi, /hết/i);
});

test('uu tien gio khoa man hinh (gio ngu): chan bat dau & tu tam dung bao luu giay', () => {
  const ma = new Set(['roblox']);
  const { cau_hinh: ch } = chuanHoaCauHinh({ bat: true, nen_tang: ['roblox'], gio_khoa: [{ tu: '22:00', den: '06:00' }] }, ma);
  const tNgu = lucVN('2026-12-10', '22:05:00');
  const tNgay = lucVN('2026-12-10', '21:55:00');

  assert.equal(dangGioKhoa(ch, tNgay), false);
  assert.equal(dangGioKhoa(ch, tNgu), true);

  // Dang trong gio ngu => khong cho bat dau choi
  const q = chuanHoaQuyChoi({ bat: true, phut_ngay: 10, giay_con: 600, ngay_cong: '2026-12-10' });
  const ko = batDauQuyChoi(q, tNgu, dangGioKhoa(ch, tNgu));
  assert.match(ko.loi, /khoá màn hình/i);

  // Bat dau luc 21:55 (het_luc 22:05), den 22:00 cham gio khoa => tu dong tam dung, giu nguyen 5 phut (300s)
  const st = batDauQuyChoi(q, tNgay, false);
  assert.equal(dangChan({ ...ch, quy_choi: st.quy }, tNgay + 1000), false);

  const t2200 = lucVN('2026-12-10', '22:00:00');
  assert.equal(dangChan({ ...ch, quy_choi: st.quy }, t2200), true);
  const tuDung = capNhatQuyChoi(st.quy, t2200, dangGioKhoa(ch, t2200));
  assert.equal(tuDung.quy.dang_choi, false);
  assert.equal(tuDung.quy.het_luc, 0);
  assert.equal(tuDung.quy.giay_con, 300);
  assert.equal(tuDung.doi, true);
});

test('dieu chinh quy choi (+5p, -5p, dat tuy y) ca luc dung lan luc dang choi', () => {
  const t0 = lucVN('2026-12-10', '16:00:00');
  let q = chuanHoaQuyChoi({ bat: true, phut_ngay: 10, giay_con: 600, ngay_cong: '2026-12-10' });
  q = dieuChinhQuyChoi(q, 300, null, t0).quy; // +5p -> 900s
  assert.equal(q.giay_con, 900);
  q = dieuChinhQuyChoi(q, -1200, null, t0).quy; // -20p -> kep ve 0
  assert.equal(q.giay_con, 0);
  q = dieuChinhQuyChoi(q, 0, 480, t0).quy; // dat 8p
  assert.equal(q.giay_con, 480);

  // Dang choi: cong +5p keo dai het_luc; tru qua so du => tu dung ve 0
  q = batDauQuyChoi(q, t0, false).quy;
  q = dieuChinhQuyChoi(q, 300, null, t0 + 60e3).quy; // con 7p + 5p = 12p
  assert.equal(q.dang_choi, true);
  assert.equal(giayConLive(q, t0 + 60e3), 720);
  q = dieuChinhQuyChoi(q, -900, null, t0 + 60e3).quy; // -15p => dung luon ve 0
  assert.equal(q.dang_choi, false);
  assert.equal(q.giay_con, 0);
  assert.equal(q.het_luc, 0);
});

// ---------- 2. Kiem thu API Worker end-to-end voi D1 gia lap trong RAM ----------

function taoEnvGia() {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([[1, { id: 1, ma: 'aaaaaaaaaa', ten: 'Nha 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }]]);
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
        if (s.includes('FROM may WHERE gd=?')) return { results: [...may.values()] };
        if (s.includes('FROM nhat_ky WHERE gd=?')) return { results: nhatKy.slice().reverse() };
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

async function goi(env, path, { method = 'POST', body, cookie, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers['cookie'] = cookie;
  if (token) headers['authorization'] = `Bearer ${token}`;
  const req = new Request('https://example.test' + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, { waitUntil() {} });
  const data = await res.json();
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

test('API worker: bo me cai dat/bat/dung/dieu chinh + agent bat_dau/tam_dung/dong_bo + khoa may tu tam dung', async () => {
  const env = taoEnvGia();
  // Dang nhap lay cookie phien
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  assert.equal(dn.status, 200);
  const cookie = dn.setCookie.split(';')[0];

  // 1. Bat quy choi 10p/ngay, tran 0 (khong gioi han) => cong ngay 600s
  const cd = await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 10, tran_phut: 0 } });
  assert.equal(cd.status, 200);
  assert.equal(cd.data.quy_choi.bat, true);
  assert.equal(cd.data.quy_choi.giay_con, 600);
  assert.equal(cd.data.quy_choi.phut_ngay, 10);
  assert.equal(cd.data.quy_choi.tran_phut, 0);
  assert.equal(cd.data.dang_chan, true);

  // 2. Agent /api/may/hoi nhan duoc quy_choi
  const hoi1 = await goi(env, '/api/may/hoi', { token: env.AGENT_TOKEN, body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.7.0' } });
  assert.equal(hoi1.status, 200);
  assert.equal(hoi1.data.quy_choi.bat, true);
  assert.equal(hoi1.data.quy_choi.giay_con, 600);

  // 3. Con bam bat_dau qua /api/may/quy-choi => dang_choi = true, dang_chan = false
  const bd = await goi(env, '/api/may/quy-choi', { token: env.AGENT_TOKEN, body: { hanh_dong: 'bat_dau' } });
  assert.equal(bd.status, 200);
  assert.equal(bd.data.quy_choi.dang_choi, true);
  assert.ok(bd.data.quy_choi.het_luc > Date.now());

  const tt = await goi(env, '/api/trang-thai', { method: 'GET', cookie });
  assert.equal(tt.data.dang_chan, false);
  assert.equal(tt.data.quy_choi.dang_choi, true);

  // 4. Bo me bam +5p => het_luc tang them 300s
  const hetTruoc = tt.data.quy_choi.het_luc;
  const dc = await goi(env, '/api/quy-choi/dieu-chinh', { cookie, body: { them_phut: 5 } });
  assert.equal(dc.status, 200);
  assert.ok(dc.data.quy_choi.het_luc >= hetTruoc + 295e3);

  // 5. Bo me bam Khoa man hinh (/api/khoa) => tu tam dung quy choi, bao luu so giay!
  const kh = await goi(env, '/api/khoa', { cookie, body: {} });
  assert.equal(kh.status, 200);
  assert.equal(kh.data.quy_choi.dang_choi, false);
  assert.equal(kh.data.quy_choi.het_luc, 0);
  assert.ok(kh.data.quy_choi.giay_con >= 890);

  // 6. Bo me bam bat dau -> dung ngay
  const b2 = await goi(env, '/api/quy-choi/bat-dau', { cookie, body: {} });
  assert.equal(b2.status, 200);
  assert.equal(b2.data.quy_choi.dang_choi, true);
  const d2 = await goi(env, '/api/quy-choi/tam-dung', { cookie, body: {} });
  assert.equal(d2.status, 200);
  assert.equal(d2.data.quy_choi.dang_choi, false);

  // 7. Agent dong_bo offline KHONG the tu tang giay_con vuot qua server
  const giaySv = d2.data.quy_choi.giay_con;
  const dbAnGian = await goi(env, '/api/may/quy-choi', {
    token: env.AGENT_TOKEN,
    body: { hanh_dong: 'dong_bo', dang_choi: false, giay_con: giaySv + 9999, cap_nhat_luc: Date.now() + 1000 },
  });
  assert.equal(dbAnGian.status, 200);
  assert.ok(dbAnGian.data.quy_choi.giay_con <= giaySv);

  // 8. Agent dong_bo offline giam giay_con hop le (da choi het 200s luc mat mang)
  const dbDung = await goi(env, '/api/may/quy-choi', {
    token: env.AGENT_TOKEN,
    body: { hanh_dong: 'dong_bo', dang_choi: false, giay_con: giaySv - 200, cap_nhat_luc: Date.now() + 5000 },
  });
  assert.equal(dbDung.status, 200);
  assert.equal(dbDung.data.quy_choi.giay_con, giaySv - 200);

  // 9. Sai token => 401
  const sai = await goi(env, '/api/may/quy-choi', { token: 'sai', body: { hanh_dong: 'bat_dau' } });
  assert.equal(sai.status, 401);
});

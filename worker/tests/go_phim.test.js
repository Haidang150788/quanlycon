import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GO_PHIM_CAU_HINH,
  KHO_CAU_GO_PHIM,
  TAI_LIEU_GO_PHIM,
  THUONG_KY_LUC_GIAY,
  taoVanGoPhim,
  chamVanGoPhim,
} from '../src/go_phim.js';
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
    AGENT_TOKEN: 'tok-agent-gophim-test',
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

// Helper: tao danh sach da_go tu danh_sach server sao cho tong ky tu gan bang mucTieuKyTu
function taoDaGoDatWpm(danhSach, wpmMucTieu, thoiGianGiay, msMoiMuc = 1200) {
  const canKyTu = Math.round((wpmMucTieu * 5 * thoiGianGiay) / 60);
  const out = [];
  let tong = 0;
  for (const m of danhSach) {
    out.push({ idx: m.idx, text: m.text, ms: msMoiMuc });
    tong += m.text.length;
    if (tong >= canKyTu && (out.length >= 15 || tong >= 80)) break;
  }
  return { da_go: out, ky_tu: tong };
}

// Helper: doi bat_dau_luc cua gophim_hien_tai trong KV de gia lap thoi gian choi that tren server
function luiBatDauGoPhim(env, truocGiay) {
  const raw = env._caiDat.get('gophim_hien_tai');
  assert.ok(raw, 'Phai co gophim_hien_tai trong KV');
  const gp = JSON.parse(raw);
  gp.bat_dau_luc = Date.now() - Math.round(truocGiay * 1000);
  env._caiDat.set('gophim_hien_tai', JSON.stringify(gp));
  return gp;
}

// ---------- 1. Kho tu & cau go phim + huong dan 10 ngon ----------
test('Kho noi dung go phim: >= 45 cau tieng Anh 5 chu de, 65 tu chuan / 24 cau toc do, TAI_LIEU_GO_PHIM day du', () => {
  assert.ok(KHO_CAU_GO_PHIM.length >= 45, `Chi co ${KHO_CAU_GO_PHIM.length} cau (< 45)`);
  const seen = new Set();
  const topics = new Set();
  for (const item of KHO_CAU_GO_PHIM) {
    assert.match(item.en, /^[A-Za-z0-9 ,.-]{20,80}$/, `Cau khong hop le: ${item.en}`);
    assert.ok(!seen.has(item.en), `Cau trung lap: ${item.en}`);
    seen.add(item.en);
    topics.add(item.chu_de);
    assert.ok(item.vi && item.vi.length >= 10, `Thieu nghia vi: ${item.en}`);
  }
  assert.equal(topics.size, 5, 'Phai du 5 chu de');

  const vChuan = taoVanGoPhim('chuan');
  assert.equal(vChuan.danh_sach.length, 65);
  assert.equal(vChuan.thoi_gian_giay, 90);
  assert.equal(vChuan.muc_tieu_wpm, 30);
  assert.equal(vChuan.muc_tieu_chinh_xac, 92);
  assert.equal(vChuan.thuong_muc_giay, 120);
  assert.equal(new Set(vChuan.danh_sach.map((x) => x.text)).size, 65);
  for (const x of vChuan.danh_sach) {
    assert.match(x.text, /^[a-z]{4,12}$/, `Tu chuan phai la chu thuong a-z: ${x.text}`);
  }

  const vTocDo = taoVanGoPhim('toc_do');
  assert.equal(vTocDo.danh_sach.length, 24);
  assert.equal(vTocDo.muc_tieu_wpm, 45);
  assert.equal(vTocDo.muc_tieu_chinh_xac, 95);
  assert.equal(vTocDo.thuong_muc_giay, 180);
  assert.equal(new Set(vTocDo.danh_sach.map((x) => x.text)).size, 24);

  assert.equal(THUONG_KY_LUC_GIAY, 300);
  assert.ok(TAI_LIEU_GO_PHIM.tieu_de.includes('0% giảm thưởng'));
  assert.ok(TAI_LIEU_GO_PHIM.tom_tat.includes('A S D F'));
  assert.ok(TAI_LIEU_GO_PHIM.diem_chinh.length >= 4);
});

// ---------- 2. Cong thuc WPM & % chinh xac phia server + muc tieu Chuan / Toc do cao ----------
test('chamVanGoPhim: dung cong thuc WPM = (ky_tu_dung/5)/phut, dat muc Chuan (+120s), Toc do cao (+180s), khong dat (0s)', () => {
  const t0 = 1_797_200_000_000;
  // 20 tu x 10 ky tu = 200 ky tu trong 60s -> (200/5)/1 = 40 WPM
  const dsChuan = Array.from({ length: 30 }, (_, idx) => ({ idx, text: 'abcdefghij' }));
  const vanChuan = { loai: 'chuan', bat_dau_luc: t0, danh_sach: dsChuan };

  // Dat muc Chuan (>=30 WPM, >=92%): 160 ky tu trong 60s = 32 WPM, 10 phim sai -> 160/170 = 94%
  const daGo32 = dsChuan.slice(0, 16).map((m) => ({ idx: m.idx, text: m.text, ms: 2000 }));
  const kqChuan = chamVanGoPhim(vanChuan, { da_go: daGo32, phim_sai: 10 }, 40, t0 + 60_000);
  assert.equal(kqChuan.wpm, 32);
  assert.equal(kqChuan.chinh_xac, 94);
  assert.equal(kqChuan.dat_muc_tieu, true);
  assert.equal(kqChuan.thuong_muc_giay, 120);
  assert.equal(kqChuan.lap_ky_luc, false); // 32 < 40+2
  assert.equal(kqChuan.thuong_ky_luc_giay, 0);

  // Khong dat muc Chuan (chi 28 WPM < 30 WPM) -> thuong_muc = 0s
  const daGo28 = dsChuan.slice(0, 14).map((m) => ({ idx: m.idx, text: m.text, ms: 2000 }));
  const kqThap = chamVanGoPhim(vanChuan, { da_go: daGo28, phim_sai: 0 }, 40, t0 + 60_000);
  assert.equal(kqThap.wpm, 28);
  assert.equal(kqThap.dat_muc_tieu, false);
  assert.equal(kqThap.thuong_muc_giay, 0);

  // Muc Toc do cao: 240 ky tu trong 60s = 48 WPM, 10 phim sai -> 240/250 = 96% (>=95%) -> +180s
  const dsTd = Array.from({ length: 10 }, (_, idx) => ({ idx, text: 'This sentence is forty characters long!!' })); // 40 ky tu
  const vanTd = { loai: 'toc_do', bat_dau_luc: t0, danh_sach: dsTd };
  const daGo48 = dsTd.slice(0, 6).map((m) => ({ idx: m.idx, text: m.text, ms: 4500 }));
  const kqTdOk = chamVanGoPhim(vanTd, { da_go: daGo48, phim_sai: 10 }, 60, t0 + 60_000);
  assert.equal(kqTdOk.wpm, 48);
  assert.equal(kqTdOk.chinh_xac, 96);
  assert.equal(kqTdOk.dat_muc_tieu, true);
  assert.equal(kqTdOk.thuong_muc_giay, 180);

  // Muc Toc do cao nhung chinh xac 93% (<95%) -> khong dat muc tieu (0s)
  const kqTdSai = chamVanGoPhim(vanTd, { da_go: daGo48, phim_sai: 18 }, 60, t0 + 60_000);
  assert.equal(kqTdSai.wpm, 48);
  assert.equal(kqTdSai.chinh_xac, 93);
  assert.equal(kqTdSai.dat_muc_tieu, false);
  assert.equal(kqTdSai.thuong_muc_giay, 0);

  // Keo dai thoi gian > 95s (vd 180s): phai chia cho thoi gian that 180s (khong duoc kep 95s de thoi phong WPM!)
  const kqKeoDai = chamVanGoPhim(vanTd, { da_go: daGo48, phim_sai: 0 }, 0, t0 + 180_000);
  assert.equal(kqKeoDai.thoi_gian_s, 95);
  assert.equal(kqKeoDai.wpm, 16); // (240/5)/(180/60) = 16 WPM, khong phai 30 WPM!
});

// ---------- 3. Luat lap ky luc ca nhan (+300s = +5 phut): chong cay co cua ----------
test('Luat lap ky luc ca nhan WPM (+300s): lan dau >=25, lan sau +1 khong tinh, +2 moi tinh, <92% khong tinh', () => {
  const t0 = 1_797_200_000_000;
  const ds = Array.from({ length: 40 }, (_, idx) => ({ idx, text: 'abcdefghi' })); // 9 ky tu
  const van = { loai: 'chuan', bat_dau_luc: t0, danh_sach: ds };

  // 1) Lan dau dat 28 WPM (>=25, >=92%, 15+ muc, 60s): 16 muc * 9 = 144 -> 144/5 = 28.8 -> 29 WPM; chon 140 ky tu trong 60s = 28 WPM
  const ds10 = Array.from({ length: 40 }, (_, idx) => ({ idx, text: 'abcdefghij' })); // 10 ky tu
  const van10 = { loai: 'chuan', bat_dau_luc: t0, danh_sach: ds10 };
  const go28 = ds10.slice(0, 14).map((m) => ({ idx: m.idx, text: m.text, ms: 2000 })); // 140 ky tu (>=80), 60s -> 28 WPM
  const kq1 = chamVanGoPhim(van10, { da_go: go28, phim_sai: 5 }, 0, t0 + 60_000);
  assert.equal(kq1.wpm, 28);
  assert.ok(kq1.chinh_xac >= 92);
  assert.equal(kq1.lap_ky_luc, true);
  assert.equal(kq1.ky_luc_cu, 0);
  assert.equal(kq1.ky_luc_moi, 28);
  assert.equal(kq1.thuong_ky_luc_giay, 300);

  // 2) Lan sau dat 29 WPM (chi +1 WPM < +2) -> KHONG an thuong ky luc!
  const ds5 = Array.from({ length: 40 }, (_, idx) => ({ idx, text: 'abcde' })); // 5 ky tu
  const van5 = { loai: 'chuan', bat_dau_luc: t0, danh_sach: ds5 };
  const go29 = ds5.slice(0, 29).map((m) => ({ idx: m.idx, text: m.text, ms: 1500 })); // 145 ky tu trong 60s = 29 WPM
  const kq2 = chamVanGoPhim(van5, { da_go: go29, phim_sai: 3 }, 28, t0 + 60_000);
  assert.equal(kq2.wpm, 29);
  assert.equal(kq2.lap_ky_luc, false);
  assert.equal(kq2.ky_luc_moi, 28);
  assert.equal(kq2.thuong_ky_luc_giay, 0);

  // 3) Lan sau dat 31 WPM (+3 >= +2, >=92%) -> LAP KY LUC MOI (+300s)!
  const go31 = ds5.slice(0, 31).map((m) => ({ idx: m.idx, text: m.text, ms: 1400 })); // 155 ky tu trong 60s = 31 WPM
  const kq3 = chamVanGoPhim(van5, { da_go: go31, phim_sai: 3 }, 28, t0 + 60_000);
  assert.equal(kq3.wpm, 31);
  assert.equal(kq3.lap_ky_luc, true);
  assert.equal(kq3.ky_luc_cu, 28);
  assert.equal(kq3.ky_luc_moi, 31);
  assert.equal(kq3.thuong_ky_luc_giay, 300);

  // 4) Do chinh xac 88% (<92%) du dat 50 WPM -> KHONG cong nhan ky luc!
  const go50 = ds10.slice(0, 25).map((m) => ({ idx: m.idx, text: m.text, ms: 1200 })); // 250 ky tu trong 60s = 50 WPM
  const kq4 = chamVanGoPhim(van10, { da_go: go50, phim_sai: 34 }, 31, t0 + 60_000); // 250 / 284 = 88%
  assert.equal(kq4.wpm, 50);
  assert.equal(kq4.chinh_xac, 88);
  assert.equal(kq4.lap_ky_luc, false);
  assert.equal(kq4.ky_luc_moi, 31);
  assert.equal(kq4.thuong_ky_luc_giay, 0);

  // 5) Choi qua ngan (<20s) du 40 WPM -> KHONG cong nhan ky luc!
  const goNgan = ds.slice(0, 15).map((m) => ({ idx: m.idx, text: m.text, ms: 800 }));
  const kqNgan = chamVanGoPhim(van, { da_go: goNgan, phim_sai: 0 }, 0, t0 + 15_000);
  assert.equal(kqNgan.lap_ky_luc, false);
  assert.equal(kqNgan.dat_muc_tieu, false);
});

// ---------- 4. Chong gian lan (paste/script, >160 WPM, >=3 muc <120ms, sai danh sach, trung idx, double-submit) ----------
test('Worker API Go phim: chong gian lan (>160 WPM, >=3 muc <120ms, sai text/trung idx) va chong double-submit', async () => {
  const env = taoEnvGia();
  const { maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true });

  // Case A: wpm > 160 -> nghi_gian_lan = true, 0s, khong cap nhat ky_luc_wpm
  const bd1 = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'chuan' } });
  assert.equal(bd1.status, 200);
  assert.equal(bd1.data.danh_sach.length, 65);
  luiBatDauGoPhim(env, 25); // 25s ma go het 65 tu (~450 ky tu -> ~216 WPM > 160)
  const daGoFull = bd1.data.danh_sach.map((m) => ({ idx: m.idx, text: m.text, ms: 350 }));
  const nop1 = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: bd1.data.gophim_id, da_go: daGoFull, phim_sai: 0 },
  });
  assert.equal(nop1.status, 200);
  assert.ok(nop1.data.wpm > 160);
  assert.equal(nop1.data.nghi_gian_lan, true);
  assert.equal(nop1.data.giay_thuong, 0);
  assert.equal(nop1.data.lap_ky_luc, false);
  assert.equal(nop1.data.ky_luc_moi, 0);

  // Double-submit cung gophim_id -> 404!
  const nop1Lap = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: bd1.data.gophim_id, da_go: daGoFull, phim_sai: 0 },
  });
  assert.equal(nop1Lap.status, 404);

  // Case B: >= 3 tu lien tiep co ms < 120 -> nghi_gian_lan = true, 0s, khong cap nhat ky luc
  const bd2 = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'chuan' } });
  luiBatDauGoPhim(env, 60);
  const { da_go: go2 } = taoDaGoDatWpm(bd2.data.danh_sach, 35, 60, 1500);
  go2[2].ms = 80;
  go2[3].ms = 90;
  go2[4].ms = 110;
  const nop2 = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: bd2.data.gophim_id, da_go: go2, phim_sai: 0 },
  });
  assert.equal(nop2.status, 200);
  assert.equal(nop2.data.nghi_gian_lan, true);
  assert.equal(nop2.data.giay_thuong, 0);
  assert.equal(nop2.data.ky_luc_moi, 0);

  // Case C: Gui tu sai danh sach + trung idx -> bi bo qua, khong tinh ky tu
  const bd3 = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'chuan' } });
  luiBatDauGoPhim(env, 60);
  const m0 = bd3.data.danh_sach[0];
  const nop3 = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: {
      gophim_id: bd3.data.gophim_id,
      da_go: [
        { idx: 0, text: m0.text, ms: 1200 },
        { idx: 0, text: m0.text, ms: 1200 }, // trung idx
        { idx: 1, text: 'khongkhopdanhsach', ms: 1200 }, // sai text
        { idx: 999, text: 'ngoaidanhsach', ms: 1200 }, // idx ngoai mang
      ],
      phim_sai: 0,
    },
  });
  assert.equal(nop3.status, 200);
  assert.equal(nop3.data.so_tu_dung, 1);
  assert.equal(nop3.data.ky_tu_dung, m0.text.length);
  assert.equal(nop3.data.giay_thuong, 0);
});

// ---------- 5. QUAN TRONG: Thuong vong kep tran 1200s, con thuong pha ky luc +300s NAM NGOAI TRAN 20p/ngay! ----------
test('Worker API Go phim: (b) chua cham tran (+120s vao tran, +300s ky luc NGOAI tran) & (a) da cham tran 1200s van nhan du +300s ky luc', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true, tranNgayGiay: 1200 });

  // Quy choi ban dau = 5p = 300s, hom_nay.giay_kiem = 0
  const tt0 = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(tt0.data.quy_choi_giay, 300);
  assert.equal(tt0.data.hom_nay.giay_kiem, 0);
  assert.equal(tt0.data.ky_luc_wpm, 0);

  // CA (b): Chua cham tran (giay_kiem = 0), dat >= 32 WPM & >= 95% muc Chuan -> lap ky luc dau tien!
  // Ky vong: thuong vong +120s vao giay_kiem (thanh 120/1200s); thuong ky luc +300s NGOAI tran (KHONG cong vao giay_kiem);
  // tong cong vao quy_choi.giay_con la +420s (300 -> 720s)!
  const bd1 = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'chuan' } });
  luiBatDauGoPhim(env, 60);
  const { da_go: go32, ky_tu: kt32 } = taoDaGoDatWpm(bd1.data.danh_sach, 32, 60, 1600);
  const nop1 = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: bd1.data.gophim_id, da_go: go32, phim_sai: Math.floor(kt32 * 0.04) },
  });
  assert.equal(nop1.status, 200);
  assert.ok(nop1.data.wpm >= 32, `wpm=${nop1.data.wpm}`);
  assert.ok(nop1.data.chinh_xac >= 95, `chinh_xac=${nop1.data.chinh_xac}`);
  assert.equal(nop1.data.dat_muc_tieu, true);
  assert.equal(nop1.data.lap_ky_luc, true);
  assert.equal(nop1.data.giay_thuong_vong, 120);
  assert.equal(nop1.data.giay_thuong_ky_luc, 300);
  assert.equal(nop1.data.giay_thuong, 420);
  assert.equal(nop1.data.cham_tran, false);
  assert.equal(nop1.data.hom_nay.giay_kiem, 120, 'Chi +120s thuong vong duoc tinh vao tran 1200s, +300s ky luc KHONG tinh vao tran!');
  assert.equal(nop1.data.hom_nay.giay_thuong_ky_luc, 300);
  assert.equal(nop1.data.quy_choi_giay, 300 + 420);
  const kyLuc1 = nop1.data.ky_luc_moi;

  // Kiem tra thuong vong (khong lap ky luc) van kep chung tran 1200s (gia lap giay_kiem = 1150 -> thuong vong +120s chi con +50s)
  const tkObj1 = JSON.parse(env._caiDat.get('hoc_thong_ke'));
  const homNayKey = Object.keys(tkObj1.ngay)[0];
  tkObj1.ngay[homNayKey].giay_kiem = 1150;
  env._caiDat.set('hoc_thong_ke', JSON.stringify(tkObj1));

  const bdMid = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'chuan' } });
  luiBatDauGoPhim(env, 60);
  const { da_go: goMid } = taoDaGoDatWpm(bdMid.data.danh_sach, 31, 60, 1700);
  const nopMid = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: bdMid.data.gophim_id, da_go: goMid, phim_sai: 0 },
  });
  assert.equal(nopMid.status, 200);
  assert.equal(nopMid.data.lap_ky_luc, false);
  assert.equal(nopMid.data.dat_muc_tieu, true);
  assert.equal(nopMid.data.giay_thuong_vong, 50);
  assert.equal(nopMid.data.giay_thuong_ky_luc, 0);
  assert.equal(nopMid.data.giay_thuong, 50);
  assert.equal(nopMid.data.cham_tran, true);
  assert.equal(nopMid.data.hom_nay.giay_kiem, 1200);
  assert.equal(nopMid.data.quy_choi_giay, 720 + 50);

  // CA (a): Da cham du tran 1200s/1200s hom nay -> pha ky luc moi (>= kyLuc1 + 2 WPM, >= 92%)
  // Ky vong: thuong vong = 0s (cham tran), NHUNG thuong ky luc VAN NHAN DU +300s vao quy_choi va giay_kiem VAN GIU 1200s!
  const bd2 = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, body: { loai: 'toc_do' } });
  luiBatDauGoPhim(env, 60);
  const { da_go: goPha } = taoDaGoDatWpm(bd2.data.danh_sach, kyLuc1 + 15, 60, 3500);
  const nop2 = await goi(env, '/api/hoc/gophim/nop', {
    maHoc,
    body: { gophim_id: bd2.data.gophim_id, da_go: goPha, phim_sai: 2 },
  });
  assert.equal(nop2.status, 200);
  assert.ok(nop2.data.wpm >= kyLuc1 + 2);
  assert.equal(nop2.data.dat_muc_tieu, true);
  assert.equal(nop2.data.lap_ky_luc, true);
  assert.equal(nop2.data.giay_thuong_vong, 0, 'Thuong vong phai bi kep 0s vi da cham tran 1200s');
  assert.equal(nop2.data.cham_tran, true);
  assert.equal(nop2.data.giay_thuong_ky_luc, 300, 'Thuong pha ky luc +300s phai nam NGOAI tran 1200s!');
  assert.equal(nop2.data.giay_thuong, 300);
  assert.equal(nop2.data.hom_nay.giay_kiem, 1200, 'giay_kiem phai van la 1200s, KHONG cong +300s ky luc vao tran!');
  assert.equal(nop2.data.quy_choi_giay, 770 + 300);

  // Kiem trang-thai con & tong-quan bo me + bo dat lai ky luc WPM
  const ttSau = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(ttSau.data.ky_luc_wpm, nop2.data.ky_luc_moi);

  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq.data.ky_luc_wpm, nop2.data.ky_luc_moi);
  assert.ok(tq.data.tb_wpm >= 30);
  assert.ok(tq.data.tb_chinh_xac >= 92);
  assert.equal(tq.data.lich_su_go_phim.length, 3);
  assert.equal(tq.data.lich_su_go_phim[0].lap_ky_luc, true);

  // Bo dat lai ky_luc_wpm ve 0
  const rst = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq.data.cau_hinh, dat_lai_ky_luc_wpm: true },
  });
  assert.equal(rst.status, 200);
  assert.equal(rst.data.ky_luc_wpm, 0);
});

// ---------- 6. Bao ve: Wi-Fi nha, khoa web chong AI, chan dang_choi va huy van do khi thoat / bat dau choi ----------
test('Worker API bao ve Go phim: chan sai ma (401), ngoai Wi-Fi (403), chua khoa web (403/423), dang_choi (409) va huy van do', async () => {
  const env = taoEnvGia();
  const { cookie, maHoc } = await khoiTaoBoVaCon(env, { batKhoa: true, chiONha: true });

  // Sai ma -> 401
  const saiMa = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc: 'ZZZZZZ', body: { loai: 'chuan' } });
  assert.equal(saiMa.status, 401);

  // Ngoai Wi-Fi nha -> 403
  const ngoaiNha = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, ip: '198.51.100.99', body: { loai: 'chuan' } });
  assert.equal(ngoaiNha.status, 403);

  // Bat dau van go phim roi thoat che do lam bai -> tu dong huy gophim_hien_tai
  const bd = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'chuan' } });
  assert.equal(bd.status, 200);
  assert.ok(env._caiDat.get('gophim_hien_tai'));

  const thoat = await goi(env, '/api/hoc/ket-thuc-phien', { maHoc, ip: '203.0.113.10', body: {} });
  assert.equal(thoat.status, 200);
  assert.equal(thoat.data.da_huy_gophim, true);
  assert.equal(env._caiDat.get('gophim_hien_tai'), undefined);

  // Chua khoa lam bai -> 403
  const chuaKhoa = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'chuan' } });
  assert.equal(chuaKhoa.status, 403);
  assert.equal(chuaKhoa.data.can_khoa_lam_bai, true);

  // Bat phien nhung may chua xac nhan khoa -> 423
  await goi(env, '/api/hoc/bat-dau-phien', { maHoc, ip: '203.0.113.10', body: {} });
  const choKhoa = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'chuan' } });
  assert.equal(choKhoa.status, 423);

  // Dang trong gio choi -> 409
  await goi(env, '/api/quy-choi/bat-dau', { cookie, body: {} });
  const dangChoi = await goi(env, '/api/hoc/gophim/bat-dau', { maHoc, ip: '203.0.113.10', body: { loai: 'chuan' } });
  assert.equal(dangChoi.status, 409);
});

// ---------- 7. Kiem UI hoc.html, index.html, demo.js & cu phap toan bo <script> ----------
test('UI hoc.html, index.html, demo.js du 4 tab, Arcade Tram Vu tru, thuong ky luc ngoai tran, dai canh bao do va dung cu phap JS', () => {
  const hocHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'hoc.html'), 'utf8');
  const idxHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const demoJs = fs.readFileSync(path.join(PUBLIC_DIR, 'demo.js'), 'utf8');

  // 4 tab & cac thanh phan game go phim
  assert.ok(hocHtml.includes('id="tabDauTruong"'));
  assert.ok(hocHtml.includes('id="tabOChu"'));
  assert.ok(hocHtml.includes('id="tabGoPhim"'));
  assert.ok(hocHtml.includes('id="tabLuyenLe"'));
  assert.ok(hocHtml.includes('data-gophim="chuan"'));
  assert.ok(hocHtml.includes('data-gophim="toc_do"'));
  assert.ok(hocHtml.includes('id="gpSanChoi"'));
  assert.ok(hocHtml.includes('id="gpOInput"'));
  assert.ok(hocHtml.includes('id="nutGpTaiLieu"'));
  assert.ok(hocHtml.includes('+5 phút (thưởng ngoài trần 20p/ngày)'));
  assert.ok(hocHtml.includes("'paste', 'drop', 'contextmenu'"));
  assert.ok(hocHtml.includes('Con không được sử dụng trợ giúp bên ngoài, bao gồm tất cả các model AI từ máy tính/điện thoại hay bất kỳ nguồn nào khác, nếu bị phát hiện sẽ phạt nặng'));

  // Trang dien thoai bo & demo.js
  assert.ok(idxHtml.includes('id="hocGoPhimBox"'));
  assert.ok(idxHtml.includes('ky_luc_wpm'));
  assert.ok(idxHtml.includes('tb_wpm'));
  assert.ok(idxHtml.includes('tb_chinh_xac'));
  assert.ok(idxHtml.includes('lich_su_go_phim'));
  assert.ok(idxHtml.includes('🏆 Kỷ lục mới'));
  assert.ok(idxHtml.includes('+5 phút (thưởng ngoài trần 20p/ngày)'));
  assert.ok(demoJs.includes('ky_luc_wpm'));
  assert.ok(demoJs.includes('lich_su_go_phim'));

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

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  QUY_CHOI_MAC_DINH,
  chuanHoaQuyChoi,
  capNhatQuyChoi,
  caiDatQuyChoi,
  dieuChinhQuyChoi,
  HAN_LAM_BAI_MS,
  HAN_XAC_NHAN_KHOA_MS,
  CHE_DO_LAM_BAI_MAC_DINH,
  capNhatCheDoLamBai,
  daXacNhanKhoaLamBai,
} from '../src/luat.js';
import { DANH_MUC } from '../src/danhmuc.js';
import { HOC_CAU_HINH_MAC_DINH } from '../src/toan7.js';
import worker from '../src/index.js';

const lucVN = (ngay, gio = '00:00:00') => Date.parse(`${ngay}T${gio}+07:00`);

function taoEnvGia() {
  const caiDat = new Map();
  const phien = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([[1, { id: 1, ma: 'nha1', ten: 'Nhà 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }]]);

  const db = {
    prepare(sql) {
      return {
        args: [],
        bind(...a) { this.args = a; return this; },
        async first() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.startsWith('SELECT v FROM cai_dat WHERE k=?')) {
            const v = caiDat.get(this.args[0]);
            return v === undefined ? null : { v };
          }
          if (s.startsWith('SELECT * FROM gia_dinh WHERE id=?')) return giaDinh.get(this.args[0]) || null;
          if (s.startsWith('SELECT gd FROM phien WHERE bam=?')) {
            const p = phien.get(this.args[0]);
            return p && p.tao_luc > this.args[1] ? { gd: p.gd } : null;
          }
          if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: 0 };
          return null;
        },
        async all() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.includes('FROM may WHERE gd=?')) return { results: [...may.values()].filter((m) => m.gd === this.args[0]) };
          if (s.includes('FROM nhat_ky WHERE gd=?')) return { results: nhatKy.filter((n) => n.gd === this.args[0]).slice(-80).reverse() };
          return { results: [] };
        },
        async run() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.startsWith('UPDATE cai_dat SET v=? WHERE k=? AND v=?')) {
            if (caiDat.get(this.args[1]) !== this.args[2]) return { meta: { changes: 0 } };
            caiDat.set(this.args[1], this.args[0]);
            return { meta: { changes: 1 } };
          }
          if (s.startsWith('INSERT INTO cai_dat')) caiDat.set(this.args[0], this.args[1]);
          else if (s.startsWith('DELETE FROM cai_dat WHERE k=?')) caiDat.delete(this.args[0]);
          else if (s.startsWith('INSERT INTO phien')) phien.set(this.args[0], { gd: this.args[1], tao_luc: this.args[2] });
          else if (s.startsWith('INSERT INTO nhat_ky')) nhatKy.push({ gd: this.args[0], ts: this.args[1], may: this.args[2], loai: this.args[3], noi_dung: this.args[4] });
          else if (s.startsWith('INSERT INTO may')) {
            const [id, gd, ten, pb, lc, dc, gc] = this.args;
            may.set(id, { id, gd, ten, phien_ban: pb, lan_cuoi: lc, dang_chan: dc, ghi_chu: gc });
          }
          return { meta: { changes: 1 } };
        },
      };
    },
    async batch(stmts) {
      for (const st of stmts) await st.run();
      return [];
    },
  };
  return {
    DB: db,
    PIN: '246810',
    AGENT_TOKEN: 'agent-secret-token-v182',
    ASSETS: { fetch: () => new Response('ok') },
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

// ---------- 1. phut_ngay = 0 (bo tang san 10 phut/ngay) ----------

test('phut_ngay = 0: mac dinh 0, qua nhieu ngay KHONG tu cong 10p, giu nguyen phut kiem tu bai Toan', () => {
  assert.equal(QUY_CHOI_MAC_DINH.phut_ngay, 0);
  assert.equal(chuanHoaQuyChoi({}).phut_ngay, 0);
  assert.equal(chuanHoaQuyChoi({ phut_ngay: 0 }).phut_ngay, 0);

  const t1 = lucVN('2026-12-11', '09:00:00');
  const r1 = caiDatQuyChoi(chuanHoaQuyChoi({}), { bat: true, phut_ngay: 0, tran_phut: 0 }, t1);
  assert.equal(r1.loi, undefined);
  assert.equal(r1.quy.bat, true);
  assert.equal(r1.quy.phut_ngay, 0);
  assert.equal(r1.quy.giay_con, 0);
  assert.equal(r1.quy.ngay_cong, '2026-12-11');

  // Qua 7 ngay khong lam bai => van 0 giay (TUYET DOI khong nhay ve 10 phut/ngay)
  const r7 = capNhatQuyChoi(r1.quy, lucVN('2026-12-18', '08:00:00'), false);
  assert.equal(r7.quy.phut_ngay, 0);
  assert.equal(r7.quy.giay_con, 0);
  assert.equal(r7.quy.ngay_cong, '2026-12-18');

  // Con lam dung 2 bai Toan (+240s = 4 phut) => qua 3 ngay van giu dung 240s
  const rThuong = dieuChinhQuyChoi(r7.quy, 240, null, lucVN('2026-12-18', '19:00:00')).quy;
  assert.equal(rThuong.giay_con, 240);
  const rSau3Ngay = capNhatQuyChoi(rThuong, lucVN('2026-12-21', '08:00:00'), false);
  assert.equal(rSau3Ngay.quy.giay_con, 240);
  assert.equal(rSau3Ngay.quy.ngay_cong, '2026-12-21');
});

// ---------- 2. Danh muc Roblox du ten mien + tien trinh macOS ----------

test('DANH_MUC roblox co day du ten mien (rbxcdn, robloxlabs, apis) va tien trinh macOS', () => {
  const rb = DANH_MUC.find((x) => x.ma === 'roblox');
  assert.ok(rb);
  for (const m of ['roblox.com', 'rbxcdn.com', 'robloxlabs.com', 'apis.roblox.com']) {
    assert.ok(rb.mien.includes(m), `thieu ten mien roblox: ${m}`);
  }
  const exes = new Set(rb.exe.map((e) => e.toLowerCase()));
  for (const e of ['robloxplayer', 'roblox', 'robloxstudio', 'robloxcrashhandler', 'robloxplayerbeta']) {
    assert.ok(exes.has(e), `thieu tien trinh roblox: ${e}`);
  }
});

// ---------- 3. Che do khoa web lam bai (Exam Lock Mode — chong dung AI) ----------

test('logic thuan che_do_lam_bai: xac nhan khoa, het han sau 45 phut khong hoat dong', () => {
  assert.equal(HAN_LAM_BAI_MS, 45 * 60e3);
  assert.equal(CHE_DO_LAM_BAI_MAC_DINH.bat, false);
  assert.equal(HOC_CAU_HINH_MAC_DINH.bat_buoc_khoa_lam_bai, true);

  const t0 = Date.parse('2026-12-11T14:00:00Z');
  let cd = { bat: true, bat_luc: t0, hoat_dong_cuoi: t0, may_xac_nhan_khoa_luc: 0, may_id: '' };
  assert.equal(daXacNhanKhoaLamBai(cd, t0 + 1000), false);

  // Xac nhan hop le (sau bat_luc va trong cua so heartbeat)
  cd.may_xac_nhan_khoa_luc = t0 + 2000;
  assert.equal(daXacNhanKhoaLamBai(cd, t0 + 10_000), true);
  // Qua cua so heartbeat => mat xac nhan khoa
  assert.equal(daXacNhanKhoaLamBai(cd, t0 + 2000 + HAN_XAC_NHAN_KHOA_MS + 1000), false);

  // Qua 45 phut khong hoat dong => tu het han tat che_do_lam_bai
  const exp = capNhatCheDoLamBai(cd, t0 + HAN_LAM_BAI_MS + 1000, false);
  assert.equal(exp.che_do.bat, false);
  assert.equal(exp.doi, true);
  assert.equal(exp.het_han, true);
});

test('Worker API Exam Lock Mode: khoa web khi lam bai, chan dang_choi, huy bai do khi thoat/bat dau choi, mat khoa tu choi cham thuong', async () => {
  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];

  // Dat phut_ngay = 0 + 300s (5 phut) san de test bat_dau choi
  const cdQuy = await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 0, tran_phut: 0 } });
  assert.equal(cdQuy.status, 200);
  assert.equal(cdQuy.data.quy_choi.phut_ngay, 0);
  await goi(env, '/api/quy-choi/dieu-chinh', { cookie, body: { dat_phut: 5 } });

  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const maHoc = tq.data.cau_hinh.ma_hoc;
  assert.equal(tq.data.cau_hinh.bat_buoc_khoa_lam_bai, true);

  // 1. Chua vao phien lam bai => lay de bi tu choi 403
  const bmChuaKhoa = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmChuaKhoa.status, 403);
  assert.equal(bmChuaKhoa.data.can_khoa_lam_bai, true);

  // 2. Dang trong gio choi (dang_choi == true) => tu choi bat-dau-phien & bai-moi (409)
  await goi(env, '/api/quy-choi/bat-dau', { cookie, body: {} });
  const bdLucChoi = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, body: {} });
  assert.equal(bdLucChoi.status, 409);
  const bmLucChoi = await goi(env, '/api/hoc/bai-moi', { maHoc, body: {} });
  assert.equal(bmLucChoi.status, 409);

  // Tam dung choi => gio moi bat dau phien lam bai duoc
  const tdRes = await goi(env, '/api/quy-choi/tam-dung', { cookie, body: {} });
  const giaySauTamDung = tdRes.data.quy_choi.giay_con;
  const bd = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, body: {} });
  assert.equal(bd.status, 200);
  assert.equal(bd.data.che_do_lam_bai.bat, true);
  assert.equal(bd.data.che_do_lam_bai.da_xac_nhan_khoa, false);
  const batLuc1 = bd.data.che_do_lam_bai.bat_luc;

  // 3. May con chua xac nhan khoa => bai-moi tra 423 (dang cho may khoa)
  const bmCho = await goi(env, '/api/hoc/bai-moi', { maHoc, body: {} });
  assert.equal(bmCho.status, 423);
  assert.equal(bmCho.data.dang_cho_may_khoa, true);

  // 4. May con hoi /api/may/hoi => nhan che_do_lam_bai.bat=true + url_cho chi co /hoc va /api/hoc
  const hoi1 = await goi(env, '/api/may/hoi', { token: env.AGENT_TOKEN, body: { id: 'mac-neo', phien_ban: '1.8.2' } });
  assert.equal(hoi1.status, 200);
  assert.equal(hoi1.data.che_do_lam_bai.bat, true);
  assert.equal(hoi1.data.che_do_lam_bai.bat_luc, batLuc1);
  assert.deepEqual(hoi1.data.che_do_lam_bai.url_cho, [
    'https://quanly.example.test/hoc',
    'https://quanly.example.test/api/hoc',
  ]);

  // May con gui xac nhan da_khoa_lam_bai = true
  const hoi2 = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-neo', phien_ban: '1.8.2', da_khoa_lam_bai: true, lam_bai_bat_luc: batLuc1 },
  });
  assert.equal(hoi2.status, 200);

  // Bay gio lay de OK!
  const bm1 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bm1.status, 200);
  const baiId1 = bm1.data.bai.bai_id;

  // 5. Chong lach "xem de -> thoat ra hoi AI -> quay lai nop":
  // Khi thoat che do lam bai => TU DONG HUY bai dang do!
  const kt = await goi(env, '/api/hoc/ket-thuc-phien', { maHoc, body: {} });
  assert.equal(kt.status, 200);
  assert.equal(kt.data.che_do_lam_bai.bat, false);
  assert.equal(kt.data.da_huy_bai_do, true);
  const phienSauHuy = JSON.parse(env._caiDat.get('hoc_phien'));
  assert.equal(phienSauHuy.trang_thai, 'da_huy');

  // Vao lai phien lam bai + may xac nhan => KHONG con bai cu, phai sinh bai moi
  const bd2 = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, body: {} });
  const batLuc2 = bd2.data.che_do_lam_bai.bat_luc;
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-neo', phien_ban: '1.8.2', da_khoa_lam_bai: true, lam_bai_bat_luc: batLuc2 },
  });
  const ttSau = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc });
  assert.equal(ttSau.data.bai_hien_tai, null);
  const nopBaiCu = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: baiId1, tra_loi: phienSauHuy.dap_an } });
  assert.equal(nopBaiCu.status, 409);

  // 6. Lay bai 2, nhung giua chung may bao mat khoa (da_khoa_lam_bai = false) => tu choi nop (423)
  const bm2 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bm2.status, 200);
  const phien2 = JSON.parse(env._caiDat.get('hoc_phien'));
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-neo', phien_ban: '1.8.2', da_khoa_lam_bai: false },
  });
  const nopMatKhoa = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm2.data.bai.bai_id, tra_loi: phien2.dap_an } });
  assert.equal(nopMatKhoa.status, 423);
  assert.equal(nopMatKhoa.data.mat_khoa_lam_bai, true);

  // Khoa lai => nop duoc va cong dung +120s vao quy_choi (tu 300s -> 420s)
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-neo', phien_ban: '1.8.2', da_khoa_lam_bai: true, lam_bai_bat_luc: batLuc2 },
  });
  const nopOK = await goi(env, '/api/hoc/nop', { maHoc, body: { bai_id: bm2.data.bai.bai_id, tra_loi: phien2.dap_an } });
  assert.equal(nopOK.status, 200);
  assert.equal(nopOK.data.dung, true);
  assert.equal(nopOK.data.giay_thuong, 120);
  assert.equal(nopOK.data.quy_choi_giay, giaySauTamDung + 120);

  // 7. Lay bai 3 roi con bam Bat dau choi tu Menu Bar (/api/may/quy-choi bat_dau) => tu tat che_do_lam_bai va huy bai 3!
  const bm3 = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bm3.status, 200);
  const choiMay = await goi(env, '/api/may/quy-choi', { token: env.AGENT_TOKEN, body: { may: 'mac-neo', hanh_dong: 'bat_dau' } });
  assert.equal(choiMay.status, 200);
  const cdSauChoi = JSON.parse(env._caiDat.get('che_do_lam_bai'));
  const phien3SauChoi = JSON.parse(env._caiDat.get('hoc_phien'));
  assert.equal(cdSauChoi.bat, false);
  assert.equal(phien3SauChoi.trang_thai, 'da_huy');

  // 8. Cong tac bo tat bat_buoc_khoa_lam_bai (fallback thu tren dien thoai)
  await goi(env, '/api/quy-choi/tam-dung', { cookie, body: {} });
  const tatKhoa = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...tq.data.cau_hinh, bat_buoc_khoa_lam_bai: false },
  });
  assert.equal(tatKhoa.status, 200);
  assert.equal(tatKhoa.data.cau_hinh.bat_buoc_khoa_lam_bai, false);
  const bmThu = await goi(env, '/api/hoc/bai-moi', { maHoc, body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmThu.status, 200);
});

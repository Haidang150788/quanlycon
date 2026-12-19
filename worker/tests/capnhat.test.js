import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  phanTichSemVer,
  soSanhSemVer,
  chuanHoaPhatHanh,
} from '../src/luat.js';
import worker from '../src/index.js';

function taoEnvGia() {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([
    [1, { id: 1, ma: 'aaaaaaaaaa', ten: 'Nha 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }],
    [2, { id: 2, ma: 'bbbbbbbbbb', ten: 'Nha 2', la_chu: 0, cho_chup: 1, pin_bam: null, pin_muoi: null }],
  ]);
  const phien = new Map();
  const khoaMay = new Map();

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
        if (s.startsWith('SELECT * FROM gia_dinh WHERE ma=?')) {
          for (const g of giaDinh.values()) if (g.ma === a[0]) return g;
          return null;
        }
        if (s.startsWith('SELECT gd FROM phien WHERE bam=?')) {
          const r = phien.get(a[0]);
          return r && r.tao_luc > a[1] ? { gd: r.gd } : null;
        }
        if (s.startsWith('SELECT gd, may FROM khoa_may WHERE bam=?')) {
          return khoaMay.get(a[0]) || null;
        }
        if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: 0 };
        return null;
      },
      async all() {
        const a = this._args;
        if (s.includes('FROM may WHERE gd=?')) {
          return { results: [...may.values()].filter((m) => m.gd === a[0]).sort((x, y) => y.lan_cuoi - x.lan_cuoi) };
        }
        if (s.includes('FROM nhat_ky WHERE gd=?')) {
          return { results: nhatKy.filter((n) => n.gd === a[0]).slice().reverse() };
        }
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
    AGENT_TOKEN: 'tok-agent-ota-test',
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
    _may: may,
    _phien: phien,
    _khoaMay: khoaMay,
    _giaDinh: giaDinh,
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

function taoManifestSignedMau(ver = '1.8.1', ghiChu = 'Sua loi nho') {
  const manifest = JSON.stringify({
    phien_ban: ver,
    ngay: '2026-12-12',
    ghi_chu: ghiChu,
    macos: {
      daemon: {
        url: `https://github.com/Haidang150788/quanlycon/releases/download/v${ver}/quanlycon-darwin-universal`,
        sha256: 'a'.repeat(64),
        size: 12345678,
      },
      helper_app: {
        url: `https://github.com/Haidang150788/quanlycon/releases/download/v${ver}/QuanLyCon.app.tar.gz`,
        sha256: 'b'.repeat(64),
        size: 12345999,
        helper_version: '1.8.0',
      },
    },
  });
  return { manifest, sig: 'A'.repeat(86) + '==' };
}

test('SemVer: phan tich va so sanh chinh xac', () => {
  assert.deepEqual(phanTichSemVer('1.8.0'), [1, 8, 0]);
  assert.deepEqual(phanTichSemVer('v1.10.2'), [1, 10, 2]);
  assert.equal(phanTichSemVer('1.8'), null);
  assert.equal(phanTichSemVer('abc'), null);
  assert.equal(soSanhSemVer('1.8.1', '1.8.0'), 1);
  assert.equal(soSanhSemVer('1.10.0', '1.9.9'), 1);
  assert.equal(soSanhSemVer('1.8.0', '1.8.0'), 0);
  assert.equal(soSanhSemVer('1.7.9', '1.8.0'), -1);
  assert.equal(soSanhSemVer('', '1.8.0'), -1);
});

test('chuanHoaPhatHanh: xac thuc manifest_url va manifest_signed inline', () => {
  // Tu choi http://
  const rHttp = chuanHoaPhatHanh({ manifest_url: 'http://evil.com/manifest-signed.json', phien_ban: '1.8.1' });
  assert.ok(rHttp.loi);

  // Hop le voi manifest_url https
  const rUrl = chuanHoaPhatHanh({
    manifest_url: 'https://github.com/Haidang150788/quanlycon/releases/latest/download/manifest-signed.json',
    phien_ban: '1.8.1',
    ngay: '2026-12-12',
    ghi_chu: 'Cai thien on dinh',
  });
  assert.equal(rUrl.loi, undefined);
  assert.equal(rUrl.phat_hanh.phien_ban, '1.8.1');
  assert.equal(rUrl.phat_hanh.manifest_signed, null);

  // Hop le voi manifest_signed inline (tu boc phien_ban, ngay, ghi_chu)
  const ms = taoManifestSignedMau('1.8.2', 'Cap nhat daemon');
  const rInline = chuanHoaPhatHanh({ manifest_signed: JSON.stringify(ms) });
  assert.equal(rInline.loi, undefined);
  assert.equal(rInline.phat_hanh.phien_ban, '1.8.2');
  assert.equal(rInline.phat_hanh.ghi_chu, 'Cap nhat daemon');
  assert.deepEqual(rInline.phat_hanh.manifest_signed, ms);

  // Tu choi manifest_signed thieu sig hoac thieu daemon
  const rBad = chuanHoaPhatHanh({ manifest_signed: JSON.stringify({ manifest: '{}', sig: '' }) });
  assert.ok(rBad.loi);
});

test('API OTA: phat hanh (chi chu server), chan may < 1.8.0, lenh cap nhat, tu dong cap nhat va bao trang thai', async () => {
  const env = taoEnvGia();
  // Dang nhap nha chu (gd 1)
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  assert.equal(dn.status, 200);
  const cookie1 = dn.setCookie.split(';')[0];

  // Tao phien cho nha 2 (khong phai chu server)
  const { bam } = await import('../src/giadinh.js');
  const s2 = 'phien-nha-2-test-token-1234567890';
  env._phien.set(await bam(s2), { gd: 2, tao_luc: Date.now() });
  const cookie2 = `qlc_s=${s2}`;

  // 1. Nha 2 KHONG duoc cap nhat ban phat hanh => 403
  const ms181 = taoManifestSignedMau('1.8.1', 'Sua loi chan web');
  const ph2 = await goi(env, '/api/cap-nhat/phat-hanh', { cookie: cookie2, body: { manifest_signed: ms181 } });
  assert.equal(ph2.status, 403);

  // 2. Nha chu cap nhat ban phat hanh 1.8.1 (inline manifest_signed) => 200
  const ph1 = await goi(env, '/api/cap-nhat/phat-hanh', { cookie: cookie1, body: { manifest_signed: ms181 } });
  assert.equal(ph1.status, 200);
  assert.equal(ph1.data.cap_nhat.phat_hanh.phien_ban, '1.8.1');
  assert.equal(ph1.data.cap_nhat.phat_hanh.co_manifest_inline, true);

  // 3. Chua co may ket noi => tu choi yeu cau cap nhat
  const yc0 = await goi(env, '/api/cap-nhat/yeu-cau', { cookie: cookie1, body: {} });
  assert.equal(yc0.status, 400);

  // 4. May con dang chay 1.7.0 => bi tu choi ro rang (can cai tay 1.8.0 lan dau)
  const hoi170 = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.7.0' },
  });
  assert.equal(hoi170.status, 200);
  assert.equal(hoi170.data.cap_nhat, null);

  const yc170 = await goi(env, '/api/cap-nhat/yeu-cau', { cookie: cookie1, body: {} });
  assert.equal(yc170.status, 400);
  assert.match(yc170.data.loi, /1\.8\.0/);

  // 5. May con nang len 1.8.0 => bam "Cap nhat may con ngay" thanh cong!
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.8.0' },
  });
  const yc180 = await goi(env, '/api/cap-nhat/yeu-cau', { cookie: cookie1, body: {} });
  assert.equal(yc180.status, 200);
  assert.equal(yc180.data.cap_nhat.yeu_cau_cap_nhat.phien_ban_dich, '1.8.1');
  assert.equal(yc180.data.cap_nhat.trang_thai_cap_nhat.trang_thai, 'cho_may');

  // 6. Agent 1.8.0 goi /api/may/hoi => nhan duoc lenh cap_nhat kem manifest_signed
  const hoiCmd = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.8.0' },
  });
  assert.equal(hoiCmd.status, 200);
  assert.ok(hoiCmd.data.cap_nhat);
  assert.equal(hoiCmd.data.cap_nhat.phien_ban_dich, '1.8.1');
  assert.equal(hoiCmd.data.cap_nhat.tu_dong, false);
  assert.deepEqual(hoiCmd.data.cap_nhat.manifest_signed, ms181);

  // 7. Agent bao trang thai dang_tai -> dang_cai -> thanh_cong qua /api/may/cap-nhat
  const saiTok = await goi(env, '/api/may/cap-nhat', { token: 'sai', body: { trang_thai: 'dang_tai' } });
  assert.equal(saiTok.status, 401);

  const stTai = await goi(env, '/api/may/cap-nhat', {
    token: env.AGENT_TOKEN,
    body: { trang_thai: 'dang_tai', phien_ban: '1.8.1', phien_ban_cu: '1.8.0', thong_diep: 'Đang tải bản 1.8.1' },
  });
  assert.equal(stTai.status, 200);
  let tt = await goi(env, '/api/trang-thai', { method: 'GET', cookie: cookie1 });
  assert.equal(tt.data.cap_nhat.trang_thai_cap_nhat.trang_thai, 'dang_tai');
  assert.ok(tt.data.cap_nhat.yeu_cau_cap_nhat); // chua xoa khi dang tai

  const stOK = await goi(env, '/api/may/cap-nhat', {
    token: env.AGENT_TOKEN,
    body: { trang_thai: 'thanh_cong', phien_ban: '1.8.1', phien_ban_cu: '1.8.0', thong_diep: 'Đã cập nhật lên 1.8.1' },
  });
  assert.equal(stOK.status, 200);
  tt = await goi(env, '/api/trang-thai', { method: 'GET', cookie: cookie1 });
  assert.equal(tt.data.cap_nhat.trang_thai_cap_nhat.trang_thai, 'thanh_cong');
  assert.equal(tt.data.cap_nhat.yeu_cau_cap_nhat, null); // da xoa sau khi thanh cong

  // May bao phien_ban 1.8.1 => bam cap nhat lai bi tu choi (da o ban moi nhat)
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.8.1' },
  });
  const ycTrung = await goi(env, '/api/cap-nhat/yeu-cau', { cookie: cookie1, body: {} });
  assert.equal(ycTrung.status, 400);
  assert.match(ycTrung.data.loi, /mới nhất/i);

  // 8. Bat tu_dong_cap_nhat + phat hanh 1.8.2 => /api/may/hoi tu dong tra cap_nhat (tu_dong=true)
  const cdTD = await goi(env, '/api/cap-nhat/cai-dat', { cookie: cookie1, body: { tu_dong_cap_nhat: true } });
  assert.equal(cdTD.status, 200);
  assert.equal(cdTD.data.cap_nhat.tu_dong_cap_nhat, true);

  const ms182 = taoManifestSignedMau('1.8.2', 'Toi uu pin');
  await goi(env, '/api/cap-nhat/phat-hanh', { cookie: cookie1, body: { manifest_signed: ms182 } });

  const hoiAuto = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.8.1' },
  });
  assert.ok(hoiAuto.data.cap_nhat);
  assert.equal(hoiAuto.data.cap_nhat.tu_dong, true);
  assert.equal(hoiAuto.data.cap_nhat.phien_ban_dich, '1.8.2');

  // 9. Neu 1.8.2 bao da_rollback => tu dong cap nhat KHONG lap vo han ban 1.8.2 nua!
  await goi(env, '/api/may/cap-nhat', {
    token: env.AGENT_TOKEN,
    body: { trang_thai: 'da_rollback', phien_ban: '1.8.2', phien_ban_cu: '1.8.1', thong_diep: 'Bản 1.8.2 bị lỗi khởi động, đã tự khôi phục 1.8.1' },
  });
  const hoiSauRB = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.8.1' },
  });
  assert.equal(hoiSauRB.data.cap_nhat, null);

  // Nhung bo me bam thu cong van cho phep thu lai
  const ycThuLai = await goi(env, '/api/cap-nhat/yeu-cau', { cookie: cookie1, body: {} });
  assert.equal(ycThuLai.status, 200);
  const hoiThuLai = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    body: { id: 'mac-con', ten: 'MacCon', phien_ban: '1.8.1' },
  });
  assert.ok(hoiThuLai.data.cap_nhat);
  assert.equal(hoiThuLai.data.cap_nhat.tu_dong, false);

  // 10. Nha 2 tach biet: tu_dong_cap_nhat cua nha 2 van la false
  const tt2 = await goi(env, '/api/trang-thai', { method: 'GET', cookie: cookie2 });
  assert.equal(tt2.data.cap_nhat.tu_dong_cap_nhat, false);
  assert.equal(tt2.data.cap_nhat.yeu_cau_cap_nhat, null);
  assert.equal(tt2.data.cap_nhat.trang_thai_cap_nhat, null);
});

// Ca that 18/12/2026: may 1.9.0 -> 1.9.1 bao dang_cai roi khoi dong ban moi, nhung ngu ngay sau 2 giay nen
// lan bao thanh_cong rieng bi mat. Nhip hoi sau do da bao phien_ban 1.9.1 => server phai tu chot thanh_cong.
test('OTA: may da bao dung phien ban moi qua nhip hoi thi trang thai tu ve thanh_cong du mat lan bao rieng', async () => {
  const env = taoEnvGia();
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];
  const hoi = (id, pb) => goi(env, '/api/may/hoi', { token: env.AGENT_TOKEN, body: { id, ten: id, phien_ban: pb } });
  const trangThai = async () => (await goi(env, '/api/trang-thai', { method: 'GET', cookie })).data.cap_nhat;
  await goi(env, '/api/cap-nhat/phat-hanh', { cookie, body: { manifest_signed: taoManifestSignedMau('1.9.1', 'Danh sach moi') } });
  await hoi('mac-con', '1.9.0');
  assert.equal((await goi(env, '/api/cap-nhat/yeu-cau', { cookie, body: {} })).status, 200);
  for (const tt of ['dang_tai', 'dang_cai']) {
    await goi(env, '/api/may/cap-nhat', {
      token: env.AGENT_TOKEN,
      body: { may: 'mac-con', trang_thai: tt, phien_ban: '1.9.1', phien_ban_cu: '1.9.0', thong_diep: tt, yeu_cau_luc: 1 },
    });
  }
  // Con dang ban cu, hoac may KHAC bao ban moi: chua duoc chot.
  await hoi('mac-con', '1.9.0');
  await hoi('may-khac', '1.9.1');
  assert.equal((await trangThai()).trang_thai_cap_nhat.trang_thai, 'dang_cai');
  // Dung may do bao 1.9.1 (khong co lan bao thanh_cong rieng) => tu chot.
  await hoi('mac-con', '1.9.1');
  const cn = await trangThai();
  assert.equal(cn.trang_thai_cap_nhat.trang_thai, 'thanh_cong');
  assert.equal(cn.trang_thai_cap_nhat.phien_ban, '1.9.1');
  assert.equal(cn.trang_thai_cap_nhat.phien_ban_cu, '1.9.0');
  assert.equal(cn.trang_thai_cap_nhat.may, 'mac-con');
  assert.equal(cn.yeu_cau_cap_nhat, null);
  // Nhip sau khong ghi lai, khong de len that_bai / da_rollback.
  const luc = cn.trang_thai_cap_nhat.luc;
  await hoi('mac-con', '1.9.1');
  assert.equal((await trangThai()).trang_thai_cap_nhat.luc, luc);
  await goi(env, '/api/may/cap-nhat', {
    token: env.AGENT_TOKEN,
    body: { may: 'mac-con', trang_thai: 'da_rollback', phien_ban: '1.9.2', phien_ban_cu: '1.9.1', thong_diep: 'rb' },
  });
  await hoi('mac-con', '1.9.1');
  assert.equal((await trangThai()).trang_thai_cap_nhat.trang_thai, 'da_rollback');
});

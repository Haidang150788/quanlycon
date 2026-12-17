// Chan web nguoi lon + co bac moi luc (agent >= 1.9.0). Luat song sinh: agent/lich.go LocXauDangBat, ca kiem agent/locxau_test.go.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chuanHoaCauHinh, dangChan, locXauDangBat } from '../src/luat.js';
import { LOC_XAU_THEM, LOC_XAU_GAN_NHAM } from '../src/danhmuc.js';
import { taoEnvGia, goi } from './ho_tro/env_gia.js';

const ma = new Set(['facebook']);

test('mac dinh BAT, ke ca cau hinh cu da luu chua co truong nay', () => {
  const r = chuanHoaCauHinh({ bat: true, nen_tang: ['facebook'] }, ma).cau_hinh;
  assert.equal(r.loc_xau, true);
  assert.deepEqual(r.loc_xau_ngoai_le, []);
  assert.equal(chuanHoaCauHinh({ loc_xau: false }, ma).cau_hinh.loc_xau, false);
});

test('khong theo cong tac Bat chan, mo tam, giai lao, quy choi', () => {
  const now = Date.now();
  const ch = { bat: true, loc_xau: true, giai_lao: [{ tu: '00:00', den: '23:59' }], mo_tam_den: now + 1e6, quy_choi: { bat: true, dang_choi: true, het_luc: now + 1e6 } };
  assert.equal(dangChan(ch, now), false);
  assert.equal(locXauDangBat(ch), true);
  assert.equal(locXauDangBat({ ...ch, bat: false }), true);
  assert.equal(locXauDangBat({ ...ch, loc_xau: false }), false);
});

test('trang ngoai le: chuan hoa ve ten mien, bo trung, bao loi ro', () => {
  const r = chuanHoaCauHinh({ loc_xau_ngoai_le: ['https://www.Vi-Du.com/bai/1', 'vi-du.com', '', 'a.b.org'] }, ma).cau_hinh;
  assert.deepEqual(r.loc_xau_ngoai_le, ['vi-du.com', 'a.b.org']);
  assert.match(chuanHoaCauHinh({ loc_xau_ngoai_le: ['khong hop le'] }, ma).loi, /ngoại lệ/);
  assert.match(chuanHoaCauHinh({ loc_xau_ngoai_le: Array.from({ length: 101 }, (_, i) => `a${i}.com`) }, ma).loi, /100/);
});

test('API: may con nhan loc_xau, bo tat/them ngoai le duoc, khong dung toi cai dat khac', async () => {
  const env = taoEnvGia();
  env._caiDat.set('cau_hinh', JSON.stringify({ bat: true, nen_tang: ['facebook'], web_khac: ['shopee.vn'] }));
  const hoi = async () => (await goi(env, '/api/may/hoi', { body: { id: 'may-1', phien_ban: '1.8.7' }, token: 'tok-agent-test' })).data;
  let r = await hoi();
  assert.deepEqual(r.loc_xau, { bat: true, ngoai_le: LOC_XAU_GAN_NHAM, them: LOC_XAU_THEM });
  assert.equal(r.ten_mien.includes('pornhub.com'), false, 'agent cu khong bi doi danh sach chan');
  assert.deepEqual(r.url_chan.filter((u) => u === 'shopee.vn'), ['shopee.vn']);

  const cookie = (await goi(env, '/api/dang-nhap', { body: { pin: '246810' } })).setCookie.split(';')[0];
  let l = await goi(env, '/api/cau-hinh', { body: { loc_xau_ngoai_le: ['vi-du.com'] }, cookie });
  assert.equal(l.status, 200);
  r = await hoi();
  assert.deepEqual(r.loc_xau.ngoai_le, [...LOC_XAU_GAN_NHAM, 'vi-du.com']);
  assert.ok(r.url_chan.includes('shopee.vn'));

  l = await goi(env, '/api/cau-hinh', { body: { bat: false }, cookie });
  assert.equal((await hoi()).loc_xau.bat, true, 'tat "Bat chan" khong tat loc web xau');
  l = await goi(env, '/api/cau-hinh', { body: { loc_xau: false }, cookie });
  assert.equal((await hoi()).loc_xau.bat, false);
  assert.ok(env._nhatKy.some((n) => /TẮT chặn web người lớn/.test(n.noi_dung)));
});

test('trang phu huynh va ban xem thu co cong tac + o ngoai le', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const demo = readFileSync(new URL('../public/demo.js', import.meta.url), 'utf8');
  assert.match(html, /id="locXau"/);
  assert.match(html, /id="locXauNgoaiLe"/);
  assert.match(html, /loc_xau_ngoai_le:/);
  assert.match(demo, /loc_xau: true/);
});

test('danh sach bo sung o server: hop le, khong trung, vua tran cua Chrome, khong dung trang hoc', () => {
  assert.equal(new Set(LOC_XAU_THEM).size, LOC_XAU_THEM.length);
  assert.ok(LOC_XAU_THEM.length <= 220, 'dai hon se day danh sach nhung san (gom ca duoi .bet, .casino) ra khoi 1.000 muc cua Chrome');
  for (const m of [...LOC_XAU_THEM, ...LOC_XAU_GAN_NHAM]) assert.match(m, /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/);
  const { mo } = JSON.parse(readFileSync(new URL('../../agent/testdata/loc_xau_mau.json', import.meta.url), 'utf8'));
  for (const h of mo) for (const m of LOC_XAU_THEM) assert.ok(h !== m && !h.endsWith('.' + m), `${m} chan nham ${h}`);
  // Da soat la khong phai khieu dam/ca cuoc: giu nguyen, khong them.
  for (const m of ['mundodeportivo.com', 'flashscore.fr', 'gotinder.com', 'nicovideo.jp', 'cryptonews.com']) assert.ok(!LOC_XAU_THEM.includes(m));
});

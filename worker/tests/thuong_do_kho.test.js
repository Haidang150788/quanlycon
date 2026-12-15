// Thuong theo do kho: co ban 50%, van dung 100%, nang cao 125%, thu thach 150% muc bo me dat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';
import * as hoc from '../src/hoc_tap.js';

const cfg = { thuong_khong_goi_y: 120, thuong_goi_y_1: 60, thuong_goi_y_2: 30 };
const MONG = { co_ban: 60, van_dung: 120, nang_cao: 150, thu_thach: 180 };

test('thuong do kho: bon he so o mot cho, tinh tren muc bo me dat', () => {
  assert.deepEqual(hoc.HE_SO_THUONG_DO_KHO, { co_ban: 0.5, van_dung: 1, nang_cao: 1.25, thu_thach: 1.5 });
  for (const [dk, giay] of Object.entries(MONG)) assert.equal(hoc.tinhThuongBai(cfg, { do_kho: dk }), giay);
  assert.equal(hoc.tinhThuongBai({ ...cfg, thuong_khong_goi_y: 300 }, { do_kho: 'nang_cao' }), 375);
});

test('thuong do kho: goi y va tra loi lan sau van giam nhu cu, lam tron giay, khong am', () => {
  const t = (do_kho, muc_goi_y, so_lan_sai, kieu = 'trac_nghiem', c = cfg) => hoc.tinhThuongBai(c, { do_kho, muc_goi_y, so_lan_sai, kieu });
  assert.equal(t('nang_cao', 1, 0), 75);
  assert.equal(t('nang_cao', 2, 0), 38); // 37,5 giay
  assert.equal(t('thu_thach', 2, 0), 45);
  assert.equal(t('nang_cao', 0, 1), 75);
  assert.equal(t('thu_thach', 1, 1), 45);
  assert.equal(t('co_ban', 2, 1), 8); // 15 x 50% = 7,5
  assert.equal(t('co_ban', 0, 2, 'nhap'), 60);
  assert.equal(t('thu_thach', 2, 1, 'trac_nghiem', { ...cfg, thuong_goi_y_2: 0 }), 0);
  for (const dk of Object.keys(MONG)) for (const g of [0, 1, 2]) for (const s of [0, 1]) {
    const v = t(dk, g, s, 'trac_nghiem', { thuong_khong_goi_y: 61, thuong_goi_y_1: 33, thuong_goi_y_2: 7 });
    assert.ok(Number.isInteger(v) && v >= 0);
  }
});

test('thuong do kho: con thay dung muc thuong truoc khi lam va nhan dung so do', async () => {
  for (const [dk, giay] of Object.entries(MONG)) {
    const env = taoEnvGia();
    const n = await moNha(env, { do_kho: dk, san_do_kho: 'co_ban', tu_dong_do_kho: false });
    const b = (await n.con('bai-moi', { mon: 'toan' })).data.bai;
    assert.equal(b.do_kho, dk);
    assert.equal(b.thuong_du_kien, giay);
    assert.deepEqual(b.thuong_theo_muc, [giay, giay / 2, Math.round(giay / 4)]);
    const r = await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an });
    assert.equal(r.data.giay_thuong, giay);
    assert.equal(r.data.quy_choi_giay, giay);
  }
});

test('thuong do kho: khong vuot tran 20 phut, cau cham tran chi nhan phan con lai, sau do 0', async () => {
  const env = taoEnvGia();
  const n = await moNha(env, { do_kho: 'thu_thach', tu_dong_do_kho: false, thuong_khong_goi_y: 250 });
  const nhan = [];
  for (let i = 0; i < 5; i++) {
    const b = (await n.con('bai-moi', { mon: 'toan' })).data.bai;
    nhan.push((await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an })).data.giay_thuong);
  }
  assert.deepEqual(nhan, [375, 375, 375, 75, 0]);
  assert.equal((await n.bo('hoc-bo/tong-quan')).data.hom_nay.giay_kiem, 1200);
});

test('thuong do kho: trang con va trang bo hien dung so le, dau phay', () => {
  const hoc = fs.readFileSync(new URL('../public/hoc.html', import.meta.url), 'utf8');
  const doan = hoc.match(/const fmtPhutCo = [\s\S]*?const fmtPhutDayDu = .*\n/)[0];
  const { fmtPhutThuong, fmtPhutDayDu } = new Function(`${doan}; return { fmtPhutThuong, fmtPhutDayDu };`)();
  assert.deepEqual([60, 120, 150, 180].map(fmtPhutThuong), ['1p', '2p', '2,5p', '3p']);
  assert.deepEqual([150, 75, 38, 90, 45, 30, 15].map(fmtPhutDayDu),
    ['2,5 phút', '1,25 phút', '38 giây', '1,5 phút', '45 giây', '0,5 phút', '15 giây']);
  const bo = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(bo, /Cơ bản được 50%, Nâng cao 125%, Thử thách 150%/);
});

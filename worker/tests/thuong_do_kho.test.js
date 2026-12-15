// Thuong theo do kho: co ban 50%, van dung 100%, nang cao 150%, thu thach 200% muc bo me dat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';
import * as hoc from '../src/hoc_tap.js';

const cfg = { thuong_khong_goi_y: 120, thuong_goi_y_1: 60, thuong_goi_y_2: 30 };
const MONG = { co_ban: 60, van_dung: 120, nang_cao: 180, thu_thach: 240 };

test('thuong do kho: bon he so o mot cho, tinh tren muc bo me dat', () => {
  assert.deepEqual(hoc.HE_SO_THUONG_DO_KHO, { co_ban: 0.5, van_dung: 1, nang_cao: 1.5, thu_thach: 2 });
  for (const [dk, giay] of Object.entries(MONG)) assert.equal(hoc.tinhThuongBai(cfg, { do_kho: dk }), giay);
  assert.equal(hoc.tinhThuongBai({ ...cfg, thuong_khong_goi_y: 300 }, { do_kho: 'nang_cao' }), 450);
});

test('thuong do kho: goi y va tra loi lan sau van giam nhu cu, lam tron giay, khong am', () => {
  const t = (do_kho, muc_goi_y, so_lan_sai, kieu = 'trac_nghiem', c = cfg) => hoc.tinhThuongBai(c, { do_kho, muc_goi_y, so_lan_sai, kieu });
  assert.equal(t('nang_cao', 1, 0), 90);
  assert.equal(t('thu_thach', 2, 0), 60);
  assert.equal(t('nang_cao', 0, 1), 90);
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
    assert.deepEqual(b.thuong_theo_muc, [giay, giay / 2, giay / 4]);
    const r = await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an });
    assert.equal(r.data.giay_thuong, giay);
    assert.equal(r.data.quy_choi_giay, giay);
  }
});

test('thuong do kho: khong vuot tran 20 phut, cau cham tran chi nhan phan con lai, sau do 0', async () => {
  const env = taoEnvGia();
  const n = await moNha(env, { do_kho: 'thu_thach', tu_dong_do_kho: false, thuong_khong_goi_y: 250 });
  const nhan = [];
  for (let i = 0; i < 4; i++) {
    const b = (await n.con('bai-moi', { mon: 'toan' })).data.bai;
    nhan.push((await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an })).data.giay_thuong);
  }
  assert.deepEqual(nhan, [500, 500, 200, 0]);
  assert.equal((await n.bo('hoc-bo/tong-quan')).data.hom_nay.giay_kiem, 1200);
});

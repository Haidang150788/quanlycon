// Dau truong chi thuong khi dung tu 50% tong so cau cua goi (cau bo trong = chua dung).
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';
import { chuyenSangTracNghiem } from '../src/dau_truong.js';
import { sinhBaiTap } from '../src/hoc_tap.js';
import { MAU_TOAN } from './ho_tro/mau_toan.js';
import { MAU_MO_RONG } from '../src/mon_mo_rong.js';

const goiHt = (env) => JSON.parse(env._caiDat.get('goi_hien_tai'));
const tra = (env, n, dung) => {
  const g = goiHt(env);
  const d = g.cau_hien_tai.dap_an_dung_id;
  return n.con('goi/tra-loi', { goi_id: g.goi_id, lua_chon_id: dung ? d : 'ABCD'.replace(d, '')[0] });
};
async function choi(env, n, ketQua, { goi = 'goi_10', sao = [] } = {}) {
  const id = (await n.con('goi/bat-dau', { goi })).data.goi.goi_id;
  let r;
  for (let i = 0; i < ketQua.length; i++) {
    await n.con('goi/mo-cau', { goi_id: id, dat_sao: sao.includes(i) });
    r = await tra(env, n, ketQua[i]);
  }
  return ketQua.length === 20 ? r : n.con('goi/ket-thuc', { goi_id: id });
}
const day = (dung, tong = 20) => Array.from({ length: tong }, (_, i) => i < dung);

test('dau truong: dung 10/20 duoc thuong, 9/20 thi 0 phut', async () => {
  for (const [soDung, giay] of [[10, 300], [9, 0], [20, 600]]) {
    const env = taoEnvGia();
    const n = await moNha(env);
    const r = await choi(env, n, day(soDung));
    assert.equal(r.data.tong_ket.so_dung, soDung);
    assert.equal(r.data.tong_ket.giay_cong, giay, `${soDung}/20`);
    assert.equal(r.data.tong_ket.du_nua, soDung >= 10);
    assert.equal(r.data.tong_ket.so_dung_can, 10);
    assert.equal(r.data.quy_choi_giay, giay);
    assert.equal((await n.bo('hoc-bo/tong-quan')).data.hom_nay.giay_kiem, giay);
  }
});

test('dau truong: nop som thi cau bo trong tinh la chua dung', async () => {
  for (const [soDung, giay] of [[9, 0], [10, 300]]) {
    const env = taoEnvGia();
    const n = await moNha(env);
    const r = await choi(env, n, day(soDung, soDung));
    assert.equal(r.data.tong_ket.giay_cong, giay);
  }
});

test('dau truong: sao khong giup vuot nguong, nhung du nguong thi diem sao van tinh', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  assert.equal((await choi(env, n, day(9), { sao: [0, 1] })).data.tong_ket.giay_cong, 0);
  const r = await choi(env, n, day(10), { sao: [0, 19] });
  assert.equal(r.data.tong_ket.giay_cong, 300); // 11 x 30s - 30s
});

test('dau truong: duoi 50% van xem duoc cau sai va loi giai', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const tk = (await choi(env, n, day(3))).data.tong_ket;
  assert.equal(tk.cau_sai.length, 17);
  for (const c of tk.cau_sai) assert.ok(c.de_bai && c.dap_an_hien_thi && c.loi_giai && c.con_chon);
  const g = (await n.con('goi/bat-dau', { goi: 'goi_10' })).data.goi;
  assert.ok(!('cau_sai' in g));
  assert.ok(!('cau_sai' in (await n.bo('hoc-bo/tong-quan')).data.lich_su_goi[0]), 'lich su giu gon');
});

test('dau truong: chuoi ngay giu luat cu — lam du 20 cau, dung it nhat 1 van tinh mot tran', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const r = await choi(env, n, day(5));
  assert.equal(r.data.tong_ket.giay_cong, 0);
  assert.equal(r.data.streak.chuoi_hien_tai, 1);
  const env2 = taoEnvGia();
  const n2 = await moNha(env2);
  assert.equal((await choi(env2, n2, day(5, 5))).data.streak.chuoi_hien_tai, 0);
});

test('dau truong: cham tran 20 phut thi chi nhan phan con lai', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  assert.equal((await choi(env, n, day(15), { goi: 'goi_20' })).data.tong_ket.giay_cong, 900);
  assert.equal((await choi(env, n, day(15), { goi: 'goi_20' })).data.tong_ket.giay_cong, 300);
  assert.equal((await choi(env, n, day(15), { goi: 'goi_20' })).data.tong_ket.giay_cong, 0);
});

test('dau truong: nop trung cau cuoi hoac bam Nop som hai lan khong thuong hai lan', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const id = (await n.con('goi/bat-dau', { goi: 'goi_10' })).data.goi.goi_id;
  for (let i = 0; i < 20; i++) {
    await n.con('goi/mo-cau', { goi_id: id });
    if (i < 19) await tra(env, n, true);
  }
  const rs = await Promise.all([tra(env, n, true), tra(env, n, true)]);
  assert.deepEqual(rs.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await n.con('trang-thai')).data.quy_choi_giay, 600);

  const id2 = (await n.con('goi/bat-dau', { goi: 'goi_10' })).data.goi.goi_id;
  for (let i = 0; i < 12; i++) { await n.con('goi/mo-cau', { goi_id: id2 }); await tra(env, n, true); }
  await n.con('goi/mo-cau', { goi_id: id2 });
  const b = { goi_id: id2 };
  const ds = await Promise.all([n.con('goi/ket-thuc', b), n.con('goi/ket-thuc', b), tra(env, n, true)]);
  assert.equal(ds.filter((r) => r.status === 200).length, 1);
  assert.equal((await n.con('trang-thai')).data.quy_choi_giay, 960);
  assert.equal(env._caiDat.has('goi_hien_tai'), false, 'goi da chot khong song lai');
});

test('dau truong: lam qua nua dem thi tinh vao ngay moi, khong tinh hai lan', async () => {
  mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-05T16:55:00Z') }); // 23:55 gio VN
  try {
    const env = taoEnvGia();
    const n = await moNha(env);
    const id = (await n.con('goi/bat-dau', { goi: 'goi_10' })).data.goi.goi_id;
    for (let i = 0; i < 10; i++) { await n.con('goi/mo-cau', { goi_id: id }); await tra(env, n, true); }
    mock.timers.setTime(new Date('2026-01-05T17:06:00Z').getTime()); // 00:06 hom sau, het gio
    const tt = (await n.con('trang-thai')).data;
    assert.equal(tt.goi_vua_chot.giay_cong, 300);
    assert.equal(tt.hom_nay.giay_kiem, 300);
    assert.equal((await n.con('trang-thai')).data.quy_choi_giay, 300);
    assert.equal(n.thongKe().ngay['2026-01-05'].giay_kiem, 0);
    assert.equal(n.thongKe().ngay['2026-01-06'].giay_kiem, 300);
  } finally { mock.timers.reset(); }
});

test('dau truong: dap an dung cua cau tinh so khong hay roi vao mot thu hang', () => {
  const giaTri = (t) => {
    const m = String(t).replace(/[−–]/g, '-').replace(',', '.').match(/-?\d+(?:\.\d+)?(?:\/\d+)?/);
    if (!m) return null;
    const [a, b] = m[0].split('/');
    return Number(a) / (b ? Number(b) : 1);
  };
  const ds = [...MAU_TOAN];
  for (const [cd, maus] of Object.entries(MAU_MO_RONG)) for (const m of maus) ds.push([cd, m.id]);
  for (const siet of [1, 2, 3]) {
    const hang = [0, 0, 0, 0];
    for (const [cd, id] of ds) for (let seed = 1; seed <= 40; seed++) {
      const b = sinhBaiTap({ chuyen_de: cd, dang_bai: id, seed: seed * 7919 });
      if (b.kieu === 'trac_nghiem' || b.kieu_dap_an === 'tap_so') continue;
      const tn = chuyenSangTracNghiem(b, siet);
      const v = tn.lua_chon.map((o) => giaTri(o.text));
      const d = giaTri(tn.lua_chon.find((o) => o.id === tn.dap_an_dung_id).text);
      if (v.some((x) => x === null) || new Set(v).size !== 4) continue;
      hang[v.filter((x) => x < d).length]++;
    }
    const tong = hang.reduce((a, b) => a + b, 0);
    assert.ok(tong > 3000, `du mau: ${tong}`);
    for (const h of hang) assert.ok(h / tong > 0.18 && h / tong < 0.32, `siet ${siet}: ${hang.map((x) => Math.round(x * 100 / tong))}`);
  }
});

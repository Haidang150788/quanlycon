// Doi bai toi da 3 lan moi ngay (gio VN), khong duong vong, khong ket; xem loi giai khong thuong;
// nop trung khong thuong hai lan; trac nghiem moi lam gan day khong boc lai.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';
import { sinhBaiTap } from '../src/hoc_tap.js';
import { MAU_MO_RONG } from '../src/mon_mo_rong.js';

const doi = (n, id, them = {}) => n.con('bai-moi', { doi_bai: true, bai_id: id, ...them });

async function voiGio(iso, viec) {
  mock.timers.enable({ apis: ['Date'], now: new Date(iso) });
  try { return await viec((isoMoi) => mock.timers.setTime(new Date(isoMoi).getTime())); } finally { mock.timers.reset(); }
}

test('doi bai: 3 lan duoc, lan 4 bi tu choi va cau cu con nguyen', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  let r = await n.con('bai-moi', {});
  assert.deepEqual(r.data.doi_bai, { toi_da: 3, da_dung: 0, con_lai: 3 });
  for (let lan = 1; lan <= 3; lan++) {
    const cu = r.data.bai.bai_id;
    r = await doi(n, cu);
    assert.equal(r.status, 200);
    assert.notEqual(r.data.bai.bai_id, cu);
    assert.equal(r.data.doi_bai.con_lai, 3 - lan);
  }
  const giu = r.data.bai.bai_id;
  const het = await doi(n, giu);
  assert.equal(het.status, 200);
  assert.equal(het.data.het_luot_doi, true);
  assert.equal(het.data.bai.bai_id, giu);
  assert.equal(n.phien().bai_id, giu);
  assert.equal(env._nhatKy.filter((x) => /đổi bài/i.test(x.noi_dung)).length, 3);
  assert.equal((await n.bo('hoc-bo/tong-quan')).data.hom_nay.so_doi_bai, 3);
});

test('doi bai: chon mon, chuyen de, tai lai trang, mo tab khac deu ve dung cau dang lam', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const dau = (await n.con('bai-moi', { mon: 'toan' })).data.bai;
  for (const body of [{}, { mon: 'lich_su' }, { chuyen_de: 'kh_vat_ly_hoa' }, { giong_bai_truoc: true }, { doi_bai: true }, { doi_bai: true, bai_id: 'ma-cu' }]) {
    const r = await n.con('bai-moi', body);
    assert.equal(r.data.bai.bai_id, dau.bai_id, JSON.stringify(body));
    assert.equal(r.data.giu_bai_cu, true);
    assert.equal(r.data.doi_bai.con_lai, 3);
  }
  assert.equal((await n.con('trang-thai')).data.bai_hien_tai.bai_id, dau.bai_id);
  assert.equal((await n.con('trang-thai')).data.doi_bai.con_lai, 3);
});

test('doi bai: lam xong thi bai ke tiep khong ton luot, doi duoc mon', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const a = (await n.con('bai-moi', { mon: 'toan' })).data.bai;
  await n.con('nop', { bai_id: a.bai_id, tra_loi: n.phien().dap_an });
  const r = await n.con('bai-moi', { mon: 'lich_su' });
  assert.equal(r.data.bai.mon, 'lich_su');
  assert.equal(r.data.doi_bai.con_lai, 3);
});

test('doi bai: bam hai lan lien chi tinh mot luot, ca khi hai yeu cau chay cung luc', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const a = (await n.con('bai-moi', {})).data.bai;
  const [x, y] = await Promise.all([doi(n, a.bai_id), doi(n, a.bai_id)]);
  assert.equal(x.data.bai.bai_id, y.data.bai.bai_id);
  assert.equal(n.phien().doi_so, 1);
  await doi(n, a.bai_id);
  assert.equal(n.phien().doi_so, 1);
});

test('doi bai: loi phia may chu khong tinh luot', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const a = (await n.con('bai-moi', {})).data.bai;
  const that = env.DB.prepare;
  env.DB.prepare = (sql) => {
    const st = that(sql);
    if (sql.startsWith('UPDATE cai_dat')) st.run = async () => { throw new Error('D1 hong'); };
    return st;
  };
  const r = await doi(n, a.bai_id).catch(() => ({ status: 500 }));
  assert.equal(r.status, 500);
  env.DB.prepare = that;
  const tt = (await n.con('trang-thai')).data;
  assert.equal(tt.doi_bai.con_lai, 3);
  assert.equal(tt.bai_hien_tai.bai_id, a.bai_id);
});

test('doi bai: qua nua dem gio VN thi co lai 3 luot, cau dang lam van con', async () => {
  await voiGio('2026-03-02T16:50:00Z', async (dat) => { // 23:50 gio VN
    const env = taoEnvGia();
    const n = await moNha(env);
    let b = (await n.con('bai-moi', {})).data.bai;
    for (let i = 0; i < 3; i++) b = (await doi(n, b.bai_id)).data.bai;
    assert.equal((await doi(n, b.bai_id)).data.het_luot_doi, true);
    dat('2026-03-02T17:01:00Z'); // 00:01 hom sau
    const tt = (await n.con('trang-thai')).data;
    assert.equal(tt.doi_bai.con_lai, 3);
    assert.equal(tt.bai_hien_tai.bai_id, b.bai_id);
    const r = await doi(n, b.bai_id);
    assert.equal(r.data.doi_bai.con_lai, 2);
  });
});

test('doi bai: Bo tat chuyen de cua cau dang lam thi cau moi khong ton luot', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  await n.con('bai-moi', { mon: 'lich_su' });
  await n.datCauHinh({ mon_bat: ['toan'] });
  const r = await n.con('bai-moi', {});
  assert.equal(r.data.bai.mon, 'toan');
  assert.equal(r.data.doi_bai.con_lai, 3);
});

test('thoat roi vao lai: van dung dang bai cu, giu goi y va so lan sai, khong ton luot doi', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  for (const cd of ['so_huu_ti', 'tml_day_thi']) {
    const b = (await n.con('bai-moi', { chuyen_de: cd })).data.bai;
    const p0 = n.phien();
    await n.con('goi-y', { bai_id: b.bai_id });
    const sai = p0.kieu === 'trac_nghiem' ? p0.lua_chon.find((o) => o.ma !== p0.dap_an).ma : '987654';
    await n.con('nop', { bai_id: b.bai_id, tra_loi: sai });
    const noiDungSai = p0.kieu === 'trac_nghiem' ? p0.lua_chon.find((o) => o.ma === sai).noi_dung : '';
    await n.con('ket-thuc-phien', {});
    assert.equal(n.phien().trang_thai, 'da_huy');
    const r = await n.con('bai-moi', { mon: 'xa_hoi' });
    assert.equal(r.data.giu_bai_cu, true);
    assert.equal(r.data.bai.dang_bai, b.dang_bai);
    assert.equal(r.data.bai.so_lan_sai, 1);
    assert.equal(r.data.bai.muc_goi_y, 1);
    assert.equal(r.data.doi_bai.con_lai, 3);
    const p1 = n.phien();
    if (p1.kieu === 'trac_nghiem') {
      assert.deepEqual(p1.lua_chon_sai_da_chon.map((ma) => p1.lua_chon.find((o) => o.ma === ma).noi_dung), [noiDungSai]);
    }
    await n.con('nop', { bai_id: r.data.bai.bai_id, tra_loi: p1.dap_an });
  }
});

test('xem loi giai: het luot doi van di tiep duoc, khong thuong, khong nop lai duoc', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  let b = (await n.con('bai-moi', {})).data.bai;
  for (let i = 0; i < 3; i++) b = (await doi(n, b.bai_id)).data.bai;
  const quyTruoc = (await n.con('trang-thai')).data.quy_choi_giay;
  const r = await n.con('xem-loi-giai', { bai_id: b.bai_id });
  assert.equal(r.status, 200);
  assert.equal(r.data.het_luot, true);
  assert.equal(r.data.xem_loi_giai, true);
  assert.ok(r.data.loi_giai && r.data.dap_an_hien_thi);
  const tt = (await n.con('trang-thai')).data;
  assert.equal(tt.quy_choi_giay, quyTruoc);
  assert.equal(tt.hom_nay.giay_kiem, 0);
  assert.equal((await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an })).status, 409);
  assert.equal((await n.con('xem-loi-giai', { bai_id: b.bai_id })).status, 409);
  const moi = await n.con('bai-moi', {});
  assert.notEqual(moi.data.bai.bai_id, b.bai_id);
  assert.equal(moi.data.giu_bai_cu, undefined);
});

test('nop dap an dung hai lan cung luc chi thuong mot lan', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const b = (await n.con('bai-moi', {})).data.bai;
  const tra_loi = n.phien().dap_an;
  const ds = await Promise.all([n.con('nop', { bai_id: b.bai_id, tra_loi }), n.con('nop', { bai_id: b.bai_id, tra_loi })]);
  assert.deepEqual(ds.map((x) => x.status).sort(), [200, 409]);
  const tt = (await n.con('trang-thai')).data;
  assert.equal(tt.hom_nay.so_bai_dung, 1);
  assert.equal(tt.quy_choi_giay, 120);
});

test('mo goi y dua voi nop bai khong lam song lai cau da xong', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const b = (await n.con('bai-moi', {})).data.bai;
  const tra_loi = n.phien().dap_an;
  await Promise.all([n.con('nop', { bai_id: b.bai_id, tra_loi }), n.con('goi-y', { bai_id: b.bai_id }), n.con('ket-thuc-phien', {})]);
  if (n.phien().trang_thai === 'da_xong') return;
  const tt = (await n.con('trang-thai')).data;
  assert.equal(tt.hom_nay.so_bai_dung, 0, 'cau chua xong thi chua duoc thuong');
});

test('trac nghiem moi lam khong boc lai khi kho con cau khac; het kho thi lay cau lam lau nhat', () => {
  const tn = MAU_MO_RONG.ls_viet_nam.filter((m) => m.do_kho === 'co_ban' && m.kieu === 'trac_nghiem').map((m) => m.id);
  assert.ok(tn.length >= 3);
  const conMoi = tn[0];
  for (let seed = 1; seed <= 200; seed++) {
    const b = sinhBaiTap({ chuyen_de: 'ls_viet_nam', do_kho: 'co_ban', loai_tru_dang: tn.slice(1), seed });
    assert.ok(b.kieu === 'nhap' || b.dang_bai === conMoi, b.dang_bai);
    // Tat ca deu da lam: khong boc cau vua lam (dau danh sach)
    const c = sinhBaiTap({ chuyen_de: 'ls_viet_nam', do_kho: 'co_ban', loai_tru_dang: tn, seed });
    assert.notEqual(c.dang_bai, tn[0]);
  }
});

test('API: tra loi lien tiep trong mot chuyen de thi trac nghiem khong lap lai som', async () => {
  const env = taoEnvGia();
  const n = await moNha(env, { tu_dong_do_kho: false, do_kho: 'van_dung' });
  const da = [];
  for (let i = 0; i < 7; i++) {
    const b = (await n.con('bai-moi', { chuyen_de: 'tml_day_thi' })).data.bai;
    da.push(b.dang_bai);
    await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an });
  }
  assert.equal(new Set(da).size, da.length, da.join(', '));
});

// ---------- Nhanh va dung = cau qua de: tu nang muc, khong cat thuong ----------
for (const [ten, cd] of [['nhap so', 'so_huu_ti'], ['trac nghiem', 'tml_day_thi']]) {
  test(`tra loi dung rat nhanh (${ten}): thuong du, tinh chuoi, va tu nang muc sau 2 bai`, async () => {
    const env = taoEnvGia();
    const n = await moNha(env, { tu_dong_do_kho: true, do_kho: 'tu_dong', san_do_kho: 'van_dung' });
    let cap = null;
    for (let i = 0; i < 2; i++) {
      const b = (await n.con('bai-moi', { chuyen_de: cd })).data.bai;
      assert.equal(b.do_kho, 'van_dung');
      const r = await n.con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an });
      assert.equal(r.data.giay_thuong, b.thuong_du_kien, 'khong cat thuong vi nhanh');
      assert.equal(r.data.qua_nhanh, true);
      cap = r.data.thay_doi_cap;
    }
    assert.equal(cap.huong, 'tang');
    const kt = (await n.con('bai-moi', { chuyen_de: cd })).data.bai;
    assert.equal(kt.do_kho, 'nang_cao');
  });
}

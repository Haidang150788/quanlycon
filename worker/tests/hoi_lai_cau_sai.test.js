// Hoi lai cau sai sau 1, 3, 7 ngay (gio VN): cau het luot ma chua dung, hoac con xem loi giai.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';
import { MAU_TOAN } from './ho_tro/mau_toan.js';

async function voiGio(iso, viec) {
  mock.timers.enable({ apis: ['Date'], now: new Date(iso) });
  try { return await viec((isoMoi) => mock.timers.setTime(new Date(isoMoi).getTime())); } finally { mock.timers.reset(); }
}
const so = (env) => JSON.parse(env._caiDat.get('hoc_on_lai') || '{"cau":{}}').cau;
const mot = (env) => Object.values(so(env))[0];
const xem = (n, bai) => n.con('xem-loi-giai', { bai_id: bai.bai_id });
const dung = (n, bai) => n.con('nop', { bai_id: bai.bai_id, tra_loi: n.phien().dap_an });
const lay = async (n, body = {}) => (await n.con('bai-moi', body)).data.bai;
// 10h sang gio VN cua ngay thu n trong thang 1/2026
const sang = (d) => `2026-01-${String(d).padStart(2, '0')}T03:00:00Z`;

test('hoi lai: xem loi giai thi luu ma cau, hat giong, cau tra loi, thoi diem va hen ngay mai', async () => {
  await voiGio(sang(5), async () => {
    const env = taoEnvGia();
    const n = await moNha(env);
    const b = await lay(n, { mon: 'toan' });
    await xem(n, b);
    const c = mot(env);
    assert.equal(c.dang_bai, b.dang_bai);
    assert.equal(c.chuyen_de, b.chuyen_de);
    assert.ok(Number.isInteger(c.hat_giong) && c.hat_giong > 0);
    assert.equal(c.luc, Date.now());
    assert.equal(c.so_lan_sai, 1);
    assert.equal(c.hen, '2026-01-06');
  });
});

test('hoi lai: sai nhung con luot thi chua tinh; het luot moi tinh, kem cau con da tra loi', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const b = await lay(n, { mon: 'tuoi_moi_lon' });
  const sai = b.lua_chon.map((o) => o.ma).filter((m) => m !== n.phien().dap_an);
  await n.con('nop', { bai_id: b.bai_id, tra_loi: sai[0] });
  assert.equal(Object.keys(so(env)).length, 0);
  await n.con('nop', { bai_id: b.bai_id, tra_loi: sai[1] });
  assert.equal(Object.keys(so(env)).length, 1);
  assert.equal(mot(env).tra_loi, b.lua_chon.find((o) => o.ma === sai[1]).noi_dung);
});

test('hoi lai: dung 1 → 3 → 7 ngay roi xong; nua dem tinh theo gio VN', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env);
    const b = await lay(n, { mon: 'toan' });
    await xem(n, b);
    const lam = async () => {
      // Xen ke: cau dau co the la cau moi neu cau truoc la cau hoi lai
      for (let i = 0; i < 2; i++) {
        const x = await lay(n, { mon: 'toan' });
        await dung(n, x);
        if (x.hoi_lai) return x;
      }
      return null;
    };
    den('2026-01-05T16:59:00Z'); // 23:59 gio VN, van ngay 5
    assert.equal(await lam(), null, 'chua qua nua dem VN thi chua hoi');
    den('2026-01-05T17:01:00Z'); // 00:01 ngay 6 gio VN
    const l1 = await lam();
    assert.equal(l1.dang_bai, b.dang_bai);
    assert.equal(mot(env).hen, '2026-01-09');
    den(sang(8));
    assert.equal(await lam(), null);
    den(sang(9));
    assert.ok(await lam());
    assert.equal(mot(env).hen, '2026-01-16');
    den(sang(16));
    assert.ok(await lam());
    assert.equal(mot(env).hen, '');
    assert.ok(mot(env).xong_luc > 0);
    den(sang(30));
    assert.equal(await lam(), null, 'xong roi khong hoi nua');
  });
});

test('hoi lai: sai lai thi ve moc 1 ngay va dem them mot lan sai', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env);
    await xem(n, await lay(n, { mon: 'toan' }));
    den(sang(6));
    await dung(n, await lay(n, { mon: 'toan' }));
    assert.equal(mot(env).hen, '2026-01-09');
    den(sang(9));
    let x = await lay(n, { mon: 'toan' });
    if (!x.hoi_lai) { await dung(n, x); x = await lay(n, { mon: 'toan' }); }
    assert.equal(x.hoi_lai, true);
    await xem(n, x);
    assert.equal(mot(env).hen, '2026-01-10');
    assert.equal(mot(env).so_lan_sai, 2);
  });
});

test('hoi lai: nhap so thi cung dang khac so; trac nghiem thi dung cau do, xao phuong an', async () => {
  await voiGio(sang(5), async (den) => {
    let doiSo = 0;
    const viTri = new Set();
    for (let i = 0; i < 24; i++) {
      for (const mon of ['toan', 'tuoi_moi_lon']) {
        den(sang(5));
        const env = taoEnvGia();
        const n = await moNha(env);
        const a = await lay(n, { mon });
        await xem(n, a);
        den(sang(6));
        const b = await lay(n, { mon });
        assert.equal(b.hoi_lai, true);
        assert.equal(b.dang_bai, a.dang_bai);
        if (mon === 'toan') { if (b.de_bai !== a.de_bai || b.svg !== a.svg) doiSo++; } else {
          assert.equal(b.de_bai, a.de_bai);
          assert.deepEqual(b.lua_chon.map((o) => o.noi_dung).sort(), a.lua_chon.map((o) => o.noi_dung).sort());
          viTri.add(n.phien().dap_an);
        }
      }
    }
    assert.equal(doiSo, 24);
    assert.ok(viTri.size >= 3, [...viTri].join());
  });
});

test('hoi lai: nhieu cau den han thi xen ke voi cau moi, khong don mot loat', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env);
    for (let i = 0; i < 12; i++) await xem(n, await lay(n));
    const soHen = Object.keys(so(env)).length;
    assert.ok(soHen >= 8);
    den(sang(6));
    const day = [];
    for (let i = 0; i < 8; i++) {
      const b = await lay(n);
      day.push(!!b.hoi_lai);
      await dung(n, b);
    }
    assert.deepEqual(day, [true, false, true, false, true, false, true, false]);
  });
});

test('hoi lai: chuyen de bi tat thi khong hoi; bat lai thi hoi', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env, { chuyen_de: ['so_huu_ti', 'tam_giac'] });
    await xem(n, await lay(n, { chuyen_de: 'tam_giac' }));
    den(sang(6));
    await n.datCauHinh({ chuyen_de: ['so_huu_ti'] });
    for (let i = 0; i < 4; i++) {
      const b = await lay(n);
      assert.ok(!b.hoi_lai);
      assert.equal(b.chuyen_de, 'so_huu_ti');
      await dung(n, b);
    }
    await n.datCauHinh({ chuyen_de: ['so_huu_ti', 'tam_giac'] });
    const b = await lay(n);
    assert.equal(b.hoi_lai, true);
    assert.equal(b.chuyen_de, 'tam_giac');
  });
});

test('hoi lai: con chon mon nao thi chi hoi lai cau cua mon do; lam bai tuong tu thi khong chen vao', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env);
    await xem(n, await lay(n, { mon: 'lich_su' }));
    den(sang(6));
    const a = await lay(n, { mon: 'toan' });
    assert.ok(!a.hoi_lai);
    await dung(n, a);
    const t = await lay(n, { giong_bai_truoc: true });
    assert.ok(!t.hoi_lai);
    assert.equal(t.dang_bai, a.dang_bai);
    await dung(n, t);
    assert.equal((await lay(n, { mon: 'lich_su' })).hoi_lai, true);
  });
});

test('hoi lai: nop trung hoac bam hai lan chi len mot moc', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env);
    const a = await lay(n, { mon: 'toan' });
    await Promise.all([xem(n, a), xem(n, a)]);
    assert.equal(mot(env).so_lan_sai, 1);
    den(sang(6));
    const b = await lay(n, { mon: 'toan' });
    const [x, y] = await Promise.all([dung(n, b), dung(n, b)]);
    assert.deepEqual([x.status, y.status].sort(), [200, 409]);
    assert.equal(mot(env).hen, '2026-01-09');
  });
});

test('hoi lai: doi bai bo qua cau hoi lai thi cau do van con hen', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env);
    await xem(n, await lay(n, { mon: 'toan' }));
    den(sang(6));
    const b = await lay(n, { mon: 'toan' });
    assert.equal(b.hoi_lai, true);
    const r = await n.con('bai-moi', { mon: 'toan', doi_bai: true, bai_id: b.bai_id });
    assert.ok(!r.data.bai.hoi_lai);
    assert.equal(mot(env).hen, '2026-01-06');
    await dung(n, r.data.bai);
    assert.equal((await lay(n, { mon: 'toan' })).hoi_lai, true);
  });
});

test('hoi lai: thuong nhu cau thuong cung muc', async () => {
  await voiGio(sang(5), async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env, { do_kho: 'nang_cao', tu_dong_do_kho: false });
    const a = await lay(n, { mon: 'toan' });
    await xem(n, a);
    den(sang(6));
    const b = await lay(n, { mon: 'toan' });
    assert.equal(b.hoi_lai, true);
    assert.equal(b.thuong_du_kien, a.thuong_du_kien);
    assert.equal((await dung(n, b)).data.giay_thuong, a.thuong_du_kien);
  });
});

test('hoi lai: cau sai trong Dau truong cung duoc hen, cau chua tra loi thi khong', async () => {
  const env = taoEnvGia();
  const n = await moNha(env);
  const g = (await n.con('goi/bat-dau', { goi: 'goi_10' })).data.goi;
  await n.con('goi/mo-cau', { goi_id: g.goi_id });
  const c = JSON.parse(env._caiDat.get('goi_hien_tai')).cau_hien_tai;
  await n.con('goi/tra-loi', { goi_id: g.goi_id, lua_chon_id: c.dap_an_dung_id === 'A' ? 'B' : 'A' });
  assert.equal(Object.keys(so(env)).length, 1);
  assert.equal(mot(env).dang_bai, c.dang_bai);
  await n.con('goi/mo-cau', { goi_id: g.goi_id });
  await n.con('goi/ket-thuc', { goi_id: g.goi_id });
  assert.equal(Object.keys(so(env)).length, 1);
});

test('hoi lai: trang bo co muc Cau con hay sai, khong lo dap an xuong may con', async () => {
  await voiGio(sang(5), async () => {
    const env = taoEnvGia();
    const n = await moNha(env);
    const a = await lay(n, { mon: 'toan' });
    await xem(n, a);
    const ds = (await n.bo('hoc-bo/tong-quan')).data.cau_hay_sai;
    assert.equal(ds.length, 1);
    assert.equal(ds[0].so_lan_sai, 1);
    assert.equal(ds[0].hen, '2026-01-06');
    assert.equal(ds[0].ten_chuyen_de, a.ten_chuyen_de);
    assert.ok(ds[0].de_bai);
    const tt = JSON.stringify((await n.con('trang-thai')).data);
    assert.ok(!tt.includes('cau_hay_sai') && !tt.includes('hat_giong'));
    assert.ok(!('hat_giong' in (await lay(n, { mon: 'toan' }))), 'hat giong giup doan de, khong gui cho con');
  });
});

test('hoi lai: moi dang Toan deu goi lai dung duoc theo ma', async () => {
  const { sinhBaiTap } = await import('../src/hoc_tap.js');
  assert.ok(MAU_TOAN.length > 80);
  for (const [cd, id] of MAU_TOAN) assert.equal(sinhBaiTap({ chuyen_de: cd, dang_bai: id, seed: 9 }).dang_bai, id);
});

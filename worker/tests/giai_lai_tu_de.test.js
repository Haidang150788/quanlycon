// Giai lai TU DE: bo giai doc lap doc chu cua de, tinh dap so roi so voi dap_an luu kem.
// Ca kiem cu chi cham dap_an bang chinh no nen khong thay de va dap an lech nhau.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sinhBaiToan7 } from '../src/toan7.js';
import { MAU_MO_RONG, sinhBaiMoRong } from '../src/mon_mo_rong.js';
import { MAU_TOAN } from './ho_tro/mau_toan.js';
import { giaiToan, giaiMoRong } from './ho_tro/giai_de.js';

const SO_HAT = 200;

const giaTri = (s) => String(s).split(';').map((x) => {
  const [a, b] = x.trim().replace(',', '.').split('/');
  return b ? Number(a) / Number(b) : Number(a);
});
const bangNhau = (a, b) => {
  const x = [...a].sort((p, q) => p - q);
  const y = [...b].sort((p, q) => p - q);
  return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) < 1e-6);
};

function kiem(id, sinh, giai) {
  for (let seed = 1; seed <= SO_HAT; seed++) {
    const b = sinh(seed);
    const kq = giai(b);
    const ta = `${id} #${seed}: ${b.de_bai}`;
    assert.ok(Array.isArray(kq) && kq.length && kq.every(Number.isFinite), `${ta}\n  bo giai chua doc duoc de nay`);
    assert.ok(bangNhau(kq, giaTri(b.dap_an)), `${ta}\n  luu ${b.dap_an}, giai lai tu de ra ${kq}`);
  }
}

test('doc du danh sach mau', () => {
  assert.equal(MAU_TOAN.length, 88);
});

for (const [cd, id] of MAU_TOAN) {
  test(`giai lai tu de: ${id}`, () => kiem(
    id,
    (seed) => sinhBaiToan7({ chuyen_de: cd, dang_bai: id, seed }),
    (b) => giaiToan(id, b.de_bai, b.svg || ''),
  ));
}

for (const [cd, ds] of Object.entries(MAU_MO_RONG)) {
  for (const m of ds.filter((x) => x.kieu === 'nhap')) {
    test(`giai lai tu de: ${m.id}`, () => kiem(
      m.id,
      (seed) => sinhBaiMoRong({ chuyen_de: cd, dang_bai: m.id, seed }),
      (b) => [giaiMoRong(m.id, b.de_bai)],
    ));
  }
}

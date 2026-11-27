import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taoMaMoi, chuanHoaMaMoi, lyDoMaMoiHong, pinHopLe, bamPin, khoaCaiDat, taoMaGhep, taoKhoaMay } from '../src/giadinh.js';

// Cung bo ca voi agent/ghep_test.go TestChuanHoaMaMoi.
test('chuan hoa ma moi', () => {
  const ca = {
    'K7Q2-9XPA': 'K7Q2-9XPA', 'k7q2 9xpa': 'K7Q2-9XPA', ' k7q29xpa\n': 'K7Q2-9XPA',
    'K7Q2-9XP': '', 'K7Q2-9XPA1': '', 'K0Q2-9XPA': '', 'KIQ2-9XPA': '', 'KLQ2-9XPA': '',
    ['abcdef0123456789'.repeat(4)]: '',
  };
  for (const [vao, ra] of Object.entries(ca)) assert.equal(chuanHoaMaMoi(vao), ra, vao);
});

test('ma moi sinh ra luon dung khuon, khac nhau', () => {
  const s = new Set();
  for (let i = 0; i < 500; i++) { const m = taoMaMoi(); assert.equal(chuanHoaMaMoi(m), m); s.add(m); }
  assert.equal(s.size, 500);
  assert.match(taoMaGhep(), /^[A-Za-z0-9_-]{22}$/);
  assert.match(taoKhoaMay(), /^[0-9a-f]{64}$/);
});

test('ma moi het han / dung du / thu hoi', () => {
  const now = 1e12;
  const m = { thu_hoi: 0, het_han: now + 1, da_dung: 1, toi_da: 2 };
  assert.equal(lyDoMaMoiHong(m, now), '');
  assert.match(lyDoMaMoiHong({ ...m, da_dung: 2 }, now), /đủ 2 máy/);
  assert.match(lyDoMaMoiHong({ ...m, het_han: now - 1 }, now), /hết hạn/);
  assert.match(lyDoMaMoiHong({ ...m, thu_hoi: 1 }, now), /thu hồi/);
  assert.match(lyDoMaMoiHong(null, now), /không đúng/);
});

test('PIN', async () => {
  assert.equal(pinHopLe('482913'), '');
  assert.notEqual(pinHopLe('1234'), '');
  assert.notEqual(pinHopLe('123456'), '');
  assert.notEqual(pinHopLe('111111'), '');
  assert.notEqual(pinHopLe('12a456'), '');
  const h = await bamPin('482913');
  assert.equal((await bamPin('482913', h.muoi)).bam, h.bam);
  assert.notEqual((await bamPin('482914', h.muoi)).bam, h.bam);
});

test('khoa cai dat: gia dinh 1 giu ten cu', () => {
  assert.equal(khoaCaiDat(1, 'cau_hinh'), 'cau_hinh');
  assert.equal(khoaCaiDat(7, 'cau_hinh'), 'cau_hinh@7');
});

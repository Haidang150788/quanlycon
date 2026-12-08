import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { khopTieuDe } from '../src/luat.js';
import { DANH_MUC } from '../src/danhmuc.js';

// Ca that 08/12/2026: trang nhai poki.co.in + "PES 2013 Web" lot qua chan ten mien.
// Cung bo ca voi agent/tieude_test.go.
const { ca } = JSON.parse(readFileSync(new URL('../../agent/testdata/tieu_de_20261208.json', import.meta.url)));
const tuKhoa = DANH_MUC.find((n) => n.ma === 'gameweb').tu_khoa;

test('tieu de game web bi bat, trang hoc khong bi bat', () => {
  assert.ok(Array.isArray(tuKhoa) && tuKhoa.length > 0);
  for (const c of ca) assert.equal(!!khopTieuDe(c.tieu_de, tuKhoa), c.game, c.tieu_de);
});

test('khop khong phan biet hoa thuong, danh sach rong thi khong khop', () => {
  assert.equal(khopTieuDe('PLAY POKI NOW', ['poki']), 'poki');
  assert.equal(khopTieuDe('Poki', []), '');
  assert.equal(khopTieuDe('', ['poki']), '');
});

test('tu khoa trong danhmuc.js trung voi ban chep o agent/tieude_test.go', () => {
  const go = readFileSync(new URL('../../agent/tieude_test.go', import.meta.url), 'utf8');
  const m = go.match(/tuKhoaGameWeb = \[\]string\{([^}]*)\}/);
  assert.ok(m);
  assert.deepEqual(JSON.parse('[' + m[1] + ']'), tuKhoa);
});

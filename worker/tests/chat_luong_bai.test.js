// Chat luong de bai: cach viet so, ngoac, hinh khop de, goi y khong lo dap an, do dai phuong an.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHUYEN_DE_TOAN7, chamDapAn, sinhBaiToan7 } from '../src/toan7.js';
import { MAU_MO_RONG, sinhBaiMoRong } from '../src/mon_mo_rong.js';
import { layNganHangTuoiMoiLon, sinhBaiTuoiMoiLon } from '../src/tuoi_moi_lon.js';
import { KHO_TU_O_CHU } from '../src/o_chu_anh.js';

const kq = (tl, da, kieu = 'so') => {
  const r = chamDapAn(tl, da, kieu);
  return r.hop_le ? (r.dung ? 'dung' : 'sai') : 'tra_lai';
};
const toan = (chuyen_de, dang_bai, seed) => sinhBaiToan7({ chuyen_de, dang_bai, seed });

// ---------- Cham so ----------
test('cham so: dau cham hang nghin kieu Viet Nam', () => {
  assert.equal(kq('1.200', '1200'), 'dung');
  assert.equal(kq('1.200.000', '1200000'), 'dung');
  assert.equal(kq('-1.200', '-1200'), 'dung');
  assert.equal(kq('1.200,5', '2401/2'), 'dung');
  assert.equal(kq('1.200 nghìn đồng', '1200'), 'dung');
  assert.equal(kq('1.945', '1945', 'nam'), 'dung');
  assert.equal(kq('1.300', '1200'), 'sai');
});

test('cham so: so thap phan viet bang dau cham van cham nhu cu', () => {
  assert.equal(kq('1.2', '6/5'), 'dung');
  assert.equal(kq('1.5', '3/2'), 'dung');
  assert.equal(kq('0.125', '1/8'), 'dung');
  assert.equal(kq('1.200', '1.2'), 'dung');
  assert.equal(kq('12.125', '97/8'), 'dung');
  assert.equal(kq('1.2', '1200'), 'sai');
  assert.equal(kq('1.20', '1200'), 'sai');
  assert.equal(kq('0.125', '125'), 'sai');
  assert.equal(kq('0,125', '125'), 'sai');
  assert.equal(kq('1,5', '15'), 'sai');
});

test('cham so: "1,200" khong ro la 1,2 hay 1200 thi hoi lai, khong tru luot', () => {
  assert.equal(kq('1,200', '1.2'), 'dung');
  assert.equal(kq('1,200', '1200'), 'tra_lai');
  assert.equal(kq('1,200', '55'), 'tra_lai', 'hoi lai ca khi sai, de loi hoi khong lo dap an');
  assert.match(chamDapAn('1,200', '1200').ly_do, /1200/);
});

test('cham so: hon so', () => {
  assert.equal(kq('1 1/2', '3/2'), 'dung');
  assert.equal(kq('-1 1/2', '-3/2'), 'dung');
  assert.equal(kq('2  3 / 4', '11/4'), 'dung');
  assert.equal(kq('1 1/2; -2', '3/2; -2', 'tap_so'), 'dung');
  assert.equal(kq('1 1/2', '5/2'), 'sai');
  assert.equal(kq('1 1/2', '11/2'), 'tra_lai', 'co the con dinh go 11/2');
  assert.equal(kq('1 3/2', '5/2'), 'tra_lai', 'phan phan so cua hon so phai nho hon 1');
  assert.equal(kq('11/2', '11/2'), 'dung');
  assert.equal(kq('3 /2', '3/2'), 'dung');
});

test('cham so: cac cach viet kem don vi trong bao cao', () => {
  assert.equal(kq('thế kỉ 13', '13'), 'dung');
  assert.equal(kq('thế kỷ 13', '13'), 'dung');
  assert.equal(kq('14h00', '14', 'gio'), 'dung');
  assert.equal(kq('170 nghìn', '170'), 'dung');
  assert.equal(kq('±5', '5; -5', 'tap_so'), 'dung');
  assert.equal(kq('±5', '5; -1', 'tap_so'), 'sai');
});

// ---------- Cach viet trong de ----------
const CAC_TRUONG = ['de_bai', 'goi_y_1', 'goi_y_2', 'loi_giai', 'dap_an_hien_thi'];
const chuTrongHinh = (svg) => [...String(svg || '').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((x) => x[1]);

function* moiBai() {
  for (const cd of CHUYEN_DE_TOAN7) {
    for (let seed = 1; seed <= 900; seed++) yield sinhBaiToan7({ chuyen_de: cd.ma, seed });
  }
  for (const [cd, ds] of Object.entries(MAU_MO_RONG)) {
    for (const m of ds) for (let seed = 1; seed <= 40; seed++) yield sinhBaiMoRong({ chuyen_de: cd, dang_bai: m.id, seed });
  }
}

test('so thap phan dung dau phay, so am sau dau phep tinh co ngoac', () => {
  for (const b of moiBai()) {
    const chu = [...CAC_TRUONG.map((k) => b[k]), ...chuTrongHinh(b.svg)];
    for (const t of chu) {
      assert.doesNotMatch(t, /\d\.\d{1,2}(?!\d)/, `${b.dang_bai}: dau cham thap phan`);
      assert.doesNotMatch(t, / [+·:×−-] [-−]\d/, `${b.dang_bai}: so am thieu ngoac`);
    }
  }
});

test('trang con doi duoc so mu la chu: 3^x', () => {
  const html = fs.readFileSync(new URL('../public/hoc.html', import.meta.url), 'utf8');
  const than = html.match(/function formatToan\(text\) \{[\s\S]*?\n\}/)[0];
  const formatToan = new Function('escapeHtml', `${than}; return formatToan;`)((s) => s);
  assert.equal(formatToan('3^(x + 2) + 3^x = 810'), '3<sup>x + 2</sup> + 3<sup>x</sup> = 810');
  assert.equal(formatToan('a^m · 2^10'), 'a<sup>m</sup> · 2<sup>10</sup>');
});

// ---------- Hinh khop de ----------
test('be nuoc va thung go: don vi tren hinh khop don vi trong de', () => {
  for (const id of ['hk_thuc_te_be_nuoc', 'hk_nc_son_mat_ngoai_lang_tru']) {
    for (let seed = 1; seed <= 100; seed++) {
      const b = toan('hinh_khoi', id, seed);
      const donVi = /\d dm/.test(b.de_bai) ? 'dm' : 'cm';
      const nhan = chuTrongHinh(b.svg).filter((t) => /\d (?:cm|dm)$/.test(t));
      assert.ok(nhan.length >= 3, id);
      for (const t of nhan) assert.ok(t.endsWith(donVi), `${id}: de ghi ${donVi}, hinh ghi "${t}"`);
    }
  }
});

// Goc ve that tren hinh, do tu toa do cat tuyen c.
function gocVe(svg) {
  const m = svg.match(/<line data-ten="c" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/);
  assert.ok(m, 'hinh phai co cat tuyen c');
  const [x1, y1, x2, y2] = m.slice(1).map(Number);
  for (const x of [x1, x2]) assert.ok(x >= 5 && x <= 315, `cat tuyen ra ngoai hinh: ${x}`);
  return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
}

test('hinh hai duong song song ve dung so do goc', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const b = toan('goc_song_song', 'gss_song_song_slt_dv', seed);
    const goc = Number(b.de_bai.match(/bằng (\d+)°/)[1]);
    const ve = /đồng vị/.test(b.de_bai) ? 180 - goc : goc;
    assert.ok(Math.abs(gocVe(b.svg) - ve) < 1, `de ${goc}°, hinh ve ${gocVe(b.svg)}°`);
  }
});

test('hinh tia phan giac Bt co ve tia Bt chia doi goc', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const b = toan('goc_song_song', 'gss_song_song_phan_giac', seed);
    const m = b.svg.match(/<line data-ten="Bt" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/);
    assert.ok(m, 'thieu tia Bt');
    const [x1, y1, x2, y2] = m.slice(1).map(Number);
    const ve = (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI;
    assert.ok(Math.abs(ve - Number(b.dap_an)) < 1.5, `nua goc ${b.dap_an}°, hinh ve ${ve}°`);
    assert.ok(chuTrongHinh(b.svg).includes('t'));
  }
});

test('"goc LON HON" khong bao gio hoi khi hai goc bang nhau', () => {
  for (let seed = 1; seed <= 3000; seed++) {
    const b = toan('goc_song_song', 'gss_nc_bieu_thuc_x', seed);
    assert.doesNotMatch(b.loi_giai, /90° và 90°/);
  }
});

// ---------- Goi y ----------
test('goi y 2 khong neu luon dap an', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const gt = toan('so_thuc', 'st_tt_gtln_gtnn', seed);
    assert.doesNotMatch(gt.goi_y_2, new RegExp(`(?:[=≥≤]|bằng|là) ${gt.dap_an}(?!\\d)`), gt.goi_y_2);
    const m = toan('da_thuc', 'dt_nc_tim_he_so_m', seed);
    assert.doesNotMatch(m.goi_y_2, /⇒ m = -?\d/, m.goi_y_2);
    const x = toan('goc_song_song', 'gss_nc_bieu_thuc_x', seed);
    assert.doesNotMatch(x.goi_y_2, /(?:^|[^\d])x = -?\d/, x.goi_y_2);
  }
});

const TRAC_NGHIEM = [
  ...Object.values(MAU_MO_RONG).flat().filter((m) => m.kieu === 'trac_nghiem').map((m) => {
    const b = m.sinh(() => 0.5);
    return { id: m.id, do_kho: m.do_kho, lua_chon: b.lua_chon.map((o) => o.noi_dung), dung: 'ABCD'.indexOf(b.dap_an), goi_y: [b.goi_y_1, b.goi_y_2] };
  }),
  ...Object.values(layNganHangTuoiMoiLon()).flat().map((m) => ({
    id: m.dang_bai, do_kho: m.do_kho, lua_chon: m.lua_chon, dung: m.dap_an, goi_y: [m.goi_y_1, m.goi_y_2],
  })),
];

test('goi y trac nghiem khong chua nguyen van phuong an dung', () => {
  for (const c of TRAC_NGHIEM) {
    const dung = c.lua_chon[c.dung].toLowerCase();
    for (const g of c.goi_y) assert.ok(!g.toLowerCase().includes(dung), `${c.id}: goi y chua "${dung}"`);
  }
});

// ---------- Trac nghiem khong lo dap an qua do dai hay vi tri ----------
test('trac nghiem: do dai khong chi ra dap an dung', () => {
  const n = TRAC_NGHIEM.length;
  assert.equal(n, 295);
  let daiNhat = 0;
  let nganNhat = 0;
  for (const c of TRAC_NGHIEM) {
    assert.equal(c.lua_chon.length, 4, c.id);
    assert.equal(new Set(c.lua_chon).size, 4, `${c.id}: phuong an trung nhau`);
    const dai = c.lua_chon.map((x) => x.length);
    const cua = dai[c.dung];
    const khac = dai.filter((_, i) => i !== c.dung);
    if (cua > Math.max(...khac)) daiNhat++;
    if (cua < Math.min(...khac)) nganNhat++;
    // Phuong an dung khong duoc troi han len: toi da dai hon phuong an sai dai nhat 15% (hoac 6 ky tu voi cau ngan)
    assert.ok(cua <= Math.max(...khac) * 1.15 + 6, `${c.id}: dap an dung dai ${cua}, cac cau sai ${khac}`);
  }
  assert.ok(daiNhat / n >= 0.15 && daiNhat / n <= 0.32, `dung dai nhat ${daiNhat}/${n}`);
  assert.ok(nganNhat / n >= 0.12 && nganNhat / n <= 0.32, `dung ngan nhat ${nganNhat}/${n}`);
});

test('trac nghiem: dap an dung chia deu bon vi tri khi dua cho con', () => {
  const viTri = { A: 0, B: 0, C: 0, D: 0 };
  let n = 0;
  const dem = (b) => { viTri[b.dap_an]++; n++; };
  for (let seed = 1; seed <= 20; seed++) {
    for (const [cd, ds] of Object.entries(MAU_MO_RONG)) {
      for (const m of ds) if (m.kieu === 'trac_nghiem') dem(sinhBaiMoRong({ chuyen_de: cd, dang_bai: m.id, seed: seed * 7919 + n }));
    }
    for (const [cd, ds] of Object.entries(layNganHangTuoiMoiLon())) {
      for (const m of ds) dem(sinhBaiTuoiMoiLon({ chuyen_de: cd, dang_bai: m.dang_bai, seed: seed * 7919 + n }));
    }
  }
  for (const v of Object.values(viTri)) assert.ok(v / n > 0.21 && v / n < 0.29, JSON.stringify(viTri));
});

// ---------- Tieng Anh ----------
test('o chu: khong thieu dau so huu', () => {
  const loi = /\b(rockets upward|tigers natural|Earths surface|countrys|Vietnams central|empires borders|circles diameter|boxs|butterflys|Fridays|familys|bodys)\b/;
  for (const t of KHO_TU_O_CHU) assert.doesNotMatch(JSON.stringify(t), loi);
  const s = JSON.stringify(KHO_TU_O_CHU);
  assert.ok(!s.includes('are examples of an ___'));
  assert.ok(!s.includes('360 ___ units'));
});

// ---------- Noi dung suc khoe da chot ----------
test('hoc di vat: goi nguoi giup va 115, vo lung 5 cai truoc, roi ep bung 5 cai, lap lai', () => {
  const b = sinhBaiMoRong({ chuyen_de: 'xh_doi_song', dang_bai: 'xh_hoc_di_vat_heimlich_nc', seed: 1 });
  const dung = b.lua_chon.find((o) => o.ma === b.dap_an).noi_dung;
  const trinhTu = /115[\s\S]*vỗ lưng 5 cái[\s\S]*ép bụng 5 cái[\s\S]*lặp lại/i;
  assert.match(b.de_bai, /còn tỉnh/);
  assert.match(dung, trinhTu);
  assert.match(b.loi_giai, trinhTu);
  assert.match(b.tai_lieu.diem_chinh.join('\n'), trinhTu);
  assert.equal(b.lua_chon.filter((o) => /vỗ lưng|ép bụng/i.test(o.noi_dung)).length, 1);
});

test('gio ngu: moi cho deu ghi 8–10, khong phuong an sai nao nam trong khoang do', () => {
  for (const f of ['mon_mo_rong.js', 'tuoi_moi_lon.js', 'tam_ly.js', 'toan7.js']) {
    const s = fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /8\s*[–-]\s*9\s*(giờ|tiếng|h\b)/, f);
  }
  const b = sinhBaiMoRong({ chuyen_de: 'xh_doi_song', dang_bai: 'xh_giac_ngu_tuoi_day_thi_cb', seed: 1 });
  for (const o of b.lua_chon) {
    const [tu, den] = o.noi_dung.match(/\d+/g).map(Number);
    assert.equal(tu <= 10 && den >= 8, o.ma === b.dap_an, o.noi_dung);
  }
});

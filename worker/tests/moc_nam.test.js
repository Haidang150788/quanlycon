// Lich su: khong hoi con nho hay tinh nam, chi giu vai moc tieu bieu. Cau da bo khoi kho thi app bo qua em.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { MAU_MO_RONG, sinhBaiMoRong } from '../src/mon_mo_rong.js';
import { sinhCauChoGoi } from '../src/dau_truong.js';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';

// Them moc moi phai la quyet dinh co chu y: sua danh sach nay.
const MOC_DUOC_HOI = {
  lsvn_nam_bach_dang_938: '938',
  lsvn_nam_tim_duong_cuu_nuoc_1911: '1911',
  lsvn_nam_tuyen_ngon_1945: '1945',
  lsvn_nam_dien_bien_phu_1954: '1954',
  lsvn_nam_thong_nhat_1975: '1975',
};
const CD_SU = ['ls_viet_nam', 'ls_the_gioi'];

const HOI_NAM = new RegExp([
  '(?:năm|thế k[ỷỉ]|thập niên|thiên niên k[ỷỉ]|thời điểm|mốc thời gian|ngày|tháng)\\s+(?:thứ\\s+)?(?:nào|mấy|bao nhiêu)',
  'bao nhiêu\\s+(?:năm|thế k[ỷỉ]|thập k[ỷỉ])',
  'mấy\\s+(?:năm|thế k[ỷỉ]|thập k[ỷỉ])(?!\\s+sau)',
  'bao lâu', 'khi nào', 'khoảng cách',
  'cách nhau\\s+(?:\\S+\\s+){0,2}\\d',
  'theo\\s+(?:đúng\\s+)?(?:thứ tự|trình tự)\\s+(?:thời gian|năm)',
  'từ\\s+(?:sớm|trước|cũ)\\s+(?:đến|tới)\\s+(?:muộn|sau|mới)',
  'trục thời gian', 'cùng (?:khoảng )?thời gian đó',
].join('|'), 'iu');
// Phuong an chi la mot moc: "Năm 1010", "Thế kỷ XI", "1418–1427", "27 năm"
const LA_MOC = /^(?:(?:đầu|giữa|cuối|khoảng|từ)\s+)*(?:(?:năm|thế k[ỷỉ])\s+)?(?:\d{1,4}|[IVX]+)(?:\s*[–-]\s*(?:\d{1,4}|[IVX]+))?(?:\s*(?:năm|thế k[ỷỉ]))?$/iu;

// Ly do mot cau bi coi la hoi nam, hoac '' neu on.
function lyDoHoiNam(b) {
  if (b.kieu === 'nhap') return 'nhap so';
  if (HOI_NAM.test(b.de_bai)) return `de: ${b.de_bai.match(HOI_NAM)[0]}`;
  if (b.lua_chon.filter((o) => LA_MOC.test(o.noi_dung.trim())).length >= 2) return 'phuong an la moc nam';
  return '';
}

test('lich su: khong co cau hoi nam ngoai danh sach moc duoc giu', () => {
  const thay = new Set();
  for (const cd of CD_SU) {
    for (const m of MAU_MO_RONG[cd]) {
      for (let seed = 1; seed <= 12; seed++) {
        const b = sinhBaiMoRong({ chuyen_de: cd, dang_bai: m.id, seed });
        const lyDo = lyDoHoiNam(b);
        if (m.id in MOC_DUOC_HOI) {
          assert.equal(b.dap_an, MOC_DUOC_HOI[m.id]);
          thay.add(m.id);
        } else assert.equal(lyDo, '', `${m.id}: ${b.de_bai}`);
      }
    }
  }
  assert.deepEqual([...thay].sort(), Object.keys(MOC_DUOC_HOI).sort());
});

test('lich su: bo loc bat duoc cac kieu hoi nam, khong bat nham cau lay nam lam boi canh', () => {
  const tn = (de_bai, ds = ['a', 'b', 'c', 'd']) => ({ kieu: 'trac_nghiem', de_bai, lua_chon: ds.map((noi_dung) => ({ noi_dung })) });
  for (const b of [
    tn('Nhà Lý dời đô vào năm nào?'),
    tn('Sự kiện này diễn ra vào thế kỷ thứ mấy?'),
    tn('Sự kiện này thuộc thế kỉ nào?'),
    tn('Nhà Trần tồn tại trong bao nhiêu năm?'),
    tn('Khởi nghĩa Lam Sơn kéo dài mấy năm?'),
    tn('Nhà Hồ kéo dài bao lâu?'),
    tn('Văn Miếu được dựng khi nào?'),
    tn('Hai trận đánh cách nhau khoảng 350 năm, đúng hay sai?'),
    tn('Xếp các sự kiện theo thứ tự thời gian.'),
    tn('Xếp bốn triều đại từ sớm đến muộn.'),
    tn('Nhà Lê sơ được lập ra', ['Năm 1400', 'Năm 1418', 'Năm 1428', 'Năm 1527']),
    tn('Phục hưng bắt đầu vào', ['Thế kỷ XI', 'Thế kỷ XIV', 'Thế kỷ XVI', 'Thế kỷ XVIII']),
    { kieu: 'nhap', de_bai: 'Nhà Lý thành lập năm 1009, đúng không?' },
  ]) assert.notEqual(lyDoHoiNam(b), '', b.de_bai);
  for (const b of [
    tn('Năm 1054, nhà Lý đổi tên nước ta thành gì?'),
    tn('Vì sao nghĩa quân Lam Sơn tạm hoà với quân Minh năm 1423?'),
    tn('Dựa vào quan hệ nguyên nhân – kết quả, hãy xếp các sự kiện.'),
  ]) assert.equal(lyDoHoiNam(b), '', b.de_bai);
});

test('lich su: moi muc cua moi chuyen de co tu 20 cau, ma cau khong trung', () => {
  for (const cd of CD_SU) {
    const ds = MAU_MO_RONG[cd];
    assert.equal(new Set(ds.map((m) => m.id)).size, ds.length);
    for (const dk of ['co_ban', 'van_dung', 'nang_cao', 'thu_thach']) {
      const n = ds.filter((m) => m.do_kho === dk).length;
      assert.ok(n >= 20, `${cd} ${dk}: ${n}`);
    }
  }
});

test('lich su: Dau truong khong ra cau hoi nam ngoai danh sach', () => {
  const cfg = { mon_bat: ['lich_su'], chuyen_de: CD_SU, ty_le_toan: 0 };
  for (const loai_goi of ['goi_10', 'goi_20']) {
    for (let seed = 1; seed <= 150; seed++) {
      const c = sinhCauChoGoi({ cfg, loai_goi, cap_goi_20: 3, seed });
      assert.ok(CD_SU.includes(c.chuyen_de));
      if (c.kieu_goc === 'nhap') assert.ok(c.dang_bai in MOC_DUOC_HOI, c.de_bai);
      assert.equal(new Set(c.lua_chon.map((o) => o.text)).size, 4);
    }
  }
});

// ---------- Cau da bo khoi kho ----------
const DA_BO = { chuyen_de: 'ls_viet_nam', dang_bai: 'lsvn_tt_trieu_dai_the_ky' };
const doc = (env, k) => JSON.parse(env._caiDat.get(k));
const ghi = (env, k, v) => env._caiDat.set(k, JSON.stringify(v));
const LICH_SU = { mon_bat: ['lich_su'], chuyen_de: ['ls_viet_nam'], ty_le_toan: 0 };
const MA_TRONG_KHO = new Set(MAU_MO_RONG.ls_viet_nam.map((m) => m.id));

async function voiGio(viec) {
  mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-05T03:00:00Z') });
  try { return await viec((iso) => mock.timers.setTime(new Date(iso).getTime())); } finally { mock.timers.reset(); }
}

// Con dang mo do mot cau ma ban moi da bo
async function moCauDaBo(env, n) {
  await n.con('bai-moi', {});
  const p = { ...doc(env, 'hoc_phien'), ...DA_BO, kieu: 'nhap', kieu_dap_an: 'so', lua_chon: null, de_bai: 'Câu cũ', dap_an: '175', dap_an_hien_thi: '175 năm' };
  ghi(env, 'hoc_phien', p);
  return p;
}

test('cau da bo: hen hoi lai thi bo qua, cau khac den han van duoc hoi, so luu giu nguyen', async () => {
  await voiGio(async (den) => {
    const env = taoEnvGia();
    const n = await moNha(env, LICH_SU);
    const b = (await n.con('bai-moi', {})).data.bai;
    await n.con('xem-loi-giai', { bai_id: b.bai_id });
    const so = doc(env, 'hoc_on_lai');
    const that = Object.values(so.cau)[0];
    const maBo = `${DA_BO.chuyen_de}|${DA_BO.dang_bai}`;
    so.cau[maBo] = { ...that, ...DA_BO, de_bai: 'Câu cũ', hen: '2026-01-01', luc: that.luc - 1 };
    ghi(env, 'hoc_on_lai', so);

    const tq = (await n.bo('hoc-bo/tong-quan')).data;
    assert.deepEqual(tq.cau_hay_sai.map((c) => c.de_bai), [that.de_bai]);

    den('2026-01-06T03:00:00Z');
    const hoiLai = [];
    for (let i = 0; i < 6; i++) {
      const r = await n.con('bai-moi', {});
      assert.equal(r.status, 200);
      assert.ok(MA_TRONG_KHO.has(r.data.bai.dang_bai));
      if (r.data.bai.hoi_lai) hoiLai.push(r.data.bai.dang_bai);
      assert.equal((await n.con('nop', { bai_id: r.data.bai.bai_id, tra_loi: doc(env, 'hoc_phien').dap_an })).status, 200);
    }
    assert.deepEqual(hoiLai, [that.dang_bai], 'chi hoi lai cau con trong kho, dung mot lan');
    assert.deepEqual(doc(env, 'hoc_on_lai').cau[maBo], so.cau[maBo]);
  });
});

test('cau da bo: chi con cau bi bo den han thi ra cau moi, khong gan nhan hoi lai', async () => {
  const env = taoEnvGia();
  const n = await moNha(env, LICH_SU);
  ghi(env, 'hoc_on_lai', { cau: { x: { ...DA_BO, mon: 'lich_su', hen: '2020-01-01', luc: 1, moc: 0, so_lan_sai: 1, hat_giong: 5 } } });
  const r = await n.con('bai-moi', {});
  assert.equal(r.status, 200);
  assert.equal(r.data.bai.hoi_lai, false);
  assert.ok(MA_TRONG_KHO.has(r.data.bai.dang_bai));
});

test('cau da bo: dang mo do thi tai lai trang ra cau khac, khong mat luot doi bai', async () => {
  const env = taoEnvGia();
  const n = await moNha(env, LICH_SU);
  for (const body of [{}, { giong_bai_truoc: true }, 'doi']) {
    const p = await moCauDaBo(env, n);
    const tt = await n.con('trang-thai');
    assert.equal(tt.status, 200);
    assert.equal(tt.data.bai_hien_tai, null);
    const r = await n.con('bai-moi', body === 'doi' ? { doi_bai: true, bai_id: p.bai_id } : body);
    assert.equal(r.status, 200);
    assert.ok(MA_TRONG_KHO.has(r.data.bai.dang_bai));
    assert.ok(!r.data.giu_bai_cu);
    assert.equal(r.data.doi_bai.da_dung, 0);
  }
});

test('cau da bo: trang mo san tu truoc van nop, xem goi y, xem loi giai duoc', async () => {
  for (const viec of [
    (n, p) => n.con('nop', { bai_id: p.bai_id, tra_loi: '175' }),
    (n, p) => n.con('nop', { bai_id: p.bai_id, tra_loi: '1' }),
    (n, p) => n.con('goi-y', { bai_id: p.bai_id }),
    (n, p) => n.con('xem-loi-giai', { bai_id: p.bai_id }),
  ]) {
    const env = taoEnvGia();
    const n = await moNha(env, LICH_SU);
    const p = await moCauDaBo(env, n);
    assert.equal((await viec(n, p)).status, 200);
    const r = await n.con('bai-moi', {});
    assert.equal(r.status, 200);
    assert.ok(MA_TRONG_KHO.has(r.data.bai.dang_bai));
  }
});

test('cau da bo: dang mo trong Dau truong thi van tra loi va sang cau sau duoc', async () => {
  const env = taoEnvGia();
  const n = await moNha(env, LICH_SU);
  const goi = (await n.con('goi/bat-dau', { goi: 'goi_10' })).data.goi;
  await n.con('goi/mo-cau', { goi_id: goi.goi_id, dat_sao: false });
  const khoa = [...env._caiDat.keys()].find((k) => (env._caiDat.get(k) || '').includes(goi.goi_id));
  const g = doc(env, khoa);
  Object.assign(g.cau_hien_tai, DA_BO, { kieu_goc: 'nhap', de_bai: 'Câu cũ' });
  ghi(env, khoa, g);
  assert.equal((await n.con('trang-thai')).status, 200);
  const r = await n.con('goi/tra-loi', { goi_id: goi.goi_id, cau_so: 1, lua_chon_id: g.cau_hien_tai.dap_an_dung_id });
  assert.equal(r.status, 200);
  assert.equal((await n.con('goi/mo-cau', { goi_id: goi.goi_id, dat_sao: false })).status, 200);
});

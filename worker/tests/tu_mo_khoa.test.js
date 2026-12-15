// Con roi trang /hoc lien tuc 3 phut thi server tu tat che do lam bai; cau dang do bi bo nhu "Xem loi giai".
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { taoEnvGia, moNha } from './ho_tro/env_gia.js';

const GIAY = 1000;
const PHUT = 60 * GIAY;
const T0 = Date.parse('2026-01-05T11:00:00Z'); // 18:00 gio VN
const LOG_TU_MO = 'Tự mở khoá: con rời trang học';

// Dung nha co bat buoc khoa, con da bat dau phien va may da xac nhan khoa.
async function voiPhien(viec, { moi = true, cauHinh = {} } = {}) {
  mock.timers.enable({ apis: ['Date'], now: T0 });
  try {
    const env = taoEnvGia();
    const n = await moNha(env, { bat_buoc_khoa_lam_bai: true, ...cauHinh });
    const con = moi ? n.trang : n.con;
    const vaoPhien = async () => {
      const r = await con('bat-dau-phien', {});
      assert.equal(r.status, 200);
      await n.may();
    };
    // Cho thoi gian troi: may con hoi moi 2 giay; trang dang hien thi gui nhip moi 20 giay.
    const troi = async (ms, { hien = false, may = true } = {}) => {
      const den = Date.now() + ms;
      let tiep = 0;
      while (Date.now() < den) {
        mock.timers.setTime(Math.min(den, Date.now() + 2 * GIAY));
        if (may) await n.may();
        if (hien && Date.now() >= tiep) { await n.trang('nhip', {}); tiep = Date.now() + 20 * GIAY; }
      }
    };
    const ngu = (ms) => mock.timers.setTime(Date.now() + ms);
    const cheDo = () => JSON.parse(env._caiDat.get('che_do_lam_bai'));
    const onLai = () => Object.values(JSON.parse(env._caiDat.get('hoc_on_lai') || '{"cau":{}}').cau);
    const log = () => env._nhatKy.filter((x) => x.noi_dung.startsWith(LOG_TU_MO));
    await vaoPhien();
    await viec({ env, n, con, vaoPhien, troi, ngu, cheDo, onLai, log });
  } finally { mock.timers.reset(); }
}
const lay = async (con, body = {}) => {
  const r = await con('bai-moi', body);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return r.data.bai;
};

test('trang dang hien: con doc de 40 phut khong bam gi van giu khoa va giu cau', () => voiPhien(async ({ n, con, troi, cheDo }) => {
  const b = await lay(con);
  await troi(40 * PHUT, { hien: true });
  assert.equal(cheDo().bat, true);
  assert.equal((await con('trang-thai')).data.bai_hien_tai.bai_id, b.bai_id);
  assert.equal((await con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an })).data.dung, true);
}));

test('trang hien ma 45 phut khong thao tac: chot an toan cu van mo khoa, cau do bi bo', () => voiPhien(async ({ env, n, con, troi, cheDo }) => {
  await lay(con);
  await troi(46 * PHUT, { hien: true });
  assert.equal(cheDo().bat, false);
  assert.equal(n.phien().trang_thai, 'da_huy');
  assert.ok(env._nhatKy.some((x) => x.noi_dung.startsWith('Tự mở khoá: 45 phút không thao tác')));
}));

test('roi trang: gan 3 phut con khoa, qua 3 phut tu mo khoa, ghi nhat ky mot lan, may nhan lenh mo ngay nhip do', () => voiPhien(async ({ n, con, troi, cheDo, log }) => {
  await lay(con);
  await troi(5 * PHUT, { hien: true });
  await troi(2 * PHUT + 30 * GIAY);
  assert.equal(cheDo().bat, true);
  await troi(40 * GIAY);
  assert.equal(cheDo().bat, false);
  assert.equal((await n.may()).data.che_do_lam_bai.bat, false);
  await troi(PHUT);
  assert.equal(log().length, 1);
  assert.match(log()[0].noi_dung, /huỷ bài đang làm dở/);
}));

test('nhip quyet dinh mo khoa tra ngay bat=false cho may', () => voiPhien(async ({ n, troi, cheDo }) => {
  let r;
  for (let i = 0; i < 200 && cheDo().bat; i++) { await troi(0); mock.timers.setTime(Date.now() + 2 * GIAY); r = await n.may(); }
  assert.equal(r.data.che_do_lam_bai.bat, false);
  assert.ok(Date.now() - T0 >= 3 * PHUT && Date.now() - T0 <= 3 * PHUT + 4 * GIAY);
}));

test('roi trang nhieu lan ngan: phai lien tuc 3 phut moi tinh; tai lai trang va mat mang ngan khong sao', () => voiPhien(async ({ con, troi, ngu, cheDo }) => {
  const b = await lay(con);
  for (let i = 0; i < 5; i++) {
    await troi(2 * PHUT);
    await con('nhip', {});
  }
  ngu(80 * GIAY); // ca trang lan may deu mat mang
  await troi(60 * GIAY);
  await con('nhip', {});
  assert.equal(cheDo().bat, true);
  assert.equal((await con('trang-thai')).data.bai_hien_tai.bai_id, b.bai_id);
}));

test('may ngu hoac mat mang 20 phut: khong tinh la roi trang, mo may ra van cau cu', () => voiPhien(async ({ con, troi, ngu, cheDo }) => {
  const b = await lay(con);
  await troi(PHUT, { hien: true });
  ngu(20 * PHUT);
  await troi(15 * GIAY); // may hoi truoc, trang chua kip gui nhip
  assert.equal(cheDo().bat, true);
  await troi(PHUT, { hien: true });
  assert.equal((await con('trang-thai')).data.bai_hien_tai.bai_id, b.bai_id);
  // Roi trang that sau khi may day thi van dem
  await troi(3 * PHUT + 25 * GIAY);
  assert.equal(cheDo().bat, false);
}));

test('trang cu chua gui nhip: khong bao gio bi mo khoa som, ke ca khi co them trang moi', () => voiPhien(async ({ con, n, troi, cheDo, log }) => {
  const b = await lay(con);
  await troi(20 * PHUT);
  assert.equal((await con('trang-thai')).data.bai_hien_tai.bai_id, b.bai_id);
  await n.trang('nhip', {}); // mo them mot tab ban moi roi dong
  await troi(10 * PHUT);
  assert.equal(cheDo().bat, true);
  assert.equal(log().length, 0);
  assert.equal((await con('nop', { bai_id: b.bai_id, tra_loi: n.phien().dap_an })).data.dung, true);
}, { moi: false }));

test('phien do trang moi mo nhung con lam tren tab cu: tab cu khong bi huy bai oan', () => voiPhien(async ({ n, troi, cheDo }) => {
  const b = await lay(n.con);
  await troi(10 * PHUT);
  assert.equal(cheDo().bat, true);
  assert.equal(n.phien().bai_id, b.bai_id);
  assert.equal(n.phien().trang_thai, 'dang_lam');
}));

const CACH_RA = {
  'tu mo khoa': async ({ troi }) => troi(3 * PHUT + 25 * GIAY),
  'bam Thoat': async ({ con }) => con('ket-thuc-phien', {}),
  'Bo mo khoa': async ({ n }) => n.bo('hoc-bo/mo-khoa-lam-bai', {}),
  'bat dau choi': async ({ n }) => {
    await n.bo('quy-choi/dieu-chinh', { dat_phut: 5 });
    assert.equal((await n.bo('quy-choi/bat-dau', {})).status, 200);
    await n.bo('quy-choi/tam-dung', {});
  },
};
for (const [ten, ra] of Object.entries(CACH_RA)) {
  test(`${ten}: cau do khong thuong, khong quay lai, vao danh sach hoi lai ngay mai, khong tru luot doi`, async () => {
    for (const cd of ['so_huu_ti', 'tml_day_thi']) {
      for (const cachLay of [{ chuyen_de: cd }, { giong_bai_truoc: true }, { doi_bai: true, chuyen_de: cd }]) {
        await voiPhien(async (x) => {
          const { n, con, vaoPhien, onLai } = x;
          const b = await lay(con, { chuyen_de: cd });
          const cu = n.phien();
          await ra(x);
          assert.equal(n.phien().trang_thai, 'da_huy');
          assert.equal(onLai().length, 1);
          assert.equal(onLai()[0].dang_bai, b.dang_bai);
          assert.equal(onLai()[0].hen, '2026-01-06');
          await vaoPhien();
          assert.equal((await con('trang-thai')).data.bai_hien_tai, null);
          assert.equal((await con('nop', { bai_id: b.bai_id, tra_loi: cu.dap_an })).status, 409);
          const quy = (await con('trang-thai')).data.quy_choi_giay;
          const r = await con('bai-moi', { ...cachLay, bai_id: b.bai_id });
          assert.equal(r.status, 200);
          assert.notEqual(r.data.bai.dang_bai, b.dang_bai);
          assert.equal(r.data.giu_bai_cu, undefined);
          assert.ok(r.data.cau_da_bo.ly_do);
          assert.equal(r.data.doi_bai.con_lai, 3);
          const tt = (await con('trang-thai')).data;
          assert.equal(tt.quy_choi_giay, quy);
          assert.equal(tt.hom_nay.so_bai_dung, 0);
          const ls = n.thongKe().lich_su_bai;
          assert.equal(ls.length, 1);
          assert.equal(ls[0].bo_do, true);
          assert.equal(ls[0].giay_thuong, 0);
        });
      }
    }
  });
}

test('het luot doi roi thoat: khong sinh them luot, so luot da dung giu nguyen', () => voiPhien(async ({ n, con, vaoPhien }) => {
  let b = await lay(con);
  for (let i = 0; i < 3; i++) b = await lay(con, { doi_bai: true, bai_id: b.bai_id });
  await con('ket-thuc-phien', {});
  await vaoPhien();
  const r = await con('bai-moi', {});
  assert.notEqual(r.data.bai.dang_bai, b.dang_bai);
  assert.equal(r.data.doi_bai.con_lai, 0);
  assert.equal((await con('bai-moi', { doi_bai: true, bai_id: r.data.bai.bai_id })).data.het_luot_doi, true);
}));

test('cau bo do luc 23:58: qua nua dem vao lai thi cau ke tiep van la cau khac', () => voiPhien(async ({ con, vaoPhien }) => {
  mock.timers.setTime(Date.parse('2026-01-05T16:57:00Z'));
  await con('ket-thuc-phien', {});
  await vaoPhien();
  const b = await lay(con, { chuyen_de: 'tml_day_thi' });
  await con('ket-thuc-phien', {});
  mock.timers.setTime(Date.parse('2026-01-05T17:03:00Z'));
  await vaoPhien();
  const c = await lay(con, { chuyen_de: 'tml_day_thi' });
  assert.notEqual(c.dang_bai, b.dang_bai);
  assert.equal(c.hoi_lai, false);
}));

test('khoa het han kieu cu ma cau van dang_lam: vao phien moi khong dua lai cau do', () => voiPhien(async ({ env, n, con, vaoPhien }) => {
  const b = await lay(con);
  env._caiDat.set('che_do_lam_bai', JSON.stringify({ bat: false }));
  assert.equal(n.phien().trang_thai, 'dang_lam');
  await vaoPhien();
  assert.equal((await con('trang-thai')).data.bai_hien_tai, null);
  assert.notEqual((await lay(con)).dang_bai, b.dang_bai);
}));

test('quay lai thi trang biet vi sao: roi trang, thoat; phien moi thi het bao', () => voiPhien(async ({ con, troi, vaoPhien }) => {
  await lay(con);
  await troi(4 * PHUT);
  let cd = (await con('nhip', {})).data.che_do_lam_bai;
  assert.deepEqual([cd.bat, cd.tat_ly_do, cd.tat_da_bo], [false, 'roi_trang', ['bai']]);
  await vaoPhien();
  assert.equal((await con('trang-thai')).data.che_do_lam_bai.tat_ly_do, '');
  const r = await con('bai-moi', {});
  assert.equal(r.data.cau_da_bo.ly_do, 'roi_trang');
  await con('ket-thuc-phien', {});
  cd = (await con('trang-thai')).data.che_do_lam_bai;
  assert.deepEqual([cd.tat_ly_do, cd.tat_da_bo], ['thoat', ['bai']]);
}));

test('roi trang giua Dau truong, O chu, Doan chu, Go phim: xu ly nhu bam Thoat', async () => {
  const CA = [
    ['goi/bat-dau', { goi: 'goi_10' }, 'goi_hien_tai', 'goi'],
    ['ochu/bat-dau', { do_kho: 'vua' }, 'ochu_hien_tai', 'ochu'],
    ['hangman/bat-dau', {}, 'hangman_hien_tai', 'hangman'],
    ['gophim/bat-dau', {}, 'gophim_hien_tai', 'gophim'],
  ];
  for (const [duong, body, khoa, ma] of CA) {
    await voiPhien(async ({ env, con, troi, cheDo, log }) => {
      const r = await con(duong, body);
      assert.equal(r.status, 200, duong + JSON.stringify(r.data));
      assert.ok(env._caiDat.has(khoa));
      await troi(3 * PHUT + 10 * GIAY);
      assert.equal(cheDo().bat, false);
      assert.equal(env._caiDat.has(khoa), false, khoa);
      assert.deepEqual(cheDo().tat_da_bo, [ma]);
      assert.equal(log().length, 1);
    });
  }
});

test('hai nhip may den cung luc dung moc 3 phut: chi bo cau va ghi nhat ky mot lan', () => voiPhien(async ({ n, con, troi, onLai, log, cheDo }) => {
  await lay(con);
  while (cheDo().vang_ms < 178 * GIAY) await troi(2 * GIAY);
  mock.timers.setTime(Date.now() + 10 * GIAY);
  await Promise.all([n.may(), n.may(), con('ket-thuc-phien', {})]);
  await n.may();
  assert.equal(cheDo().bat, false);
  assert.equal(onLai()[0].so_lan_sai, 1);
  assert.equal(n.thongKe().lich_su_bai.length, 1);
  assert.ok(log().length <= 1);
}));

test('trang /hoc noi truoc luat, gui nhip chi khi dang hien, khong con hua lam tiep cau cu', () => {
  const html = readFileSync(new URL('../public/hoc.html', import.meta.url), 'utf8');
  assert.ok(!/làm tiếp câu này\. Con chắc chắn/.test(html));
  assert.ok((html.match(/quá 3 phút/g) || []).length >= 2);
  assert.match(html, /'x-nhip': '1'/);
  assert.match(html, /visibilitychange/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  HAN_MANG_MAY_MS,
  chuanHoaWifiSsid,
  chuanHoaDsWifi,
  chuanHoaMac,
  chuanHoaDsMac,
  kiemTraMangONha,
} from '../src/wifi_nha.js';
import { chuanHoaHocCauHinhTong } from '../src/hoc_tap.js';
import worker from '../src/index.js';

function taoEnvGia() {
  const caiDat = new Map();
  const phien = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([[1, { id: 1, ma: 'nha1', ten: 'Nhà 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }]]);

  const db = {
    prepare(sql) {
      return {
        args: [],
        bind(...a) { this.args = a; return this; },
        async first() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.startsWith('SELECT v FROM cai_dat WHERE k=?')) {
            const v = caiDat.get(this.args[0]);
            return v === undefined ? null : { v };
          }
          if (s.startsWith('SELECT * FROM gia_dinh WHERE id=?')) return giaDinh.get(this.args[0]) || null;
          if (s.startsWith('SELECT gd FROM phien WHERE bam=?')) {
            const p = phien.get(this.args[0]);
            return p && p.tao_luc > this.args[1] ? { gd: p.gd } : null;
          }
          if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: 0 };
          return null;
        },
        async all() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.includes('FROM may WHERE gd=?')) return { results: [...may.values()].filter((m) => m.gd === this.args[0]) };
          if (s.includes('FROM nhat_ky WHERE gd=?')) return { results: nhatKy.filter((n) => n.gd === this.args[0]).slice(-80).reverse() };
          return { results: [] };
        },
        async run() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.startsWith('UPDATE cai_dat SET v=? WHERE k=? AND v=?')) {
            if (caiDat.get(this.args[1]) !== this.args[2]) return { meta: { changes: 0 } };
            caiDat.set(this.args[1], this.args[0]);
            return { meta: { changes: 1 } };
          }
          if (s.startsWith('INSERT INTO cai_dat')) caiDat.set(this.args[0], this.args[1]);
          else if (s.startsWith('DELETE FROM cai_dat WHERE k=?')) caiDat.delete(this.args[0]);
          else if (s.startsWith('INSERT INTO phien')) phien.set(this.args[0], { gd: this.args[1], tao_luc: this.args[2] });
          else if (s.startsWith('INSERT INTO nhat_ky')) nhatKy.push({ gd: this.args[0], ts: this.args[1], may: this.args[2], loai: this.args[3], noi_dung: this.args[4] });
          else if (s.startsWith('INSERT INTO may')) {
            const [id, gd, ten, pb, lc, dc, gc] = this.args;
            may.set(id, { id, gd, ten, phien_ban: pb, lan_cuoi: lc, dang_chan: dc, ghi_chu: gc });
          }
          return { meta: { changes: 1 } };
        },
      };
    },
    async batch(stmts) {
      for (const st of stmts) await st.run();
      return [];
    },
  };
  return {
    DB: db,
    PIN: '246810',
    AGENT_TOKEN: 'agent-secret-token-v183',
    ASSETS: { fetch: () => new Response('ok') },
    _caiDat: caiDat,
    _nhatKy: nhatKy,
  };
}

async function goi(env, path, { method = 'POST', body, cookie, token, maHoc, cfIp } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers['cookie'] = cookie;
  if (token) headers['authorization'] = `Bearer ${token}`;
  if (maHoc) headers['x-ma-hoc'] = maHoc;
  if (cfIp) headers['CF-Connecting-IP'] = cfIp;
  const req = new Request('https://quanly.example.test' + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, { waitUntil() {} });
  const data = await res.json();
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

test('chuanHoaWifiSsid, chuanHoaDsWifi, chuanHoaMac: loc <redacted>, chuan hoa MAC thieu so 0', () => {
  assert.equal(chuanHoaWifiSsid('  WifiNha 5G  '), 'WifiNha 5G');
  assert.equal(chuanHoaWifiSsid('<redacted>'), '');
  assert.equal(chuanHoaWifiSsid('You are not associated with an AirPort network.'), '');
  assert.equal(chuanHoaWifiSsid('(null)'), '');

  assert.deepEqual(
    chuanHoaDsWifi('WifiNha, wifinha, WifiNha 5G, <redacted>,  '),
    ['WifiNha', 'WifiNha 5G'],
  );

  assert.equal(chuanHoaMac('AA-BB-CC-DD-EE-FF'), 'aa:bb:cc:dd:ee:ff');
  assert.equal(chuanHoaMac('c4:2c:7b:6e:7:69'), 'c4:2c:7b:6e:07:69');
  assert.equal(chuanHoaMac('(incomplete)'), '');
  assert.equal(chuanHoaMac('00:00:00:00:00:00'), '');
  assert.equal(chuanHoaMac('ff:ff:ff:ff:ff:ff'), '');

  assert.deepEqual(
    chuanHoaDsMac(['AA:BB:CC:1:2:3', 'aa:bb:cc:01:02:03', 'invalid']),
    ['aa:bb:cc:01:02:03'],
  );
});

test('kiemTraMangONha: tat cong tac -> luon hop le; qua 5 phut offline -> chan', () => {
  const now = 1_760_000_000_000;
  assert.equal(kiemTraMangONha({ chi_hoc_o_nha: false }, null, '', now).hop_le, true);

  const chuaCo = kiemTraMangONha({ chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha'] }, null, '', now);
  assert.equal(chuaCo.hop_le, false);
  assert.match(chuaCo.ly_do, /Chưa nhận được kết nối mạng/);

  const quaCu = kiemTraMangONha(
    { chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha'] },
    { wifi_ssid: 'WifiNha', cap_nhat_luc: now - HAN_MANG_MAY_MS - 1000 },
    '',
    now,
  );
  assert.equal(quaCu.hop_le, false);
});

test('kiemTraMangONha: dung SSID (khong phan biet hoa thuong), sai SSID va chong hotspot trung ten sai Router MAC', () => {
  const now = 1_760_000_000_000;
  const cfgWifi = {
    chi_hoc_o_nha: true,
    wifi_cho_phep: ['WifiNha', 'WifiNha 5G'],
    router_mac_nha: ['aa:bb:cc:11:22:33'],
    ip_nha_cho_phep: '203.0.113.10',
  };

  // 1. Dung SSID (khac chu hoa/thuong) + dung Router MAC + cung IP => hop le
  const ok = kiemTraMangONha(
    cfgWifi,
    { wifi_ssid: 'wifinha 5g', gateway_mac: 'AA:BB:CC:11:22:33', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 5000 },
    '203.0.113.10',
    now,
  );
  assert.equal(ok.hop_le, true);

  // 2. Sai SSID => chan
  const saiWifi = kiemTraMangONha(
    cfgWifi,
    { wifi_ssid: 'CafeFree', gateway_mac: 'aa:bb:cc:11:22:33', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 5000 },
    '203.0.113.10',
    now,
  );
  assert.equal(saiWifi.hop_le, false);
  assert.match(saiWifi.ly_do, /Wi-Fi khác/);

  // 3. Phat hotspot dien thoai TRUNG TEN Wi-Fi nhung SAI Router MAC => chan!
  const hotspot = kiemTraMangONha(
    cfgWifi,
    { wifi_ssid: 'WifiNha', gateway_mac: 'de:ad:be:ef:00:01', ip_cong_khai: '198.51.100.22', cap_nhat_luc: now - 5000 },
    '198.51.100.22',
    now,
  );
  assert.equal(hotspot.hop_le, false);
  assert.match(hotspot.ly_do, /hotspot|router/i);

  // 4. Dien thoai 4G lam ho (reqIp khac ip_cong_khai cua may tinh o nha) => chan!
  const dung4G = kiemTraMangONha(
    cfgWifi,
    { wifi_ssid: 'WifiNha', gateway_mac: 'aa:bb:cc:11:22:33', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 5000 },
    '198.51.100.99',
    now,
  );
  assert.equal(dung4G.hop_le, false);
  assert.match(dung4G.ly_do, /không dùng chung mạng Wi-Fi/);
});

test('kiemTraMangONha: fallback Router MAC va IP nha khi macOS an SSID thanh <redacted>', () => {
  const now = 1_760_000_000_000;

  // 1. macOS an SSID -> khop Router MAC => hop le
  const okMac = kiemTraMangONha(
    { chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha'], router_mac_nha: ['c4:2c:7b:6e:07:69'], ip_nha_cho_phep: '' },
    { wifi_ssid: '<redacted>', gateway_mac: 'c4:2c:7b:6e:7:69', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 10_000 },
    '203.0.113.10',
    now,
  );
  assert.equal(okMac.hop_le, true);

  // 2. macOS an SSID -> sai Router MAC => chan
  const saiMac = kiemTraMangONha(
    { chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha'], router_mac_nha: ['c4:2c:7b:6e:07:69'], ip_nha_cho_phep: '203.0.113.10' },
    { wifi_ssid: '', gateway_mac: '11:22:33:44:55:66', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 10_000 },
    '203.0.113.10',
    now,
  );
  assert.equal(saiMac.hop_le, false);

  // 3. Chua luu Router MAC nhung co IP nha khop => hop le
  const okIp = kiemTraMangONha(
    { chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha'], router_mac_nha: [], ip_nha_cho_phep: '203.0.113.10' },
    { wifi_ssid: '', gateway_mac: '', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 10_000 },
    '203.0.113.10',
    now,
  );
  assert.equal(okIp.hop_le, true);

  // 4. Chua luu ca MAC lan IP khi macOS an SSID => chan va huong dan bam nut Luu mang nha
  const chuaLuu = kiemTraMangONha(
    { chi_hoc_o_nha: true, wifi_cho_phep: ['WifiNha'], router_mac_nha: [], ip_nha_cho_phep: '' },
    { wifi_ssid: '', gateway_mac: 'c4:2c:7b:6e:07:69', ip_cong_khai: '203.0.113.10', cap_nhat_luc: now - 10_000 },
    '203.0.113.10',
    now,
  );
  assert.equal(chuaLuu.hop_le, false);
  assert.match(chuaLuu.ly_do, /Lưu mạng nhà hiện tại/);
});

test('chuanHoaHocCauHinhTong: giu tuong thich nguoc va chuan hoa truong Wi-Fi nha', () => {
  const rMacDinh = chuanHoaHocCauHinhTong({});
  assert.equal(rMacDinh.loi, undefined);
  assert.equal(rMacDinh.cau_hinh.chi_hoc_o_nha, false);
  assert.deepEqual(rMacDinh.cau_hinh.wifi_cho_phep, []);
  assert.deepEqual(rMacDinh.cau_hinh.router_mac_nha, []);
  assert.equal(rMacDinh.cau_hinh.ip_nha_cho_phep, '');

  const rSua = chuanHoaHocCauHinhTong({
    chi_hoc_o_nha: true,
    wifi_cho_phep: 'WifiNha, WifiNha 5G, <redacted>',
    router_mac_nha: ['C4:2C:7B:6E:7:69'],
    ip_nha_cho_phep: '203.0.113.10',
  }, rMacDinh.cau_hinh);
  assert.equal(rSua.loi, undefined);
  assert.equal(rSua.cau_hinh.chi_hoc_o_nha, true);
  assert.deepEqual(rSua.cau_hinh.wifi_cho_phep, ['WifiNha', 'WifiNha 5G']);
  assert.deepEqual(rSua.cau_hinh.router_mac_nha, ['c4:2c:7b:6e:07:69']);
  assert.equal(rSua.cau_hinh.ip_nha_cho_phep, '203.0.113.10');
});

test('Worker API: /api/may/hoi luu mang_may, nut luu-mang-nha, chan 403 /api/hoc/* khi ngoai nha/4G/roi mang giua phien', async () => {
  const env = taoEnvGia();

  // 1. Bo dang nhap
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: env.PIN } });
  assert.equal(dn.status, 200);
  const cookie = dn.setCookie.split(';')[0];

  // 2. Lay tong quan hoc + ma hoc (mac dinh chi_hoc_o_nha = false)
  const tq0 = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  assert.equal(tq0.status, 200);
  const maHoc = tq0.data.cau_hinh.ma_hoc;
  assert.equal(tq0.data.cau_hinh.chi_hoc_o_nha, false);
  assert.equal(tq0.data.mang_may.o_nha, true);

  // 3. Chua co may bao mang -> bam luu-mang-nha phai bao loi 400
  const luuSom = await goi(env, '/api/hoc-bo/luu-mang-nha', { cookie, body: {} });
  assert.equal(luuSom.status, 400);

  // 4. May con (v1.8.3, macOS an SSID thanh <redacted>) bao len /api/may/hoi voi gateway_mac + CF-Connecting-IP nha
  const hoiNha = await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    cfIp: '203.0.113.10',
    body: {
      id: 'mac-con',
      ten: 'MayHoc',
      phien_ban: '1.8.3',
      wifi_ssid: '<redacted>',
      gateway_mac: 'c4:2c:7b:6e:7:69',
    },
  });
  assert.equal(hoiNha.status, 200);

  // 5. Bo bat chi_hoc_o_nha + nhap ten Wi-Fi, chua bam Luu mang nha -> macOS an SSID => o_nha = false
  const cd1 = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: {
      ...tq0.data.cau_hinh,
      bat_buoc_khoa_lam_bai: false,
      chi_hoc_o_nha: true,
      wifi_cho_phep: ['WifiNha', 'WifiNha 5G'],
    },
  });
  assert.equal(cd1.status, 200);
  assert.equal(cd1.data.mang_may.wifi_ssid, ''); // tuyet doi khong luu chuoi <redacted>
  assert.equal(cd1.data.mang_may.gateway_mac, 'c4:2c:7b:6e:07:69');
  assert.equal(cd1.data.mang_may.ip_cong_khai, '203.0.113.10');
  assert.equal(cd1.data.mang_may.o_nha, false);

  // Con vao /api/hoc/* bi chan 403
  const ttChan1 = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc, cfIp: '203.0.113.10' });
  assert.equal(ttChan1.status, 200);
  assert.equal(ttChan1.data.o_nha, false);
  assert.equal(ttChan1.data.bai_hien_tai, null);
  const bdChan = await goi(env, '/api/hoc/bat-dau-phien', { maHoc, cfIp: '203.0.113.10', body: {} });
  assert.equal(bdChan.status, 403);
  const bmChan = await goi(env, '/api/hoc/bai-moi', { maHoc, cfIp: '203.0.113.10', body: {} });
  assert.equal(bmChan.status, 403);

  // 6. Bo bam 1 cham "Luu mang nha hien tai" -> tu dong luu gateway_mac + ip_cong_khai => o_nha = true!
  const luuOk = await goi(env, '/api/hoc-bo/luu-mang-nha', { cookie, body: {} });
  assert.equal(luuOk.status, 200);
  assert.deepEqual(luuOk.data.cau_hinh.router_mac_nha, ['c4:2c:7b:6e:07:69']);
  assert.equal(luuOk.data.cau_hinh.ip_nha_cho_phep, '203.0.113.10');
  assert.equal(luuOk.data.mang_may.o_nha, true);

  // 7. Cung IP nha -> lay bai & bat dau phien thanh cong!
  const ttOk = await goi(env, '/api/hoc/trang-thai', { method: 'GET', maHoc, cfIp: '203.0.113.10' });
  assert.equal(ttOk.status, 200);
  assert.equal(ttOk.data.o_nha, true);
  const bmOk = await goi(env, '/api/hoc/bai-moi', { maHoc, cfIp: '203.0.113.10', body: { chuyen_de: 'so_huu_ti' } });
  assert.equal(bmOk.status, 200);
  const baiId = bmOk.data.bai.bai_id;
  assert.ok(baiId);

  // 8. Thiet bi khac dung 4G (CF-Connecting-IP khac) co nop bai ho -> chan 403!
  const nop4G = await goi(env, '/api/hoc/nop', {
    maHoc,
    cfIp: '198.51.100.77',
    body: { bai_id: baiId, tra_loi: '1' },
  });
  assert.equal(nop4G.status, 403);
  assert.equal(nop4G.data.o_nha, false);
  assert.match(nop4G.data.loi, /không dùng chung mạng Wi-Fi/);

  // 9. Dang trong phien lam bai ma may con roi Wi-Fi nha (bat hotspot trung ten nhung sai Router MAC) -> tu choi nop & lay bai moi (403)!
  await goi(env, '/api/may/hoi', {
    token: env.AGENT_TOKEN,
    cfIp: '198.51.100.88',
    body: {
      id: 'mac-con',
      ten: 'MayHoc',
      phien_ban: '1.8.3',
      wifi_ssid: 'WifiNha',
      gateway_mac: 'de:ad:be:ef:12:34',
    },
  });
  const nopHotspot = await goi(env, '/api/hoc/nop', {
    maHoc,
    cfIp: '198.51.100.88',
    body: { bai_id: baiId, tra_loi: '1' },
  });
  assert.equal(nopHotspot.status, 403);
  assert.match(nopHotspot.data.loi, /hotspot|router/i);

  const goiYHotspot = await goi(env, '/api/hoc/goi-y', {
    maHoc,
    cfIp: '198.51.100.88',
    body: { bai_id: baiId },
  });
  assert.equal(goiYHotspot.status, 403);

  // 10. Xoa MAC/IP da luu qua /api/hoc-bo/cai-dat
  const xoaMac = await goi(env, '/api/hoc-bo/cai-dat', {
    cookie,
    body: { ...luuOk.data.cau_hinh, router_mac_nha: [], ip_nha_cho_phep: '' },
  });
  assert.equal(xoaMac.status, 200);
  assert.deepEqual(xoaMac.data.cau_hinh.router_mac_nha, []);
  assert.equal(xoaMac.data.cau_hinh.ip_nha_cho_phep, '');
});

test('UI index.html, demo.js, hoc.html chua du phan tu Wi-Fi nha va khong loi cu phap', () => {
  const idx = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const hoc = fs.readFileSync(new URL('../public/hoc.html', import.meta.url), 'utf8');
  const demo = fs.readFileSync(new URL('../public/demo.js', import.meta.url), 'utf8');

  assert.ok(idx.includes('hocChiONha') && idx.includes('hocWifiChoPhep') && idx.includes('nutLuuMangNha') && idx.includes('nutXoaMangNha'));
  assert.ok(hoc.includes('hopNgoaiMangNha') && hoc.includes('ndNgoaiMangNha') && hoc.includes('nutKiemTraLaiMang'));
  assert.ok(demo.includes('hoc-bo/luu-mang-nha') && demo.includes('chi_hoc_o_nha'));
});

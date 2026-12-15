// D1 gia cho ca kiem API hoc tap: cai_dat (co dung nghia ON CONFLICT DO NOTHING va UPDATE ... AND v=?), nhat_ky, phien, may.
import worker from '../../src/index.js';

export function taoEnvGia() {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const phien = new Map();
  const giaDinh = new Map([
    [1, { id: 1, ma: 'aaaaaaaaaa', ten: 'Nha thu', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }],
  ]);
  const prepare = (sql) => {
    const s = sql.replace(/\s+/g, ' ').trim();
    return {
      _args: [],
      bind(...args) { this._args = args; return this; },
      async first() {
        const a = this._args;
        if (s.startsWith('SELECT v FROM cai_dat WHERE k=?')) return caiDat.has(a[0]) ? { v: caiDat.get(a[0]) } : null;
        if (s.startsWith('SELECT * FROM gia_dinh WHERE id=?')) return giaDinh.get(a[0]) || null;
        if (s.startsWith('SELECT gd FROM phien WHERE bam=?')) {
          const r = phien.get(a[0]);
          return r && r.tao_luc > a[1] ? { gd: r.gd } : null;
        }
        if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: 0 };
        return null;
      },
      async all() {
        if (s.includes('FROM may WHERE gd=?')) return { results: [...may.values()].filter((m) => m.gd === this._args[0]) };
        if (s.includes('FROM nhat_ky WHERE gd=?')) return { results: nhatKy.filter((n) => n.gd === this._args[0]).reverse() };
        return { results: [] };
      },
      async run() {
        const a = this._args;
        let changes = 1;
        if (s.startsWith('INSERT INTO cai_dat(k,v)')) {
          if (s.includes('DO NOTHING') && caiDat.has(a[0])) changes = 0;
          else caiDat.set(a[0], a[1]);
        } else if (s.startsWith('UPDATE cai_dat SET v=? WHERE k=? AND v=?')) {
          if (caiDat.get(a[1]) === a[2]) caiDat.set(a[1], a[0]);
          else changes = 0;
        } else if (s.startsWith('DELETE FROM cai_dat WHERE k=? AND v=?')) {
          if (caiDat.get(a[0]) === a[1]) caiDat.delete(a[0]);
          else changes = 0;
        } else if (s.startsWith('DELETE FROM cai_dat WHERE k=?')) caiDat.delete(a[0]);
        else if (s.startsWith('INSERT INTO nhat_ky')) nhatKy.push({ gd: a[0], ts: a[1], may: a[2], loai: a[3], noi_dung: a[4] });
        else if (s.startsWith('INSERT INTO phien')) phien.set(a[0], { gd: a[1], tao_luc: a[2] });
        return { meta: { changes } };
      },
    };
  };
  return {
    PIN: '246810',
    AGENT_TOKEN: 'tok-agent-test',
    DB: {
      prepare,
      async batch(ds) {
        const out = [];
        for (const st of ds) out.push(await st.run());
        return out;
      },
    },
    ASSETS: { fetch: async () => new Response('ok') },
    _caiDat: caiDat,
    _nhatKy: nhatKy,
  };
}

export async function goi(env, duong, { method = 'POST', body, cookie, maHoc, token, trangMoi } = {}) {
  const headers = {};
  if (token) headers.authorization = 'Bearer ' + token;
  if (trangMoi) headers['x-nhip'] = '1';
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers.cookie = cookie;
  if (maHoc) headers['x-ma-hoc'] = maHoc;
  const req = new Request('https://quanly.example.test' + duong, {
    method, headers, body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env, { waitUntil() {} });
  return { status: res.status, data: await res.json(), setCookie: res.headers.get('set-cookie') };
}

// Dang nhap bo, bat quy choi, dat cau hinh hoc; tra ve ham goi tat cho ca hai vai.
export async function moNha(env, cauHinh = {}) {
  const dn = await goi(env, '/api/dang-nhap', { body: { pin: '246810' } });
  const cookie = dn.setCookie.split(';')[0];
  await goi(env, '/api/quy-choi/cai-dat', { cookie, body: { bat: true, phut_ngay: 0, tran_phut: 0 } });
  const tq = await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie });
  const maHoc = tq.data.cau_hinh.ma_hoc;
  const datCauHinh = async (them) => {
    const cu = (await goi(env, '/api/hoc-bo/tong-quan', { method: 'GET', cookie })).data.cau_hinh;
    const r = await goi(env, '/api/hoc-bo/cai-dat', { cookie, body: { ...cu, ...them } });
    if (r.status !== 200) throw new Error(JSON.stringify(r.data));
  };
  await datCauHinh({ bat_buoc_khoa_lam_bai: false, bat_ai: false, ...cauHinh });
  return {
    cookie,
    maHoc,
    datCauHinh,
    con: (duong, body) => goi(env, '/api/hoc/' + duong, body === undefined ? { method: 'GET', maHoc } : { maHoc, body }),
    // Trang /hoc ban co gui nhip
    trang: (duong, body) => goi(env, '/api/hoc/' + duong, body === undefined ? { method: 'GET', maHoc, trangMoi: true } : { maHoc, body, trangMoi: true }),
    // Mot lan may con hoi server; mac dinh bao da khoa dung phien dang bat
    may: (them = {}) => {
      const cd = JSON.parse(env._caiDat.get('che_do_lam_bai') || '{}');
      const khoa = cd.bat ? { da_khoa_lam_bai: true, lam_bai_bat_luc: cd.bat_luc } : { da_khoa_lam_bai: false };
      return goi(env, '/api/may/hoi', { token: env.AGENT_TOKEN, body: { id: 'may-thu', phien_ban: '1.8.7', ...khoa, ...them } });
    },
    bo: (duong, body) => goi(env, '/api/' + duong, body === undefined ? { method: 'GET', cookie } : { cookie, body }),
    phien: () => JSON.parse(env._caiDat.get('hoc_phien')),
    thongKe: () => JSON.parse(env._caiDat.get('hoc_thong_ke')),
  };
}

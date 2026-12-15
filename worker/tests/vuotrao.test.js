import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/index.js';
import { b64u } from '../src/push.js';

async function taoEnvVoiPush() {
  const caiDat = new Map();
  const nhatKy = [];
  const may = new Map();
  const giaDinh = new Map([[1, { id: 1, ma: 'nha1', ten: 'Nhà 1', la_chu: 1, cho_chup: 1, pin_bam: null, pin_muoi: null }]]);

  // Tao VAPID key & thue bao push hop le de kiem tra guiPush that (mock fetch)
  const vapidKey = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const vapidJwk = JSON.stringify(await crypto.subtle.exportKey('jwk', vapidKey.privateKey));
  const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const uaPub = b64u.enc(new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey)));
  const auth = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
  const pushSubs = [{ gd: 1, endpoint: 'https://push.example.test/sub/1', p256dh: uaPub, auth }];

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
          if (s.startsWith('SELECT COUNT(*) n FROM push_sub')) return { n: pushSubs.length };
          return null;
        },
        async all() {
          const s = sql.replace(/\s+/g, ' ').trim();
          if (s.includes('FROM push_sub WHERE gd=?')) return { results: pushSubs.filter((p) => p.gd === this.args[0]) };
          if (s.includes('FROM nhat_ky WHERE gd=?')) return { results: nhatKy.filter((n) => n.gd === this.args[0]).slice(-80).reverse() };
          if (s.includes('FROM may WHERE gd=?')) return { results: [...may.values()].filter((m) => m.gd === this.args[0]) };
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
          else if (s.startsWith('INSERT INTO nhat_ky')) {
            nhatKy.push({ gd: this.args[0], ts: this.args[1], may: this.args[2], loai: this.args[3], noi_dung: this.args[4] });
          } else if (s.startsWith('INSERT INTO may')) {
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
    env: { DB: db, PIN: '123456', AGENT_TOKEN: 'tok-test-185', VAPID_JWK: vapidJwk, VAPID_SUB: 'mailto:test@example.com' },
    nhatKy,
  };
}

test('Worker /api/may/hoi ghi nhat_ky canh_bao_vuot_rao va ban Web Push (gioi han toi da 2 push/luot)', async () => {
  const { env, nhatKy } = await taoEnvVoiPush();
  const pushCalls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    pushCalls.push({ url: String(url), method: init?.method, headers: init?.headers });
    return new Response('', { status: 201 });
  };
  const pending = [];
  const ctx = { waitUntil: (p) => pending.push(p) };

  try {
    const now = Date.now();
    const req = new Request('https://quanly.example.test/api/may/hoi', {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + env.AGENT_TOKEN,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        id: 'mac-neo-test',
        ten: 'MacTest',
        phien_ban: '1.8.5',
        su_kien: [
          { ts: now, loai: 'canh_bao_vuot_rao', noi_dung: '🚨 [Vượt rào · trong giờ chơi] Chạy lệnh leo thang sudo' },
          { ts: now + 1, loai: 'canh_bao_vuot_rao', noi_dung: '🚨 [Vượt rào · trong giờ chơi] Mở công cụ hệ thống Terminal' },
          { ts: now + 2, loai: 'canh_bao_vuot_rao', noi_dung: '🚨 [Vượt rào · trong giờ chơi] Mở VPN Cloudflare WARP' },
          { ts: now + 3, loai: 'ap_dung', noi_dung: 'Đang trong thời gian chơi — gỡ bỏ 100% mọi giới hạn' },
        ],
      }),
    });
    const res = await worker.fetch(req, env, ctx);
    assert.equal(res.status, 200);
    await Promise.all(pending);

    const canhBao = nhatKy.filter((r) => r.loai === 'canh_bao_vuot_rao');
    assert.equal(canhBao.length, 3, 'phai luu day du 3 dong canh_bao_vuot_rao vao nhat_ky');
    assert.equal(pushCalls.length, 2, 'phai ban Web Push va gioi han toi da 2 push moi luot /api/may/hoi de chong spam');
    assert.equal(pushCalls[0].url, 'https://push.example.test/sub/1');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('UI index.html to noi bat canh_bao_vuot_rao (do/cam + bieu tuong bao dong) va dung cu phap JS', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.ok(html.includes("r.loai === 'canh_bao_vuot_rao'"), 'index.html phai nhan dien loai canh_bao_vuot_rao');
  assert.ok(html.includes('.nk li.vuot-rao'), 'index.html phai co CSS noi bat .nk li.vuot-rao');
  assert.ok(html.includes('🚨'), 'index.html phai hien thi bieu tuong bao dong 🚨');

  // Kiem tra tat ca <script> trong index.html khong loi cu phap
  const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(matches.length > 0);
  for (const m of matches) {
    new Function(m[1]);
  }
});

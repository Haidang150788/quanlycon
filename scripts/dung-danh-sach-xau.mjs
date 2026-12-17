#!/usr/bin/env node
// Dung agent/danhsach/xau.txt.gz — ten mien web nguoi lon + co bac nhung san trong agent (agent/locxau.go).
//   node scripts/dung-danh-sach-xau.mjs [thu-muc-tam]     (can mang + lenh unzip; file da tai thi dung lai)
// Chi dung nguon giay phep mo tuong thich MIT:
//   StevenBlack/hosts (MIT), bigdargon/hostsVN (MIT, co danh sach rieng tieng Viet), blocklistproject/Lists (Unlicense).
//   Tranco top 1 trieu chi dung de XEP HANG: bo trang khong con ai vao, dua trang dong nguoi len truoc.
// Vi sao loc bot: gop nguyen cac nguon la hon 1 trieu dong, file hosts khong ganh noi va keo theo nhieu trang bi gan nham.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..');
const TAM = process.argv[2] || join(tmpdir(), 'qlc-danh-sach-xau');
mkdirSync(TAM, { recursive: true });

const GH = 'https://raw.githubusercontent.com/';
const NGUON = {
  sb_xau: GH + 'StevenBlack/hosts/master/alternates/porn-only/hosts',
  sb_bac: GH + 'StevenBlack/hosts/master/alternates/gambling-only/hosts',
  vn_xau: GH + 'bigdargon/hostsVN/master/extensions/adult/hosts-VN',
  vn_bac: GH + 'bigdargon/hostsVN/master/extensions/gambling/hosts-VN',
  vn_xau2: GH + 'bigdargon/hostsVN/master/extensions/adult/hosts',
  vn_bac2: GH + 'bigdargon/hostsVN/master/extensions/gambling/hosts',
  bp_xau: GH + 'blocklistproject/Lists/master/alt-version/porn-nl.txt',
  bp_bac: GH + 'blocklistproject/Lists/master/alt-version/gambling-nl.txt',
};

async function tai(ten, url) {
  const p = join(TAM, ten);
  if (existsSync(p)) return p;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  writeFileSync(p, Buffer.from(await r.arrayBuffer()));
  return p;
}

const MIEN = /^(?=.{4,190}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;
function doc(p) {
  const s = new Set();
  for (const dong of readFileSync(p, 'utf8').split('\n')) {
    const h = dong.split('#')[0].trim().toLowerCase().split(/\s+/).pop().replace(/^www\./, '');
    if (MIEN.test(h) && h !== 'localhost.localdomain') s.add(h);
  }
  return s;
}

// Nguon thu 3 (blocklistproject) hay gan nham => chi lay khi chinh ten mien noi ro.
const CHU_XAU = /porn|xxx|xnxx|xvideo|hentai|javhd|xhamster|sexvid|sextube|sexcam|fuck|milf|nsfw|rule34|chaturbate|brazzers|bokep|vlxx|phimsex|camgirl|escorts?\b|pussy/;
const CHU_BAC = /casino|poker|jackpot|roulette|sportsbook|gambl|baccarat|betting|bookmaker|^(bet|1x)[a-z]*\d|bet\d*\.|bet365/;
// Nha cai nham vao nguoi Viet doi ten mien lien tuc => lay het bien the, khong can co trong Tranco.
const NHA_CAI_VN = /8xbet|789bet|789club|789win|new88|shbet|hi88|jun88|fb88|w88|188bet|m88|bk8|kubet|ku88|f8bet|33win|88clb|bet88|123b|mb66|five88|vn88|v9bet|sunwin|go88|hitclub|b52club|rikvip|iwin|nohu|no-hu|nhacai|taixiu|tai-xiu|danhbai|game-?bai|soicau|xocdia|daga88|loto188|ae888|i9bet|fun88|cwin|vin777|77win|79king|kingfun|uk88|red88|debet|fi88|okvip|typhu88|zowin|manclub|mu88|sv88|sv388|bong88|12bet|onbet|win55|8day|8kbet|99ok|luck8|xin88|gk88|s666|j88|ee88|abc8|qh88|hb88|tt88|bj88|sky88|oxbet|vwin|w9bet|lu88|rr88|king88|u888|sin88|dabet|hay88|hello88|lucky88|zbet|sodo66|thabet|thienhabet/;

// Soat tay 17/12/2026: nguon gan nham, hoac khong thuoc hai nhom nay (CDN, bao, phim, tai file, chia se anh, game thuong).
const BO_RA = new Set(`b-cdn.net monsterinsights.com gmpg.org islamhouse.com refinery29.com zimbio.com perezhilton.com ekstrabladet.dk
redbubble.com kinopoisk.ru yandex.by hidemyass.com postimage.org fastpic.ru radikal.ru imgbox.com chomikuj.pl extreme-dm.com
extremetracking.com startpagina.nl canalblog.com pogo.com maxim.com thechive.com ebaumsworld.com filefactory.com k2s.cc streamtape.com
tapecontent.net rutor.info rutracker.net 1337x.to rarbg.to rargb.to imageban.ru eyny.com dmm.com booth.pm joyreactor.cc reactor.cc
ccbill.com mafab.hu mandatory.com darknaija.com nacknaija.com niadd.com manhwaweb.com yapfiles.ru file.al torrentdownloads.pro
opentor.org tokyotosho.info itzmx.com my-cima.net popcash.net chat-avenue.com knuddels.de livemediahost.com securedataimages.com
22onlinegames.com djatoya.com viper.to vn.app htvncdn.net webgioitinh.net websvn.info tourghepmienbac.net hiephoilangnghevietnam.com
mymeyeu.xyz vuighe.net iwin.com`.split(/\s+/));

// Duoi ten mien chi danh cho hai nhom nay: Chrome/Edge chan ca duoi (URLBlocklist nhan "bet" = moi trang *.bet).
const DUOI = ['xxx', 'porn', 'adult', 'sex', 'sexy', 'bet', 'casino', 'poker'];
// Nha cai hay gap o Viet Nam nhung Tranco it thay => van dua vao danh sach chan ca ten mien con.
const VN_HAY_GAP = `8xbet.com 789bet.com new88.com shbet.com hi88.com jun88.com fb88.com w88.com m88.com 188bet.com bk8.com kubet.com f8bet.com
33win.com fun88.com 12bet.com bong88.com ae888.com go88.com sunwin.com hitclub.com rikvip.com 789club.com five88.com vn88.com
v9bet.com 79king.com okvip.com 123b.com mb66.com i9bet.com debet.com onbet.com sv388.com vlxx.com vlxx.tv sextop1.com javhd.com
heovl.com viet69.com phimsex.com lauxanh.us thiendia.com`.split(/\s+/);
const TOI_DA_URL = 600; // Chrome/Edge nhan toi da 1.000 muc URLBlocklist; chua cho cho danh sach thuong cua bo me

const S = {};
for (const [k, u] of Object.entries(NGUON)) S[k] = doc(await tai(k, u));
const zip = await tai('tranco.zip', 'https://tranco-list.eu/top-1m.csv.zip');
const hang = new Map(execFileSync('unzip', ['-p', zip], { maxBuffer: 1 << 28 }).toString().trim().split(/\r?\n/).map((d) => {
  const [n, m] = d.split(','); return [m, Number(n)];
}));
const H = (m) => hang.get(m) ?? Infinity;

const xau = new Set(S.vn_xau), bac = new Set(S.vn_bac);
for (const m of [...S.sb_xau, ...S.vn_xau2]) if (hang.has(m)) xau.add(m);
for (const m of S.bp_xau) if (hang.has(m) && CHU_XAU.test(m)) xau.add(m);
for (const m of [...S.sb_bac, ...S.vn_bac2]) if (hang.has(m)) bac.add(m);
for (const m of S.bp_bac) if (hang.has(m) && CHU_BAC.test(m)) bac.add(m);
for (const m of [...S.bp_bac, ...S.vn_bac2]) if (NHA_CAI_VN.test(m)) bac.add(m);
for (const m of VN_HAY_GAP) bac.add(m);

const xep = (a, b) => H(a) - H(b) || (a < b ? -1 : 1);
const coDuoi = (m) => DUOI.includes(m.slice(m.lastIndexOf('.') + 1));
const bo = (m) => BO_RA.has(m);
const tat = [...new Set([...xau, ...bac])].filter((m) => !bo(m)).sort(xep);

// Danh sach cho trinh duyet: dong nguoi truoc, nhuong cho cho trang tieng Viet.
const url = new Set(DUOI);
const them = (ds, n) => { let d = 0; for (const m of ds) { if (d >= n || url.size >= TOI_DA_URL) break; if (bo(m) || coDuoi(m) || url.has(m)) continue; url.add(m); d++; } };
them(VN_HAY_GAP, 99);
them([...S.vn_xau].filter((m) => hang.has(m)).sort(xep), 60);
them([...S.vn_bac].filter((m) => hang.has(m)).sort(xep), 50);
them([...bac].sort(xep), 130);
them([...xau].sort(xep), TOI_DA_URL);

// File hosts khong co wildcard: them cac ten mien con da biet cua nhung trang dong nguoi nhat (vi.xhamster.com...).
const hosts = new Set(tat);
const goc = new Set([...url].filter((m) => m.includes('.')));
for (const k of ['sb_xau', 'sb_bac', 'vn_xau2', 'vn_bac2', 'bp_xau', 'bp_bac']) {
  for (const m of S[k]) {
    const p = m.split('.');
    for (let i = 1; i < p.length - 1; i++) if (goc.has(p.slice(i).join('.')) && p.length <= 4) { hosts.add(m); break; }
  }
}
for (const m of goc) hosts.add(m);
for (const m of BO_RA) hosts.delete(m);

const ngay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const ra = [`# quanlycon — web nguoi lon + co bac, dung ngay ${ngay} boi scripts/dung-danh-sach-xau.mjs`,
  '# Nguon: StevenBlack/hosts (MIT), bigdargon/hostsVN (MIT), blocklistproject/Lists (Unlicense)',
  '[url]', ...url, '[hosts]', ...[...hosts].sort()].join('\n') + '\n';
const gz = gzipSync(ra, { level: 9 });
writeFileSync(join(GOC, 'agent/danhsach/xau.txt.gz'), gz);
console.log(`url ${url.size}, hosts ${hosts.size} (nguoi lon ${xau.size}, co bac ${bac.size}), ${ra.length} byte, gz ${gz.length}`);

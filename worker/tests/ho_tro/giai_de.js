// Bo giai doc lap: CHI doc chu cua de (va so ghi tren hinh), khong dung ham nao trong src/.
// Muc dich: bat loi "de mot dang, dap an luu mot neo" ma ca kiem "dap_an khop chinh no" khong thay duoc.
// Tra ve null / nem loi khi gap kieu de chua biet -> ca kiem phai DO de nguoi sua de cap nhat bo giai.
const num = (s) => Number(String(s).replace(/−/g, '-').replace(',', '.'));
// Dich mot bieu thuc trong de thanh ham (x, m); nho lai vi bo do nghiem goi cung bieu thuc hang nghin lan.
const DA_DICH = new Map();
const ev = (e, x = 0, m = 0) => {
  if (!DA_DICH.has(e)) DA_DICH.set(e, dich(e));
  return DA_DICH.get(e)(x, m);
};
const dich = (e) => {
  let s = e
    .replace(/[−]/g, '-')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/·/g, '*')
    .replace(/ : /g, ' / ')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
  let k = 0;
  s = s.replace(/\|/g, () => (k++ % 2 ? ')' : 'Math.abs('));
  s = s.replace(/√\(([^)]*)\)/g, 'Math.sqrt($1)').replace(/√(\d+)/g, 'Math.sqrt($1)');
  s = s
    .replace(/(\d)\s*(Math|\()/g, '$1*$2')
    .replace(/(\d)([xm])/g, '$1*$2')
    .replace(/m\*?x/g, 'm*x')
    .replace(/(^|[(\s])-\s*(?=[xm])/g, '$1-1*')
    .replace(/\^/g, '**');
  return Function('x', 'm', 'return (' + s + ')');
};
const G = (a) => a.map(num);
const N = (s) => (s.match(/[-−]?\d+(?:,\d+)?/g) || []).map(num);
const txt = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((x) => x[1]);
export const giaiToan = (id, d, s) => {
  // tra ve mang nghiem
  const m = (re) => G((d.match(re) || []).slice(1));
  const body = d.split('\n');
  switch (id) {
    case 'sht_cong_tru_ps':
    case 'sht_nhan_chia_ps':
    case 'sht_luy_thua':
    case 'sht_bieu_thuc_hh':
    case 'sht_nc_luy_thua_khac_co_so':
    case 'st_can_bac_hai':
    case 'st_bieu_thuc_can_abs':
    case 'st_nc_bieu_thuc_can_luy_thua':
      return [ev(body[1])];
    case 'sht_tim_x_cb':
    case 'sht_tim_x_vd':
    case 'sht_nc_tim_x_nhieu_buoc': {
      const [l, r] = body[1].split('=');
      const f = (x) => ev(l, x) - ev(r, x);
      return [-f(0) / (f(1) - f(0))];
    }
    case 'sht_loi_van_giam_gia': {
      const [a, b] = m(/(\d+) nghìn đồng.*?(\d+)%/);
      return [(a * (100 - b)) / 100];
    }
    case 'sht_loi_van_do_dac': {
      const a = m(/(\d+) (?:km|lít)/)[0];
      const f = [...d.matchAll(/(\d+)\/(\d+)/g)].map((x) => x[1] / x[2]);
      return [a * (1 - f[0] - f[1])];
    }
    case 'sht_nc_giam_gia_kep': {
      if (/niêm yết ban đầu/.test(d)) {
        const [a, b, c] = m(/(\d+)%.*?(\d+)%.*?(\d+) nghìn/);
        return [c / (1 - a / 100) / (1 - b / 100)];
      }
      const [c, a, b] = m(/(\d+) nghìn.*?(\d+)%.*?(\d+)%/);
      return [c - c * (1 - a / 100) * (1 - b / 100)];
    }
    case 'sht_tt_tong_khu_lien_tiep': {
      const p = [...d.matchAll(/(\d+)\/\((\d+)·(\d+)\)/g)].map((x) => G(x.slice(1)));
      const st = p[1][1] - p[0][1];
      let t = 0;
      const z = p[p.length - 1];
      for (let a = p[0][1]; a <= z[1]; a += st) t += p[0][0] / (a * (a + p[0][2] - p[0][1]));
      return [t];
    }
    case 'sht_tt_phuong_trinh_luy_thua': {
      const [l, r] = body[1].split('=');
      const o = [];
      for (let x = 0; x < 40; x++) if (Math.abs(ev(l, x) - ev(r, x)) < 1e-6) o.push(x);
      return o;
    }
    case 'sht_tt_thuc_te_3_tang': {
      if (/VAT/.test(d)) {
        const [p, a, b, c] = m(/(\d+) nghìn.*?(\d+)%.*?(\d+)%.*?(\d+)%/);
        return [p * (1 - a / 100) * (1 - b / 100) * (1 + c / 100)];
      }
      const f = [...d.matchAll(/(\d+)\/(\d+)/g)].map((x) => x[1] / x[2]);
      return [m(/nốt (\d+)/)[0] / (1 - f[0]) / (1 - f[1])];
    }
    case 'st_abs_cb':
    case 'st_abs_vd':
    case 'st_nc_abs_hai_buoc':
    case 'st_tt_abs_hai_ve': {
      const e = body.find((l) => /=/.test(l) && /\|/.test(l));
      const ee = e.replace(/^.*phương trình: /, '');
      const [l, r] = ee.split('=');
      const f = (x) => ev(l, x) - ev(r, x);
      const o = new Set();
      for (let q = 1; q <= 12; q++)
        for (let p = -100 * q; p <= 100 * q; p++) if (Math.abs(f(p / q)) < 1e-9) o.add((p / q).toFixed(9));
      const a = [...o].map(Number);
      return /TỔNG/.test(d) ? [a.reduce((x, y) => x + y, 0)] : a;
    }
    case 'st_lam_tron': {
      const [a] = m(/phân ([\d,]+)/);
      const k = /phần mười/.test(d) ? 1 : 2;
      return [Math.floor(a * 10 ** k + 0.5 + 1e-9) / 10 ** k];
    }
    case 'st_loi_van_can':
      return [4 * Math.sqrt(m(/là (\d+) m²/)[0])];
    case 'st_nc_dem_so_nguyen_can': {
      const [a, o1, o2, b] = d.match(/−√(\d+) (<|≤) x (<|≤) √(\d+)/).slice(1);
      let c = 0;
      for (let x = -99; x < 99; x++) {
        const L = x < 0 ? x * x - a : -1;
        const R = x > 0 ? x * x - b : -1;
        if ((o1 == '<' ? L < 0 : L <= 0) && (o2 == '<' ? R < 0 : R <= 0)) c++;
      }
      return [c];
    }
    case 'st_tt_gtln_gtnn': {
      const e = body.find((l) => /^[AB] =/.test(l)).slice(3);
      let mn = 1e9,
        mx = -1e9;
      for (let p = -600; p <= 600; p++) {
        const v = ev(e, p / 12);
        mn = Math.min(mn, v);
        mx = Math.max(mx, v);
      }
      return [/NHỎ/.test(d) ? mn : mx];
    }
    case 'st_tt_bieu_thuc_phuc_hop':
      return [ev(body[1].replace(/^A = /, ''))];
    case 'gss_ke_bu':
      return [180 - m(/bằng (\d+)°/)[0]];
    case 'gss_doi_dinh': {
      const a = m(/= (\d+)°/)[0];
      return [/góc ∠x'Oy'/.test(d) ? a : 180 - a];
    }
    case 'gss_phan_giac': {
      const a = m(/= (\d+)°/)[0];
      return [/Biết ∠xOy/.test(d) ? a / 2 : a * 2];
    }
    case 'gss_song_song_slt_dv': {
      const a = m(/bằng (\d+)°/)[0];
      return [/trong cùng phía/.test(d) ? 180 - a : a];
    }
    case 'gss_song_song_phan_giac':
      return [(180 - m(/bằng (\d+)°/)[0]) / 2];
    case 'gss_nc_duong_gay_khuc': {
      const a = [...d.matchAll(/(\d+)°/g)].map((x) => +x[1]);
      return [/kề bù/.test(d) ? a[1] - (180 - a[0]) : a[0] + a[1]];
    }
    case 'gss_nc_bieu_thuc_x': {
      const [a, b] = [...d.matchAll(/\(([^)]*x[^)]*)\)°/g)].map((x) => x[1]);
      const f = (x) => ev(a, x) + ev(b, x) - 180;
      const x = -f(0) / (f(1) - f(0));
      return [/giá trị của x/.test(d) ? x : /LỚN HƠN/.test(d) ? Math.max(ev(a, x), ev(b, x)) : Math.min(ev(a, x), ev(b, x))];
    }
    case 'gss_nc_ti_so_phan_giac': {
      const [a, b] = m(/(\d+) : (\d+)/);
      return [(180 * (/đỉnh A/.test(d) ? a : b)) / (a + b) / 2];
    }
    case 'gss_tt_hai_dinh_gay_khuc': {
      const a = m(/tại A bằng (\d+)/)[0],
        b = m(/tại B bằng (\d+)/)[0];
      const k = m(/góc ∠(?:MNB|AMN) = (\d+)/)[0];
      return [a + k - b > 0 && /∠MNB =/.test(d) ? a + k - b : b + k - a];
    }
    case 'gss_tt_dai_so_phan_giac': {
      const [a, b] = [...d.matchAll(/\(([^)]*x[^)]*)\)°/g)].map((x) => x[1]);
      const f = (x) => ev(a, x) + ev(b, x) - 180;
      const x = -f(0) / (f(1) - f(0));
      return [ev(b, x) / 2];
    }
    case 'gss_tt_hai_phan_giac_song_song': {
      const h = m(/= (\d+)°/)[0];
      return [(/góc ∠IAB/.test(d) ? 180 + h : 180 - h) / 4];
    }
    case 'tg_tong_ba_goc': {
      const a = [...d.matchAll(/(\d+)°/g)].map((x) => +x[1]);
      return [180 - a[0] - a[1]];
    }
    case 'tg_vuong':
      return [90 - m(/= (\d+)°/)[0]];
    case 'tg_can_cb': {
      const a = m(/= (\d+)°/)[0];
      return [/đỉnh ∠A =/.test(d) ? (180 - a) / 2 : 180 - 2 * a];
    }
    case 'tg_goc_ngoai': {
      const a = [...d.matchAll(/(\d+)°/g)].map((x) => +x[1]);
      return [/Tính số đo góc ngoài/.test(d) ? a[0] + a[1] : a[0] - a[1]];
    }
    case 'tg_bang_nhau': {
      const a = [...d.matchAll(/(\d+)°/g)].map((x) => +x[1]);
      return [180 - a[0] - a[1]];
    }
    case 'tg_nc_phan_giac_goc_i': {
      const a = m(/= (\d+)°/)[0];
      return [/∠BIC =/.test(d) ? 2 * a - 180 : 90 + a / 2];
    }
    case 'tg_nc_can_goc_ngoai_phan_giac': {
      const c = 180 - m(/= (\d+)°/)[0];
      return [/góc ∠ADB/.test(d) ? c + c / 2 : 180 - c - c / 2];
    }
    case 'tg_nc_hai_tg_dai_so': {
      const A = m(/∠A = (\d+)/)[0];
      const [a, b] = [...d.matchAll(/\(([^)]*x[^)]*)\)°/g)].map((x) => x[1]);
      const f = (x) => A + ev(a, x) + ev(b, x) - 180;
      const x = -f(0) / (f(1) - f(0));
      return [/góc ∠C/.test(d) ? ev(b, x) : ev(a, x)];
    }
    case 'tg_tt_can_duong_cao_phan_giac': {
      const A = m(/= (\d+)°/)[0];
      const B = (180 - A) / 2;
      return [Math.abs(90 - A - B / 2)];
    }
    case 'tg_tt_hai_tg_chung_canh': {
      if (/tứ giác/.test(d)) {
        const [a, b] = m(/BAD = (\d+)°.*?ABC = (\d+)°/);
        return [360 - a - 2 * b];
      }
      const ab = m(/AB = (\d+)/)[0];
      const g = (k) => d.match(new RegExp(k + ' = ([^()=]*?) \\(cm'))[1];
      const f = (x) => ev(g('AC'), x) - ev(g('BD'), x);
      const x = -f(0) / (f(1) - f(0));
      return [ab + ev(g('AC'), x) + ev(g('BC'), x)];
    }
    case 'tg_tt_can_kep': {
      const A = m(/= (\d+)°/)[0];
      const B = (180 - A) / 2;
      return [B - (180 - 2 * B)];
    }
    case 'tl_ti_le_thuc': {
      const [l, r] = body[1].split('=');
      const f = (x) => ev(l, x) - ev(r, x);
      return [f(0) === -Infinity ? NaN : -f(0) / (f(1) - f(0))];
    }
    case 'tl_thuan_cb': {
      const [a, b, c] = N(d);
      return [(b / a) * c];
    }
    case 'tl_nghich_vd': {
      const [a, b, c] = N(d);
      return [(a * b) / c];
    }
    case 'tl_day_ti_so':
    case 'tl_nc_day_ba_ti_so': {
      const r = [...d.matchAll(/([xyz])\/(\d+)/g)];
      const v = Object.fromEntries(r.map((x) => [x[1], +x[2]]));
      const [, l, c] = d.match(/và (.*?) = ([-−]?\d+)/);
      const e = Object.entries(v).reduce(
        (s, [k, w]) => s.replace(new RegExp('(\\d?)' + k), (q, h) => `${h || 1}*${w}`),
        l.replace(/−/g, '-'),
      );
      const k = num(c) / eval(e);
      return [/Tìm số x/.test(d) ? v.x * k : /Tìm số y/.test(d) ? v.y * k : (v.x + v.y + v.z) * k];
    }
    case 'tl_nc_chia_ti_le_nghich': {
      const [S, a, b, c] = N(d);
      const k = S / (1 / a + 1 / b + 1 / c);
      const p = [k / a, k / b, k / c];
      return [/hiệu/.test(d) ? Math.max(...p) - Math.min(...p) : /nhỏ nhất/.test(d) ? Math.min(...p) : Math.max(...p)];
    }
    case 'tl_tt_bac_cau_ba_ti_so': {
      const [a, b, c, e] = [...d.matchAll(/[xyz]\/(\d+)/g)].map((x) => +x[1]);
      const y = 1,
        x = a / b,
        z = e / c;
      const [, l, s] = d.match(/và (.*?) = ([-−]?\d+)/);
      const E = l
        .replace(/−/g, '-')
        .replace(/(\d?)x/, (q, h) => (h || 1) + '*' + x)
        .replace(/(\d?)y/, (q, h) => (h || 1) + '*' + y)
        .replace(/(\d?)z/, (q, h) => (h || 1) + '*' + z);
      return [(num(s) / eval(E)) * (x + y + z)];
    }
    case 'tl_tt_ba_doi_nghich_hieu': {
      const [a, b, c] = m(/trong (\d+) ngày, đội 2 trong (\d+) ngày, đội 3 trong (\d+) ngày/);
      const h = m(/là (\d+) máy/)[0];
      if (!/đội 1 và đội 2 nhiều hơn số máy của đội 3/.test(d)) return null;
      const k = h / (1 / a + 1 / b - 1 / c);
      return [k * (1 / a + 1 / b + 1 / c)];
    }
    case 'dt_gia_tri': {
      const [, p, x] = d.match(/P\(x\) = (.*) tại x = (.*)\.$/);
      return [ev(p, num(x))];
    }
    case 'dt_bac_he_so':
    case 'dt_thu_gon_bac': {
      const p = d.match(/(?:Q|A)\(x\) = (.*?)(?:\.\n|, rồi)/)[1];
      const c = poly(p);
      const n = c.length - 1;
      return [/bậc của/.test(d) ? n : /cao nhất/.test(d) ? c[n] : c[0]];
    }
    case 'dt_nghiem_bac_nhat': {
      const c = poly(d.match(/F\(x\) = (.*?) \(/)[1]);
      return [-c[0] / c[1]];
    }
    case 'dt_nc_tim_he_so_m':
    case 'dt_tt_tim_m_tinh_pt': {
      const p = d.match(/P\(x\) = (.*?)(?:\.| \(với)/)[1].replace('mx', 'm·x');
      const x0 = num(
        d
          .match(/x = ([-−]?\d+) là|nhận x = ([-−]?\d+)/)
          .slice(1)
          .find(Boolean),
      );
      const f = (q) => ev(p, x0, q);
      const mm = -f(0) / (f(1) - f(0));
      const q = d.match(/P\(([-−]?\d+)\)/);
      return [q ? ev(p, num(q[1]), mm) : mm];
    }
    case 'dt_nc_nghiem_bac_hai_rut_gon': {
      const P = poly(d.match(/P\(x\) = (.*?) và/)[1]),
        Q = poly(d.match(/Q\(x\) = (.*?)\./)[1]);
      const o = [];
      for (let x = -60; x <= 60; x++) {
        const v = (p) => p.reduce((s, c, i) => s + c * (x / 2) ** i, 0);
        if (Math.abs(v(P) - v(Q)) < 1e-9) o.push(x / 2);
      }
      return o;
    }
    case 'dt_tt_hieu_bac_ba_tim_nghiem': {
      const P = poly(d.match(/A\(x\) = (.*)/)[1]),
        Q = poly(d.match(/B\(x\) = (.*)/)[1]);
      const kk = num((d.match(/A\(x\) − (\d*)·?B/) || [, 1])[1] || 1);
      const o = [];
      for (let x = -600; x <= 600; x++) {
        const v = (p) => p.reduce((s, c, i) => s + c * (x / 12) ** i, 0);
        if (Math.abs(v(P) - kk * v(Q)) < 1e-9) o.push(x / 12);
      }
      return o;
    }
    case 'xs_xuc_xac': {
      const e = d.match(/số chấm (.*?)"/)[1];
      const t =
        { 'là số chẵn': (x) => x % 2 == 0, 'là số lẻ': (x) => x % 2, 'là số nguyên tố': (x) => [2, 3, 5].includes(x) }[e] ||
        ((x) => {
          const n = N(e)[0];
          return /chia hết/.test(e)
            ? x % n == 0
            : /nhỏ hơn hoặc/.test(e)
              ? x <= n
              : /nhỏ hơn/.test(e)
                ? x < n
                : /lớn hơn hoặc/.test(e)
                  ? x >= n
                  : /lớn hơn/.test(e)
                    ? x > n
                    : /bằng/.test(e)
                      ? x == n
                      : NaN;
        });
      return [[1, 2, 3, 4, 5, 6].filter(t).length / 6];
    }
    case 'xs_bi_mau':
    case 'xs_bien_co_doi': {
      const v = {};
      for (const x of d.matchAll(/(\d+) viên bi (\S+?)(?=[ ,.])/g)) if (!v[x[2]]) v[x[2]] = +x[1];
      const S = v['đỏ'] + v['xanh'] + (v['vàng'] || 0);
      const k = d.match(/(?:lấy được viên bi|KHÔNG phải màu) (?:màu )?(đỏ|xanh|vàng)/)[1];
      return [id == 'xs_bi_mau' ? v[k] / S : 1 - v[k] / S];
    }
    case 'xs_rut_the': {
      const n = m(/1 đến (\d+)/)[0];
      const e = d.match(/ghi số (.*?) \(/)[1];
      const t = (x) => {
        const a = N(e)[0];
        if (/nguyên tố/.test(e)) {
          if (x < 2) return 0;
          for (let i = 2; i < x; i++) if (x % i == 0) return 0;
          return 1;
        }
        return /chia hết/.test(e)
          ? x % a == 0
          : /lớn hơn/.test(e)
            ? x > a
            : /chẵn/.test(e)
              ? x % 2 == 0
              : /lẻ/.test(e)
                ? x % 2
                : NaN;
      };
      let c = 0;
      for (let x = 1; x <= n; x++) c += t(x) ? 1 : 0;
      return [c / n];
    }
    case 'xs_nc_to_hop_the': {
      const n = m(/1 đến (\d+)/)[0];
      const [a, b] = m(/chia hết cho (\d+) HOẶC chia hết cho (\d+)/);
      let c = 0;
      for (let x = 1; x <= n; x++) c += x % a == 0 || x % b == 0 ? 1 : 0;
      return [c / n];
    }
    case 'xs_nc_hai_xuc_xac':
    case 'xs_tt_hai_xuc_xac_dieu_kien': {
      const e = d.match(/["“](.*?)["”]/)[1];
      const n = N(e).map(Math.abs);
      const pr = (s) => [2, 3, 5, 7, 11].includes(s);
      const t = (a, b) => {
        const s = a + b,
          p = a * b;
        if (/^tổng/.test(e)) {
          if (/NGUYÊN TỐ/.test(e)) return pr(s);
          const k = n[0];
          return /nhỏ hơn hoặc/.test(e)
            ? s <= k
            : /lớn hơn hoặc/.test(e)
              ? s >= k
              : /chia hết/.test(e)
                ? s % k == 0
                : /lớn hơn/.test(e)
                  ? s > k
                  : /nhỏ hơn/.test(e)
                    ? s < k
                    : s == k;
        }
        if (/^tích/.test(e)) {
          if (/lớn hơn 12 và là số chẵn/.test(e)) return p > 12 && p % 2 == 0;
          if (/chia hết/.test(e)) return p % n[0] == 0;
          if (/số lẻ/.test(e)) return p % 2;
          if (/số chẵn/.test(e)) return p % 2 == 0;
        }
        if (/hiệu tuyệt đối/.test(e)) return Math.abs(a - b) >= n[0];
        if (/bằng nhau/.test(e)) return a == b;
        throw e;
      };
      let c = 0;
      for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) c += t(a, b) ? 1 : 0;
      return [c / 36];
    }
    case 'xs_tt_rut_khong_hoan_lai': {
      const [a, b] = m(/(\d+) viên bi đỏ và (\d+) viên/);
      const S = a + b;
      return [
        /KHÁC/.test(d)
          ? (2 * a * b) / (S * (S - 1))
          : /XANH/.test(d)
            ? (b * (b - 1)) / (S * (S - 1))
            : (a * (a - 1)) / (S * (S - 1)),
      ];
    }
    case 'hk_hcn_the_tich': {
      const [a, b, c] = N(d);
      return [/thể tích/.test(d) ? a * b * c : 2 * (a + b) * c];
    }
    case 'hk_lap_phuong': {
      const a = m(/bằng (\d+)/)[0];
      return [/thể tích/.test(d) ? a ** 3 : 6 * a * a];
    }
    case 'hk_lang_tru_tam_giac': {
      const c = [...d.matchAll(/(\d+) cm/g)].map((x) => +x[1]);
      const h = m(/h = (\d+)/)[0];
      return [/thể tích/.test(d) ? ((c[0] * c[1]) / 2) * h : (c[0] + c[1] + c[2]) * h];
    }
    case 'hk_thuc_te_be_nuoc': {
      const [a, b, c, e, f] = m(/dài (\d+).*?rộng (\d+).*?cao (\d+).*?(\d+)\/(\d+)/);
      return [(a * b * c * e) / f];
    }
    case 'hk_nc_do_nuoc_ngap': {
      const [a, b, c, h, l] = m(/dài (\d+).*?rộng (\d+).*?cao (\d+).*?độ cao (\d+).*?bể ([\d,]+) lít/);
      const r = h + (l * 1000) / (a * b);
      return r > c ? [c] : [r];
    }
    case 'hk_nc_son_mat_ngoai_lang_tru': {
      if (/KHÔNG CÓ NẮP/.test(d)) {
        const [a, b, c, p] = m(/dài (\d+).*?rộng (\d+).*?cao (\d+).*?là (\d+) nghìn/);
        return [(a * b + 2 * (a + b) * c) * p];
      }
      const c = [...d.matchAll(/(\d+) cm/g)].map((x) => +x[1]);
      const h = m(/h = (\d+)/)[0];
      return [(c[0] + c[1] + c[2]) * h + c[0] * c[1]];
    }
    case 'hk_tt_tha_khoi_nuoc_dang': {
      const [a, b, h, k, c] = m(/dài (\d+).*?rộng (\d+).*?cao (\d+).*?hoàn toàn (\d+) khối.*?cạnh (\d+)/);
      return [h + (k * c ** 3) / (a * b)];
    }
    case 'hk_tt_be_vach_day_the_tich': {
      const [a, b, c, t] = m(/dài (\d+).*?rộng (\d+).*?cao (\d+).*?dày (\d+)/);
      return [((a - 2 * t) * (b - 2 * t) * (c - t)) / 1000];
    }
  }
  if (id.startsWith('tk_')) {
    const t = txt(s);
    const pie = {};
    for (const x of t) {
      const q = x.match(/^(.+): (\d+|\?)%?$/);
      if (q) pie[q[1]] = q[2] == '?' ? '?' : +q[2];
    }
    const known = Object.values(pie)
      .filter((x) => x != '?')
      .reduce((a, b) => a + b, 0);
    for (const k in pie) if (pie[k] == '?') pie[k] = 100 - known;
    const bar = {};
    if (!Object.keys(pie).length) for (let i = 1; i + 1 < t.length; i += 2) bar[t[i + 1]] = t[i] == '?' ? null : +t[i];
    const CLB = (s) => {
      for (const k in pie) if (s.includes(k)) return pie[k];
    };
    if (id == 'tk_quat_tron_cb') {
      if (Object.values(pie).reduce((a, b) => a + b) != 100) return null;
      const q = d.match(/môn ([^\d]*?)(?:\?| chiếm)/)[1];
      const n = m(/của (\d+) học sinh/)[0];
      return [/chiếm bao nhiêu phần trăm/.test(d) ? pie[q] : (n * pie[q]) / 100];
    }
    if (id == 'tk_quat_tron_vd') {
      const n = m(/của (\d+) học sinh/)[0];
      const q = d.match(/CLB (.*?) nhiều hơn số học sinh chọn CLB (.*?) bao/);
      return [(n * (pie[q[1]] - pie[q[2]])) / 100];
    }
    if (id == 'tk_nc_quat_tron_nguoc') {
      const q = d.match(/CLB (\S+?) nhiều hơn CLB (\S+?) đúng (\d+)/);
      const n = (q[3] / (pie[q[1]] - pie[q[2]])) * 100;
      return [(n * CLB(d.match(/đăng ký CLB ([^\d]*?)\?$/)[1])) / 100];
    }
    if (id == 'tk_tt_quat_tron_hieu_them') {
      const q = d.match(/CLB (.+?) nhiều hơn CLB (.+?) là (\d+)/);
      const n = (q[3] / (pie[q[1]] - pie[q[2]])) * 100;
      const a = m(/thêm (\d+)/)[0];
      return [(((n * pie['Toán']) / 100 + a) / (n + a)) * 100];
    }
    const v = Object.values(bar).filter((x) => x !== null),
      S = v.reduce((a, b) => a + b, 0);
    if (id == 'tk_cot_cb') return [/tổng/.test(d) ? S : Math.max(...v) - Math.min(...v)];
    if (id == 'tk_cot_phan_tram') {
      const q = d.match(/xếp loại (\S+) so với/)[1];
      return [(bar[q] / S) * 100];
    }
    if (id == 'tk_nc_cot_thay_doi_ti_le') {
      const q = d.match(/riêng CLB (.*?) \(/)[1];
      const p = m(/đúng (\d+)%/)[0] / 100;
      return [(p * S - bar[q]) / (1 - p)];
    }
    if (id == 'tk_tt_cot_an_trung_binh') {
      const a = m(/là (\d+) sản phẩm/)[0];
      const q4 = 4 * a - S;
      return [(q4 / bar['Quý 1'] - 1) * 100];
    }
  }
  return null;
};
function poly(p) {
  const c = [];
  const s = p.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s/g, '');
  for (const x of s.matchAll(/([+-]?)(\d*)(x?)(?:\^(\d+))?/g)) {
    if (!x[0]) continue;
    const n = (x[1] == '-' ? -1 : 1) * (x[2] === '' ? 1 : +x[2]);
    const e = x[3] ? (x[4] ? +x[4] : 1) : 0;
    c[e] = (c[e] || 0) + n;
  }
  for (let i = 0; i < c.length; i++) c[i] = c[i] || 0;
  while (c.length > 1 && !c[c.length - 1]) c.pop();
  return c;
}

// ---------- Cac mau NHAP SO cua mon mo rong ----------
const numVN = (s) =>
  Number(
    String(s)
      .replace(/−/g, '-')
      .replace(/\.(?=\d{3}(\D|$))/g, '')
      .replace(',', '.'),
  );
const NAM = {
  'Bạch Đằng của Ngô Quyền': 938,
  'Chiếu dời đô': 1010,
  'dời đô về Thăng Long': 1010,
  'Bạch Đằng của Trần Hưng Đạo': 1288,
  'Bạch Đằng thời nhà Trần': 1288,
  'nhà Lý thành lập': 1009,
  'nhà Trần được thành lập': 1225,
  'Khởi nghĩa Lam Sơn bùng nổ': 1418,
  'Lê Lợi lên ngôi': 1428,
  'Lê Lợi lập ra': 1428,
  'Tuyên ngôn Độc lập': 1945,
  'Giải phóng miền Nam': 1975,
  'Điện Biên Phủ': 1954,
  'Diên Hồng': 1285,
  Columbus: 1492,
  'Vasco da Gama': 1498,
  'Magellan khởi hành': 1519,
  Magellan: 1522,
  'James Watt': 1784,
  'máy hơi nước': 1784,
};
const nam = (t) => {
  for (const k in NAM) if (t.includes(k)) return NAM[k];
  throw 'nam? ' + t;
};
const AM = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, S: 32, Ca: 40, Fe: 56, Cu: 64 };
const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const giaiMoRong = (id, d) => {
  const m = (re) =>
    (
      d.match(re) ||
      (() => {
        throw 're';
      })()
    )
      .slice(1)
      .map(numVN);
  const all = () => (d.match(/\d[\d.]*(?:,\d+)?/g) || []).map((x) => numVN(x.replace(/\.$/, '')));
  const FIX = {
    lsvn_nam_bach_dang_938: 938,
    lsvn_nam_doi_do_1010: 1010,
    lsvn_nam_tuyen_ngon_1945: 1945,
    lsvn_nam_bach_dang_1288: 1288,
    lsvn_nam_dien_bien_phu_1954: 1954,
    lsvn_nam_thong_nhat_1975: 1975,
    lstg_nam_columbus_1492: 1492,
  };
  if (FIX[id]) return FIX[id];
  switch (id) {
    case 'lsvn_tt_khoang_cach_moc_lich_su':
    case 'lstg_tt_khoang_cach_su_kien': {
      const [a, b] = d.replace(/^.*\) từ /, '').split(' đến ' + (d.includes(' đến khi ') ? 'khi ' : ''));
      const p = d.replace(/^.*\) từ /, '');
      for (const s of [' đến khi ', ' đến ngày ', ' đến chiến thắng ', ' đến ']) {
        const i = p.indexOf(s);
        if (i > 0) return nam(p.slice(i)) - nam(p.slice(0, i));
      }
    }
    case 'lsvn_tt_trieu_dai_the_ky':
    case 'lstg_tt_doi_the_ky_su_kien':
      if (/tồn tại trong bao nhiêu năm/.test(d))
        return /nhà Lý/.test(d) ? 1225 - 1009 : /nhà Trần/.test(d) ? 1400 - 1225 : 1527 - 1428;
      return Math.ceil(nam(d) / 100);
    case 'kh_tinh_toc_do_cb': {
      const [a, b] = m(/([\d,]+) k?m trong thời gian ([\d,]+)/);
      return a / b;
    }
    case 'kh_tinh_quang_duong_cb': {
      const [a, b] = m(/([\d,]+) km\/h trong thời gian ([\d,]+)/);
      return a * b;
    }
    case 'kh_doi_don_vi_toc_do_vd': {
      if (/m\/s khi/.test(d)) return m(/([\d,]+) m\/s/)[0] * 3.6;
      return m(/([\d,]+) km\/h/)[0] / 3.6;
    }
    case 'kh_phan_xa_guong_vd': {
      const a = m(/(\d+)°/)[0];
      return /MẶT GƯƠNG/.test(d) ? 90 - a : a / 2;
    }
    case 'kh_nguyen_tu_khoi_luong_vd': {
      if (/bao nhiêu hạt neutron/.test(d)) {
        const [a, b] = m(/là (\d+) amu và có (\d+)/);
        return a - b;
      }
      const [a, b] = m(/có (\d+) \S+ ở lớp vỏ và (\d+)/);
      return a + b;
    }
    case 'kh_toc_do_trung_binh_nc': {
      const [a, b, c, e] = all();
      return (a + c) / (b + e);
    }
    case 'kh_tong_hat_nguyen_tu_nc': {
      const [a, b] = all();
      return (a + b) / 4;
    }
    case 'kh_phan_xa_thay_doi_goc_nc':
      return 2 * (90 - m(/(\d+)°/)[0]);
    case 'kh_tt_hai_xe_gap_duoi': {
      if (/cách nhau/.test(d)) {
        const s = m(/cách nhau (\d+)/)[0];
        const v = [...d.matchAll(/tốc độ ([\d,]+) (km\/h|m\/s)/g)].map((x) => numVN(x[1]) * (x[2] == 'm/s' ? 3.6 : 1));
        return (s / (v[0] + v[1])) * 60;
      }
      const [a, t, b] = m(/tốc độ (\d+) km\/h. Sau (\d+) phút.*tốc độ (\d+) km/);
      return (a * t) / (b - a);
    }
    case 'kh_tt_tieng_vang_sieu_am':
      return (m(/Sau ([\d,]+) giây/)[0] * m(/là (\d+) m\/s/)[0]) / 2;
    case 'kh_tt_xoay_guong_phang': {
      const [a, b] = m(/góc (\d+)°.*?góc (\d+)°/);
      return 2 * (90 - (a + (/GIẢM/.test(d) ? -b : b)));
    }
    case 'kh_tt_phan_tu_khoi_phan_tram': {
      const f = d.match(/công thức hoá học là (\S+)/)[1];
      let t = 0,
        w = {};
      for (const x of f.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)) {
        const n = x[2] ? SUB.indexOf(x[2]) : 1;
        t += AM[x[1]] * n;
        w[x[1]] = (w[x[1]] || 0) + AM[x[1]] * n;
      }
      return (w[d.match(/nguyên tố ([A-Z][a-z]?) \(/)[1]] / t) * 100;
    }
    case 'kh_tt_tong_hat_hieu_hat': {
      const [a, b] = m(/là (\d+) hạt.*? là (\d+) hạt/);
      const p = (a + b) / 4,
        n = a - 2 * p;
      return /PROTON \(p\)/.test(d) ? p : /NEUTRON \(n\)/.test(d) ? n : p + n;
    }
    case 'khsv_anh_sang_mat_troi_vd':
      return m(/\(([\d.]+) km\)/)[0] / 3e5;
    case 'khsv_tt_anh_sang_hanh_tinh':
      return ((m(/(\d+) triệu/)[0] * 1e6) / 3e5 / 60) * (/LẪN VỀ/.test(d) ? 2 : 1);
    case 'khsv_tt_quang_hop_ho_hap': {
      const [h, a, b, n] = m(/(\d+) giờ mỗi ngày.*?thụ (\d+) gam.*?thải ra (\d+) gam.*?sau (\d+) ngày/);
      return (h * a - 24 * b) * n;
    }
    case 'xh_mui_gio_cb':
    case 'xh_mui_gio_qua_ngay_nc': {
      const u = [...d.matchAll(/UTC([+−-]\d+)/g)].map((x) => numVN(x[1].replace('+', '')));
      return (((m(/đang là (\d+) giờ/)[0] + u[1] - u[0]) % 24) + 24) % 24;
    }
    case 'xh_mat_do_dan_so_vd': {
      const [a, b] = m(/là ([\d.]+) người.*? là ([\d.]+) km/);
      return a / b;
    }
    case 'xh_mat_do_so_sanh_nc': {
      const [a, b, c, e] = m(/có ([\d.]+) dân.*?tích ([\d.]+) km.*?có ([\d.]+) dân.*?tích ([\d.]+) km/);
      return a / b - c / e;
    }
    case 'xh_tt_chuyen_bay_xuyen_mui_gio': {
      const u = [...d.matchAll(/UTC([+−-]\d+)/g)].map((x) => numVN(x[1].replace('+', '')));
      const [h, b] = m(/lúc (\d+) giờ.*?hết (\d+) giờ/);
      return (((h + b + u[1] - u[0]) % 24) + 24) % 24;
    }
    case 'xh_tt_nhiet_do_dinh_nui': {
      if (/bao nhiêu MÉT/.test(d)) {
        const [a, b] = m(/núi là (-?\d+)°C.*?núi là (-?\d+)°C/);
        return ((a - b) / 0.6) * 100;
      }
      const [a, t, b] = m(/độ cao ([\d.]+) m nhiệt độ là ([\d,]+)°C.*?độ cao ([\d.]+) m/);
      return t - ((b - a) / 100) * 0.6;
    }
    case 'xh_tt_ti_le_ban_do': {
      const [s, c] = m(/1 : ([\d.]+),.*? là ([\d,]+) cm/);
      const k = (s * c) / 1e5;
      return /bao nhiêu GIỜ/.test(d) ? k / m(/(\d+) km\/h/)[0] : k;
    }
    case 'xh_ngan_sach_tieu_vat_cb': {
      const a = m(/có (\d+) nghìn/)[0];
      if (/Minh/.test(d)) {
        const [p, c] = m(/kiệm (\d+)%.*?chi (\d+) nghìn/);
        return a * (1 - p / 100) - c;
      }
      return a * 0.2;
    }
    case 'xh_lai_tiet_kiem_vd': {
      const [a, r, n] = m(/(\d+) nghìn.*?(\d+)%.*?sau (\d+) năm/);
      return (a * r * n) / 100 + (/cả gốc/.test(d) ? a : 0);
    }
    case 'xh_giam_gia_so_sanh_vd': {
      const [a, b] = m(/(\d+) nghìn.*?(\d+)%/);
      return (a * (100 - b)) / 100;
    }
    case 'xh_lai_kep_2_nam_nc': {
      const [a, b] = m(/(\d+) nghìn.*?(\d+)%/);
      return a * (1 + b / 100) ** 2;
    }
    case 'xh_lam_phat_suc_mua_nc': {
      const [a, b, c] = m(/giá (\d+) nghìn.*?(\d+)%.*?mua (\d+)/);
      return ((a * b) / 100) * c;
    }
    case 'xh_tt_so_sanh_hai_uu_dai': {
      if (/voucher/.test(d)) {
        const [p, a, b, v] = m(/yết (\d+) nghìn[^]*?(\d+)%[^]*?(\d+)%[^]*?voucher (\d+)/);
        return Math.abs(p * (1 - a / 100) - (p * (1 - b / 100) - v));
      }
      const [p, a, b, c] = m(/yết (\d+) nghìn[^]*?(\d+)%[^]*?(\d+)%[^]*?(\d+)%/);
      return Math.abs(p * (1 - a / 100) - p * (1 - b / 100) * (1 - c / 100));
    }
    case 'xh_tt_lai_kep_hon_lai_don': {
      const [a, n, b] = m(/(\d+) nghìn.*?đúng (\d+) năm.*?(\d+)%/);
      return a * (1 + b / 100) ** n - a * (1 + (n * b) / 100);
    }
    case 'xh_tt_nang_luong_khau_phan_kcal': {
      const [k, a, b, c] = m(/(\d+) khẩu phần;.*?(\d+) g chất đạm.*?(\d+) g tinh bột.*?(\d+) g chất béo/);
      return k * (4 * a + 4 * b + 9 * c);
    }
  }
  throw 'chua co ' + id;
};

import fs from 'node:fs';

// Danh sach mau doc tu ma nguon, de mau moi them vao tu dong bi kiem.
export const MAU_TOAN = (() => {
  const src = fs.readFileSync(new URL('../../src/toan7.js', import.meta.url), 'utf8');
  const than = src.slice(src.indexOf('const MAU_BAI'));
  const ds = [];
  let cd = '';
  for (const dong of than.split('\n')) {
    const m = dong.match(/^  ([a-z_]+): \[/);
    if (m) cd = m[1];
    for (const x of dong.matchAll(/\bid: '([a-z0-9_]+)'/g)) ds.push([cd, x[1]]);
  }
  return ds;
})();

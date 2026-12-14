// Proyek 16:9: template Judul/Caption lebar (bukan 9:16), nama musik tidak terpotong, daftar proyek seragam
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));

  // mulai proyek 16:9 seperti pengguna
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-pgr="169"]').click()); await p.waitForTimeout(4000);
  console.log('kelas body:', await p.evaluate(() => document.body.className), '(harus memuat r169)');

  // 1) TEMPLATE JUDUL 16:9
  await p.evaluate(() => openTool('txtpl')); await p.waitForTimeout(500);
  await p.evaluate(() => { const t = [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'judul'); if (t) t.click(); });
  await p.waitForTimeout(2500);
  const judul = await p.evaluate(() => { const c = document.querySelector('.tpg canvas'); if (!c) return null; const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), rasio: +(r.width / r.height).toFixed(2) }; });
  console.log('1. template Judul:', JSON.stringify(judul), '(rasio harus ~1.78, bukan 0.56)');

  // 2) TEMPLATE CAPTION 16:9
  await p.evaluate(() => { const t = [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'cap'); if (t) t.click(); });
  await p.waitForTimeout(2500);
  const cap = await p.evaluate(() => { const c = document.querySelector('.tpg canvas'); if (!c) return null; const r = c.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), rasio: +(r.width / r.height).toFixed(2) }; });
  console.log('2. template Caption:', JSON.stringify(cap), '(rasio harus ~1.78)');

  // 3) NAMA MUSIK tidak terpotong
  await p.evaluate(() => openTool('audio')); await p.waitForTimeout(600);
  await p.evaluate(() => { const b = document.querySelector('[data-a="muslib"]'); if (b) b.click(); });
  await p.waitForTimeout(2000);
  const mus = await p.evaluate(() => {
    const it = document.querySelector('.mlp .it .tx b'); if (!it) return null;
    const r = it.getBoundingClientRect(), cs = getComputedStyle(it.parentElement.parentElement);
    return { teks: it.textContent, lebarTeks: Math.round(r.width), tinggiTeks: Math.round(r.height),
             dipotong: it.scrollWidth > it.clientWidth + 1 && getComputedStyle(it).whiteSpace === 'nowrap',
             lineClamp: getComputedStyle(it).webkitLineClamp, fontSize: getComputedStyle(it).fontSize };
  });
  console.log('3. nama musik:', JSON.stringify(mus));
  await p.screenshot({ path: '/tmp/ek/r169-musik.png' });
  console.log('errors', errs.slice(0, 3)); await b.close();
})();

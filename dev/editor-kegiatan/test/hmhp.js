// Beranda HP rancangan A: kartu Video tegak / Video landscape, daftar proyek terbaru. Simpan hm_hp.png.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(async () => { for (const [i, n] of [['Tahun 2026', 10], ['Rakercab GAPKI', 72], ['Panen Raya', 48]].entries()) await __app.DB.put('projects', { id: 'uji' + i, name: n[0] || i, created: Date.now() - i * 864e5, updated: Date.now() - i * 864e5, data: { S: { ratio: i === 1 ? '169' : '916' }, clips: [] } }); });
  await p.evaluate(() => __app.showHome()); await p.waitForTimeout(800);
  const st = await p.evaluate(() => ({ cls: document.getElementById('home').className, kartu: [...document.querySelectorAll('[data-pnew]')].map(x => x.innerText.replace(/\n/g, ' ')), baris: document.querySelectorAll('#home .pl').length, hero: !!document.querySelector('#home .hero') }));
  console.log(JSON.stringify(st));
  await p.screenshot({ path: '/tmp/hm_hp.png' });
  await p.click('[data-pnew="916"]'); await p.waitForTimeout(800);
  console.log('Video tegak → editor:', await p.evaluate(() => !document.getElementById('home').classList.contains('on')));
  console.log('errors', errs); await b.close();
})();

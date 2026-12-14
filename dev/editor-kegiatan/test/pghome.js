// Beranda desktop seperti "All projects" Ccut: kisi/daftar, cari, pilih semua, urut, Proyek baru (rasio), buka proyek
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ viewport: { width: 1772, height: 973 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  console.log('kosong', await p.evaluate(() => document.getElementById('home').className), await p.textContent('.pge'));
  // buat 3 proyek tiruan dengan thumbnail
  await p.evaluate(async () => { const A = __app, mk = (w, h, col) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, col); g.addColorStop(1, '#111'); x.fillStyle = g; x.fillRect(0, 0, w, h); return c.toDataURL('image/jpeg', .8); };
    const now = Date.now(), d = 864e5;
    await A.DB.put('projects', { id: 'pa', name: 'Rakercab GAPKI Kalsel 2026', created: now - 3 * d, updated: now - d, thumb: mk(180, 320, '#2a6'), dur: 115, clipCount: 5, data: { S: { ratio: '916' } } });
    await A.DB.put('projects', { id: 'pb', name: 'Pembagian Telur PKK', created: now - 2 * d, updated: now - 100, thumb: mk(180, 320, '#c63'), dur: 48, clipCount: 3, data: { S: { ratio: '916' } } });
    await A.DB.put('projects', { id: 'pc', name: 'Profil Disbunnak (landscape)', created: now - d, updated: now - 5 * d, thumb: mk(320, 180, '#36c'), dur: 72, clipCount: 4, data: { S: { ratio: '169' } } });
    await A.showHome(); });
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/ek/pg1.png' });
  console.log('kartu', await p.$$eval('.pgc b', l => l.map(x => x.textContent)));
  await p.fill('#pgQ', 'telur'); await p.waitForTimeout(200); console.log('cari telur', await p.$$eval('.pgc b', l => l.map(x => x.textContent))); await p.fill('#pgQ', ''); await p.waitForTimeout(200);
  await p.click('[data-pgsort]'); console.log('urut', await p.textContent('[data-pgsort]'), await p.$$eval('.pgc b', l => l.map(x => x.textContent)));
  await p.click('[data-pgall]'); console.log('pilih semua', await p.$$eval('.pgc.on', l => l.length), await p.textContent('[data-pgdel]'));
  await p.screenshot({ path: '/tmp/ek/pg2.png' }); await p.click('[data-pgall]');
  await p.click('[data-pgv="list"]'); await p.waitForTimeout(200); await p.screenshot({ path: '/tmp/ek/pg3.png' }); await p.click('[data-pgv="grid"]');
  await p.click('[data-pgnew]'); await p.waitForTimeout(200); await p.screenshot({ path: '/tmp/ek/pg4.png' });
  await p.click('[data-pgr="916"]'); await p.waitForTimeout(500); console.log('proyek baru → home on?', await p.evaluate(() => document.getElementById('home').classList.contains('on')), 'klip', await p.evaluate(() => __app.segs.length));
  await p.evaluate(() => __app.showHome()); await p.waitForTimeout(400);
  await p.click('.pgc[data-pg="pb"] .more'); await p.waitForTimeout(300); console.log('menu ···', await p.$$eval('.hsheet-list button', l => l.map(x => x.textContent)));
  console.log('errors', errs); await b.close();
})();

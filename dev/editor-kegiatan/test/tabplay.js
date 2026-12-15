// Putar di tablet (UA Android, 1280x800): gambar pratinjau harus berganti selama diputar
const { chromium } = require('playwright');
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-X230) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
(async () => {
  const q = process.argv[2] || '', tab = process.argv[3] !== 'dsk';
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext(tab ? { viewport: { width: 1280, height: 800 }, screen: { width: 1280, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5, userAgent: UA } : { viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 150)); });
  await p.goto('http://127.0.0.1:8765/index.html?home=0' + q); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inBin', ['test/long.mp4', 'test/land1.mp4']); await p.waitForTimeout(3000);
  for (let i = 0; i < 2; i++) { await p.evaluate(i => document.querySelectorAll('.bit [data-ba="add"]')[i].click(), i); await p.waitForTimeout(3500); }
  await p.waitForTimeout(4000);
  await p.evaluate(() => __app.setT(6)); await p.waitForTimeout(1500);
  const sig = () => p.evaluate(() => { const c = document.getElementById('cv'), k = document.createElement('canvas'); k.width = 16; k.height = 28; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 16, 28); const d = g.getImageData(0, 0, 16, 28).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * (i % 97 + 1); return { s, T: +__app.T.toFixed(2) }; });
  await p.click('#playBtn'); const out = [];
  for (let i = 0; i < 12; i++) { await p.waitForTimeout(400); out.push(await sig()); }
  await p.click('#playBtn');
  const distinct = new Set(out.map(o => o.s)).size;
  console.log('T:', out.map(o => o.T).join(' '));
  console.log('gambar berbeda:', distinct, 'dari', out.length, '→', distinct >= 6 ? 'BERGERAK' : 'DIAM');
  console.log('body', await p.evaluate(() => document.body.className), 'errors', JSON.stringify(errs.slice(0, 5))); await b.close();
})();

// Klik + di kartu template caption/lower third tidak boleh memindah playhead ke caption pertama
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.bit [data-ba="add"]').click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { __app.S.capItems = [{ id: 'c1', raw: 'Caption awal', text: 'Caption awal', t: 1, d: 2 }]; __app.S.lts = __app.S.lts || []; __app.refreshLTS(); });
  const tot = await p.evaluate(() => __app.TOTAL);
  const T0 = await p.evaluate(() => { const t = Math.min(__app.TOTAL - 2, 9); __app.setT(t); return t; });
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'cap').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('[data-a="txAdd"][data-k="cap"]')[1].click()); await p.waitForTimeout(800);
  const r = await p.evaluate(() => ({ T: __app.T, judul: document.getElementById('shTitle').textContent, gaya: __app.S.capStyle }));
  console.log('TOTAL', tot.toFixed(1), '| T sebelum', T0, 'sesudah klik + caption', r.T.toFixed(2), '(harus sama) | panel:', r.judul, '| gaya:', r.gaya);
  // klik kartu saja (bukan +) saat playhead jauh dari caption: boleh pindah ke caption terdekat untuk pratinjau
  await p.evaluate(() => [...document.querySelectorAll('#tools [data-tool="text"]')][0].click()); await p.waitForTimeout(400);
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

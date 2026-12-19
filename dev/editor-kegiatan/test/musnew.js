// Musik Corporate 2 & 3 ada di pustaka (panel Musik kanan) dan bisa dipasang (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app && __app.music); await p.waitForTimeout(800);
  for (const id of ['corp2', 'corp3']) {
    await p.evaluate(() => { __app.music = null; }); await p.waitForTimeout(400);
    await p.click('.aud.empty'); await p.waitForTimeout(700);
    if (id === 'corp2') { console.log('daftar:', (await p.evaluate(() => [...document.querySelectorAll('#sheet .mait')].map(e => e.dataset.v))).join(', '));
      await p.screenshot({ path: '/tmp/out/musik_baru.png', clip: { x: 1150, y: 0, width: 450, height: 640 } }); }
    await p.click(`#sheet .mait[data-v="${id}"] [data-a="maUse"]`);
    await p.waitForFunction(id => __app.music && __app.music.lib === id, id, { timeout: 60000 });
    const r = await p.evaluate(() => ({ nama: __app.music.name, dtk: +__app.music.buf.duration.toFixed(1), bpm: Math.round(__app.music.beat.bpm) }));
    console.log(r.dtk > 30 && r.bpm > 50 ? 'OK   ' : 'GAGAL', id, JSON.stringify(r)); }
  console.log('errors', errs); await b.close(); })();

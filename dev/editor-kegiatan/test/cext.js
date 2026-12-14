// Klik klip → Ekstrak audio: baris biru tepat di bawah klip, posisi & bagian sumber sama.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/manual_a.mp4']); await p.waitForTimeout(2500);
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(2000);
  const segs = await p.evaluate(() => __app.segs.filter(s => s.c).map(s => [s.c.name, +s.start.toFixed(2), +s.end.toFixed(2), +(s.inp || 0).toFixed(2)]));
  console.log('segs', JSON.stringify(segs));
  const idx = segs.findIndex(s => s[0] === 'manual_a.mp4');
  await (await p.$$('.seg[data-id]'))[idx].click(); await p.waitForTimeout(400);
  console.log('tombol', await p.$$eval('#ctxbar button', l => l.map(x => x.innerText.trim()).join(' | ')));
  await p.click('#ctxbar button:has-text("Ekstrak audio")');
  await p.waitForFunction(() => document.querySelector('#tx .mk.vo'), null, { timeout: 20000 });
  await p.waitForTimeout(500);
  console.log('ext', JSON.stringify(await p.evaluate(() => __app.S.vos.filter(v => v.ext).map(v => [v.t, v.a, v.d]))));
  console.log('posisi', await p.evaluate(() => { const segEls = [...document.querySelectorAll('.seg[data-id]')]; const x = [...document.querySelectorAll('#tx .mk.vo')].map(e => Math.round(e.getBoundingClientRect().left)); return { bars: x, segLeft: segEls.map(e => Math.round(e.getBoundingClientRect().left)) }; }));
  await p.screenshot({ path: '/tmp/ek/cext.png' });
  console.log('errors', errs); await b.close();
})();

// Warna klip: Kecerahan/Kontras/Saturasi di Properti; pratinjau & export ikut berubah; Ctrl+Z; terapkan ke semua.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.setInputFiles('#inClips', ['test/slowsrc.mp4', 'test/diam.mp4']);
  await p.waitForFunction(() => MEDIA.length === 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(3000); }
  const lum = () => p.evaluate(() => { const c = document.getElementById('cv'), g = document.createElement('canvas'); g.width = 54; g.height = 96; const x = g.getContext('2d'); x.drawImage(c, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722; return +(s / (d.length / 4)).toFixed(1); });
  await p.evaluate(() => { const sg = __app.segs.find(z => z.c === __app.clips[1]); __app.setT(sg.start + .5); }); await p.waitForTimeout(800);
  const seg = await p.evaluate(() => { const r = document.querySelectorAll('.seg[data-id]')[1].getBoundingClientRect(); return { x: r.x + 30, y: r.y + r.height / 2 }; });
  await p.mouse.click(seg.x, seg.y); await p.waitForTimeout(800);
  console.log('panel Warna ada:', await p.evaluate(() => !!document.querySelector('#insp .adjx')));
  const l0 = await lum();
  await p.evaluate(() => { const i = document.querySelector('#insp .adjx input.tfrange[data-adj="b"]'); i.value = 40; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(600); const l1 = await lum();
  console.log('kecerahan pratinjau', l0, '→', l1, l1 > l0 + 10 ? 'OK' : 'GAGAL', 'adj', JSON.stringify(await p.evaluate(() => __app.clips[1].adj)));
  await p.screenshot({ path: '/tmp/adj.png' });
  await p.keyboard.press('Control+z'); await p.waitForTimeout(600);
  console.log('Ctrl+Z → adj', JSON.stringify(await p.evaluate(() => __app.clips[1].adj)), 'lum', await lum());
  await p.keyboard.press('Control+y'); await p.waitForTimeout(600);
  await p.click('#insp [data-adjall]'); await p.waitForTimeout(300);
  console.log('semua klip:', JSON.stringify(await p.evaluate(() => __app.clips.map(c => c.adj && c.adj.b))));
  console.log('errors', errs); await b.close();
})();

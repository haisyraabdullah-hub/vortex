// Layar penuh pratinjau: gambar harus langsung tampil (tidak hitam) sebelum diputar
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(3000);
  await p.evaluate(() => __app.setT(5.3));   // di tengah klip kedua
  await p.waitForTimeout(1500);
  const lum = () => p.evaluate(() => { const cv = document.getElementById('cv'), g = document.createElement('canvas'); g.width = 54; g.height = 96;
    const x = g.getContext('2d'); x.drawImage(cv, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return Math.round(s / (d.length / 4) / 3); });
  console.log('sebelum layar penuh, terang rata-rata kanvas:', await lum());
  await p.click('#fsBtn');
  await p.waitForTimeout(30); await p.setViewportSize({ width: 1920, height: 1080 });   // seperti jendela laptop yang benar-benar jadi layar penuh
  for (const ms of [50, 200, 500, 1000, 2000]) { await p.waitForTimeout(ms === 50 ? 50 : ms - [50, 200, 500, 1000, 2000][[50, 200, 500, 1000, 2000].indexOf(ms) - 1]);
    console.log(`layar penuh +${ms} ms: terang kanvas ${await lum()} · ukuran tampil`, await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(), m = document.getElementById('mon').getBoundingClientRect(); return { cv: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], mon: [Math.round(m.width), Math.round(m.height)], dsk: document.body.classList.contains('dsk'), fs: document.getElementById('app').classList.contains('fs') }; }));
    if (ms === 200) await p.screenshot({ path: '/tmp/fs200.png' }); }
  await p.screenshot({ path: '/tmp/fs2000.png' });
  console.log('errors', errs); await b.close();
})();

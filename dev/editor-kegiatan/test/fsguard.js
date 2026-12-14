// Tiru kejadian di laptop: setelah masuk layar penuh, pemutar video memberi gambar HITAM saat dijeda.
// Harus: pratinjau tidak hitam (salinan dipasang) dan kejadian dicatat; setelah Play gambar asli kembali.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [], logs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /layar penuh/.test(m.text())) logs.push(m.text().slice(0, 160)); });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(3000); await p.evaluate(() => __app.setT(5.3)); await p.waitForTimeout(1500);
  const lum = () => p.evaluate(() => Math.round(fsLum(document.getElementById('cv'))));
  console.log('sebelum layar penuh:', await lum());
  // rusak: bingkai video yang dijeda jadi hitam (seperti di Windows), sampai diputar
  await p.evaluate(() => { const o = CanvasRenderingContext2D.prototype.drawImage; window.__rusak = true;
    CanvasRenderingContext2D.prototype.drawImage = function (src, ...a) { if (window.__rusak && src instanceof HTMLVideoElement && src.paused) { this.save(); this.fillStyle = '#000'; this.fillRect(0, 0, this.canvas.width, this.canvas.height); this.restore(); return; } return o.call(this, src, ...a); }; });
  await p.click('#fsBtn'); await p.waitForTimeout(2000);
  console.log('layar penuh (bingkai video rusak):', await lum(), '(harus > 3, bukan hitam)');
  console.log('dicatat:', logs);
  await p.evaluate(() => { window.__rusak = false; }); await p.evaluate(() => document.getElementById('fsPlay').click()); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('fsPlay').click()); await p.waitForTimeout(600);
  console.log('setelah Play/jeda:', await lum());
  // di luar layar penuh, salinan tidak boleh menimpa suntingan
  await p.evaluate(() => document.getElementById('fsQuit').click()); await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.hideV = true; draw(); }); await p.waitForTimeout(300);
  console.log('sembunyikan video (hitam wajar, di luar layar penuh):', await lum());
  console.log('errors', errs); await b.close();
})();

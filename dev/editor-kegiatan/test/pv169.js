// Proyek 16:9: pengganti saat video belum siap harus berasio asli (bukan thumbnail 9:16 + latar buram)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-pgr="169"]').click()); await p.waitForTimeout(4000);
  await p.setInputFiles('#inClips', ['test/land1.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => { const b = document.querySelector('.bit [data-a="add"], .bit .add'); if (b) b.click(); else { const it = document.querySelector('.bit'); it && it.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); } });
  await p.waitForFunction(() => __app.clips[0] && __app.clips[0].thumbImg, null, { timeout: 20000 }); await p.waitForTimeout(800);
  const r = await p.evaluate(() => {
    const c = __app.clips[0], sg = __app.segs[0], cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080;
    const x = cv.getContext('2d'); paintSeg(x, sg, sg.start + .1, null);
    // pembanding: pengganti asli digambar penuh (cover)
    const ref = document.createElement('canvas'); ref.width = 1920; ref.height = 1080; ref.getContext('2d').drawImage(c.pvImg, 0, 0, 1920, 1080);
    const a = x.getImageData(0, 0, 1920, 1080).data, bb = ref.getContext('2d').getImageData(0, 0, 1920, 1080).data;
    let d = 0, n = 0; for (let i = 0; i < a.length; i += 4 * 97) { d += Math.abs(a[i] - bb[i]) + Math.abs(a[i + 1] - bb[i + 1]) + Math.abs(a[i + 2] - bb[i + 2]); n += 3; }
    return { pv: c.pvImg && [c.pvImg.width, c.pvImg.height], thumb: [c.thumbImg.naturalWidth, c.thumbImg.naturalHeight], selisih: +(d / n).toFixed(1), png: cv.toDataURL('image/jpeg', .8) };
  });
  require('fs').writeFileSync('/tmp/ek/pv169.jpg', Buffer.from(r.png.split(',')[1], 'base64'));
  console.log('pengganti', JSON.stringify(r.pv), 'thumb', JSON.stringify(r.thumb), 'selisih dari gambar asli', r.selisih, '(harus < 15; filter warna cerah ikut dihitung)');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

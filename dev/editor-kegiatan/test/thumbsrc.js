// Thumbnail proyek mengikuti rasio kanvas — pakai video asli yang diunggah pengguna
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1560, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));

  // PROYEK 16:9
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2400);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => { const r = document.querySelector('[data-pgr="169"]'); if (r) r.click(); }); await p.waitForTimeout(3500);
  console.log('body 16:9:', await p.evaluate(() => document.body.className));

  await p.setInputFiles('#inClips', ['test/uji169.mp4']);
  await p.waitForFunction(() => __app.clips.length > 0 && __app.clips[0].thumb, null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);

  const th = await p.evaluate(async () => {
    const t = thumbURL();
    const im = new Image(); im.src = t; await new Promise(r => { im.onload = r; im.onerror = r; setTimeout(r, 3000); });
    return { w: im.naturalWidth, h: im.naturalHeight, rasio: +(im.naturalWidth / im.naturalHeight).toFixed(2), panjang: t.length };
  });
  console.log('thumbnail proyek 16:9:', JSON.stringify(th), '(rasio harus 1.78)');

  // simpan proyek lalu buka dashboard
  await p.evaluate(async () => { if (typeof saveProject === 'function') await saveProject({ silent: true }); });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { if (typeof backHome === 'function') backHome(); }); await p.waitForTimeout(3000);

  const kartu = await p.evaluate(() => {
    const img = document.querySelector('.pgl .pgc .th img, .pgg .pgc .th img');
    if (!img) return { err: 'tidak ada thumbnail di dashboard' };
    const cs = getComputedStyle(img);
    return { natW: img.naturalWidth, natH: img.naturalHeight, rasioAsli: +(img.naturalWidth / img.naturalHeight).toFixed(2) };
  });
  console.log('thumbnail di dashboard:', JSON.stringify(kartu));
  await p.screenshot({ path: '/tmp/ek/uji-thumb-169.png' });
  console.log('errors', errs.slice(0, 3)); await b.close();
})();

// Modal "Footage selingan": kartu harus besar dan menampilkan thumbnail video (bukan kotak hitam kosong)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  // impor 3 footage ke panel Media, tunggu thumbnail selesai dibuat
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => window.MEDIA && window.MEDIA.length >= 3 && window.MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  const thumbs = await p.evaluate(() => MEDIA.map(m => [m.name, m.thumb ? m.thumb.length : 0, Math.round(m.dur || 0)]));
  console.log('thumb di MEDIA', JSON.stringify(thumbs));
  // buka modal selingan tanpa kutipan (selPick hanya membaca MEDIA)
  await p.evaluate(() => selPick({ id: 'uji' }));
  await p.waitForSelector('.selpk button', { timeout: 10000 }); await p.waitForTimeout(600);
  const info = await p.evaluate(() => [...document.querySelectorAll('.selpk button')].map(btn => {
    const sp = btn.querySelector('span'), r = sp.getBoundingClientRect(), cs = getComputedStyle(sp);
    return { nama: btn.querySelector('b').textContent, w: Math.round(r.width), h: Math.round(r.height), img: cs.backgroundImage.slice(0, 40), size: cs.backgroundSize };
  }));
  console.log('kartu', JSON.stringify(info));
  const mb = await p.$eval('.selpk', el => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), kolom: getComputedStyle(el).gridTemplateColumns }; });
  console.log('grid', JSON.stringify(mb));
  await p.screenshot({ path: '/tmp/ek/selpk.png' });
  console.log('errors', errs); await b.close();
})();

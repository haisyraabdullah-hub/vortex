// Panel Media: kotak thumbnail 16:9, gambar utuh (contain) — 16:9 penuh, 9:16 di tengah dengan bilah gelap
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);

  // satu video 16:9 dan satu video 9:16 ke panel Media
  await p.setInputFiles('#inClips', ['test/land1.mp4', 'test/ord/video_2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  await p.waitForTimeout(1200);

  const hasil = await p.evaluate(() => [...document.querySelectorAll('#binG .bit')].map(bit => {
    const im = bit.querySelector('.im'), cs = getComputedStyle(im), r = im.getBoundingClientRect();
    const m = MEDIA[+bit.dataset.bi] || {};
    return { nama: bit.querySelector('span').textContent, kotak: Math.round(r.width) + 'x' + Math.round(r.height),
      rasioKotak: +(r.width / r.height).toFixed(2), backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition,
      ukuranThumbAsli: m.thumbAspect || '(tidak dicatat)' };
  }));
  console.log(JSON.stringify(hasil, null, 1));
  await p.screenshot({ path: '/tmp/ek/media-thumb.png' });
  console.log('errors', errs.slice(0, 3)); await b.close();
})();

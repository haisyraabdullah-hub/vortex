const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.capItems = [{ id: 'c1', t: 2.6, text: 'Sebagai upaya mendukung pengembangan perkebunan' }]; __app.S.capOn = true; refreshCaps(); buildTimeline(); drawTL(); });
  await p.waitForTimeout(600); await p.click('.mk.cap'); await p.waitForTimeout(900);
  const r = await p.evaluate(() => ({ durasi: !!document.querySelector('#sheet [data-capdur], #sheet [data-a="capCps"], #sheet [data-a="capDurAuto"]'), kecepatan: /Kecepatan baca/.test(document.getElementById('sheet').textContent), teks: !!document.querySelector('#sheet [data-cf="text"]'), tombolBawah: !!document.querySelector('#sheet [data-a="capDel"], #sheet [data-a="capTab"]') }));
  console.log(!r.durasi && !r.kecepatan && r.teks && !r.tombolBawah ? 'OK   ' : 'GAGAL', 'Edit caption tanpa Durasi & Kecepatan baca', JSON.stringify(r));
  await p.screenshot({ path: '/tmp/out/cap_nodur.png', clip: { x: 1150, y: 0, width: 450, height: 520 } });
  console.log('errors', errs); await b.close(); })();

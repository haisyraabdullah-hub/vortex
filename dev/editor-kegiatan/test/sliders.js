// Semua slider desktop bergaya slider Transform: garis 2 px, kiri putih sesuai nilai, kenop putih 13 px (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.capItems = [{ id: 'c1', t: 2.6, text: 'Sebagai upaya mendukung pengembangan perkebunan' }]; __app.S.capOn = true; refreshCaps(); buildTimeline(); drawTL(); });
  await p.waitForTimeout(600);
  const cek = () => p.evaluate(() => [...document.querySelectorAll('input[type=range]')].filter(e => e.offsetParent).map(e => { const cs = getComputedStyle(e); return { id: e.id || Object.keys(e.dataset)[0] || e.className, app: cs.appearance, h: cs.height, p: e.style.getPropertyValue('--p'), v: e.value }; }));
  await p.click('.mk.cap'); await p.waitForTimeout(900);
  const a = await cek(); console.log('caption:', JSON.stringify(a));
  await p.screenshot({ path: '/tmp/out/sl_cap.png', clip: { x: 1150, y: 40, width: 450, height: 860 } });
  await p.evaluate(() => { const s = document.querySelector('#sheet [data-shk="shC"]') || document.querySelector('#sheet input[type=range]'); s.value = s.min; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(200); const pmin = await p.evaluate(() => { const s = document.querySelector('#sheet [data-shk="shC"]') || document.querySelector('#sheet input[type=range]'); return s.style.getPropertyValue('--p'); });
  console.log(pmin === '0.00%' ? 'OK   ' : 'GAGAL', 'slider digeser ke minimum → isi putih 0% (' + pmin + ')');
  await p.screenshot({ path: '/tmp/out/sl_tl.png', clip: { x: 1100, y: 690, width: 500, height: 50 } });
  const all = [...a, ...(await cek())]; const bad = all.filter(x => x.app !== 'none' || x.h !== '16px' || !x.p);
  console.log(bad.length ? 'GAGAL' : 'OK   ', 'semua slider terlihat bergaya Transform', bad.length ? JSON.stringify(bad) : '(' + all.length + ' slider)');
  console.log('errors', errs); await b.close(); })();

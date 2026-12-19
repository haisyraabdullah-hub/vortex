const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.capItems = [{ id: 'c1', t: 1, text: 'Caption satu' }]; __app.S.capOn = true; buildTimeline(); drawTL(); }); await p.waitForTimeout(500);
  const info = () => p.evaluate(() => { const ins = document.getElementById('insp').getBoundingClientRect(), sh = document.getElementById('sheet'), B = document.getElementById('inspB'); const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().height > 0;
    const top = vis(sh) && sh.parentNode.id === 'insp' ? sh.getBoundingClientRect().top : B.getBoundingClientRect().top; return { tulisanProperti: [...document.querySelectorAll('#insp *')].some(e => vis(e) && e.children.length === 0 && e.textContent.trim() === 'Properti'), isiMulai: Math.round(top - ins.top) }; });
  console.log('kosong :', JSON.stringify(await info())); await p.screenshot({ path: '/tmp/out/np0.png', clip: { x: 1150, y: 0, width: 450, height: 420 } });
  await p.click('.seg >> nth=0'); await p.waitForTimeout(600); console.log('klip   :', JSON.stringify(await info())); await p.screenshot({ path: '/tmp/out/np1.png', clip: { x: 1150, y: 0, width: 450, height: 520 } });
  await p.click('.mk.cap'); await p.waitForTimeout(700); console.log('caption:', JSON.stringify(await info())); await p.screenshot({ path: '/tmp/out/np2.png', clip: { x: 1150, y: 0, width: 450, height: 520 } });
  await p.click('.aud'); await p.waitForTimeout(600); console.log('musik  :', JSON.stringify(await info()));
  console.log('errors', errs); await b.close(); })();

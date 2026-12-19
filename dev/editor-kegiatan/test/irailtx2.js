const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForFunction(() => MEDIA.length >= 1 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3000);
  await p.evaluate(() => { __app.S.capItems = [{ id: 'c1', t: 1, text: 'Caption uji' }]; __app.S.capOn = true; buildTimeline(); drawTL(); }); await p.waitForTimeout(500);
  await p.click('.mk.cap'); await p.waitForTimeout(500); await p.click('#insp .irail [data-ia="edit"]'); await p.waitForTimeout(800);
  await p.screenshot({ path: '/tmp/out/irail_ubah.png', clip: { x: 1150, y: 0, width: 450, height: 700 } });
  console.log('ubah: sheet', await p.evaluate(() => ({ tool: document.getElementById('sheet').className, induk: document.getElementById('sheet').parentNode.id, rail: !!document.querySelector('#insp .irail') })));
  for (const s of ['.mk.op', '.aud']) { await p.keyboard.press('Escape'); await p.click(s); await p.waitForTimeout(500);
    console.log(s, await p.evaluate(() => { const r = document.querySelector('#insp .irail'); return r ? [...r.querySelectorAll('button')].map(x => x.title) : null; })); }
  await p.screenshot({ path: '/tmp/out/irail_musik.png', clip: { x: 1150, y: 0, width: 450, height: 420 } });
  console.log('errors', errs); await b.close(); })();

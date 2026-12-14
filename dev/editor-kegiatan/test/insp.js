const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1532, height: 817 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  await p.mouse.move(760, 300); await p.screenshot({ path: '/tmp/ek/i0.png' });
  await p.click('.seg >> nth=0'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ek/i1.png' });
  await p.click('#insp [data-irt="snd"]'); await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/ek/i2.png' });
  await p.click('#tools [data-tool="audio"]'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ek/i3.png' });
  console.log('ctx in', await p.evaluate(() => document.getElementById('ctxbar').parentNode.id), 'sheet in', await p.evaluate(() => document.getElementById('sheet').parentNode.id));
  console.log('errors', errs); await b.close();
})();

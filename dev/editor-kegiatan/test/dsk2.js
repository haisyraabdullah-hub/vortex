const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1532, height: 817 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4', 'test/rot.mp4']); await p.waitForTimeout(2500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(800);
  await p.hover('.bit[data-bi="2"]'); await p.click('.bit[data-bi="2"] .pl'); await p.waitForTimeout(2000);
  await p.mouse.move(800, 300); await p.screenshot({ path: '/tmp/ek/d1.png' });
  await p.click('#tools [data-tool="tpl"]'); await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/ek/d2.png' });
  await p.click('#binTab'); await p.waitForTimeout(300);
  await p.click('.seg >> nth=0'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ek/d3.png' });
  await p.click('#binTab'); await p.waitForTimeout(300);
  await p.setViewportSize({ width: 900, height: 700 }); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ek/d4.png' });
  console.log('dsk at 900:', await p.evaluate(() => document.body.classList.contains('dsk')));
  console.log('errors', errs); await b.close();
})();

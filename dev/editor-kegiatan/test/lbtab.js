const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, screen: { width: 1280, height: 800 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-X230) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2500);
  await p.tap('.bit[data-bi="0"] .pl').catch(() => p.evaluate(() => document.querySelector('.bit[data-bi="0"] .pl').click())); await p.waitForTimeout(2500);
  console.log(await p.evaluate(() => ({ cls: document.body.className, mon: (r => [r.width, r.height].map(Math.round))(document.getElementById('mon').getBoundingClientRect()) })));
  await p.screenshot({ path: '/tmp/ek/lbtab.png' }); console.log('errors', errs); await b.close();
})();

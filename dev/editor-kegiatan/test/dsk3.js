const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1532, height: 817 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.mode = 'malas'; document.body.classList.add('malas'); });
  await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ek/d5.png' });
  await p.click('#mtools [data-mt="cap"]'); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/ek/d6.png' });
  console.log('errors', errs); await b.close();
})();

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  console.log('ph', await p.$$eval('.seg.ph', l => l.length));
  await p.screenshot({ path: '/tmp/ek/emptytl.png', clip: { x: 0, y: 780, width: 1100, height: 227 } });
  console.log('errors', errs); await b.close();
})();

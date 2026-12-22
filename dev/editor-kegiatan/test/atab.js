const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +process.env.W || 1366, height: 860 } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => __app.openTool('adjust')); await p.waitForTimeout(500);
  console.log(JSON.stringify(await p.$$eval('.atabs button', a => a.filter(e => e.offsetWidth).map(e => { const c = getComputedStyle(e); return [e.textContent, e.offsetWidth, e.scrollWidth, c.fontSize, c.padding, c.letterSpacing, c.flex]; }))), await p.$eval('.atabs', e => e.clientWidth + ' ' + getComputedStyle(e).gap));
  await b.close();
})();

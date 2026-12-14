const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const T0 = await p.evaluate(() => __app.T);
  await p.click('#tools [data-tool="text"]'); await p.waitForTimeout(2200);
  await p.screenshot({ path: '/tmp/ek/txsq_judul.png', clip: { x: 0, y: 50, width: 420, height: 580 } });
  const tabs = await p.$$eval('#sheet [data-a="txTab"], #sheet [data-tt]', a => a.map(x => x.outerHTML.slice(0, 80)));
  console.log(tabs.slice(0, 5));
  for (const [k, n] of [['cap', 'cap'], ['lt', 'lt']]) { const t = await p.$(`#sheet [data-v="${k}"][data-a="txTab"]`); if (t) { await t.click(); await p.waitForTimeout(1300); await p.screenshot({ path: `/tmp/ek/txsq_${n}.png`, clip: { x: 0, y: 50, width: 420, height: 580 } }); } }
  const sq = await p.$$eval('canvas.sq', a => a.map(c => [c.width, c.height, Math.round(c.getBoundingClientRect().width), Math.round(c.getBoundingClientRect().height)]));
  console.log('sq', JSON.stringify(sq.slice(0, 3)), 'T', T0, await p.evaluate(() => __app.T));
  console.log('errors', errs); await b.close();
})();

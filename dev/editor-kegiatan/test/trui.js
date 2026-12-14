const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/Klip-A.mp4', 'test/Klip-B.mp4']); await p.waitForTimeout(3000);
  await p.click('#tools [data-tool="trans"]').catch(() => {}); await p.waitForTimeout(800);
  const has = await p.$('[data-tr="galeri"]');
  if (!has) { const j = await p.$('[data-jn]'); if (j) { await j.click(); await p.waitForTimeout(800); } }
  await p.click('[data-tr="galeri"]'); await p.waitForTimeout(1200);
  console.log('tr', JSON.stringify(await p.evaluate(() => __app.clips.map(c => c.trs))));
  await p.screenshot({ path: '/tmp/ek/trui.png' });
  console.log('errors', errs); await b.close();
})();

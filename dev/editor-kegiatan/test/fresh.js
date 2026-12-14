const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let chooser = 0; p.on('filechooser', () => chooser++);
  await p.goto('http://localhost:8765/index.html', { waitUntil: 'commit' });
  await p.waitForSelector('#app', { state: 'attached' });
  const early = await p.evaluate(() => document.getElementById('home').classList.contains('on'));   // segera setelah DOM ada
  await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  for (const m of ['malas', 'santai', 'manual']) {
    await p.click(`[data-h="${m}"]`); await p.waitForTimeout(1200);
    const st = await p.evaluate(() => ({ mode: __app.S.mode, clips: __app.clips.length, music: !!__app.music, home: document.getElementById('home').classList.contains('on') }));
    console.log(m, JSON.stringify(st), 'filechooser', chooser);
    if (m === 'santai') await p.screenshot({ path: '/tmp/ek/fresh.png' });
    await p.goBack(); await p.waitForTimeout(1000);
  }
  console.log('home on early', early, 'errors', errs); await b.close();
})();

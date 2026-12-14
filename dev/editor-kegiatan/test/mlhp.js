const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const c = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('musBtn') && document.getElementById('musBtn').click()); await p.waitForTimeout(500);
  if (!(await p.evaluate(() => document.getElementById('mlp').classList.contains('on')))) { await p.tap('.aud'); await p.waitForTimeout(300); await p.tap('#ctxbar button:has-text("Musik")'); await p.waitForTimeout(500); }
  console.log('HP layar penuh', await p.evaluate(() => document.getElementById('mlp').parentElement === document.body && getComputedStyle(document.getElementById('mlp')).position), await p.$$eval('#mlp .it b', l => l.map(x => x.textContent).join(', ')));
  await p.screenshot({ path: '/tmp/ek/mlhp.png' }); console.log('errors', errs); await b.close();
})();

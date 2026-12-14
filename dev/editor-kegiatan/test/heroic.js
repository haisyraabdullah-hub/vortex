const { chromium } = require('playwright');
const ID = process.argv[2] || 'heroic', NM = process.argv[3] || 'Heroic';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.click('#railL [data-tool="audio"]'); await p.waitForTimeout(800);
  let ml = await p.$('[data-a="muslib"]'); console.log('muslib btn', !!ml);
  if (!ml) { const s = await p.$$('#ctxbar button, #sheet button'); console.log('btns', (await Promise.all(s.map(x => x.innerText()))).join('|')); }
  if (!ml) { await p.click('#ctxbar button:has-text("Musik")'); await p.waitForTimeout(800); ml = await p.$('[data-a="muslib"]'); console.log('muslib2', !!ml); }
  if (ml && await ml.isVisible()) await ml.click(); await p.waitForTimeout(800);
  await p.screenshot({ path: '/tmp/ek/heroic.png' });
  await p.click(`[data-ml="${ID}"]`); await p.waitForTimeout(1500);
  const u = await p.$(`[data-mluse="${ID}"]`); if (u) await u.evaluate(x => x.click());
  await p.waitForFunction(nm => document.querySelector('.ta') && document.querySelector('.ta').innerText.includes(nm), NM, { timeout: 60000 }).catch(() => {});
  console.log('music', await p.evaluate(() => { return document.querySelector('.ta').innerText + ' | ' + document.getElementById('toast').textContent; }));
  console.log('errors', errs); await b.close();
})();

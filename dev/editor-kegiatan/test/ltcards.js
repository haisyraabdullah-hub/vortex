const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1500, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.click('#tools [data-tool="text"]'); await p.waitForTimeout(600);
  await p.evaluate(() => { const b = [...document.querySelectorAll('[data-a="txTab"]')].find(x => /lower/i.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => document.querySelectorAll('[data-a="ltSt"]').length); console.log('kartu lower third', n);
  const el = await p.$('#sheet'); await el.screenshot({ path: '/tmp/out/ltcards.png' }); console.log('errors', errs); await b.close(); })();

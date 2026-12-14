const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' });
 for (const d of [1, 1.25, 1.5, 2]) { const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: d });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(400); await p.click('#shBody [data-a="txTab"][data-v="cap"]'); await p.waitForTimeout(600);
  const el = await p.$('#shBody .tplus'); const bb = await el.boundingBox();
  await p.screenshot({ path: `/tmp/ek/plus_${d}.png`, clip: { x: bb.x - 6, y: bb.y - 6, width: bb.width + 12, height: bb.height + 12 } }); await p.close(); }
 await b.close(); })();

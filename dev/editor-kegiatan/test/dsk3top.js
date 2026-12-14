const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2000);
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(1500); await p.mouse.move(960, 400);
  await p.screenshot({ path: '/tmp/ek/top1.png' });
  // drag knob
  const k = await (await p.$('#phk')).boundingBox(); const t0 = await p.evaluate(() => document.getElementById('tcNow').textContent);
  await p.mouse.move(k.x + 8, k.y + 10); await p.mouse.down(); await p.mouse.move(k.x + 200, k.y + 10, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
  const t1 = await p.evaluate(() => document.getElementById('tcNow').textContent);
  // click ruler
  const r = await (await p.$('#ruler')).boundingBox(); await p.mouse.click(r.x + 150, r.y + 12); await p.waitForTimeout(400);
  const t2 = await p.evaluate(() => document.getElementById('tcNow').textContent);
  console.log('T knob', t0, '->', t1, 'ruler click ->', t2);
  await p.click('#tools [data-tool="tpl"]'); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/ek/top2.png' });
  await p.click('.seg >> nth=0'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ek/top3.png' });
  console.log('errors', errs); await b.close();
})();

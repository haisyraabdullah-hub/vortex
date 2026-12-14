const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1517, height: 702 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4', 'test/rot.mp4']); await p.waitForTimeout(2500);
  console.log('after import: clips', await p.evaluate(() => __app.clips.length), 'media', await p.evaluate(() => document.querySelectorAll('.bit').length));
  for (const i of [0, 1, 2, 3]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(700); }
  await p.waitForTimeout(1500); console.log('clips after +', await p.evaluate(() => __app.clips.map(c => c.name).join(',')));
  // slow click (600 ms hold) on 2nd segment
  const bb = await (await p.$$('.seg[data-id]'))[1].boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + 20); await p.mouse.down(); await p.waitForTimeout(600); await p.mouse.up(); await p.waitForTimeout(500);
  console.log('slow click ctx', await p.evaluate(() => { const c = document.getElementById('ctxbar'); return !c.hidden && c.parentNode.id; }));
  // drag to reorder: first seg to end
  const b0 = await (await p.$$('.seg[data-id]'))[0].boundingBox();
  await p.mouse.move(b0.x + 30, b0.y + 20); await p.mouse.down(); await p.mouse.move(b0.x + 60, b0.y + 20, { steps: 3 }); await p.mouse.move(b0.x + 600, b0.y + 20, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(800);
  console.log('after drag', await p.evaluate(() => __app.clips.map(c => c.name).join(',')));
  console.log('errors', errs); await b.close();
})();

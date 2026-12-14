const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4']); await p.waitForTimeout(2500);
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(1500);
  // manual HTML5 drag: dispatch dragstart on item, dragover on timeline at boundary between clip 1 and 2
  const seg2 = await (await p.$$('.seg[data-id]'))[1].boundingBox();
  const dt = await p.evaluateHandle(() => new DataTransfer());
  await p.dispatchEvent('.bit[data-bi="2"]', 'dragstart', { dataTransfer: dt });
  await p.dispatchEvent('#tlw', 'dragover', { dataTransfer: dt, clientX: seg2.x + 10, clientY: seg2.y + 20 });
  await p.waitForTimeout(400); await p.mouse.move(960, 300);
  await p.screenshot({ path: '/tmp/ek/drop1.png' });
  await p.dispatchEvent('#tlw', 'drop', { dataTransfer: dt, clientX: seg2.x + 10, clientY: seg2.y + 20 });
  await p.waitForTimeout(2500);
  console.log('order', await p.evaluate(() => __app.clips.map(c => c.name).join(',')));
  console.log('errors', errs); await b.close();
})();

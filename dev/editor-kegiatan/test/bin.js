const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1532, height: 817 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.screenshot({ path: '/tmp/ek/bin0.png' });
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4', 'test/rot.mp4']); await p.waitForTimeout(3000);
  console.log('clips after import', await p.evaluate(() => __app.clips.length));
  await p.hover('.bit[data-bi="1"]'); await p.click('.bit[data-bi="1"] .pl'); await p.waitForTimeout(2500);
  console.log('clips after +', await p.evaluate(() => __app.clips.map(c => c.name)));
  // drag item 3 to timeline end
  const tl = await p.$('#tlw'); const bb = await tl.boundingBox();
  await p.dragAndDrop('.bit[data-bi="3"]', '#tlw', { targetPosition: { x: bb.width - 40, y: 60 } }); await p.waitForTimeout(2500);
  console.log('clips after drag', await p.evaluate(() => __app.clips.map(c => c.name)));
  await p.hover('.bit[data-bi="0"]'); await p.screenshot({ path: '/tmp/ek/bin1.png' });
  await p.setViewportSize({ width: 1100, height: 700 }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/ek/bin2.png' });
  console.log('errors', errs); await b.close();
})();

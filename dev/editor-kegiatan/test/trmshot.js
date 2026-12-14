const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 872 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/rot.mp4']).catch(async () => p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']));
  await p.waitForTimeout(2500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const sg = await (await p.$$('.seg[data-id]'))[0].boundingBox(); const dt = await p.evaluateHandle(() => new DataTransfer());
  const pt = { dataTransfer: dt, clientX: sg.x + sg.width / 2, clientY: sg.y + sg.height / 2 };
  await p.dispatchEvent('.bit[data-bi="1"]', 'dragstart', { dataTransfer: dt }); await p.dispatchEvent('#tlw', 'dragover', pt); await p.dispatchEvent('#tlw', 'drop', pt);
  await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/ek/trm_dsk.png' });
  console.log('errors', errs); await b.close();
})();

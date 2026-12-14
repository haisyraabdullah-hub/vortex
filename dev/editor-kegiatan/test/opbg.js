const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1532, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(1500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  await p.click('#tools [data-tool="text"]'); await p.waitForTimeout(300); await p.click('#ctxbar [data-c="tjudul"]'); await p.waitForTimeout(500);
  await p.click('[data-a="opSub"][data-v="gambar"]'); await p.waitForTimeout(300);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a="opImgPick"]')]); await fc.setFiles('test/judul.jpg'); await p.waitForTimeout(2000);
  await p.mouse.move(760, 300); await p.screenshot({ path: '/tmp/ek/bg1.png' });
  await p.click('[data-a="opBgAll"][data-v="1"]'); await p.waitForTimeout(1000); await p.screenshot({ path: '/tmp/ek/bg2.png' });
  console.log('opBg', JSON.stringify(await p.evaluate(() => __app.S.opBg)));
  console.log('errors', errs); await b.close();
})();

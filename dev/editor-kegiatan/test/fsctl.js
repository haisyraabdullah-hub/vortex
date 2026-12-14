// Layar penuh desktop: bar kontrol (putar, timecode, seek, keluar) hilang sendiri 2,5 dtk tanpa gerakan mouse.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1718, height: 1062 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  await p.click('#fsBtn'); await p.waitForTimeout(400); await p.mouse.move(800, 500); await p.mouse.move(820, 520); await p.waitForTimeout(300);
  const vis = () => p.evaluate(() => getComputedStyle(document.getElementById('fsCtl')).opacity + ' ' + document.getElementById('app').className);
  console.log('awal', await vis(), await p.evaluate(() => document.getElementById('fsNow').textContent + ' / ' + document.getElementById('fsTot').textContent));
  await p.screenshot({ path: '/tmp/ek/fsctl1.png' });
  const k = await p.$('#fsSeek'); const bb = await k.boundingBox(); await p.mouse.click(bb.x + bb.width * .5, bb.y + 11); await p.waitForTimeout(300);
  console.log('seek 50%', await p.evaluate(() => document.getElementById('fsNow').textContent));
  await p.mouse.move(800, 300); await p.waitForTimeout(3300);
  console.log('diam 3,3 dtk', await vis());
  await p.mouse.move(810, 310); await p.waitForTimeout(300);
  console.log('gerak lagi', await vis());
  await p.click('#fsQuit'); await p.waitForTimeout(300);
  console.log('keluar', await p.evaluate(() => document.getElementById('app').classList.contains('fs')));
  // HP: kontrol lama juga hilang sendiri
  const c = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const m = await c.newPage(); m.on('pageerror', e => errs.push('hp ' + e.message));
  await m.goto('http://localhost:8765/index.html?home=0'); await m.waitForFunction(() => window.__app); await m.waitForTimeout(1500);
  await m.evaluate(() => document.getElementById('fsBtn').click()); await m.waitForTimeout(300);
  console.log('hp awal', await m.evaluate(() => getComputedStyle(document.querySelector('.ctrl')).display));
  await m.waitForTimeout(3000);
  console.log('hp diam', await m.evaluate(() => getComputedStyle(document.querySelector('.ctrl')).display));
  await m.tap('#cv'); await m.waitForTimeout(300);
  console.log('hp ketuk', await m.evaluate(() => getComputedStyle(document.querySelector('.ctrl')).display));
  console.log('errors', errs); await b.close();
})();

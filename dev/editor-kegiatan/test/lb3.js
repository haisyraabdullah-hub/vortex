const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  const lab = () => p.$eval('#side .sdt [data-sdt="m"]', e => e.textContent);
  for (const t of ['text', 'audio', 'trans']) { await p.click(`#railL [data-tool="${t}"]`); await p.waitForTimeout(1200); console.log(t, '→', await lab()); }
  await p.click('#railL #binTab'); await p.waitForTimeout(800); console.log('media →', await lab());
  // klik timecode tidak bertumpuk
  console.log(await p.evaluate(() => { const a = document.querySelector('.stage>.ctrl .tc').getBoundingClientRect(), b = document.getElementById('playBtn').getBoundingClientRect(); return { tcRight: Math.round(a.right), playLeft: Math.round(b.left) }; }));
  // fullscreen still ok
  await p.click('#fsBtn'); await p.waitForTimeout(800); console.log('fs', await p.evaluate(() => { const r = document.getElementById('mon').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), document.getElementById('app').classList.contains('fs')]; }));
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  console.log('sesudah fs', await p.evaluate(() => { const r = document.getElementById('mon').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.height), document.body.classList.contains('lb')]; }));
  console.log('errors', errs); await b.close();
})();

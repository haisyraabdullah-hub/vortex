// Transform klip: Skala + Posisi di panel Properti (desktop), seret di pratinjau, dan panel Posisi di HP.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const errs = [];
  const p = await b.newPage({ viewport: { width: 1918, height: 1007 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  await (await p.$$('.seg[data-id]'))[0].click(); await p.waitForTimeout(500);
  console.log('panel transform', !!(await p.$('#inspB .tfx')));
  const px = () => p.evaluate(() => { const c = document.getElementById('cv'), x = c.getContext('2d'); return [...x.getImageData(5, 5, 1, 1).data].slice(0, 3).join(','); });
  console.log('pojok sebelum', await px());
  await p.fill('#inspB input[type=number][data-tf="sx"]', '60'); await p.dispatchEvent('#inspB input[type=number][data-tf="sx"]', 'input'); await p.waitForTimeout(300);
  console.log('skala 60 → tf', JSON.stringify(await p.evaluate(() => __app.clips[0].tf)), 'slider', await p.inputValue('#inspB input[type=range][data-tf="sx"]'), 'pojok', await px());
  const r = await (await p.$('#cv')).boundingBox(); const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
  await p.mouse.move(cx, cy); await p.mouse.down(); for (let k = 1; k <= 6; k++) await p.mouse.move(cx + k * 8, cy + k * 5); await p.mouse.up(); await p.waitForTimeout(300);
  console.log('seret → tf', JSON.stringify(await p.evaluate(() => __app.clips[0].tf)), 'X input', await p.inputValue('#inspB input[type=number][data-tf="x"]'));
  await p.screenshot({ path: '/tmp/ek/ctf.png' });
  await p.click('#inspB [data-tfr]'); await p.waitForTimeout(200);
  console.log('reset → tf', JSON.stringify(await p.evaluate(() => __app.clips[0].tf)));
  await p.fill('#inspB input[type=number][data-tf="sx"]', '150'); await p.dispatchEvent('#inspB input[type=number][data-tf="sx"]', 'input'); await p.dispatchEvent('#inspB input[type=number][data-tf="sx"]', 'change'); await p.waitForTimeout(300);
  // HP
  const c = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const m = await c.newPage(); m.on('pageerror', e => errs.push('hp ' + e.message));
  await m.goto('http://localhost:8765/index.html?home=0'); await m.waitForFunction(() => window.__app); await m.waitForTimeout(1500);
  await m.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await m.waitForTimeout(3000);
  await m.tap('.seg[data-id]'); await m.waitForTimeout(400);
  const bt = await m.$('#ctxbar button:has-text("Posisi")'); console.log('HP tombol Posisi', !!bt);
  if (bt) { await bt.evaluate(x => x.click()); await m.waitForTimeout(500); console.log('HP sheet', await m.evaluate(() => !!document.querySelector('#sheet .tfx'))); await m.screenshot({ path: '/tmp/ek/ctf_hp.png' }); }
  console.log('errors', errs); await b.close();
})();

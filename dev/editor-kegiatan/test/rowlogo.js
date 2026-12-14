// Logo kanan atas: Ganti satu logo (posisi tetap) dan Hapus logo bawaan, lalu kembalikan
const { chromium, devices } = require('playwright');
const HP = process.argv[2] === 'hp';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const c = HP ? await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }) : await b.newContext({ viewport: { width: 1918, height: 1007 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  if (HP) await p.setInputFiles('#inClips', ['test/asn.mp4']); else { await p.setInputFiles('#inBin', ['test/asn.mp4']); await p.waitForTimeout(1500); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); }
  await p.waitForTimeout(2500); await p.evaluate(() => { __app.S.opOn = false; });
  await p.evaluate(() => document.getElementById('coverBtn').click()); await p.waitForTimeout(600);
  const order = () => p.evaluate(() => __app.S.rowOrder.join(','));
  console.log('awal', await order(), 'tombol', await p.$$eval('#sheet [data-row-rep]', l => l.length), 'hapus', await p.$$eval('#sheet [data-row-rm]', l => l.length));
  await p.evaluate(() => document.querySelector('#sheet [data-row-rep="geopark"]').click()); await p.setInputFiles('#inRowRep', ['test/logo_baru.png']); await p.waitForTimeout(800);
  console.log('ganti geopark', await order());
  await p.evaluate(() => document.querySelector('#sheet [data-row-rm="pps"]').click()); await p.waitForTimeout(400);
  console.log('hapus pps', await order(), 'tombol kembalikan', !!(await p.$('#sheet [data-a="rowDef"]')));
  await p.screenshot({ path: HP ? '/tmp/ek/rowlogo_hp.png' : '/tmp/ek/rowlogo.png' });
  const r = await (await p.$('.ruler')).boundingBox(); await p.mouse.click(r.x + (HP ? 30 : 12 + 2 * 56), r.y + 8); await p.waitForTimeout(800);
  const cv = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .85)); require('fs').writeFileSync('/tmp/ek/rowlogo_cv.jpg', Buffer.from(cv.split(',')[1], 'base64'));
  await p.evaluate(() => document.querySelector('#sheet [data-a="rowDef"]').click()); await p.waitForTimeout(400);
  console.log('kembalikan', await order());
  console.log('errors', errs); await b.close();
})();

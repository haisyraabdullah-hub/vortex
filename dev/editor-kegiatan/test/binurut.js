const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  const D = '/tmp/ek/test/urut/';
  // impor dua tahap, urutan acak seperti dari Windows
  await p.setInputFiles('#inBin', ['IMG_2950','IMG_2947','IMG_2953','IMG_2948'].map(n => D + n + '.mp4')); await p.waitForTimeout(2500);
  await p.setInputFiles('#inBin', ['IMG_3001','IMG_2951','IMG_299','IMG_2949','IMG_2952'].map(n => D + n + '.mp4')); await p.waitForTimeout(4000);
  const names = await p.$$eval('#binG .bit span', a => a.map(x => x.textContent));
  console.log(names.join(' '));
  const want = ['IMG_299','IMG_2947','IMG_2948','IMG_2949','IMG_2950','IMG_2951','IMG_2952','IMG_2953','IMG_3001'].map(n => n + '.mp4');
  console.log(JSON.stringify(names) === JSON.stringify(want) ? 'URUT OK' : 'GAGAL', 'errors', errs);
  await p.screenshot({ path: '/tmp/ek/binurut.png' }); await b.close();
})();

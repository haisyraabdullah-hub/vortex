// Ganti rasio: dashboard 9:16 → pilih 16:9 (muat ulang), proyek di editor → tombol rasio → disimpan, dimuat ulang, dibuka lagi 16:9 dengan klip utuh
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ viewport: { width: 1918, height: 1007 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#home.on.pg'); await p.waitForTimeout(800);
  await p.click('[data-pgnew]'); await p.click('[data-pgr="169"]'); await p.waitForTimeout(3000); await p.waitForFunction(() => window.__app);
  console.log('setelah Proyek baru 16:9:', await p.evaluate(() => document.getElementById('cv').width + 'x' + document.getElementById('cv').height + ' home ' + document.getElementById('home').classList.contains('on')));
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/asn.mp4']); await p.waitForTimeout(2000);
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500);
  const n0 = await p.evaluate(() => __app.clips.length);
  await p.click('#ratioTag'); await p.waitForTimeout(300); await p.click('#mYes');
  await p.waitForFunction(() => document.getElementById('cv') && document.getElementById('cv').width === 1080, null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(5000);
  console.log('setelah ganti ke 9:16:', await p.evaluate(() => document.getElementById('cv').width + 'x' + document.getElementById('cv').height + ' klip ' + __app.clips.length + ' home ' + document.getElementById('home').classList.contains('on') + ' tag ' + document.getElementById('ratioTag').textContent), 'awal klip', n0);
  await p.click('#ratioTag'); await p.waitForTimeout(300); await p.click('#mYes'); await p.waitForTimeout(6000);
  console.log('kembali ke 16:9:', await p.evaluate(() => document.getElementById('cv').width + 'x' + document.getElementById('cv').height + ' klip ' + __app.clips.length + ' ratio ' + __app.S.ratio));
  await p.screenshot({ path: '/tmp/ek/rs_ed.png' });
  console.log('errors', errs); await b.close();
})();

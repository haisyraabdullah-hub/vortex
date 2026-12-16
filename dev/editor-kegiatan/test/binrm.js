// Hapus footage dari Media: tombol tong sampah selalu tampil; belum dipakai = langsung hilang; dipakai = konfirmasi, klipnya ikut hilang, Ctrl+Z mengembalikan.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/slowsrc.mp4', 'test/diam.mp4']);
  await p.waitForFunction(() => MEDIA.length === 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  console.log('tong sampah tampil tanpa hover:', await p.evaluate(() => [...document.querySelectorAll('.bit .rm')].map(e => getComputedStyle(e).display).join(',')));
  await p.mouse.move(5, 760);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3500);
  console.log('klip di timeline:', await p.evaluate(() => __app.clips.length));
  await p.click('.bit[data-bi="1"] .rm'); await p.waitForTimeout(500);
  console.log('belum dipakai dihapus → Media:', await p.evaluate(() => MEDIA.map(m => m.name).join(',')));
  await p.click('.bit[data-bi="0"] .rm'); await p.waitForTimeout(500);
  console.log('konfirmasi muncul:', await p.evaluate(() => !!document.getElementById('bRmYes')));
  await p.screenshot({ path: '/tmp/binrm.png' });
  await p.click('#bRmYes'); await p.waitForTimeout(800);
  console.log('sesudah hapus → Media', await p.evaluate(() => MEDIA.length), 'klip', await p.evaluate(() => __app.clips.length));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(1200);
  console.log('Ctrl+Z → klip', await p.evaluate(() => __app.clips.length), 'Media', await p.evaluate(() => MEDIA.length));
  console.log('errors', errs); await b.close();
})();

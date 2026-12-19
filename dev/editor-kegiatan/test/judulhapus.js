const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  await p.evaluate(() => { __app.S.opOn = true; __app.S.op2 = 'Kadisbunnak Kalsel membuka'; __app.S.op3 = 'Rapat Kerja'; });
  // 1. kartu Tanpa judul
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(1500);
  await p.click('[data-a="tplNone"]'); await p.waitForTimeout(500);
  ok('kartu Tanpa judul menghapus judul', await p.evaluate(() => !__app.S.opOn && !document.querySelector('.mk.op')));
  ok('kartu Tanpa judul menyala', await p.evaluate(() => document.querySelector('[data-a="tplNone"]').classList.contains('on') && !document.querySelector('.tpg [data-a="tpl"].on')));
  await p.screenshot({ path: '/tmp/ek/judulhapus.png' });
  await p.keyboard.press('Control+z'); await p.waitForTimeout(500); ok('Ctrl+Z mengembalikan judul', await p.evaluate(() => __app.S.opOn));
  if (!await p.isVisible('[data-a="tplNone"]')) await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(800);
  await p.click('[data-a="tplNone"]'); await p.waitForTimeout(400);
  await p.click('.tpg [data-a="tpl"]'); await p.waitForTimeout(500); ok('pilih template menghidupkan judul lagi', await p.evaluate(() => __app.S.opOn && !!document.querySelector('.mk.op')));
  // 2. pilih judul di timeline → Properti → Hapus judul
  await p.click('.mk.op'); await p.waitForTimeout(700);
  const btn = await p.$('#insp .irail [data-ia="opdel"]'); ok('tombol Hapus judul ada di deret ikon Properti', !!btn && await btn.isVisible());
  await p.screenshot({ path: '/tmp/ek/judulhapus_prop.png' });
  await btn.click(); await p.waitForTimeout(400); ok('tombol Properti menghapus judul', await p.evaluate(() => !__app.S.opOn));
  // 3. Delete key
  await p.keyboard.press('Control+z'); await p.waitForTimeout(500); await p.click('.mk.op'); await p.waitForTimeout(400); await p.keyboard.press('Delete'); await p.waitForTimeout(400);
  ok('tombol Delete menghapus judul', await p.evaluate(() => !__app.S.opOn));
  // 4. tong sampah bar timeline
  await p.keyboard.press('Control+z'); await p.waitForTimeout(500); await p.click('.mk.op'); await p.waitForTimeout(400); await p.click('#tlbDel'); await p.waitForTimeout(400);
  ok('ikon hapus bar timeline menghapus judul', await p.evaluate(() => !__app.S.opOn));
  console.log('errors', errs); await b.close();
})();

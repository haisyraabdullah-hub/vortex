// Urung/Ulangi: tombol & Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(3000);
  const st = () => p.evaluate(() => ({ n: __app.clips.length, undo: !document.getElementById('undoBtn').disabled, redo: !document.getElementById('redoBtn').disabled }));
  console.log('awal', JSON.stringify(await st()));
  // hapus klip terakhir (aksi nyata)
  await p.evaluate(() => { const segs = [...document.querySelectorAll('.seg[data-id]')]; segs[segs.length - 1].click(); }); await p.waitForTimeout(500);
  await p.keyboard.press('Delete'); await p.waitForTimeout(900);
  console.log('setelah hapus klip', JSON.stringify(await st()));
  await p.mouse.click(700, 300); await p.keyboard.press('Control+z'); await p.waitForTimeout(900);
  console.log('Ctrl+Z', JSON.stringify(await st()));
  await p.keyboard.press('Control+y'); await p.waitForTimeout(900);
  console.log('Ctrl+Y', JSON.stringify(await st()), '(harus n kembali turun)');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(900);
  await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(900);
  console.log('Ctrl+Z lalu Ctrl+Shift+Z', JSON.stringify(await st()));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(900);
  await p.click('#redoBtn'); await p.waitForTimeout(900);
  console.log('Ctrl+Z lalu tombol Ulangi', JSON.stringify(await st()));
  console.log('errors', errs); await b.close();
})();

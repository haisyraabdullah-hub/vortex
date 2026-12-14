// aksi klip (Ganti, Geser, Ekstrak audio, Hapus) ada di deret ikon kanan, bukan baris tombol
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2000);
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1200);
  await p.click('#tv .seg:nth-of-type(2)'); await p.waitForTimeout(500);
  console.log('ikon', await p.$$eval('#insp .irail button', l => l.map(x => x.title).join(' | ')), 'baris tombol', await p.$$eval('#insp .insp-act', l => l.length));
  const tl = await p.$('#insp'); const bb = await tl.boundingBox(); await p.screenshot({ path: '/tmp/ek/irail2.png', clip: { x: bb.x, y: bb.y, width: bb.width, height: 480 } }); await p.screenshot({ path: '/tmp/ek/hdr.png' });
  await p.click('#insp [data-irt="snd"]'); await p.waitForTimeout(400); await p.click('#insp [data-ia="del"]'); await p.waitForTimeout(400);
  console.log('klip sesudah hapus dari ikon (saat tab Suara terbuka)', await p.evaluate(() => __app.clips.length));
  console.log('errors', errs); await b.close();
})();

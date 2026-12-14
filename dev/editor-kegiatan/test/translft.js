// Transisi dibuka dari menu kiri & dari sambungan timeline → panel di sidebar KIRI (#bin), Properti kanan tidak memuatnya
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(1100); }
  const st = () => p.evaluate(() => { const sh = document.getElementById('sheet'); const r = sh.getBoundingClientRect();
    return { induk: sh.parentNode.id, tampil: sh.classList.contains('on'), kartu: document.querySelectorAll('#bin .trg [data-tr]').length,
      lebarKartu: Math.round((document.querySelector('#bin .trg [data-tr]') || { getBoundingClientRect: () => ({ width: 0 }) }).getBoundingClientRect().width),
      ikonKiriMenyala: !!document.querySelector('#tools [data-tool="trans"].on'), x: Math.round(r.x), w: Math.round(r.width) }; });
  // 1) klik sambungan di timeline
  const jn = await p.evaluate(() => { const r = document.querySelector('.jn[data-jn="1"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.click(jn.x, jn.y); await p.waitForTimeout(1000);
  console.log('dari sambungan:', JSON.stringify(await st()));
  await p.screenshot({ path: '/tmp/translft1.png' });
  // pilih Larut dari panel kiri → sambungan terpasang
  await p.click('#bin .trg [data-tr="dissolve"]'); await p.waitForTimeout(600);
  console.log('sambungan 1 =', await p.evaluate(() => (__app.segs[1].c.tr || __app.segs[1].tr || {}).type || JSON.stringify(__app.segs[1].c.tr)));
  // 2) tutup, pilih klip (Properti kanan aktif), lalu buka Transisi dari menu kiri
  await p.click('.seg >> nth=2'); await p.waitForTimeout(600);
  await p.click('#tools [data-tool="trans"]'); await p.waitForTimeout(900);
  console.log('dari menu kiri (klip terpilih):', JSON.stringify(await st()));
  await p.screenshot({ path: '/tmp/translft2.png' });
  console.log('errors', errs);
  await b.close();
})();

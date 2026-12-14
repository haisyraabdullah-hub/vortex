// Judul gambar: bayangan latar bawaan 0% (tidak ada noda hitam), slider Bayangan latar menyalakannya
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('editor-kegiatan-v1') || '{}'); s.ratio = '169'; localStorage.setItem('editor-kegiatan-v1', JSON.stringify(s)); }); await p.reload(); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 1 && MEDIA[0].thumb, null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  await p.evaluate(() => __app.openTool('text')); await p.waitForTimeout(600);
  await p.click('[data-a="opSub"][data-v="gambar"]'); await p.waitForTimeout(400);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a="opImgPick"]')]); await fc.setFiles('test/judulbanner.png');
  await p.waitForTimeout(1500);
  console.log('slider ada:', await p.evaluate(() => !!document.querySelector('[data-opimgsh]')), '· judul gambar aktif:', await p.evaluate(() => __app.S.opImgOn));
  await p.waitForTimeout(1500);
  const shot = async (sh, nama) => { await p.evaluate(v => { __app.S.opImgSh = v; __app.setT(2); }, sh); await p.waitForTimeout(1200);
    const lum = await p.evaluate(() => { const cv = document.getElementById('cv'), g = document.createElement('canvas'); g.width = 96; g.height = 54; const x = g.getContext('2d'); x.drawImage(cv, 0, 0, 96, 54);
      const d = x.getImageData(0, 0, 96, 54).data; const at = (px, py) => { const i = (py * 96 + px) * 4; return Math.round((d[i] + d[i + 1] + d[i + 2]) / 3); }; return { kiriAtasJudul: at(20, 12), samping: at(10, 27), bawahJudul: at(48, 47) }; });
    console.log(nama, JSON.stringify(lum));
    const r = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    await p.screenshot({ path: `/tmp/opsh${sh}.png`, clip: r }); };
  await shot(0, 'bawaan (0%):');
  await shot(70, 'slider 70%: ');
  console.log('errors', errs); await b.close();
})();

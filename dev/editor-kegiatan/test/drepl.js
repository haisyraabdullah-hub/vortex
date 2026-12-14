// Seret footage dari Media ke tengah klip = Ganti klip. Panjang → jendela Pilih bagian footage; pendek → peringatan.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4', 'test/ord/short_1s.mp4']); await p.waitForTimeout(2500);
  for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(2000);
  console.log('segs', await p.evaluate(() => __app.segs.map(s => s.c.name + ':' + (s.end - s.start).toFixed(2)).join(' ')));
  const drag = async (bi, si, shot, toastShot) => {
    const sg = await (await p.$$('.seg[data-id]'))[si].boundingBox();
    const dt = await p.evaluateHandle(() => new DataTransfer()), pt = { dataTransfer: dt, clientX: sg.x + sg.width / 2, clientY: sg.y + sg.height / 2 };
    await p.dispatchEvent(`.bit[data-bi="${bi}"]`, 'dragstart', { dataTransfer: dt });
    await p.dispatchEvent('#tlw', 'dragover', pt); await p.waitForTimeout(300);
    console.log('reph', await p.$$eval('.seg.reph', l => l.length), 'ph', !!(await p.$('#dropPh')));
    if (shot) await p.screenshot({ path: shot });
    await p.dispatchEvent('#tlw', 'drop', pt); if (toastShot) { await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ek/drepl3.png' }); } await p.waitForTimeout(toastShot ? 100 : 2500);
  };
  // 1) footage 8 dtk ke klip ke-2 (potongan pertama video_1? lihat segs) → jendela Pilih bagian
  await drag(2, 1, '/tmp/ek/drepl1.png');
  console.log('trim open', await p.evaluate(() => document.getElementById('trm').classList.contains('on')));
  await p.screenshot({ path: '/tmp/ek/drepl2.png' });
  await p.click('#trm [data-tx="ok"]'); await p.waitForTimeout(800);
  console.log('after', await p.evaluate(() => __app.segs.map(s => s.c.name + ':' + (s.end - s.start).toFixed(2)).join(' ')));
  // 2) footage 1 dtk → peringatan
  await drag(3, 0, null, true);
  await p.waitForTimeout(-2200 + 2300);
  console.log('toast', await p.evaluate(() => document.getElementById('toast').textContent));
  console.log('after2 (tidak berubah)', await p.evaluate(() => __app.segs.map(s => s.c.name + ':' + (s.end - s.start).toFixed(2)).join(' ')));
  // 3) dekat tepi klip tetap mode sisip
  const sg = await (await p.$$('.seg[data-id]'))[1].boundingBox(); const dt = await p.evaluateHandle(() => new DataTransfer());
  await p.dispatchEvent('.bit[data-bi="2"]', 'dragstart', { dataTransfer: dt });
  await p.dispatchEvent('#tlw', 'dragover', { dataTransfer: dt, clientX: sg.x + 4, clientY: sg.y + 20 }); await p.waitForTimeout(300);
  console.log('edge: reph', await p.$$eval('.seg.reph', l => l.length), 'ph', !!(await p.$('#dropPh')));
  await p.dispatchEvent('.bit[data-bi="2"]', 'dragend', { dataTransfer: dt });
  console.log('errors', errs); await b.close();
})();

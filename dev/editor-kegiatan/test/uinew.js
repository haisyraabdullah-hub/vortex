// Tata letak desktop baru: menu ikon kiri, kartu pratinjau + kode waktu, ikon tab Properti, Potong di playhead (tombol & Ctrl+B)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/asn.mp4']); await p.waitForTimeout(2000);
  for (const i of [0, 1, 2]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500);
  await p.screenshot({ path: '/tmp/ek/ui_1.png' });
  const segs0 = await p.evaluate(() => __app.segs.map(s => (s.end - s.start).toFixed(2)).join(','));
  // pilih klip ke-2, tab Suara
  await p.evaluate(() => { const s = __app.segs[1]; __app.setT(s.start + .4); });
  await p.click('#tv .seg:nth-of-type(2)'); await p.waitForTimeout(500);
  console.log('rail', await p.$$eval('#insp .irail [data-irt]', l => l.map(x => x.textContent).join(',')));
  await p.click('#insp [data-irt="snd"]'); await p.waitForTimeout(600);
  console.log('tab suara:', await p.evaluate(() => JSON.stringify({ t: document.getElementById('shTitle').textContent, sheetIn: document.getElementById('sheet').parentNode.id, on: document.getElementById('sheet').classList.contains('on'), rail: !!document.querySelector('#insp .irail'), railOn: (document.querySelector('#insp .irail .on') || {}).textContent, cb: document.getElementById('ctxbar').hidden })));
  await p.screenshot({ path: '/tmp/ek/ui_2.png' });
  await p.click('#insp [data-irt="ubah"]'); await p.waitForTimeout(400);
  // potong di playhead
  const T0 = await p.evaluate(() => { const s = __app.segs[0]; const t = s.start + (s.end - s.start) * .5; __app.setT(t); return t; });
  await p.keyboard.press('Control+b'); await p.waitForTimeout(800);
  const segs1 = await p.evaluate(() => __app.segs.map(s => (s.end - s.start).toFixed(2)).join(','));
  console.log('sebelum', segs0, '| sesudah potong @', T0.toFixed(2), segs1, '| klip', await p.evaluate(() => __app.clips.length));
  await p.evaluate(() => { const s = __app.segs[2]; __app.setT(s.start + (s.end - s.start) * .4); }); await p.keyboard.press('Control+b'); await p.waitForTimeout(800);
  console.log('Ctrl+B', await p.evaluate(() => __app.segs.map(s => (s.end - s.start).toFixed(2)).join(',')), 'kode waktu', await p.textContent('#tcNow'));
  await p.screenshot({ path: '/tmp/ek/ui_3.png' });
  console.log('errors', errs); await b.close();
})();

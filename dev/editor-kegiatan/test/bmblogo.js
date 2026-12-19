// Logo #BanggaMelayaniBangsa menggantikan Meratus Geopark di baris logo header, tepat sesudah BerAKHLAK; proyek lama (rowV 13) ikut dimigrasi (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); const o = JSON.parse(localStorage.getItem('editor-kegiatan-v1') || '{}'); Object.assign(o, { rowV: 13, rowOn: true, rowOrder: ['kalsel', 'berakhlak', 'geopark', 'pps', 'bbms'] }); localStorage.setItem('editor-kegiatan-v1', JSON.stringify(o)); } });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ order: __app.S.rowOrder, v: __app.S.rowV }));
  ok(JSON.stringify(r.order) === JSON.stringify(['kalsel', 'berakhlak', 'bmb', 'pps', 'bbms']) && r.v === 14, 'proyek lama: geopark diganti bmb sesudah BerAKHLAK ' + JSON.stringify(r));
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForFunction(() => MEDIA.length >= 1 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.wmOn = true; buildWM(); }); const rr = await (await p.$('.ruler')).boundingBox(); await p.mouse.click(rr.x + 150, rr.y + 8); await p.waitForTimeout(1200);
  const img = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9));
  require('fs').writeFileSync('/tmp/out/bmb_header.jpg', Buffer.from(img.split(',')[1], 'base64'));
  console.log('errors', errs); await b.close(); })();

// Buka proyek: panel "Menyiapkan proyek" tampil, memblokir klik/keyboard, hilang setelah pemutar siap
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/land2.mp4', 'test/long75.mp4']); await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(2500); await p.evaluate(() => document.getElementById('xBtn').click()); await p.waitForTimeout(3500);
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => document.querySelector('#home.on .pgc, #home.on [data-open]'), null, { timeout: 20000 }); await p.waitForTimeout(800);
  const t0 = Date.now(); const card = await p.$('#home .pgc'); await card.click();
  await p.waitForSelector('#prepOv', { timeout: 5000 }); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ek/prepov.png' });
  // klik tombol Play & tekan spasi selama persiapan: tidak boleh memutar
  await p.mouse.click(800, 450).catch(() => {}); await p.keyboard.press('Space');
  const st = [];
  while (await p.$('#prepOv')) { st.push(await p.evaluate(() => { const o = document.getElementById('prepOv'); if (!o) return ''; return o.querySelector('.pct').textContent; })); await p.waitForTimeout(250); if (Date.now() - t0 > 90000) break; }
  console.log('langkah:', [...new Set(st)].join(' → '));
  console.log('lama', ((Date.now() - t0) / 1000).toFixed(1), 'dtk; diputar selama persiapan?', await p.evaluate(() => typeof playing !== 'undefined' && playing));
  console.log('pemutar siap:', await p.evaluate(() => __app.players.map(q => [q.seg, q.v && q.v.readyState])));
  console.log('toast:', await p.textContent('#toast'));
  console.log('errors', errs); await b.close(); })();

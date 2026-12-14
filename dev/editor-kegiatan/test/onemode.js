// Hanya satu editor: beranda tanpa kartu Malas/Manual; proyek lama mode malas dibuka sebagai editor biasa
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', 1); localStorage.setItem('editor-kegiatan-v1', JSON.stringify({ mode: 'malas' })); } });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#home.on.pg'); await p.waitForTimeout(600);
  console.log('kartu mode', await p.$$eval('#home [data-h="malas"],#home [data-h="manual"],#home [data-h="santai"]', l => l.length));
  await p.screenshot({ path: '/tmp/ek/home1.png' });
  await p.click('[data-pgnew]'); await p.click('[data-pgr="916"]'); await p.waitForTimeout(800);
  console.log('body.malas', await p.evaluate(() => document.body.classList.contains('malas')), 'menu', await p.$$eval('#railL #tools button', l => l.length), 'modeTag tampil', await p.$eval('#modeTag', x => getComputedStyle(x).display));
  console.log('errors', errs); await b.close(); })();

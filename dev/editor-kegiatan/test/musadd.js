// Panel Musik kanan (rancangan B): klik "+ Tambah musik" di timeline → panel di #insp, 2 tab, pasang lagu
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.waitForFunction(() => __app.music, null, { timeout: 20000 }); await p.evaluate(() => { __app.music = null; }); await p.waitForTimeout(300); await p.evaluate(() => { const S = __app.S; }); 
  // pastikan belum ada musik
  await p.evaluate(() => { document.querySelector('[data-a="rmmusic"]'); }); 
  const has = await p.evaluate(() => !!document.querySelector('#ta .aud.empty')); if (!has) { await p.evaluate(() => { window.__noMus = 1; }); }
  console.log('tombol Tambah musik ada', has);
  await p.click('#ta .aud.empty'); await p.waitForTimeout(600);
  const r1 = await p.evaluate(() => ({ par: document.getElementById('sheet').parentNode.id, on: document.getElementById('sheet').classList.contains('on'), title: document.getElementById('shTitle').textContent, n: document.querySelectorAll('.mait').length, tab: (document.querySelector('.matabs .on') || {}).textContent }));
  console.log(JSON.stringify(r1)); ok('panel di kanan', r1.par === 'insp' && r1.on); ok('tab Pilihan musik + 7 lagu', r1.tab === 'Pilihan musik' && r1.n === 7);
  await p.screenshot({ path: '/tmp/out/musadd1.png' });
  await p.click('.machips [data-v="semangat"]'); await p.waitForTimeout(200); ok('kategori Semangat = 3', await p.evaluate(() => document.querySelectorAll('.mait').length) === 3);
  await p.click('.machips [data-v="semua"]'); await p.fill('[data-maq]', 'reli'); await p.waitForTimeout(200); ok('cari "reli" = 1', await p.evaluate(() => document.querySelectorAll('.mait').length) === 1);
  await p.fill('[data-maq]', ''); await p.waitForTimeout(100);
  await p.click('.matabs [data-v="add"]'); await p.waitForTimeout(300); ok('tab Tambah musik: 2 pilihan', await p.evaluate(() => document.querySelectorAll('.mabig').length) === 2);
  await p.screenshot({ path: '/tmp/out/musadd2.png' });
  await p.click('.matabs [data-v="pil"]'); await p.waitForTimeout(200);
  await p.click('.mait [data-a="maUse"][data-v="heroic"]'); await p.waitForFunction(() => __app.music && __app.music.lib === 'heroic', null, { timeout: 20000 }); await p.waitForTimeout(800);
  const r2 = await p.evaluate(() => ({ sheet: document.getElementById('sheet').classList.contains('on'), aud: !!document.querySelector('#ta .aud:not(.empty)') }));
  ok('lagu terpasang, panel tertutup', !r2.sheet && r2.aud);
  await p.screenshot({ path: '/tmp/out/musadd3.png' });
  console.log('errors', errs); await b.close(); })();

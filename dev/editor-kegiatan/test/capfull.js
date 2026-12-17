// Caption panjang tidak dipotong menjadi beberapa caption: satu item memuat seluruh teks, semua baris tergambar. Simpan /tmp/capfull.jpg
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.bit [data-ba="add"]').click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.capOn = true; });
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'cap').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-a="txAdd"][data-k="cap"]').click()); await p.waitForTimeout(600);
  const TXT = 'Kepala Dinas Perkebunan dan Peternakan Provinsi Kalimantan Selatan membuka rapat kerja cabang GAPKI yang dihadiri para pengusaha sawit, petani plasma, dan perwakilan pemerintah daerah untuk membahas program peremajaan sawit rakyat tahun depan';
  const ta = await p.$('#shBody textarea, #sheet textarea'); await ta.fill(TXT);
  await p.evaluate(() => { const b = [...document.querySelectorAll('#sheet button, #shBody button')].find(x => /tambah/i.test(x.textContent) && x.offsetParent); b && b.click(); }); await p.waitForTimeout(800);
  const r = await p.evaluate(() => ({ n: __app.S.capItems.length, kata: __app.S.capItems.map(c => (c.text || '').split(' ').length) }));
  console.log('jumlah caption', r.n, '(harus 1) · kata', JSON.stringify(r.kata));
  const url = await p.evaluate(async () => { const c = __app.S.capItems[0]; __app.setT(+c.t + 1.5); await new Promise(r => setTimeout(r, 700)); return document.getElementById('cv').toDataURL('image/jpeg', .85); });
  fs.writeFileSync('/tmp/capfull.jpg', Buffer.from(url.split(',')[1], 'base64'));
  console.log('errors', errs); await b.close();
})();

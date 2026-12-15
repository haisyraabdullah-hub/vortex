const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('editor-kegiatan-v1') || '{}'); s.opStyle = 'pjPtMir'; s.opOn = true; localStorage.setItem('editor-kegiatan-v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  ok('proyek lama berpita pindah ke Aksi Besar', await p.evaluate(() => __app.S.opStyle === 'pjAnt'));
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ h: [...document.querySelectorAll('#sheet h4')].map(x => x.textContent), n: document.querySelectorAll('#sheet [data-a="tpl"]').length }));
  console.log(JSON.stringify(r));
  ok('tidak ada bagian Judul berpita', !r.h.includes('Judul berpita') && r.n === 8);
  await p.screenshot({ path: '/tmp/ek/pitagone.png' });
  console.log('errors', errs); await b.close();
})();

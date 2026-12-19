// Proyek lama bergaya lower third yang sudah dihapus (label/kapsul/kaca/pita…) → otomatis Garis Emas
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1366, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0');
  for (const st of ['label', 'pitaB', 'bilah']) {
    await p.evaluate(st => { const o = JSON.parse(localStorage.getItem('editor-kegiatan-v1') || '{}'); o.ltStyle = st; localStorage.setItem('editor-kegiatan-v1', JSON.stringify(o)); }, st);
    await p.reload(); await p.waitForTimeout(1500);
    console.log(st, '→', await p.evaluate(() => __app.S.ltStyle));
  }
  console.log('errors', errs); await b.close();
})();

// PC (bukan tablet), proyek 9:16: TIDAK boleh body.lb; Media kiri, pratinjau tengah, Properti kanan. Simpan pc916.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => { const R = id => { const e = document.getElementById(id); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.width)]; };
    return { lb: document.body.classList.contains('lb'), dsk: document.body.classList.contains('dsk'), bin: R('bin'), mon: R('mon'), insp: R('insp') }; });
  console.log(JSON.stringify(r)); await p.screenshot({ path: '/tmp/pc916.png' }); console.log('errors', errs); await b.close();
})();

// Motion HP: kartu seukuran Transisi (4 kolom) — 20 Des 2026 malam
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/land1.mp4']); await p.waitForTimeout(4000);
  await p.evaluate(() => document.querySelector('#tools [data-tool="mo"]').click()); await p.waitForTimeout(900);
  const m = await p.evaluate(() => { const g = document.querySelector('.mog'), k = [...g.querySelectorAll('.moi')], cols = new Set(k.map(x => Math.round(x.getBoundingClientRect().left))).size; const r = k[1].getBoundingClientRect(); const t = document.querySelector('.trg'); return { kolom: cols, kartu: [Math.round(r.width), Math.round(r.height)], n: k.length }; });
  await p.screenshot({ path: '/tmp/ek/mohp.png' });
  await p.evaluate(() => document.querySelector('.mog [data-mo="zoomIn"]').click()); await p.waitForTimeout(400);
  const on = await p.evaluate(() => !!document.querySelector('.mog [data-mo="zoomIn"].on'));
  console.log(m.kolom === 4 && m.kartu[1] <= 80 ? 'OK ' : 'GAGAL', 'kartu 4 kolom ukuran Transisi', JSON.stringify(m));
  console.log(on ? 'OK ' : 'GAGAL', 'pilih Zoom in'); console.log('errors', JSON.stringify(errs)); await b.close(); })();

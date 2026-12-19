// Daftar pintasan 2 kolom, muat tanpa digulir (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' });
  for (const [w, h] of [[1366, 768], [1600, 900]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
    await p.click('#tlbKey'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const bx = document.getElementById('mBody'), rows = [...bx.querySelectorAll('.scr')]; const xs = new Set(rows.map(e => Math.round(e.getBoundingClientRect().x))); const q = bx.getBoundingClientRect();
      return { baris: rows.length, kolom: xs.size, perluGulir: bx.scrollHeight > bx.clientHeight + 2, tinggi: Math.round(q.height), layar: innerHeight }; });
    console.log(r.kolom === 2 && !r.perluGulir ? 'OK   ' : 'GAGAL', w + '×' + h, JSON.stringify(r), errs);
    if (w === 1366) await p.screenshot({ path: '/tmp/out/pintasan.png' }); await p.close(); }
  await b.close(); })();

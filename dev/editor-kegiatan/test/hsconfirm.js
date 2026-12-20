// Konfirmasi hapus proyek di beranda PC: kotak di tengah, tombol kiri-kanan
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 980 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(async () => { for (const n of ['GAPKI DAN DISBUNNAK', 'Proyek 20/12/2026']) await __app.DB.put('projects', { id: 'p' + n.length, name: n, created: Date.now(), updated: Date.now(), data: { S: {}, clips: [] } }); __app.showHome(); });
  await p.waitForTimeout(800);
  const cb = await p.$$('[data-pgck]'); if (cb.length) await cb[0].click({ force: true });
  const del = await p.$('text=/Hapus 1 proyek/'); if (del) await del.click(); else await p.evaluate(() => { [...document.querySelectorAll('#home button')].find(x => /Hapus/.test(x.textContent)).click(); });
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const q = document.getElementById('homeSheetBody').getBoundingClientRect(), y = document.getElementById('mYes').getBoundingClientRect(), n = document.getElementById('mNo').getBoundingClientRect();
    return { w: q.width, h: q.height, cx: q.x + q.width / 2, cy: q.y + q.height / 2, sejajar: Math.abs(y.y - n.y) < 1, hapusKanan: y.x > n.x }; });
  await p.screenshot({ path: '/tmp/ek/hs_confirm.png' });
  const ok = r.w <= 420 && Math.abs(r.cx - 960) < 2 && Math.abs(r.cy - 490) < 2 && r.sejajar && r.hapusKanan;
  console.log(JSON.stringify(r), 'errors', errs, ok ? 'SEMUA OK' : 'GAGAL'); await b.close();
})();

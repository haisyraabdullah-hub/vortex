// Bar aksi klip HP digeser seperti CapCut (rancangan A, 20 Des 2026)
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d === undefined ? '' : JSON.stringify(d)); if (!v) ok = false; };
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/land1.mp4']); await p.waitForTimeout(4000);
  await p.tap('.seg'); await p.waitForTimeout(600);
  const m = await p.evaluate(() => { const cb = document.getElementById('ctxbar'); const bs = [...cb.querySelectorAll('button')].filter(x => x.offsetParent); return { w: bs.filter(x => x.dataset.c !== 'back').map(x => Math.round(x.getBoundingClientRect().width)), txt: bs.map(x => x.textContent.trim()), sw: cb.scrollWidth, cw: cb.clientWidth, end: cb.classList.contains('end'), clip: bs.some(x => x.scrollWidth > x.clientWidth + 1) }; });
  await p.screenshot({ path: '/tmp/ek/ctx_a1.png' });
  cek('tombol ≥ 66 px', Math.min(...m.w) >= 66, m.w); cek('tulisan tidak terpotong', !m.clip, m.txt); cek('bisa digeser (lebih lebar dari layar)', m.sw > m.cw + 20, [m.sw, m.cw]); cek('awal: ujung kanan memudar', !m.end);
  await p.evaluate(() => { const cb = document.getElementById('ctxbar'); cb.scrollLeft = cb.scrollWidth; }); await p.waitForTimeout(300);
  const n = await p.evaluate(() => { const cb = document.getElementById('ctxbar'); const back = cb.querySelector('[data-c="back"]').getBoundingClientRect(); const del = [...cb.querySelectorAll('button')].find(x => /Hapus/.test(x.textContent)).getBoundingClientRect(); return { end: cb.classList.contains('end'), backX: Math.round(back.left), delR: Math.round(del.right), W: innerWidth }; });
  await p.screenshot({ path: '/tmp/ek/ctx_a2.png' });
  cek('di ujung: pudar hilang', n.end); cek('Kembali tetap di kiri', n.backX <= 2, n); cek('Hapus terlihat utuh', n.delR <= n.W, n);
  console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); console.log('errors', JSON.stringify(errs)); await b.close(); })();

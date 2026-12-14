// Timeline desktop: zoom bisa sampai 5%, ada ruang kosong sesudah klip terakhir, Ctrl+roda = zoom di kursor, roda = geser
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/land2.mp4', 'test/long75.mp4']); await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.evaluate(() => { const c = __app.clips[2]; c.lenX = 70; buildTimeline(); drawTL(); }); await p.waitForTimeout(2600);
  const info = () => p.evaluate(() => { const sc = document.getElementById('scroller'), last = [...document.querySelectorAll('#tv .seg')].pop().getBoundingClientRect(), r = sc.getBoundingClientRect();
    return { zoom: +__app.zoom.toFixed(3), total: +__app.TOTAL.toFixed(1), lebarIsi: sc.scrollWidth, lebarLayar: sc.clientWidth, gulir: sc.scrollLeft, ujungKlipTerakhir: Math.round(last.right - r.left), ruangKosongKanan: Math.round(r.right - last.right) }; });
  console.log('awal          ', JSON.stringify(await info()));
  await p.evaluate(() => { const sc = document.getElementById('scroller'); sc.scrollLeft = sc.scrollWidth; }); await p.waitForTimeout(300);
  console.log('geser maks    ', JSON.stringify(await info())); await p.screenshot({ path: '/tmp/ek/tlspace_geser.png' });
  for (let i = 0; i < 30; i++) await p.click('#tlbZo'); await p.waitForTimeout(300);
  console.log('perkecil maks ', JSON.stringify(await info())); await p.screenshot({ path: '/tmp/ek/tlspace_kecil.png' });
  // Ctrl + roda di posisi kursor
  const r = await p.evaluate(() => { const x = document.getElementById('scroller').getBoundingClientRect(); return { x: x.left + 100, y: x.top + 60 }; }); await p.mouse.move(r.x, r.y);
  const tAt = () => p.evaluate(x => { const sc = document.getElementById('scroller'), rr = sc.getBoundingClientRect(); return +((x - rr.left + sc.scrollLeft - 12) / (56 * __app.zoom)).toFixed(2); }, r.x);
  const t0 = await tAt(); await p.keyboard.down('Control'); for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(60); } await p.keyboard.up('Control'); await p.waitForTimeout(200);
  console.log('Ctrl+roda     zoom', (await info()).zoom, '| detik di bawah kursor', t0, '→', await tAt());
  const g0 = (await info()).gulir; await p.mouse.wheel(0, 300); await p.waitForTimeout(200); console.log('roda biasa    gulir', g0, '→', (await info()).gulir, '| playhead tetap', await p.evaluate(() => __app.T));
  await p.evaluate(() => { const z = document.getElementById('tlbZ'); z.value = Math.log2(.1); z.dispatchEvent(new Event('input')); }); console.log('slider 10%    zoom', (await info()).zoom);
  console.log('errors', errs); await b.close(); })();

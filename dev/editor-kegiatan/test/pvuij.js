// Uji menyeluruh pratinjau: geser sidebar, tarik maksimal, out-of-frame, dan layar penuh
const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2400);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => { const r = document.querySelector('[data-pgr="169"]'); if (r) r.click(); }); await p.waitForTimeout(3500);
  await p.setInputFiles('#inClips', ['test/uji169.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const box = await p.evaluate(() => { const s = document.querySelector('.seg[data-id]'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (box) { await p.mouse.click(box.x, box.y); await p.waitForTimeout(1500); }

  // ukur: apakah pratinjau keluar dari kartu, dan margin kiri/kanan
  const ukur = () => p.evaluate(() => {
    const mon = document.getElementById('mon'), card = document.getElementById('pvCard'), insp = document.getElementById('insp'), bin = document.getElementById('bin'), st = document.getElementById('stage');
    const m = mon.getBoundingClientRect(), c = card.getBoundingClientRect(), i = insp.getBoundingClientRect(), b2 = bin.getBoundingClientRect(), s = st.getBoundingClientRect();
    return {
      mon: [Math.round(m.width), Math.round(m.height)],
      marginKiri: Math.round(m.left - b2.right), marginKanan: Math.round(i.left - m.right),
      diDalamKartu: m.left >= c.left - 2 && m.right <= c.right + 2 && m.top >= c.top - 2 && m.bottom <= c.bottom + 2,
      keluarKartu: { kiri: Math.round(Math.max(0, c.left - m.left)), kanan: Math.round(Math.max(0, m.right - c.right)),
                     atas: Math.round(Math.max(0, c.top - m.top)), bawah: Math.round(Math.max(0, m.bottom - c.bottom)) },
      keluarLayar: m.left < s.left - 2 || m.right > s.right + 2 || m.bottom > s.bottom + 2,
    };
  });

  console.log('=== A. PRATINJAU DI BERBAGAI LEBAR SIDEBAR ===');
  console.log('awal          :', JSON.stringify(await ukur()));

  const geser = async (dx) => {
    const g = await p.evaluate(() => { const x = document.querySelector('#stage .pvdrag-z'); if (!x) return null; const r = x.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (!g) return false;
    await p.mouse.move(g.x, g.y); await p.mouse.down();
    await p.mouse.move(g.x + dx, g.y, { steps: 14 }); await p.mouse.up(); await p.waitForTimeout(800);
    return true;
  };

  if (await geser(250)) { console.log('sidebar MAKS    :', JSON.stringify(await ukur())); }
  if (await geser(-500)) { console.log('sidebar MIN     :', JSON.stringify(await ukur())); }
  if (await geser(120)) { console.log('sidebar sedang  :', JSON.stringify(await ukur())); }

  // B. ukuran jendela berbeda
  console.log('=== B. UKURAN JENDELA BERBEDA ===');
  for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 1280, height: 700 }]) {
    await p.setViewportSize(vp); await p.waitForTimeout(900);
    const u = await ukur();
    console.log(`${vp.width}x${vp.height}`.padEnd(12), JSON.stringify(u));
  }
  await p.setViewportSize({ width: 1600, height: 950 }); await p.waitForTimeout(900);

  // C. layar penuh
  console.log('=== C. LAYAR PENUH ===');
  const fsBtn = await p.evaluate(() => !!document.getElementById('fsBtn'));
  console.log('tombol layar penuh ada:', fsBtn);
  if (fsBtn) {
    await p.evaluate(() => document.getElementById('fsBtn').click());
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const app = document.getElementById('app'), mon = document.getElementById('mon');
      const m = mon.getBoundingClientRect();
      return { kelasFs: app.classList.contains('fs'), mon: [Math.round(m.width), Math.round(m.height)],
        jendela: [innerWidth, innerHeight],
        rasio: +(m.width / m.height).toFixed(2),
        menutupiLayar: m.width >= innerWidth * .9 || m.height >= innerHeight * .9,
        keluarLayar: m.left < -2 || m.top < -2 || m.right > innerWidth + 2 || m.bottom > innerHeight + 2 };
    });
    console.log('setelah klik fsBtn:', JSON.stringify(r));
    await p.screenshot({ path: '/tmp/ek/fs-169.png' });
    // keluar fullscreen
    await p.evaluate(() => { const x = document.getElementById('fsx'); if (x) x.click(); });
    await p.waitForTimeout(1200);
    console.log('keluar fs, kelas fs:', await p.evaluate(() => document.getElementById('app').classList.contains('fs')));
  }

  console.log('errors', errs.slice(0, 3));
  await b.close();
})();

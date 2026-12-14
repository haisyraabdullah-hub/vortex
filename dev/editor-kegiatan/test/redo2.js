// Urung/Ulangi untuk berbagai jenis perubahan
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(3000);
  const uji = async (nama, ubah, baca) => {
    await p.mouse.click(700, 300);
    const a = await p.evaluate(baca); await p.evaluate(ubah); await p.waitForTimeout(900); const b1 = await p.evaluate(baca);
    await p.keyboard.press('Control+z'); await p.waitForTimeout(900); const c = await p.evaluate(baca);
    const red = await p.evaluate(() => !document.getElementById('redoBtn').disabled);
    await p.keyboard.press('Control+y'); await p.waitForTimeout(900); const d = await p.evaluate(baca);
    const ok = JSON.stringify(c) === JSON.stringify(a) && JSON.stringify(d) === JSON.stringify(b1) && JSON.stringify(a) !== JSON.stringify(b1);
    console.log((ok ? 'OK   ' : 'GAGAL') + ' ' + nama.padEnd(26), 'awal', JSON.stringify(a), '→ ubah', JSON.stringify(b1), '→ Ctrl+Z', JSON.stringify(c), '(redo aktif ' + red + ') → Ctrl+Y', JSON.stringify(d));
  };
  await uji('transform skala', () => { const c = __app.clips[0]; c.tf = { sx: 1.5, sy: 1.5, x: 0, y: 0, r: 0 }; draw(); commit(); }, () => (__app.clips[0].tf || {}).sx || 1);
  await uji('motion zoom in', () => { const c = __app.clips[0]; c.mo = { id: 'zoomIn' }; draw(); commit(); }, () => (__app.clips[0].mo || {}).id || '');
  await uji('efek warna', () => { const c = __app.clips[1]; c.fx = 'bw'; draw(); commit(); }, () => __app.clips[1].fx || '');
  await uji('transisi', () => { const c = __app.clips[1]; c.trs = { type: 'dissolve', d: .5 }; buildTimeline(); draw(); commit(); }, () => JSON.stringify(__app.clips[1].trs || null));
  await uji('judul pembuka mati', () => { __app.S.opOn = !__app.S.opOn; draw(); commit(); }, () => __app.S.opOn);
  await uji('hapus klip', () => { __app.clips.splice(2, 1); buildTimeline(); draw(); commit(); }, () => __app.clips.length);
  // fokus tertinggal di slider Transform: Ctrl+Z tetap bekerja
  const seg = await p.evaluate(() => { const r = document.querySelector('.seg[data-id]').getBoundingClientRect(); return { x: r.x + 20, y: r.y + r.height / 2 }; });
  await p.mouse.click(seg.x, seg.y); await p.waitForTimeout(900);
  const ada = await p.evaluate(() => !!document.querySelector('.tfx .tfrange'));
  if (ada) { const sl = await p.evaluate(() => { const r = document.querySelector('.tfx .tfrange').getBoundingClientRect(); return { x: r.x + r.width * .8, y: r.y + r.height / 2 }; });
    const a0 = await p.evaluate(() => JSON.stringify(__app.clips[0].tf || null));
    await p.mouse.click(sl.x, sl.y); await p.waitForTimeout(900);
    const a1 = await p.evaluate(() => JSON.stringify(__app.clips[0].tf || null)), fok = await p.evaluate(() => document.activeElement.className);
    await p.keyboard.press('Control+z'); await p.waitForTimeout(900); const a2 = await p.evaluate(() => JSON.stringify(__app.clips[0].tf || null));
    await p.keyboard.press('Control+y'); await p.waitForTimeout(900); const a3 = await p.evaluate(() => JSON.stringify(__app.clips[0].tf || null));
    console.log((a2 === a0 && a3 === a1 && a0 !== a1 ? 'OK   ' : 'GAGAL') + ' slider Transform (fokus: ' + fok + ')', a0, '→', a1, '→ Ctrl+Z', a2, '→ Ctrl+Y', a3); }
  else console.log('panel Transform tidak tampil');
  // kotak teks: Ctrl+Z bawaan browser, bukan urung Vortex
  console.log('errors', errs); await b.close();
})();

// Transisi: panel selalu di sidebar KIRI (14 Des 2026) + efek bisa DISERET ke sambungan mana pun di timeline
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);

  // 4 klip supaya ada beberapa sambungan
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4', 'test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 4 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  for (let i = 0; i < 4; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(1100); }
  console.log('jumlah sambungan:', await p.evaluate(() => __app.segs.length - 1));

  // 1) klik tombol sambungan di timeline → panel harus di #bin (kiri), bukan #insp
  const jn = await p.evaluate(() => { const j = document.querySelector('.jn[data-jn="2"]'); if (!j) return null; const r = j.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  console.log('tombol sambungan 2:', JSON.stringify(jn));
  if (jn) { await p.mouse.click(jn.x, jn.y); await p.waitForTimeout(1200); }
  const letak = await p.evaluate(() => { const sh = document.getElementById('sheet'); return { induk: sh.parentNode.id, tampil: sh.classList.contains('on'), tool: typeof tool !== 'undefined' ? tool : '?' }; });
  console.log('panel transisi di:', JSON.stringify(letak), '(harus induk=bin)');
  console.log('judul panel:', await p.evaluate(() => { const b = document.querySelector('.trj-title b'); return b ? b.textContent : null; }));

  // 2) kartu transisi bisa diseret
  console.log('kartu bisa diseret:', await p.evaluate(() => [...document.querySelectorAll('.trg [data-tr]')].every(x => x.getAttribute('draggable') === 'true')));

  // 3) SERET "Larut" ke sambungan 1
  const hasil = await p.evaluate(() => {
    const kartu = [...document.querySelectorAll('.trg [data-tr]')].find(x => x.dataset.tr === 'dissolve');
    const target = document.querySelector('.jn[data-jn="1"]');
    if (!kartu || !target) return 'kartu/target tidak ada';
    const dt = new DataTransfer();
    kartu.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
    target.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
    const hover = target.classList.contains('trhover');
    target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    return { hoverSaatSeret: hover };
  });
  console.log('seret Larut → sambungan 1:', JSON.stringify(hasil));
  await p.waitForTimeout(1500);
  const tr = await p.evaluate(() => {
    const sg = __app.segs[1];
    if (!sg || !sg.c) return null;
    const t = (sg.c.trs || {})[sg.j || 0];
    return { tipe: t && t.type, durasi: t && t.d };
  });
  console.log('transisi sambungan 1 di proyek:', JSON.stringify(tr), '(harus dissolve)');

  // 4) seret efek lain (Zoom masuk) ke sambungan yang berbeda
  await p.evaluate(() => {
    const kartu = [...document.querySelectorAll('.trg [data-tr]')].find(x => x.dataset.tr === 'zoom');
    const target = document.querySelector('.jn[data-jn="3"]');
    const dt = new DataTransfer();
    kartu.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
    target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
  });
  await p.waitForTimeout(1500);
  console.log('sambungan 3:', JSON.stringify(await p.evaluate(() => { const sg = __app.segs[3]; if (!sg || !sg.c) return null; const t = (sg.c.trs || {})[sg.j || 0]; return t && t.type; })));
  console.log('sambungan 2 tetap tanpa transisi:', JSON.stringify(await p.evaluate(() => { const sg = __app.segs[2]; if (!sg || !sg.c) return null; const t = (sg.c.trs || {})[sg.j || 0]; return t ? t.type : 'cut'; })));

  await p.screenshot({ path: '/tmp/ek/trans.png' });
  console.log('errors', errs.slice(0, 3)); await b.close();
})();
// (tambahan 14 Des 2026) dijalankan terpisah: test/translft.js

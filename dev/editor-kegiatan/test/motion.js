// Motion (diadopsi dari ccut): panel tampil, 10 efek, pratinjau beranimasi, rumus sesuai ccut
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2400);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => { const r = document.querySelector('[data-pgr="169"]'); if (r) r.click(); }); await p.waitForTimeout(3500);
  await p.setInputFiles('#inClips', ['test/uji169.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1200);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const box = await p.evaluate(() => { const s = document.querySelector('.seg[data-id]'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (box) { await p.mouse.click(box.x, box.y); await p.waitForTimeout(1200); }

  // 1) Motion = MENU SENDIRI di deret ikon (bukan di Properti) + pratinjau kecil beranimasi
  console.log('1. Motion di Properti?', await p.evaluate(() => !!document.querySelector('#inspB .mox')), '(harus false)');
  console.log('   ikon Motion di deret?', await p.evaluate(() => !!document.querySelector('[data-irt="mo"]')));
  await p.evaluate(() => document.querySelector('[data-irt="mo"]').click()); await p.waitForTimeout(1400);
  console.log('   panel Motion terbuka?', await p.evaluate(() => { const sh = document.getElementById('sheet'); return sh.classList.contains('on') && !!sh.querySelector('.mox'); }));
  console.log('   pilihan:', await p.evaluate(() => document.querySelectorAll('.moi').length));
  console.log('   pratinjau kecil beranimasi:', await p.evaluate(async () => { const cv = document.querySelector('.moi canvas');
    const a = cv.toDataURL(); await new Promise(r => setTimeout(r, 220)); return a !== cv.toDataURL(); }));

  // 2) Rumus sesuai ccut (nilai penanda pada awal/tengah/akhir)
  const rumus = await p.evaluate(() => {
    const t = (id, u, D) => { const c = { mo: { id } }; return motionAt(c, u * D, D); };
    const z1 = t('zoomIn', 1, 4), z0 = t('zoomOut', 0, 4), pu = t('pulse', .3, .4);
    const sw = [0, .25, .75, 1].map(u => +t('swing', u, 1.2).r.toFixed(2));
    const pl = t('panLeft', 1, 3), pd = t('panDown', 1, 3);
    return { zoomIn_akhir: +z1.sx.toFixed(2), zoomOut_awal: +z0.sx.toFixed(2), pulse_puncak: +pu.sx.toFixed(2),
      swing_deret: sw, panKiri: Math.round(pl.dx), panBawah: Math.round(pd.dy) };
  });
  console.log('2. rumus:', JSON.stringify(rumus));
  const cek = rumus.zoomIn_akhir === 1.3 && rumus.zoomOut_awal === 1.3 && rumus.pulse_puncak === 1.2
    && rumus.swing_deret[0] === 0 && rumus.swing_deret[1] === 8 && rumus.swing_deret[2] === -8 && rumus.swing_deret[3] === 0;
  console.log('   sesuai ccut?', cek);

  // 3) drawSource menerapkan Motion (diuji langsung, tidak bergantung pada dekode video —
  //    di sandbox videoWidth bisa 0 sehingga yang tergambar hanya thumbnail statis).
  const terapan = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d');
    const src = document.createElement('canvas'); src.width = 1080; src.height = 1920; const s2 = src.getContext('2d');
    s2.fillStyle = '#00f'; s2.fillRect(0, 0, 1080, 1920); s2.fillStyle = '#f00'; s2.fillRect(340, 660, 400, 600);
    const ukur = mo => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
      drawSource(src, 1080, 1920, 1, g, 'none', null, mo);
      const d = g.getImageData(0, 0, 1080, 1920).data; let n = 0;
      for (let i = 0; i < d.length; i += 40) if (d[i] > 200 && d[i + 1] < 80) n++; return n; };
    const tanpa = ukur(null), zoom = ukur({ sx: 1.3, sy: 1.3, dx: 0, dy: 0, r: 0 }), putar = ukur({ sx: 1, sy: 1, dx: 0, dy: 0, r: 20 });
    return { tanpa, zoom, putar, zoomLebihBesar: zoom > tanpa, putarBerubah: putar !== tanpa };
  });
  console.log('3. drawSource + Motion:', JSON.stringify(terapan));
  const cekTerapan = terapan.zoomLebihBesar && terapan.putarBerubah;

  // 4) Kontrol: ganti, durasi, hapus
  await p.evaluate(() => document.querySelector('[data-mo="pulse"]').click()); await p.waitForTimeout(700);
  console.log('4. ganti ke pulse:', JSON.stringify(await p.evaluate(() => __app.clips[0].mo)));
  await p.evaluate(() => { const i = document.querySelector('[data-mod-input]'); i.value = '1.5'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(800);
  console.log('   durasi 1,5:', JSON.stringify(await p.evaluate(() => __app.clips[0].mo)));
  await p.evaluate(() => document.querySelector('[data-mor]').click()); await p.waitForTimeout(700);
  console.log('   setelah hapus:', JSON.stringify(await p.evaluate(() => __app.clips[0].mo || null)));

  console.log('errors', errs.slice(0, 3)); await b.close();
})();

// Selingan narasumber: pola kemunculan (awal-akhir / awal-tengah / dst) + seret footage dari Media
// Catatan: kutipan asli butuh dekode audio (interaksi nyata), jadi di sini klip disiapkan lewat UI
// Media lalu ditandai vo/vr melalui objek klip yang memang diekspos __app.clips.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);

  // 1) UJI selPlan: empat pola pada kutipan 16 dtk
  const pola = await p.evaluate(() => {
    const out = {};
    for (const k of ['awalAkhir', 'awalTengah', 'awalTengahAkhir', 'awalSaja']) {
      const plan = selPlan(16, [], 3, k);
      out[k] = { n: plan.filter(q => q.k === 'n').length, s: plan.filter(q => q.k === 's').length };
    }
    return out;
  });
  console.log('selPlan 16 dtk:', JSON.stringify(pola));

  // 2) Klip lewat UI: impor ke Media lalu klik + (tombol tambah ke timeline)
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  for (let i = 0; i < 3; i++) {
    await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(1200);
  }
  const nKlip = await p.evaluate(() => __app.clips.length);
  console.log('klip di timeline:', nKlip);

  // 3) tandai: klip 0 = narasumber, sisanya selingan; buat kutipan tiruan; buka panel
  const panel = await p.evaluate(() => {
    const cs = __app.clips; if (cs.length < 3) return { err: 'klip kurang' };
    __app.S.vos = [{ id: 901, key: 'k901', name: 'uji.mp4', a: 0, d: 12, t: 0, vol: 1, face: 1 }];
    cs[0].vo = 901; cs[0].vr = 'n'; cs[0].lenX = 4;
    for (let i = 1; i < cs.length; i++) { cs[i].vo = 901; cs[i].vr = 's'; cs[i].lenX = 4; }
    buildTimeline(); selgId = 901; openTool('selg');
    return { ok: true };
  });
  console.log('panel:', JSON.stringify(panel));
  await p.waitForTimeout(1500);
  console.log('tombol pola tampil:', await p.evaluate(() => [...document.querySelectorAll('.selpola button')].map(x => x.textContent)));
  console.log('baris .sell:', await p.evaluate(() => [...document.querySelectorAll('.sell>div')].map(x => ({ seg: x.dataset.seg, slot: x.dataset.slot || null }))));
  await p.screenshot({ path: '/tmp/ek/selgpola.png' });

  // 4) klik pola "Awal & tengah" → npat tersimpan
  await p.evaluate(() => { const b = [...document.querySelectorAll('.selpola button')].find(x => /tengah/i.test(x.textContent) && !/akhir/i.test(x.textContent)); if (b) b.click(); });
  await p.waitForTimeout(2500);
  console.log('npat setelah klik:', await p.evaluate(() => __app.S.vos[0].npat));

  console.log('errors', errs.slice(0, 3)); await b.close();
})();

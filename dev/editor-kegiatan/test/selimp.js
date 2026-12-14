// Footage selingan sekarang LANGSUNG impor dari komputer (tanpa jendela thumbnail)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/wawancara.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 120000 });
  // siapkan kutipan berwajah
  await p.evaluate(() => { ['0','1'].forEach(i => { const b = document.querySelector('.bit[data-bi="'+i+'"] .pl'); if (b) b.click(); }); });
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const cs = __app.clips;
    __app.S.vos = [{ id: 'v900', key: 'k900', name: 'ww', a: 0, d: 12, t: 0, vol: 1, face: 1, npat: 'awalAkhir' }];
    cs[0].vo = 'v900'; cs[0].vr = 'n'; cs[0].lenX = 6;
    if (cs[1]) { cs[1].vo = 'v900'; cs[1].vr = 's'; cs[1].lenX = 6; }
    buildTimeline(); draw();
  });
  await p.waitForTimeout(700);
  const v = await p.evaluate(() => { const e = document.querySelector('.mk.vo'); const r = e.getBoundingClientRect(); return { x: r.x + 60, y: r.y + r.height / 2 }; });
  await p.mouse.click(v.x, v.y); await p.waitForTimeout(800);
  await p.evaluate(() => { const x = document.querySelector('#insp .irail [data-ia="selg"]') || document.querySelector('#ctxbar [data-c="selg"]'); if (x) x.click(); });
  await p.waitForTimeout(1300);
  console.log('panel:', await p.evaluate(() => ({ on: document.getElementById('sheet').classList.contains('on'), judul: document.getElementById('shTitle').textContent })));
  // klik "Ubah/Tambah footage selingan" → harus LANGSUNG membuka pemilih berkas (bukan modal kartu)
  let fileChooser = null;
  p.on('filechooser', fc => { fileChooser = fc; });
  await p.evaluate(() => document.querySelector('[data-a="selAdd"]').click());
  await p.waitForTimeout(1500);
  console.log('modal kartu terbuka?', await p.evaluate(() => document.getElementById('modal').classList.contains('on')), '(harus false)');
  console.log('pemilih berkas terbuka?', !!fileChooser);
  if (fileChooser) {
    await fileChooser.setFiles(['test/land2.mp4']);
    await p.waitForTimeout(4000);
    console.log('sesudah pilih file:', JSON.stringify(await p.evaluate(() => ({
      selingan: [...new Set(__app.clips.filter(c => c.vo && c.vr === 's').map(c => c.name))],
      media: MEDIA.map(m => m.name), baris: [...document.querySelectorAll('#shBody .sell>div')].map(x => x.dataset.seg) }))));
  }
  await p.screenshot({ path: '/tmp/ek/selimp.png' });
  console.log('errors', errs.slice(0,4)); await b.close();
})();

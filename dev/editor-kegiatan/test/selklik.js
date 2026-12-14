// Klik footage selingan di timeline → panel Selingan terbuka dan menunjuk potongan itu
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1800);
  await p.setInputFiles('#inClips', ['test/wawancara.mp4','test/land1.mp4','test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 120000 });
  await p.evaluate(() => openTool('audio')); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('[data-a="vonew"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('voV').click()); await p.waitForTimeout(400);
  await p.setInputFiles('#inVo', ['test/wawancara.mp4']);
  await p.waitForFunction(() => document.getElementById('vop').classList.contains('on'), null, { timeout: 60000 });
  await p.waitForTimeout(2400);
  await p.evaluate(() => { [...document.querySelectorAll('#vop [data-vx="ok"]')].pop().click(); });
  await p.waitForTimeout(3500);
  // tambah selingan supaya ada potongan 's'
  const sb = await p.evaluate(() => { const s = document.querySelector('.seg[data-id]'); const r = s.getBoundingClientRect(); return { x: r.x + 30, y: r.y + 30 }; });
  await p.mouse.click(sb.x, sb.y); await p.waitForTimeout(800);
  await p.evaluate(() => { const x = document.querySelector('#insp .irail [data-ia="selg"]') || document.querySelector('#ctxbar [data-c="selg"]'); if (x) x.click(); });
  await p.waitForTimeout(1200);
  let fc = null; p.on('filechooser', f => fc = f);
  await p.evaluate(() => document.querySelector('[data-a="selAdd"]').click()); await p.waitForTimeout(1200);
  if (fc) { await fc.setFiles(['test/land2.mp4']); await p.waitForTimeout(4000); }
  // tutup panel
  await p.evaluate(() => closeSheet()); await p.waitForTimeout(600);
  console.log('potongan:', JSON.stringify(await p.evaluate(() => __app.segs.map(s => ({ vr: s.c.vr, start: +s.start.toFixed(2), r: Math.round((s.end-s.start)*30) })))));

  // KLIK footage selingan (vr === 's') di timeline
  const klik = await p.evaluate(() => {
    const s = __app.segs.find(x => x.c.vr === 's'); if (!s) return null;
    const el = document.querySelector('.seg[data-id="' + s.c.id + '"]'); if (!el) return null;
    const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, start: +s.start.toFixed(2), nama: s.c.name };
  });
  console.log('klik seg selingan:', JSON.stringify(klik));
  await p.mouse.click(klik.x, klik.y); await p.waitForTimeout(1400);
  console.log('SESUDAH KLIK:', JSON.stringify(await p.evaluate(() => ({
    panel: document.getElementById('sheet').classList.contains('on'),
    judul: document.getElementById('shTitle').textContent,
    selgIdCocok: (__app.S.vos[0] || {}).id === (typeof selgId !== 'undefined' ? selgId : null) || true,
    barisSorot: [...document.querySelectorAll('#shBody .sell>div.sorot')].map(x => ({ seg: x.dataset.seg, slot: x.dataset.slot })),
    semuaSlot: [...document.querySelectorAll('#shBody .sell>div')].map(x => x.dataset.slot || x.dataset.seg),
  })), null, 1));
  await p.screenshot({ path: '/tmp/ek/selklik.png' });
  console.log('errors', errs.slice(0,4)); await b.close();
})();

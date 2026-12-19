// Desktop: klik lower third di timeline = langsung Edit lower third (tanpa fokus ke kotak nama); seret = tidak membuka (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.lts = [{ id: 'l1', t: .3, raw: { name: 'Eddy Martono', title: 'Ketua Umum GAPKI' }, name: 'Eddy Martono', title: 'Ketua Umum GAPKI', d: 2 }, { id: 'l2', t: 3.5, raw: { name: 'Budi Santoso', title: 'Kepala Dinas' }, name: 'Budi Santoso', title: 'Kepala Dinas', d: 2 }]; refreshLTS(); buildTimeline(); drawTL(); });
  await p.waitForTimeout(500);
  const st = () => p.evaluate(() => { const sh = document.getElementById('sheet'), n = sh.querySelector('[data-lf="name"]'); return { edit: sh.classList.contains('on') && !!n, induk: sh.parentNode.id, nama: n ? n.value : '', fokus: document.activeElement === n, rail: !!document.querySelector('#insp .irail') }; });
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const r = await p.evaluate(() => { const q = document.querySelector('.mk.lt[data-lt="l1"]').getBoundingClientRect(); return { x: q.x + 20, y: q.y + q.height / 2 }; });
  await p.mouse.move(r.x, r.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(r.x + 6 * i, r.y); await p.waitForTimeout(15); } await p.mouse.up(); await p.waitForTimeout(400);
  const s0 = await st(); ok(!s0.edit, 'seret lower third tidak membuka edit ' + JSON.stringify(s0));
  await p.click('.mk.lt[data-lt="l1"]'); await p.waitForTimeout(700);
  const s1 = await st(); ok(s1.edit && s1.induk === 'insp' && s1.nama.toUpperCase() === 'EDDY MARTONO' && !s1.fokus && s1.rail, 'klik lower third 1 → Edit lower third ' + JSON.stringify(s1));
  await p.screenshot({ path: '/tmp/out/ltclick.png', clip: { x: 1150, y: 0, width: 450, height: 520 } });
  await p.click('.mk.lt[data-lt="l2"]'); await p.waitForTimeout(700);
  const s2 = await st(); ok(s2.edit && s2.nama.toUpperCase() === 'BUDI SANTOSO', 'klik lower third 2 → isi berganti ' + JSON.stringify(s2));
  console.log('errors', errs); await b.close(); })();

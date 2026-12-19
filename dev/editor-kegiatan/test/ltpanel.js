// Desktop: Edit lower third tab Teks berisi Ukuran/Ukuran jabatan/Bayangan latar langsung, tanpa tombol Hapus & Pengaturan lainnya; tanpa pilihan Logo (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.lts = [{ id: 'l1', t: .3, raw: { name: 'Hanif Faisol Nurofiq', title: 'Wamenko Bidang Pangan' }, name: 'Hanif Faisol Nurofiq', title: 'Wamenko Bidang Pangan', d: 3 }]; refreshLTS(); buildTimeline(); drawTL(); });
  await p.waitForTimeout(500);
  await p.click('.mk.lt[data-lt="l1"]'); await p.waitForTimeout(800);
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const r = await p.evaluate(() => { const sh = document.getElementById('sheet'); return { induk: sh.parentNode.id, sc: !!sh.querySelector('[data-shk="ltSc"]'), jsc: !!sh.querySelector('[data-shk="ltJSc"]'), sh: !!sh.querySelector('[data-shk="shL"]'), del: !!sh.querySelector('[data-a="ltDel"]'), all: !!sh.querySelector('[data-a="ltAll"]'), logo: /Logo/.test(sh.textContent) }; });
  ok(r.induk === 'insp' && r.sc && r.jsc && r.sh && !r.del && !r.all && !r.logo, 'tab Teks berisi pengaturan, tanpa Hapus/Pengaturan lainnya/Logo ' + JSON.stringify(r));
  // geser slider Ukuran → S.ltSc berubah
  await p.evaluate(() => { const i = document.querySelector('#sheet input[type=range][data-shk="ltSc"]') || document.querySelector('#sheet [data-shk="ltSc"] input[type=range]'); i.value = 120; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(300); const v = await p.evaluate(() => __app.S.ltSc); ok(Math.abs(v - 1.2) < .01 || v == 120, 'slider Ukuran mengubah S.ltSc = ' + v);
  await p.screenshot({ path: '/tmp/out/ltpanel.png', clip: { x: 1150, y: 0, width: 450, height: 700 } });
  console.log('errors', errs); await b.close(); })();

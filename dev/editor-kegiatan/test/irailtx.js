// Caption / lower third / judul dipilih → aksinya jadi deret ikon tegak di panel Properti (seperti klip); klik ikon Hapus benar menghapus
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.capItems = [{ id: 'c1', t: 1, text: 'Sebagai upaya mendukung pengembangan perkebunan' }]; __app.S.capOn = true; buildTimeline(); drawTL(); });
  await p.waitForTimeout(600);
  const rail = () => p.evaluate(() => { const r = document.querySelector('#insp .irail'); if (!r) return null; const q = r.getBoundingClientRect(); return { ikon: [...r.querySelectorAll('button')].map(x => x.title), tegak: q.height > q.width, ctxbarTampil: getComputedStyle(document.getElementById('ctxbar')).display !== 'none' }; });
  await p.click('.mk.cap'); await p.waitForTimeout(600);
  const r1 = await rail(); console.log('caption:', JSON.stringify(r1)); await p.screenshot({ path: '/tmp/out/irail_caption.png', clip: { x: 1150, y: 0, width: 450, height: 420 } });
  await p.click('#insp .irail [data-ia="del"]'); await p.waitForTimeout(500);
  const n = await p.evaluate(() => (__app.S.capItems || []).length); console.log(n === 0 ? 'OK' : 'GAGAL', ' ikon Hapus menghapus caption (sisa', n + ')');
  await p.click('.seg >> nth=0'); await p.waitForTimeout(500); console.log('klip  :', JSON.stringify(await rail()));
  console.log(r1 && r1.tegak && r1.ikon.length >= 2 && !r1.ctxbarTampil ? 'OK    caption memakai deret ikon tegak' : 'GAGAL deret ikon caption');
  console.log('errors', errs); await b.close(); })();

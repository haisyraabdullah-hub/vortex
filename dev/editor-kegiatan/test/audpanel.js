// Panel Audio dirapikan (19 Des 2026): kartu lagu, 3 tombol sebaris, volume, kutipan + sakelar; kolom angka mulai/berhenti/BPM dihapus (diatur di timeline)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2000);
  await p.evaluate(() => { __app.music = null; drawTL(); }); await p.waitForTimeout(300);
  await p.click('.aud.empty'); await p.waitForTimeout(500);
  await p.click('#sheet [data-a="maUse"] >> nth=1'); await p.waitForFunction(() => __app.music && __app.music.beat, null, { timeout: 30000 }); await p.waitForTimeout(800);
  await p.click('.aud:not(.empty)', { position: { x: 30, y: 10 } }); await p.waitForTimeout(500);
  await p.evaluate(() => openTool('audio')); await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const sh = document.getElementById('sheet'); const g = sh.querySelector('.amu-grid'); const bt = [...sh.querySelectorAll('.amu-btns .btn')].map(x => { const q = x.getBoundingClientRect(); return [x.textContent, Math.round(q.top), Math.round(q.width)]; });
    return { tool: sh.querySelector('.amu') ? 'audio' : (document.getElementById('shTitle') || {}).textContent, angka: sh.querySelectorAll('input[type=number]').length, tombol: bt, induk: sh.parentNode.id }; });
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  ok(r.tool === 'audio' && r.angka === 0 && r.tombol.length === 3 && new Set(r.tombol.map(t => t[1])).size === 1, 'panel Audio rapi ' + JSON.stringify(r));
  await p.evaluate(() => { const i = document.querySelector('#sheet [data-s="musVol"]'); i.value = .8; i.dispatchEvent(new Event('input', { bubbles: true })); });
  ok(Math.abs(await p.evaluate(() => __app.S.musVol) - .8) < .01 && await p.evaluate(() => document.querySelector('#sheet .amu-vol b').textContent) === '80%', 'slider volume tetap jalan');
  const box = await p.evaluate(() => { const q = document.getElementById('insp').getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: Math.min(q.height, 700) }; });
  await p.screenshot({ path: '/tmp/out/audpanel.png', clip: box });
  console.log('errors', errs); await b.close(); })();

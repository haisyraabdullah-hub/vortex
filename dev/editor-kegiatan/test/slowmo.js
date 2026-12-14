// Slow motion (Motion → Slow motion): pratinjau & export memutar footage lebih lambat.
// test/slowsrc.mp4 = kotak putih bergerak 120 px/dtk (diukur dengan test/barx.py).
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/TUNNEL|404|AudioContext/.test(m.text())) errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.setInputFiles('#inClips', ['test/slowsrc.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3000);
  const seg = await p.evaluate(() => { const r = document.querySelector('.seg[data-id]').getBoundingClientRect(); return { x: r.x + 40, y: r.y + r.height / 2 }; });
  await p.mouse.click(seg.x, seg.y); await p.waitForTimeout(800);
  await p.click('#tools [data-tool="mo"]'); await p.waitForTimeout(1000);
  console.log('item Motion:', await p.evaluate(() => [...document.querySelectorAll('.moi span')].map(x => x.textContent).join(', ')));
  await p.click('.moi[data-mo="slow"]'); await p.waitForTimeout(800);
  const st = await p.evaluate(() => { const c = __app.clips[0]; const k = __app.segs.findIndex(s => s.c === c), sg = __app.segs[k];
    return { mo: c.mo, slider: !!document.querySelector('[data-mosp]'), label: (document.querySelector('[data-mosp-lbl]') || {}).textContent, aktif: !!document.querySelector('.moi.on[data-mo="slow"]'),
      seg: [+sg.start.toFixed(2), +sg.end.toFixed(2), +sg.inp.toFixed(2)], src1: +srcTime(k, sg.start + 1).toFixed(3) - +sg.inp.toFixed(3) }; });
  console.log('setelah pilih Slow motion:', JSON.stringify(st), '(src1 harus 0,5)');
  await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/slowmo-panel.png' }); console.log('label lebar', await p.evaluate(() => { const s = document.querySelector('.moi[data-mo="slow"] span'); return [s.scrollWidth, s.clientWidth]; }));
  // pratinjau: pemutar berjalan pada 0,5×
  await p.evaluate(() => { __app.setT(0); document.getElementById('playBtn').click(); }); await p.waitForTimeout(1500);
  console.log('playbackRate pemutar saat diputar:', await p.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).map(v => v.playbackRate)));
  await p.evaluate(() => document.getElementById('playBtn').click()); await p.waitForTimeout(300);
  // kecepatan 25% lewat slider
  await p.evaluate(() => { const s = document.querySelector('[data-mosp]'); s.value = 25; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(500);
  console.log('kecepatan 25%:', JSON.stringify(await p.evaluate(() => __app.clips[0].mo)));
  await p.evaluate(() => { const s = document.querySelector('[data-mosp]'); s.value = 50; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(500);
  const segs = await p.evaluate(() => __app.segs.filter(s => s.c && s.c.type === 'video').map(s => [+s.start.toFixed(2), +s.end.toFixed(2), +s.inp.toFixed(2)]));
  console.log('potongan [mulai, akhir, inp]:', JSON.stringify(segs));
  await p.click('#expBtn'); await p.click('#mGo');
  await p.waitForSelector('#mSave, #mOld', { timeout: 300000 });
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync('test/slowmo.mp4', Buffer.from(b64, 'base64'));
  const s0 = segs[0], ts = [s0[0] + .3, s0[0] + .8, s0[0] + 1.3].map(x => x.toFixed(2)).join(',');
  console.log('posisi kotak di export (px) pada', ts, ':', execSync(`python3 test/barx.py test/slowmo.mp4 940 ${ts}`).toString().trim(), '→ slow 50%: naik ±30 px per 0,5 dtk (normal 60 px)');
  console.log('errors', errs); await b.close();
})();

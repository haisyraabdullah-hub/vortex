// Kolase dari 2 video .MOV bergerak: hasil MP4 kolase harus bergerak (frame 1 dtk ≠ frame 4 dtk)
const { chromium } = require('playwright'); const fs = require('fs'); const MODE = process.argv[2] || '';   // '' = normal, fb = tanpa decoder, stall = tanpa decoder + pemutar tidak maju
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = [], logs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /kolase/.test(m.text())) logs.push(m.text()); });
  if (MODE) await p.addInitScript(m => { window.VideoDecoder = undefined; if (m === 'stall') HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; }, MODE);
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(1500); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  await p.click('#railL [data-tool="col"]'); await p.waitForTimeout(500);
  await p.click('#kop [data-kslot="0"]'); await p.setInputFiles('#inCol', ['test/still1.mov', 'test/still2.mov']); await p.waitForTimeout(3000);
  const t0 = Date.now(); await p.click('#kop .go'); await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 280000 }); console.log('susun', ((Date.now() - t0) / 1000).toFixed(1), 'dtk'); await p.waitForTimeout(3000);
  const b64 = await p.evaluate(async () => { const c = __app.segs.find(s => s.c && s.c.col).c; const f = c.file; const buf = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192)); return { b: btoa(s), thumb: c.thumb ? c.thumb.length : 0 }; });
  console.log('putar di <video>', await p.evaluate(async () => { const c = __app.segs.find(s => s.c && s.c.col).c, v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(c.file); await new Promise(r => v.onloadeddata = r);
    const shot = async t => { await new Promise(r => { v.onseeked = r; v.currentTime = t; }); const k = document.createElement('canvas'); k.width = 54; k.height = 96; const x = k.getContext('2d'); x.drawImage(v, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s; };
    const a = await shot(.5), b = await shot(3); return { beda: a !== b, a, b }; }));
  fs.writeFileSync('/tmp/ek/colout' + MODE + '.mp4', Buffer.from(b64.b, 'base64')); console.log('thumb len', b64.thumb);
  await p.waitForTimeout(2000); console.log('modal', await p.evaluate(() => { const m = document.querySelector('.modal.on h3'); return m ? m.textContent : 'tidak ada'; })); await p.screenshot({ path: '/tmp/ek/coldiag.png' });
  console.log('log', logs.slice(-1)); console.log('errors', errs); await b.close(); })();

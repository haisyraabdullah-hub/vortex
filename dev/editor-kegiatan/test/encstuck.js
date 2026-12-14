const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/TUNNEL|404|AudioContext/.test(m.text())) errs.push(m.text()); });
  await p.addInitScript(() => { const O = window.VideoEncoder; let made = 0; window.VideoEncoder = class extends O { constructor(a) { super(a); this._k = made++; this._n = 0; } encode(f, o) { this._n++; return super.encode(f, o); } get encodeQueueSize() { return this._k === 0 && this._n > 60 ? 99 : super.encodeQueueSize; } }; window.VideoEncoder.isConfigSupported = O.isConfigSupported.bind(O); });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500); await p.evaluate(() => { __app.S.decTest = false; window.__decUsed = 0; });
  await p.setInputFiles('#inClips', ['test/f60/v1.mp4','test/f60/v2.mp4','test/f60/v3.mp4']); await p.waitForTimeout(2500);
  console.log('demux:', JSON.stringify(await p.evaluate(async () => { const out = []; for (const c of __app.clips) { const d = await __app.mp4Demux(c.file); out.push([c.name, d.codec, d.cw, d.ch, d.rot, d.samples.length, d.samples.filter(x => x.key).length, +d.samples[d.samples.length-1].t.toFixed(2), +c.dur.toFixed(2)]); } return out; })));
  console.log('fast supported:', await p.evaluate(() => typeof VideoEncoder !== 'undefined'), 'TOTAL', (await p.evaluate(() => __app.TOTAL)).toFixed(2));
  const t0 = Date.now(); await p.click('#expBtn'); await p.click('#mGo');
  await p.waitForSelector('#mSave, #mOld', { timeout: 300000 });
  console.log('render took', ((Date.now() - t0) / 1000).toFixed(1), 's;', await p.textContent('#mBody p'));
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync('test/f60stuck.mp4', Buffer.from(b64, 'base64'));
  console.log('errors', errs); await b.close();
})();

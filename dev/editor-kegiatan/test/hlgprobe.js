const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage(); p.on('console', m => console.log('c:', m.text()));
  await p.goto('http://127.0.0.1:8765/test/blank.html').catch(() => {}); await p.goto('http://127.0.0.1:8765/');
  const r = await p.evaluate(async () => {
    const out = {}; const v = document.createElement('video'); v.muted = true; v.src = '/test/hlg.webm'; document.body.append(v);
    await new Promise(r => v.onloadeddata = r); v.currentTime = 1.2; await new Promise(r => v.onseeked = r); await new Promise(r => setTimeout(r, 300));
    const W = v.videoWidth, H = v.videoHeight; out.wh = [W, H];
    const c1 = document.createElement('canvas'); c1.width = W; c1.height = H; const g1 = c1.getContext('2d'); g1.drawImage(v, 0, 0);
    const d1 = g1.getImageData(0, 0, W, H).data; let s = 0, cl = 0; for (let i = 0; i < d1.length; i += 4) { const y = (d1[i] + d1[i + 1] + d1[i + 2]) / 3; s += y; if (d1[i] > 250 && d1[i + 1] > 250 && d1[i + 2] > 250) cl++; } out.srgb = { mean: s / (W * H), clipped: cl / (W * H) };
    try { const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const g2 = c2.getContext('2d', { colorType: 'float16' }); out.f16attr = g2.getContextAttributes && JSON.stringify(g2.getContextAttributes()); g2.drawImage(v, 0, 0);
      const d2 = g2.getImageData(0, 0, W, H, { pixelFormat: 'rgba-float16' }); out.f16fmt = d2.pixelFormat || d2.storageFormat || (d2.data && d2.data.constructor.name); let mx = 0; for (let i = 0; i < d2.data.length; i += 4) mx = Math.max(mx, d2.data[i]); out.f16max = mx; } catch (e) { out.f16err = e.message; }
    try { const vf = new VideoFrame(v); out.vfFmt = vf.format; out.vfCs = JSON.stringify(vf.colorSpace); vf.close(); } catch (e) { out.vfErr = e.message; }
    return out;
  });
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();

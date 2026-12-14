// Pratinjau di dalam kartu, di atas kontrol putar, sela kiri = kanan (desktop & tablet, 9:16 & 16:9)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [w, h] of [[1366, 768], [1920, 1080], [1280, 800]]) for (const r of ['916', '169']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    await p.addInitScript(r => { try { const k = 'editor-kegiatan-v1', S = JSON.parse(localStorage.getItem(k) || '{}'); S.ratio = r; localStorage.setItem(k, JSON.stringify(S)); } catch (e) {} }, r);
    await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
    const m = await p.evaluate(() => { const g = s => document.querySelector(s).getBoundingClientRect(); const mon = g('#mon'), pv = g('#pvCard'), ct = g('.stage > .ctrl'), bin = g('#bin'), ins = g('#insp');
      return { r169: document.body.classList.contains('r169'), dalam: mon.top >= pv.top && mon.bottom <= pv.bottom && mon.left >= pv.left && mon.right <= pv.right, jarakKontrol: Math.round(ct.top - mon.bottom), selaKiri: Math.round(pv.left - bin.right), selaKanan: Math.round(ins.left - pv.right), mon: [Math.round(mon.width), Math.round(mon.height)] }; });
    console.log(w + 'x' + h, r, JSON.stringify(m)); await ctx.close();
  }
  await b.close();
})();

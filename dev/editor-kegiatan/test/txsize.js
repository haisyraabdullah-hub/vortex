// Ukuran caption (S.capSc) & lower third (S.ltSc): area teks terang di kanvas membesar; slider ada di menu; ltBox ikut skala.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.bit [data-ba="add"]').click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { const S = __app.S; S.opOn = false; S.capOn = true; });
  const setItem = w => p.evaluate(w => { const S = __app.S; S.capItems = w === 'c' ? [{ id: 'c1', raw: 'Caption uji ukuran teks', text: 'Caption uji ukuran teks', t: .6, d: 2.4 }] : []; S.lts = w === 'l' ? [{ id: 'l1', raw: { name: 'Budi Santoso', title: 'Kepala Dinas' }, name: 'Budi Santoso', title: 'Kepala Dinas', t: .5, d: 5 }] : []; refreshCaps(); __app.refreshLTS(); }, w);
  // lebar area putih (teks) di kanvas
  const wid = (k, v, t) => p.evaluate(([k, v, t]) => { __app.S[k] = v; __app.tcacheReset(); __app.setT(t); const c = document.getElementById('cv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = Math.round(c.height * .55); y < c.height * .92; y += 2) for (let X = 0; X < c.width; X += 2) { const i = (y * c.width + X) * 4; if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    return [x1 - x0, y1 - y0]; }, [k, v, t]);
  for (const [k, n, t, w, vs] of [['capSc', 'caption', 1.8, 'c', [70, 100, 150]], ['ltSc', 'lower third', 3, 'l', [60, 100, 140]]]) {
    await setItem(w); const r = []; for (const v of vs) { await p.waitForTimeout(300); r.push(await wid(k, v, t)); }
    console.log(n.padEnd(12), vs.join('/') + '% → tinggi teks', r.map(q => q[1]).join(' / '), r[0][1] < r[1][1] && r[1][1] < r[2][1] ? 'OK' : 'GAGAL');
    if (k === 'ltSc') console.log('ltBox 140%:', JSON.stringify(await p.evaluate(() => { const L = __app.S.lts[0]; return [100, 140].map(v => { __app.S.ltSc = v; const bx = ltBox(L); return Math.round(bx.w); }); })));
    await p.evaluate(k => { __app.S[k] = 100; }, k);
  }
  await setItem('c');
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'cap').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-a="txAdd"][data-k="cap"]').click()); await p.waitForTimeout(600);
  await p.evaluate(() => { const r = document.querySelector('[data-shk="capSc"]'); r.value = 130; r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(500);
  console.log('slider caption ada:', await p.evaluate(() => !!document.querySelector('[data-shk="capSc"]')), '→ S.capSc', await p.evaluate(() => __app.S.capSc));
  await p.screenshot({ path: '/tmp/txsize_cap.png' });
  await setItem('l'); await p.evaluate(() => __app.openTool('lt')); await p.waitForTimeout(500);
  console.log('slider lower third ada:', await p.evaluate(() => !!document.querySelector('[data-shk="ltSc"]')));
  await p.evaluate(() => { __app.S.ltSc = 130; __app.setT(3); }); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/txsize_lt.png' });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

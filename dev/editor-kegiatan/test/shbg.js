// Slider "Bayangan latar" untuk judul (shJ), caption (shC), lower third (shL): 0% lebih terang, 200% lebih gelap; slider ada di tiap menu
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.bit [data-ba="add"]').click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { const S = __app.S; S.opOn = true; Object.assign(S, __app.parseTitle('Kadis membuka, Rapat Kerja Cabang GAPKI Kalimantan Selatan')); });
  const setItem = w => p.evaluate(w => { const S = __app.S; S.capItems = w === 'c' ? [{ id: 'c1', raw: 'Caption uji bayangan latar', text: 'Caption uji bayangan latar', t: .6, d: 2.4 }] : []; S.lts = w === 'l' ? [{ id: 'l1', raw: { name: 'Budi Santoso', title: 'Kepala Dinas' }, name: 'Budi Santoso', title: 'Kepala Dinas', t: .6, d: 3 }] : []; if (w) S.opOn = false; refreshCaps(); __app.refreshLTS(); }, w);
  const lum = (k, v, t, box) => p.evaluate(([k, v, t, box]) => { __app.S[k] = v; __app.tcacheReset(); __app.setT(t); const c = document.getElementById('cv'), x = c.getContext('2d'), sx = c.width / 1080, sy = c.height / 1920; const d = x.getImageData(box[0] * sx, box[1] * sy, box[2] * sx, box[3] * sy).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return +(s / (d.length / 4) / 3).toFixed(1); }, [k, v, t, box]);
  for (const [k, n, t, box, w] of [['shJ', 'judul', 2.6, [0, 900, 1080, 900], ''], ['shC', 'caption', 1.8, [0, 1350, 1080, 400], 'c'], ['shL', 'lower third', 2.2, [0, 1250, 1080, 400], 'l']]) {
    await setItem(w);
    const r = []; for (const v of [0, 100, 200]) { await p.waitForTimeout(300); r.push(await lum(k, v, t, box)); }
    console.log(n.padEnd(12), 'terang 0% / 100% / 200%:', r.join(' / '), r[0] > r[1] && r[1] > r[2] ? 'OK' : 'GAGAL');
    await p.evaluate(k => { __app.S[k] = 100; }, k);
  }
  // slider di menu
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'cap').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-a="txAdd"][data-k="cap"]').click()); await p.waitForTimeout(600);
  const capS = await p.evaluate(() => !!document.querySelector('[data-shk="shC"]'));
  await p.evaluate(() => { const r = document.querySelector('[data-shk="shC"]'); r.value = 40; r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(300);
  const capV = await p.evaluate(() => __app.S.shC);
  const biu = await p.evaluate(() => { document.querySelector('[data-a="capSub"][data-v="gaya"]')?.click(); return null; }); await p.waitForTimeout(300);
  const bh = await p.evaluate(() => { const x = document.querySelector('.cbiu button'); return x ? Math.round(x.getBoundingClientRect().height) : null; });
  await p.screenshot({ path: '/tmp/ek/shbg_cap.png' });
  await p.evaluate(() => __app.openTool('lt')); await p.waitForTimeout(500);
  const ltS = await p.evaluate(() => !!document.querySelector('[data-shk="shL"]'));
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'judul').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-a="txAdd"][data-k="judul"]').click()); await p.waitForTimeout(600);
  const jS = await p.evaluate(() => !!document.querySelector('[data-shk="shJ"]'));
  await p.screenshot({ path: '/tmp/ek/shbg_judul.png' });
  await setItem('c'); console.log('slider caption', capS, '→ S.shC', capV, '| slider lower third', ltS, '| slider judul', jS, '| tinggi tombol B/I/U', bh);
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

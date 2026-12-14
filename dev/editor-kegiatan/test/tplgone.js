// Desktop: ikon Template disembunyikan; Tema warna pindah ke menu Teks › tab Warna
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  const ikon = await p.evaluate(() => [...document.querySelectorAll('#tools [data-tool]')].filter(x => x.offsetParent).map(x => x.dataset.tool));
  console.log('ikon kiri tampil:', ikon.join(','), '| Template tampil:', ikon.includes('tpl'), '(harus false)');
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(600);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].map(x => x.textContent));
  console.log('tab Teks:', tabs.join(' · '));
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'warna').click()); await p.waitForTimeout(500);
  const pr = await p.evaluate(() => [...document.querySelectorAll('[data-a="cPreset"]')].map(x => x.dataset.v));
  console.log('preset warna:', pr.length, pr.join(','));
  const before = await p.evaluate(() => JSON.stringify([__app.S.acc, __app.S.ftLine]));
  await p.evaluate(v => document.querySelector(`[data-a="cPreset"][data-v="${v}"]`).click(), pr[pr.length - 1]); await p.waitForTimeout(600);
  const after = await p.evaluate(() => JSON.stringify([__app.S.acc, __app.S.ftLine]));
  const st = await p.evaluate(() => ({ masihWarna: !!document.querySelector('[data-a="txTab"].on[data-v="warna"]'), on: document.querySelector('[data-a="cPreset"].on')?.dataset.v }));
  console.log('warna sebelum', before, 'sesudah', after, 'berubah:', before !== after, '| tab tetap Warna:', st.masihWarna, 'terpilih:', st.on);
  await p.screenshot({ path: '/tmp/ek/tplgone.png' });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

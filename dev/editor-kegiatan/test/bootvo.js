// Buka aplikasi desktop dengan S berisi kutipan & audio ekstrak (pernah: "Cannot access 'VOB' before initialization" → beranda gagal)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 988 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', 1); localStorage.setItem('editor-kegiatan-v1', JSON.stringify({ vos: [{ id: 'v1', key: 'k1', name: 'wawancara', t: 2, a: 0, d: 6, face: 1 }, { id: 'x1', ext: 1, key: 'k2', name: 'audio', t: 1, a: 0, d: 3 }], capItems: [{ id: 'c1', t: 3, text: 'Halo' }] })); } });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(3500);
  console.log('beranda', await p.evaluate(() => ({ cls: document.getElementById('home').className, kids: document.getElementById('home').children.length, bootErr: window.__bootErr })));
  await p.reload(); await p.waitForTimeout(3000);
  console.log('muat ulang', await p.evaluate(() => ({ cls: document.getElementById('home').className, kids: document.getElementById('home').children.length, bootErr: window.__bootErr })));
  console.log('errors', errs); await b.close(); })();

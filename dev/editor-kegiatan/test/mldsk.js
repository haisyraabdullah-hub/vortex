// Pustaka musik desktop di panel kiri seperti CapCut: kategori, cari, putar, tambah.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.click('#railL [data-tool="audio"]'); await p.waitForTimeout(400); await p.waitForTimeout(600);
  console.log('di panel kiri', await p.evaluate(() => document.getElementById('bin').contains(document.getElementById('mlp')) && document.getElementById('mlp').classList.contains('on')));
  console.log('item', await p.$$eval('#mlp .it b', l => l.map(x => x.textContent).join(', ')));
  await p.click('#mlp [data-mlcat="semangat"]'); await p.waitForTimeout(200);
  console.log('semangat', await p.$$eval('#mlp .it b', l => l.map(x => x.textContent).join(', ')));
  await p.click('#mlp [data-mlpv="victory"]'); await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/ek/mldsk.png' });
  await p.fill('#mlp [data-mlq]', 'heroic'); await p.waitForTimeout(200);
  console.log('cari heroic', await p.$$eval('#mlp .it b', l => l.map(x => x.textContent).join(', ')));
  await p.click('#mlp [data-mluse="heroicv"]'); await p.waitForFunction(() => document.querySelector('.ta').innerText.includes('Heroic Victory'), null, { timeout: 30000 }).catch(() => {});
  console.log('dipakai', await p.evaluate(() => document.querySelector('.ta').innerText.trim().slice(0, 40)), 'panel tutup', await p.evaluate(() => !document.getElementById('mlp').classList.contains('on')));
  console.log('errors', errs); await b.close();
})();

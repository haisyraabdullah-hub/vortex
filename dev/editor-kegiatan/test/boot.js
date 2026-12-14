const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport:{width:412,height:892} }); const pg = await ctx.newPage(); const errs=[]; pg.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack||'').split('\n')[1])); pg.on('console', m => { if (m.type()==='error') errs.push('console: ' + m.text()); });
await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(2500);
console.log('home on (fresh)', await pg.evaluate(() => document.getElementById('home').classList.contains('on')), errs);
// simulate state from a used app: project with captions, lts, image title, vos, then reload
await pg.evaluate(() => { const A = __app; A.S.capOn = true; A.S.capItems = [{ id: 'c1', t: 1.5, text: 'DISBUNNAK KALSEL BERSAMA TP PKK' }]; A.S.lts = [{ id: 'l1', raw: { name: 'drh. Suparmi', title: 'Kadis' }, t: 5, d: 4 }]; A.S.opStyle = 'pjEdk'; A.S.opFull = 'Cegah Stunting Sejak Dini, Disbunnak Kalsel Kampanyekan Makan Telur dan Minum Susu'; A.S.vos = [{ id: 'v1', key: 'nokey', name: 'x', a: 0, d: 5, t: 2, vol: 1, lvl: .2 }]; A.S.opImgKey = 'missing'; A.S.opImgOn = true; localStorage.setItem('editor-kegiatan-v1', JSON.stringify(A.S)); });
await pg.reload(); await pg.waitForTimeout(3000);
console.log('home on (reload)', await pg.evaluate(() => document.getElementById('home').classList.contains('on')), errs);
await pg.screenshot({path:'test/boot.png'}); await b.close(); })();

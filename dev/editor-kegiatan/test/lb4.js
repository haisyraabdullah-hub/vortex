const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  const st = () => p.evaluate(() => ({ on: [...document.querySelectorAll('#railL .on')].map(e => e.title || e.id), lab: document.querySelector('#side .sdt [data-sdt="m"]').textContent, mlp: document.getElementById('mlp').classList.contains('on'), sheet: document.getElementById('sheet').classList.contains('on') }));
  await p.click('#railL [data-tool="audio"]'); await p.waitForTimeout(1200); console.log('audio', JSON.stringify(await st()));
  await p.click('#railL [data-tool="trans"]'); await p.waitForTimeout(1200); console.log('trans', JSON.stringify(await st()));
  await p.click('#railL #binTab'); await p.waitForTimeout(1200); console.log('media', JSON.stringify(await st()));
  await p.click('#fsBtn'); await p.waitForTimeout(800); await p.click('#fsQuit').catch(e => console.log('noquit')); await p.waitForTimeout(800);
  console.log('sesudah fs', await p.evaluate(() => { const r = document.getElementById('mon').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width), Math.round(r.height), document.getElementById('app').classList.contains('fs')]; }));
  await b.close();
})();

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const seen = []; await p.exposeFunction('lapor', t => seen.push(t));
  await p.evaluate(() => { const b = document.getElementById('binSt'); new MutationObserver(() => { if (b.classList.contains('on')) lapor(b.querySelector('b').textContent + ' ' + b.querySelector('em').textContent); }).observe(b, { subtree: true, childList: true, characterData: true, attributes: true }); });
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4', 'test/ord/video_4.mp4', 'test/ord/short_1s.mp4']);
  let shot = false;
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(150); if (!shot && seen.some(t => /thumbnail [23]/.test(t))) { await p.screenshot({ path: '/tmp/ek/binstat.png' }); shot = true; } if (seen.some(t => /Selesai/.test(t))) break; }
  console.log([...new Set(seen)].join(' | '));
  ok('status memeriksa video tampil', seen.some(t => /Memeriksa video/.test(t)));
  ok('status thumbnail tampil', seen.some(t => /Membuat thumbnail \d dari 5/.test(t)));
  ok('selesai', seen.some(t => /Selesai · 5 footage/.test(t)));
  await p.waitForTimeout(2500);
  ok('status hilang sesudahnya', await p.evaluate(() => !document.getElementById('binSt').classList.contains('on')));
  ok('tidak ada kartu berputar tersisa', await p.evaluate(() => !document.querySelector('.bit .im.wait')));
  console.log('errors', errs); await b.close();
})();

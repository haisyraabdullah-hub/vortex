const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/rot.mp4']); await p.waitForTimeout(3000);
  const ok = (n, v) => console.log((v ? 'OK  ' : 'GAGAL ') + n);
  const c0 = await p.evaluate(() => __app.clips.length);
  await p.click('.bit[data-bi="1"] .im', { position: { x: 30, y: 40 } }); await p.waitForTimeout(1500);
  const st = await p.evaluate(() => { const o = document.getElementById('srcPv'), v = o && o.querySelector('video'); return { on: o && o.classList.contains('on'), t: v && v.currentTime, paused: v && v.paused, w: v && v.videoWidth, clips: __app.clips.length, pv: document.querySelectorAll('.bit.pv').length }; });
  ok('klik kartu membuka pratinjau', st.on); ok('video diputar (t=' + (st.t||0).toFixed(2) + ')', st.t > .3 && !st.paused); ok('belum masuk timeline', st.clips === c0); ok('kartu disorot', st.pv === 1);
  await p.screenshot({ path: '/tmp/ek/srcpv1.png' });
  await p.keyboard.press('Space'); await p.waitForTimeout(300); ok('Spasi menjeda video media', await p.evaluate(() => document.querySelector('#srcPv video').paused && !__app.playing));
  const r = await p.$('#srcPv input[type=range]'); const bb = await r.boundingBox(); await p.mouse.click(bb.x + bb.width * .8, bb.y + bb.height / 2); await p.waitForTimeout(500);
  ok('geser posisi', await p.evaluate(() => document.querySelector('#srcPv video').currentTime > 2));
  const iRot = await p.evaluate(() => [...document.querySelectorAll('#binG .bit span')].findIndex(e => e.textContent.includes('rot')));   // Media urut nama (22 Des 2026): rot.mp4 tidak lagi kartu ke-3
  await p.click(`.bit[data-bi="${iRot}"] .im`, { position: { x: 30, y: 40 } }); await p.waitForTimeout(800);
  ok('klik kartu lain ganti isi', await p.evaluate(() => window.__srcPv.m && window.__srcPv.m.name.includes('rot')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Esc menutup', await p.evaluate(() => !document.getElementById('srcPv').classList.contains('on')));
  await p.click('.bit[data-bi="0"] .im', { position: { x: 30, y: 40 } }); await p.waitForTimeout(600);
  await p.click('#srcPv [data-sp="add"]'); await p.waitForTimeout(2500);
  ok('Tambahkan masuk timeline & tutup', await p.evaluate(n => __app.clips.length === n + 1 && !document.getElementById('srcPv').classList.contains('on'), c0));
  await p.click('.bit[data-bi="1"] .im', { position: { x: 30, y: 40 } }); await p.waitForTimeout(500);
  const tb = await (await p.$('#tlw')).boundingBox(); await p.mouse.click(tb.x + 300, tb.y + 60); await p.waitForTimeout(300);
  ok('klik timeline menutup', await p.evaluate(() => !document.getElementById('srcPv').classList.contains('on')));
  console.log('errors', errs); await b.close();
})();

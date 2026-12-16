// HP: menu Template hilang, Teks = panel template (Judul/Caption/Lower third/Warna) dengan kartu persegi
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(4000);
  ok('body.mob', await p.evaluate(() => document.body.classList.contains('mob')));
  ok('menu Template tidak tampil', await p.evaluate(() => { const e = document.querySelector('#tools [data-tool="tpl"]'); return !e || getComputedStyle(e).display === 'none'; }));
  await p.tap('#tools [data-tool="text"]'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('#sheet [data-a="txTab"]')].map(x => x.textContent), sq: [...document.querySelectorAll('#sheet canvas.sq')].map(c => { const r = c.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); }), none: !!document.querySelector('#sheet [data-a="tplNone"]') }));
  console.log(JSON.stringify(r));
  ok('panel Teks bertab 4', r.tabs.join() === 'Judul,Caption,Lower third,Warna');
  ok('kartu judul persegi', r.sq.length >= 8 && r.sq.every(x => { const [w, h] = x.split('x').map(Number); return w > 60 && Math.abs(w - h) <= 1; }));
  ok('kartu Tanpa judul ada', r.none);
  await p.screenshot({ path: '/tmp/ek/hp_judul.png' });
  await p.tap('#sheet [data-a="txTab"][data-v="cap"]'); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/ek/hp_cap.png' });
  await p.tap('#sheet .tplus[data-k="cap"]'); await p.waitForTimeout(1200);
  ok('+ caption membuka Tambah caption', await p.evaluate(() => /caption/i.test(document.querySelector('#sheet').textContent) && document.querySelector('#sheet textarea, #sheet input[type=text]') != null));
  await p.screenshot({ path: '/tmp/ek/hp_capadd.png' });
  console.log('errors', errs); await b.close();
})();

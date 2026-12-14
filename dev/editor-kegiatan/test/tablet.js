// Galaxy Tab A11+ (1280x800 CSS px, Android, sentuh): tata letak laptop (body.dsk.tab), bukan HP; HP tetap tata letak HP
const { chromium, devices } = require('playwright');
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-X230) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, screen: { width: 1280, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5, userAgent: UA });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  const home = await p.evaluate(() => ({ body: document.body.className, homePg: document.getElementById('home').classList.contains('pg') }));
  console.log('beranda:', JSON.stringify(home), '(harus tab, tanpa mob, pg true)');
  await p.screenshot({ path: '/tmp/ek/tab_home.png' });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.setInputFiles('#inClips', ['test/long.mp4', 'test/land1.mp4']); await p.waitForTimeout(1500);
  for (let i = 0; i < 2; i++) { await p.tap(`.bit:nth-child(${i + 1}) [data-ba="add"]`).catch(() => p.evaluate(i => document.querySelectorAll('.bit [data-ba="add"]')[i].click(), i)); await p.waitForTimeout(1500); }
  await p.waitForTimeout(3000);
  const st = await p.evaluate(() => ({ body: document.body.className, clips: __app.clips.length, bin: !!document.getElementById('bin') && getComputedStyle(document.getElementById('bin')).display !== 'none', insp: !!document.getElementById('insp') && getComputedStyle(document.getElementById('insp')).display !== 'none', proxy: __app.S.proxy }));
  console.log('editor:', JSON.stringify(st));
  // ketuk klip = pilih
  const seg = await p.$('#tv .seg:not(.ou)'); const bx = await seg.boundingBox(); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForTimeout(600);
  console.log('ketuk klip → terpilih:', await p.evaluate(() => !!document.querySelector('#tv .seg.sel')));
  // seret penggaris dengan jari = pindah playhead
  const r = await (await p.$('#ruler')).boundingBox(); const T0 = await p.evaluate(() => __app.T);
  const cdp = await ctx.newCDPSession(p);
  const tp = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: r.y + r.height / 2 }] });
  await tp('touchStart', r.x + 60); for (let k = 1; k <= 8; k++) await tp('touchMove', r.x + 60 + k * 30); await tp('touchEnd'); await p.waitForTimeout(300);
  console.log('seret penggaris: T', T0.toFixed(2), '→', (await p.evaluate(() => __app.T)).toFixed(2));
  // cubit 2 jari = zoom
  const sc = await (await p.$('.scroller')).boundingBox(), y = sc.y + sc.height / 2, cx = sc.x + sc.width / 2, z0 = await p.evaluate(() => __app.zoom);
  const pinch = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: cx - d, y, id: 1 }, { x: cx + d, y, id: 2 }] });
  await pinch('touchStart', 40); for (let k = 1; k <= 8; k++) await pinch('touchMove', 40 + k * 15); await pinch('touchEnd'); await p.waitForTimeout(300);
  console.log('cubit: zoom', z0.toFixed(2), '→', (await p.evaluate(() => __app.zoom)).toFixed(2), '(harus naik)');
  await p.screenshot({ path: '/tmp/ek/tab_editor.png' });
  await ctx.close();
  // HP tetap HP
  const c2 = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const q = await c2.newPage();
  await q.goto('http://127.0.0.1:8765/index.html?home=0'); await q.waitForFunction(() => window.__app); await q.waitForTimeout(1500);
  console.log('HP:', await q.evaluate(() => JSON.stringify({ body: document.body.className })));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

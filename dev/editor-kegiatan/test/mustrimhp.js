const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const c = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  const has = await p.$('.aud:not(.empty)'); console.log('ada musik', !!has);
  const pe = (type, x, y) => p.evaluate(([type, x, y]) => { const el = document.elementFromPoint(x, y) || document.body; el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true })); }, [type, x, y]);
  let bb = await has.boundingBox();
  // belum dipilih: seret tidak mengubah apa-apa
  await pe('pointerdown', bb.x + bb.width - 4, bb.y + 10); for (let k = 1; k <= 5; k++) await pe('pointermove', bb.x + bb.width - 4 - k * 20, bb.y + 10); await pe('pointerup', bb.x + bb.width - 104, bb.y + 10);
  console.log('belum pilih → musEnd', await p.evaluate(() => __app.S.musEnd));
  await p.tap('.aud'); await p.waitForTimeout(400);
  console.log('terpilih', await p.evaluate(() => document.querySelector('.aud').classList.contains('sel')));
  bb = await (await p.$('.aud .mh.l')).boundingBox();
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  console.log('hit', await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && (e.className + ' / ' + (e.parentElement && e.parentElement.className)); }, [x, y]), x, y);
  await pe('pointerdown', x, y); for (let k = 1; k <= 5; k++) await pe('pointermove', x + k * 20, y); await pe('pointerup', x + 100, y); await p.waitForTimeout(500);
  console.log('setelah pilih → musIn', await p.evaluate(() => [__app.S.musIn, __app.S.musOff]));
  await p.screenshot({ path: '/tmp/ek/mustrimhp.png' });
  console.log('errors', errs); await b.close();
})();

// Simpan MP4 → keterangan "Video berhasil disimpan" (aplikasi laptop: tiruan vortexNative.onUnduhan; browser: tiruan showSaveFilePicker)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ channel: 'chrome' });
  for (const mode of ['laptop', 'laptop-batal', 'browser']) {
    const p = await b.newPage({ viewport: { width: 1496, height: 760 }, acceptDownloads: true }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => { if (m.startsWith('laptop')) { let cb; window.vortexNative = { onUnduhan: f => { cb = f; }, onKembaliBeranda() {}, laporBeranda() {} }; window.__selesai = st => cb && cb({ state: st, path: 'C:\\\\Users\\\\Disbunnak\\\\Videos\\\\video.mp4', name: 'video.mp4' }); }
      else window.showSaveFilePicker = async o => ({ name: o.suggestedName, createWritable: async () => ({ write: async () => {}, close: async () => {} }) }); }, mode);
    await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1000);
    await p.evaluate(() => { openModal(''); showResult(new Blob([new Uint8Array(1000)], { type: 'video/mp4' }), 'MP4'); });
    await p.waitForTimeout(400); await p.click('#mSave'); await p.waitForTimeout(500);
    if (mode.startsWith('laptop')) { await p.evaluate(st => window.__selesai(st), mode === 'laptop' ? 'completed' : 'cancelled'); await p.waitForTimeout(400); }
    console.log(mode, '| tombol:', await p.textContent('#mSave'), '| pesan:', (await p.textContent('#mMsg')).replace(/\s+/g, ' '), '| errors', errs);
    if (mode === 'laptop') await p.screenshot({ path: '/tmp/ek/saveok.png' });
    await p.close(); }
  await b.close(); })();

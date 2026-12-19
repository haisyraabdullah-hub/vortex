// Dialog hasil export (20 Des 2026): judul + info, X menutup, "Kembali", Buka folder muncul sesudah tersimpan (aplikasi laptop saja)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  const vid = fs.readFileSync(__dirname + '/wawancara.mp4');
  let ok = true; const cek = (n, v) => { console.log((v ? 'OK  ' : 'GAGAL ') + n); if (!v) ok = false; };
  for (const mode of ['laptop', 'browser']) {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => { if (m === 'laptop') { let cb; window.__dibuka = [];
        window.vortexNative = { onUnduhan: f => { cb = f; }, onKembaliBeranda() {}, laporBeranda() {}, bukaFolder: async x => { window.__dibuka.push(x); return true; } };
        window.__selesai = () => cb && cb({ state: 'completed', path: 'C:\\Users\\ACER\\Downloads\\GAPKI_DAN_DISBUNNAK_KALSEL_KE_WAMENKO_PANGAN_RI2.mp4', name: 'x.mp4' }); }
      else window.showSaveFilePicker = async o => ({ name: o.suggestedName, createWritable: async () => ({ write: async () => {}, close: async () => {} }) }); }, mode);
    await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(800);
    await p.evaluate(a => { openModal(''); showResult(new Blob([new Uint8Array(a)], { type: 'video/mp4' }), 'MP4'); }, [...vid]);
    await p.waitForTimeout(800);
    cek(mode + ': tombol Kembali', (await p.textContent('#mClose')) === 'Kembali');
    cek(mode + ': ada tombol X', await p.isVisible('#mX'));
    cek(mode + ': info durasi', /MB · \d+:\d\d/.test(await p.textContent('#mMeta')));
    cek(mode + ': Buka folder tersembunyi sebelum simpan', !(await p.isVisible('#mFolder')));
    if (mode === 'laptop') await p.screenshot({ path: '/tmp/ek/rs_awal.png' });
    await p.click('#mSave'); await p.waitForTimeout(400);
    if (mode === 'laptop') { await p.evaluate(() => window.__selesai()); await p.waitForTimeout(400);
      cek('laptop: Buka folder tampil', await p.isVisible('#mFolder'));
      await p.click('#mFolder'); cek('laptop: Buka folder memanggil jembatan', (await p.evaluate(() => window.__dibuka.length)) === 1);
      await p.screenshot({ path: '/tmp/ek/rs_simpan.png' });
      await p.click('#mX'); await p.waitForTimeout(200); cek('laptop: X menutup', !(await p.evaluate(() => modal.classList.contains('on'))));
    } else {
      cek('browser: pesan tersimpan', /berhasil disimpan/.test(await p.textContent('#mMsg')));
      cek('browser: Buka folder tetap tersembunyi', !(await p.isVisible('#mFolder')));
      await p.click('#mClose'); await p.waitForTimeout(200); cek('browser: Kembali menutup', !(await p.evaluate(() => modal.classList.contains('on'))));
    }
    cek(mode + ': tanpa error', !errs.length); if (errs.length) console.log(errs);
    await p.close(); }
  await b.close(); console.log(ok ? 'SEMUA OK' : 'ADA YANG GAGAL'); })();

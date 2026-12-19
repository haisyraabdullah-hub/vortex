// Lokasi simpan dipilih SEBELUM render (20 Des 2026): laptop (tiruan vortexNative.pilihSimpan/tulisFile) & browser (tiruan showSaveFilePicker)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  let ok = true; const cek = (n, v) => { console.log((v ? 'OK  ' : 'GAGAL ') + n); if (!v) ok = false; };
  for (const mode of ['laptop', 'laptop-batal', 'browser']) {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => { window.__log = { pilih: 0, tulis: 0, ukuran: 0, def: '' };
      if (m.startsWith('laptop')) { delete window.showSaveFilePicker; window.vortexNative = { onUnduhan() {}, onKembaliBeranda() {}, laporBeranda() {}, bukaFolder: async () => true,
          pilihSimpan: async d => { __log.pilih++; __log.def = d; return m === 'laptop-batal' ? '' : 'D:\\Hasil Video\\Rapat_GAPKI.mp4'; },
          tulisFile: async (f, blob, pr) => { __log.tulis++; __log.ukuran = blob.size; pr && pr(1); return f; } }; }
      else window.showSaveFilePicker = async o => { __log.pilih++; return { name: o.suggestedName, createWritable: async () => ({ write: async x => { __log.tulis++; __log.ukuran = x.size; }, close: async () => {} }) }; }; }, mode);
    await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
    await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForTimeout(800);
    const mb = await p.$$('.bit .add, .bit [data-add], .bit button'); if (!(await p.evaluate(() => __app.clips.length))) await p.evaluate(() => { const m = document.querySelector('.bit'); m && m.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); });
    await p.waitForTimeout(1500);
    await p.click('#expBtn'); await p.waitForTimeout(300);
    cek(mode + ': baris Simpan ke tampil', await p.isVisible('.xsv'));
    if (mode === 'laptop') { await p.click('#xsvB'); await p.waitForTimeout(200); cek('laptop: lokasi tertulis di dialog', /Hasil Video/.test(await p.textContent('#xsvL'))); await p.screenshot({ path: '/tmp/ek/sf_dialog.png' }); }
    await p.click('#mGo'); await p.waitForTimeout(600);
    if (mode === 'laptop' && await p.isVisible('#mStop')) await p.screenshot({ path: '/tmp/ek/sf_proses.png' });
    if (mode === 'laptop-batal') { cek('batal: render tidak mulai', await p.isVisible('#mGo')); cek('batal: tidak menulis', (await p.evaluate(() => __log.tulis)) === 0); }
    else { await p.waitForSelector('#mClose', { timeout: 240000 }); await p.waitForTimeout(400);
      const L = await p.evaluate(() => __log);
      cek(mode + ': jendela lokasi sekali', L.pilih === 1); cek(mode + ': file ditulis otomatis (' + L.ukuran + ' B)', L.tulis === 1 && L.ukuran > 10000);
      cek(mode + ': pesan berhasil disimpan', /berhasil disimpan/.test(await p.textContent('#mMsg')));
      cek(mode + ': tombol Simpan disembunyikan', !(await p.isVisible('#mSave')));
      cek(mode + ': Buka folder ' + (mode === 'laptop' ? 'tampil' : 'tersembunyi'), (await p.isVisible('#mFolder')) === (mode === 'laptop'));
      if (mode === 'laptop') { cek('laptop: nama file usulan', /\.mp4$/.test(L.def)); await p.screenshot({ path: '/tmp/ek/sf_hasil.png' }); } }
    cek(mode + ': tanpa error', !errs.length); if (errs.length) console.log(errs);
    await p.close(); }
  await b.close(); console.log(ok ? 'SEMUA OK' : 'ADA YANG GAGAL'); })();

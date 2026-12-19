// Jembatan kecil ke proses utama: mengubah video HEVC (iPhone) ke H.264 dengan ffmpeg bawaan aplikasi.
const { contextBridge, ipcRenderer, webUtils } = require('electron');
let seq = 0;
contextBridge.exposeInMainWorld('vortexNative', {
  pathOf: f => { try { return webUtils.getPathForFile(f) || ''; } catch (e) { return ''; } },
  toH264: (src, onProg, opt) => {   // → URL app://vortex/__tmp/<nama>.mp4 hasil ubahan; opt.hdr = video HDR → SDR
    const id = ++seq, h = (e, m) => { if (m.id === id && onProg) onProg(m.q); };
    ipcRenderer.on('h264prog', h);
    return ipcRenderer.invoke('toH264', src, id, opt || {}).finally(() => ipcRenderer.removeListener('h264prog', h));
  },
  // File tanpa lokasi di disk (dibaca dari proyek tersimpan) → disalin ke folder sementara per 16 MB, hasilnya path untuk toH264
  tmpFile: async (blob, name) => {
    const id = await ipcRenderer.invoke('tmpOpen', name), N = 16 * 1048576;
    try { for (let o = 0; o < blob.size; o += N) await ipcRenderer.invoke('tmpAppend', id, new Uint8Array(await blob.slice(o, o + N).arrayBuffer())); }
    finally { await ipcRenderer.invoke('tmpClose', id); }
    return id;
  },
  // Tombol X jendela = kembali ke Dashboard, bukan menutup aplikasi (lihat main.js)
  onKembaliBeranda: cb => { ipcRenderer.on('kembali-beranda', () => { try { cb(); } catch (e) {} }); },
  laporBeranda: v => { try { ipcRenderer.send('status-beranda', !!v); } catch (e) {} },
  // Simpan MP4 selesai / dibatalkan (lihat will-download di main.js)
  onUnduhan: cb => { ipcRenderer.on('unduhan-selesai', (e, m) => { try { cb(m); } catch (er) {} }); },
  // Lokasi simpan dipilih sebelum render → hasil langsung ditulis ke sana (lihat pilih-simpan di main.js)
  pilihSimpan: def => ipcRenderer.invoke('pilih-simpan', String(def || '')),
  tulisFile: async (p, blob, onProg) => {
    const f = await ipcRenderer.invoke('tulisBuka', p), N = 16 * 1048576; let ok = false;
    try { for (let o = 0; o < blob.size; o += N) { await ipcRenderer.invoke('tulisTambah', f, new Uint8Array(await blob.slice(o, o + N).arrayBuffer())); if (onProg) onProg(Math.min(1, (o + N) / blob.size)); } ok = true; }
    finally { await ipcRenderer.invoke('tulisTutup', f, ok); }
    return f;
  },
  // Thumbnail Windows: susun ulang video tersimpan tanpa keyframe adegan sebelum detik k (lihat fixThumb di main.js)
  fixThumb: (p, k, onProg) => { const id = ++seq, h = (e, m) => { if (m.id === id && onProg) onProg(m.q); };
    ipcRenderer.on('h264prog', h); return ipcRenderer.invoke('fixThumb', String(p), +k, id).finally(() => ipcRenderer.removeListener('h264prog', h)); },
  bukaFolder: p => ipcRenderer.invoke('buka-folder', String(p)),   // tampilkan video tersimpan di Explorer
  keluarAplikasi: () => { try { ipcRenderer.invoke('minta-keluar'); } catch (e) {} }
});

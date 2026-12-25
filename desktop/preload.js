// Jembatan aman antara halaman aplikasi dan proses utama (hanya fungsi yang dibutuhkan).
const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  /** Path asli file yang dipilih/diseret pengguna. */
  pathForFile: file => webUtils.getPathForFile(file),
  /** Konversi video dengan ffmpeg asli; onProgress(0–1). Hasil: Uint8Array MP4. */
  convertVideo(source, onProgress) { // source: path file atau Uint8Array isi file
    const id = `${Date.now()}-${Math.random()}`;
    const listener = (_, msg) => { if (msg.id === id) onProgress(msg.ratio); };
    ipcRenderer.on('convert-progress', listener);
    return ipcRenderer.invoke('convert-video', id, source).finally(() => ipcRenderer.removeListener('convert-progress', listener));
  },
});

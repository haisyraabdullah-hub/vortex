// Vortex untuk laptop (Windows): editor-kegiatan dibundel di dalam aplikasi, berjalan tanpa internet.
// Halaman dimuat lewat skema app:// (aman + standar) agar localStorage, IndexedDB, OPFS dan WebCodecs
// bekerja seperti di browser. Video/musik dilayani dengan dukungan Range agar bisa di-seek.
const { app, BrowserWindow, protocol, shell, ipcMain, Menu, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Layar penuh HITAM sampai Play (14 Des 2026, rekaman pengguna): yang tampil 1+ dtk justru warna latar JENDELA (#0e0f12), artinya
// halaman sama sekali tidak dikirim ke layar, bukan sekadar kanvasnya hitam. Penyebab umum di Windows: deteksi "jendela tertutup"
// Chromium (native window occlusion) salah menilai selama peralihan layar penuh, sehingga gambar berhenti dikirim sampai ada
// animasi/putar. Fitur itu dimatikan, dan jendela dipaksa menggambar ulang beberapa kali sesudah masuk/keluar layar penuh.
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }]);

const ROOT = path.join(__dirname, 'app');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

// Video HEVC (iPhone) tidak bisa dibaca Chromium tanpa dekoder perangkat keras: diubah ke H.264 dengan ffmpeg bawaan.
const TMP = path.join(app.getPath('temp'), 'vortex-h264');
function ffmpegPath() {
  try { return require('ffmpeg-static').replace('app.asar', 'app.asar.unpacked'); } catch (e) { return null; }
}
// salinan sementara untuk file yang tidak punya lokasi di disk (lihat preload tmpFile)
const TMPF = new Map();
ipcMain.handle('tmpOpen', (ev, name) => { fs.mkdirSync(TMP, { recursive: true }); const p = path.join(TMP, 'src-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '-' + path.basename(String(name || 'video')).replace(/[^\w.-]+/g, '_')); TMPF.set(p, fs.openSync(p, 'w')); return p; });
ipcMain.handle('tmpAppend', (ev, p, buf) => { const fd = TMPF.get(p); if (fd == null) throw new Error('berkas sementara tidak terbuka'); fs.writeSync(fd, Buffer.from(buf)); return true; });
ipcMain.handle('tmpClose', (ev, p) => { const fd = TMPF.get(p); if (fd != null) { fs.closeSync(fd); TMPF.delete(p); } return true; });
// Lokasi simpan dipilih SEBELUM render (20 Des 2026, permintaan pengguna): jendela "Simpan sebagai" Windows, lalu hasil render ditulis langsung
// ke file itu per 16 MB. Hanya path yang dipilih pengguna lewat jendela ini yang boleh ditulis.
const simpanan = new Set(), IZIN = new Set(), TULIS = new Map();
ipcMain.handle('pilih-simpan', async (ev, def) => {
  const w = BrowserWindow.fromWebContents(ev.sender);
  const r = await dialog.showSaveDialog(w, { title: 'Simpan video ke…', defaultPath: String(def || 'video.mp4'), buttonLabel: 'Pilih', filters: [{ name: 'Video MP4', extensions: ['mp4'] }] });
  if (r.canceled || !r.filePath) return '';
  let f = path.resolve(r.filePath); if (!/\.mp4$/i.test(f)) f += '.mp4';
  IZIN.add(f); return f;
});
ipcMain.handle('tulisBuka', (ev, p) => { const f = path.resolve(String(p)); if (!IZIN.has(f)) throw new Error('lokasi belum dipilih'); TULIS.set(f, fs.openSync(f + '.part', 'w')); return f; });
ipcMain.handle('tulisTambah', (ev, p, buf) => { const fd = TULIS.get(path.resolve(String(p))); if (fd == null) throw new Error('file tidak terbuka'); fs.writeSync(fd, Buffer.from(buf)); return true; });
ipcMain.handle('tulisTutup', (ev, p, ok) => { const f = path.resolve(String(p)), fd = TULIS.get(f); if (fd != null) { fs.closeSync(fd); TULIS.delete(f); }
  if (!ok) { try { fs.unlinkSync(f + '.part'); } catch (e) {} return false; }
  try { fs.unlinkSync(f); } catch (e) {} fs.renameSync(f + '.part', f); simpanan.add(f); return true; });
// Thumbnail Windows (20 Des 2026): Explorer memakai KEYFRAME ASLI terdekat sebelum ±3 dtk, dan encoder WebCodecs (OpenH264) selalu menambah keyframe di
// pergantian adegan. Maka video yang baru disimpan disusun ulang dengan libx264 tanpa keyframe adegan (-sc_threshold 0): keyframe hanya di frame 0
// (= thumbnail) lalu mulai detik K tiap 2 dtk. Suara disalin apa adanya. Hanya untuk file yang baru disimpan Vortex (simpanan).
ipcMain.handle('fixThumb', (ev, p, k, id) => new Promise((resolve, reject) => {
  const f = path.resolve(String(p)); if (!simpanan.has(f) || !fs.existsSync(f)) return reject(new Error('file tidak dikenal'));
  const ff = ffmpegPath(); if (!ff || !fs.existsSync(ff)) return reject(new Error('ffmpeg tidak tersedia'));
  const K = Math.max(1, Math.min(60, +k || 12)), part = f + '.thumb.mp4';
  const pr = spawn(ff, ['-y', '-hide_banner', '-i', f, '-map', '0:v:0', '-map', '0:a:0?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-sc_threshold', '0', '-g', '100000', '-force_key_frames', 'expr:if(eq(n,0),1,gte(t,' + K + ')*gte(t-prev_forced_t,2))', '-c:a', 'copy', '-movflags', '+faststart', part], { windowsHide: true });
  let dur = 0, err = '';
  pr.stderr.on('data', d => { const s = d.toString(); err = (err + s).slice(-2000);
    const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(s); if (m) dur = +m[1] * 3600 + +m[2] * 60 + +m[3];
    const t = /time=(\d+):(\d+):([\d.]+)/.exec(s); if (t && dur) ev.sender.send('h264prog', { id, q: Math.min(1, (+t[1] * 3600 + +t[2] * 60 + +t[3]) / dur) }); });
  pr.on('error', reject);
  pr.on('close', code => { if (code === 0) { try { fs.renameSync(part, f); resolve(f); } catch (e) { reject(e); } }
    else { try { fs.unlinkSync(part); } catch (e) {} reject(new Error('ffmpeg ' + code + ': ' + err.split('\n').filter(Boolean).slice(-1)[0])); } });
}));
ipcMain.handle('toH264', (ev, src, id, opt) => new Promise((resolve, reject) => {
  const ff = ffmpegPath(); if (!ff || !fs.existsSync(ff)) return reject(new Error('ffmpeg tidak tersedia'));
  if (!src || !fs.existsSync(src)) return reject(new Error('file tidak ditemukan'));
  fs.mkdirSync(TMP, { recursive: true });
  const name = Date.now() + '-' + path.basename(src).replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_') + '.mp4', out = path.join(TMP, name), part = out + '.part.mp4';
  // HDR iPhone (HLG/PQ BT.2020) → SDR BT.709. Pilihan B (17 Des 2026, disetujui pengguna): konversi warna benar via zscale (linear, primer BT.2020→709) + tone map
  // Hable tanpa desaturasi — warna paling setia & bagian terang tidak terbakar. Bila ffmpeg tidak punya zscale/tonemap → cara lama (HLG dibaca langsung).
  const tag = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709'];
  const HDR_B = ['-vf', 'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p', ...tag];
  const HDR_A = ['-vf', 'scale=in_color_matrix=bt2020:out_color_matrix=bt709:in_range=tv:out_range=tv,eq=saturation=1.15,format=yuv420p', ...tag];
  const run = vf => new Promise((ok, no) => {
    const p = spawn(ff, ['-y', '-hide_banner', '-i', src, '-map', '0:v:0', '-map', '0:a:0?', ...vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', part], { windowsHide: true });
    try { require('os').setPriority(p.pid, require('os').constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}   // konversi di latar: editor tetap lancar
    let dur = 0, err = '';
    p.stderr.on('data', d => { const s = d.toString(); err = (err + s).slice(-2000);
      const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(s); if (m) dur = +m[1] * 3600 + +m[2] * 60 + +m[3];
      const t = /time=(\d+):(\d+):([\d.]+)/.exec(s); if (t && dur) ev.sender.send('h264prog', { id, q: Math.min(1, (+t[1] * 3600 + +t[2] * 60 + +t[3]) / dur) }); });
    p.on('error', no);
    p.on('close', code => { if (code === 0) ok(); else { try { fs.unlinkSync(part); } catch (e) {} no(new Error('ffmpeg ' + code + ': ' + err.split('\n').filter(Boolean).slice(-1)[0])); } });
  });
  const done = () => { fs.renameSync(part, out); if (opt && opt.rmSrc && src.startsWith(TMP)) { try { fs.unlinkSync(src); } catch (e) {} } resolve('app://vortex/__tmp/' + name); };
  if (opt && opt.hdr) run(HDR_B).then(done, e => { try { fs.appendFileSync(path.join(app.getPath('userData'), 'vortex-log.txt'), new Date().toISOString() + ' HDR cara B gagal, pakai cara lama: ' + e.message + '\n'); } catch (x) {} run(HDR_A).then(done, reject); });
  else run([]).then(done, reject);
}));

function serve(req) {
  let p = decodeURIComponent(new URL(req.url).pathname);
  if (p === '/' || p === '') p = '/index.html';
  const base = p.startsWith('/__tmp/') ? TMP : ROOT, file = path.normalize(path.join(base, p.startsWith('/__tmp/') ? p.slice(6) : p));
  if (!file.startsWith(base) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return new Response('Tidak ditemukan', { status: 404 });
  const size = fs.statSync(file).size, type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.get('range'), m = range && /bytes=(\d*)-(\d*)/.exec(range);
  if (m) {
    const start = m[1] ? +m[1] : Math.max(0, size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    return new Response(fs.readFileSync(file).subarray(start, end + 1), { status: 206, headers: { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  }
  return new Response(fs.readFileSync(file), { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } });
}

if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  protocol.handle('app', serve);
  const smoke = process.argv.includes('--smoke');
  // Tanpa menu bawaan Electron: pintasannya (Ctrl+R muat ulang, Ctrl+= / Ctrl+− perbesar halaman, Ctrl+W) bentrok dengan pintasan Vortex.
  // F12 / Ctrl+Shift+I tetap membuka DevTools lewat before-input-event di bawah; salin/tempel di kotak teks tetap jalan (Windows).
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1000, minHeight: 660, show: !smoke,
    backgroundColor: '#0e0f12', title: 'Vortex', autoHideMenuBar: true,
    icon: path.join(ROOT, 'assets', 'app-icon-512.png'),
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js') }
  });
  if (!smoke) win.maximize();
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  // Diagnosis: F12 / Ctrl+Shift+I membuka DevTools; galat halaman dicatat ke <userData>/vortex-log.txt
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F12' || (i.control && i.shift && i.key.toLowerCase() === 'i'))) win.webContents.toggleDevTools(); });
  const LOG = path.join(app.getPath('userData'), 'vortex-log.txt');
  const logw = m => { try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + m + '\n'); } catch (e) {} };
  win.webContents.on('console-message', (e, level, msg, line, src) => { if (level >= 3) logw('console: ' + msg + ' (' + src + ':' + line + ')'); });
  // Paksa gambar ulang seluruh jendela sesudah peralihan layar penuh / ubah ukuran (lihat catatan CalculateNativeWinOcclusion di atas)
  let repT = [];
  const repaint = (why) => {
    repT.forEach(clearTimeout);
    repT = [0, 60, 200, 450, 900, 1600].map(ms => setTimeout(() => { try { if (!win.isDestroyed()) win.webContents.invalidate(); } catch (e) {} }, ms));
    if (why) logw('jendela: ' + why);
  };
  ['enter-full-screen', 'leave-full-screen', 'enter-html-full-screen', 'leave-html-full-screen'].forEach(ev => win.on(ev, () => repaint(ev)));
  win.webContents.on('enter-html-full-screen', () => repaint()); win.webContents.on('leave-html-full-screen', () => repaint());
  win.on('resize', () => repaint()); win.on('restore', () => repaint('restore')); win.on('show', () => repaint());
  // Simpan MP4: Electron membuka jendela "Simpan sebagai" sendiri; setelah selesai, beri tahu halaman (keterangan "Berhasil disimpan" + lokasi file)
  // Buka folder (20 Des 2026): hanya file yang memang baru disimpan (Simpan MP4 / lokasi dipilih sebelum render) yang boleh ditunjukkan di Explorer
  ipcMain.removeHandler('buka-folder');
  ipcMain.handle('buka-folder', (e, p) => { try { const r = path.resolve(String(p)); if (!simpanan.has(r) || !fs.existsSync(r)) return false; shell.showItemInFolder(r); return true; } catch (er) { return false; } });
  win.webContents.session.on('will-download', (e, item) => {
    item.once('done', (ev, state) => { if (state === 'completed') try { simpanan.add(path.resolve(item.getSavePath())); } catch (er) {} try { win.webContents.send('unduhan-selesai', { state, path: item.getSavePath(), name: item.getFilename() }); } catch (er) {} if (state !== 'completed') logw('unduhan ' + state + ': ' + item.getFilename()); });
  });
  win.webContents.on('render-process-gone', (e, d) => logw('renderer gone: ' + JSON.stringify(d)));
  win.webContents.on('did-fail-load', (e, code, desc, url) => logw('fail-load ' + code + ' ' + desc + ' ' + url));
  win.loadURL('app://vortex/index.html');
  /* Tombol X / Alt+F4 TIDAK langsung menutup aplikasi (permintaan pengguna 12 Des 2026):
     kembali dulu ke Dashboard berisi riwayat proyek. Menutup aplikasi sungguhan hanya dari tombol
     Keluar di Dashboard (yang mengirim 'minta-keluar') atau saat aplikasi memang sudah di Dashboard. */
  let bolehTutup = false, sibukSimpan = false;
  ipcMain.handle('minta-keluar', () => { bolehTutup = true; if (win) win.close(); return true; });
  // halaman memberi tahu apakah sedang di Dashboard (untuk memutuskan X = keluar atau kembali)
  ipcMain.handle('di-beranda', () => diBeranda);
  let diBeranda = true;
  ipcMain.on('status-beranda', (ev, v) => { diBeranda = !!v; });
  win.on('close', e => {
    if (bolehTutup || diBeranda) return;          // sudah di Dashboard → boleh tutup seperti biasa
    e.preventDefault();
    if (sibukSimpan) return;
    sibukSimpan = true;
    // minta halaman kembali ke Dashboard (halaman menyimpan proyek dulu), lalu jangan tutup
    try { win.webContents.send('kembali-beranda'); } catch (er) {}
    setTimeout(() => { sibukSimpan = false; }, 1500);
  });
  if (smoke) {   // uji asap di CI: aplikasi termuat, dashboard tampil, tanpa error
    const errs = []; win.webContents.on('console-message', (e, level, msg) => { if (level >= 3) errs.push(msg); });
    win.setSize(1920, 1040);
    win.webContents.on('did-finish-load', () => setTimeout(async () => {
      try { const img = await win.webContents.capturePage(); fs.writeFileSync(path.join(__dirname, 'smoke.png'), img.toPNG()); } catch (e) { console.log('capture', e.message); }
      const r = await win.webContents.executeJavaScript(`JSON.stringify({ app: !!window.__app, home: !!document.querySelector('#home.on'), homeKids: document.getElementById('home').children.length, homeCls: document.getElementById('home').className, bootErr: window.__bootErr, webcodecs: typeof VideoEncoder === 'function', native: !!(window.vortexNative && window.vortexNative.toH264), opfs: !!(navigator.storage && navigator.storage.getDirectory) })`).catch(e => String(e));
      console.log('SMOKE', r, 'errors', JSON.stringify(errs));
      const o = (() => { try { return JSON.parse(r); } catch (e) { return {}; } })();
      const ff = ffmpegPath(); console.log('FFMPEG', ff, ff && fs.existsSync(ff)); try { const fl = require('child_process').execFileSync(ff, ['-hide_banner', '-filters']).toString(); console.log('FFMPEG zscale', /\bzscale\b/.test(fl), 'tonemap', /\btonemap\b/.test(fl)); } catch (e) { console.log('FFMPEG filters?', e.message); }
      app.exit(o.app && o.home && o.homeKids > 0 && o.webcodecs && o.native && ff && fs.existsSync(ff) && !errs.length ? 0 : 1);
    }, 4000));
    setTimeout(() => { console.log('SMOKE timeout'); app.exit(2); }, 40000);
  }
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} });

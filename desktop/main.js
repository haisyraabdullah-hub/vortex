// Proses utama aplikasi desktop Lensa Sepekan.
const { app, BrowserWindow, protocol, net, ipcMain, shell, nativeTheme } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { convertVideo } = require('./ffmpeg');

// Halaman web disajikan lewat app:// (bukan file://) agar ES modules & fitur aman browser berjalan normal.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const WEB_DIR = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..', 'sepekan');

app.commandLine.appendSwitch('lang', 'id'); // tanggal dd/mm/yyyy & teks bawaan berbahasa Indonesia
nativeTheme.themeSource = 'dark';

function serveWeb(request) {
  const { pathname } = new URL(request.url);
  const file = path.normalize(path.join(WEB_DIR, decodeURIComponent(pathname.endsWith('/') ? `${pathname}index.html` : pathname)));
  if (file !== WEB_DIR && !file.startsWith(WEB_DIR + path.sep)) return new Response('Forbidden', { status: 403 });
  return net.fetch(pathToFileURL(file).toString());
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 1024, minHeight: 680,
    backgroundColor: '#1C1C1E',
    // bilah judul menyatu dengan aplikasi; tombol kecil/besar/tutup tetap milik Windows
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#1C1C1E', symbolColor: '#D6D6D9', height: 43 },
    title: 'Lensa Sepekan',
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
  });
  win.loadURL('app://lensa/index.html');

  // tautan luar dibuka di browser bawaan, bukan di jendela aplikasi
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); shell.openExternal(url); } });

  // hasil render: dialog "Simpan sebagai", mulai di folder Videos
  win.webContents.session.on('will-download', (_, item) => {
    item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('videos'), item.getFilename()), filters: [{ name: 'Video MP4', extensions: ['mp4', 'webm'] }] });
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });

app.whenReady().then(() => {
  protocol.handle('app', serveWeb);
  ipcMain.handle('convert-video', (event, id, source) =>
    convertVideo(source, ratio => event.sender.send('convert-progress', { id, ratio })));
  createWindow();
});

app.on('window-all-closed', () => app.quit());

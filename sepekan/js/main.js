// Titik awal aplikasi: inisialisasi, tombol pratinjau/render, dan unduhan hasil.
import { VERSION, SAMPLE_NEWS, DUMMY_NEWS, PHOTO_MIN, PHOTO_MAX } from './config.js';
import { state } from './state.js';
import { $, setStatus, setProgress, goTab, isPhoneLayout } from './dom.js';
import { timeline, addBerita, openCard, initLogos, showStill, refreshTotal, replaceAll } from './form.js';
import { renderVideo, canRenderFast } from './render.js';
import { playTimeline } from './preview.js';
import { initMusic } from './music.js';
import { initStageEdit } from './stage-edit.js';
import { initProject } from './project.js';
import { initCapcutUI } from './ui-cc.js';
import { initHpUI, HP, nativeSaveVideo, keepAwake } from './ui-hp.js';
import { visibleDesigns, loadChoice, saveChoice, STORE_KEY, HIDDEN_KEY } from './designs.js';

let cancelled = false, pausedAt = 0; // posisi pratinjau terakhir saat dijeda (detik)
const isCancelled = () => cancelled;

function setBusy(busy) {
  state.busy = busy;
  keepAwake(busy); // APK: layar tetap menyala selama pratinjau diputar / render
  cancelled = false;
  $('render').disabled = busy;
  $('putar').textContent = busy ? '❚❚ Jeda' : pausedAt > 0 ? '▶ Lanjutkan pratinjau' : '▶ Putar pratinjau';
}

async function download(blob, ext, periode) {
  const name = `Lensa_Sepekan_Disbunnak_Kalsel_${periode.replace(/[^0-9A-Za-z]+/g, '_')}.${ext}`;
  if (window.Capacitor?.isNativePlatform?.()) { // APK: langsung ke Galeri (Movies/Lensa Sepekan)
    setStatus('Menyimpan video ke Galeri…');
    const r = await nativeSaveVideo(blob, name, f => setProgress(0.9 + f * 0.1));
    state.lastSaved = { name, size: blob.size, ...r };
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { className: 'btn btn-navy', href: url, download: name,
    textContent: `Simpan lagi ${ext.toUpperCase()} (${(blob.size / 1048576).toFixed(1)} MB)` });
  $('hasil').replaceChildren(link);
  link.click();
}

/** Pesan kesalahan bila timeline belum siap, atau null bila siap. */
function problem(tl, needVideos) {
  if (!tl.scenes.length) return 'Tambahkan minimal satu berita.';
  if (tl.over) return `Isi berita melebihi 2 menit. Kurangi berita menjadi maksimal ${tl.maxNews}.`;
  if (tl.scenes.some(s => s.it.converting || s.it.loading)) return 'Tunggu, masih ada video yang sedang dimuat/dikonversi.';
  const bad = tl.scenes.findIndex(s => s.it.bad);
  if (bad >= 0) return `Media berita ${bad + 1} tidak bisa dibaca. Video: ubah ke MP4 (H.264); foto: gunakan JPG/PNG.`;
  if (needVideos && tl.scenes.some(s => !s.segs.length && !s.it.images?.length)) return 'Masih ada berita yang belum dipilih video/fotonya.';
  const few = tl.scenes.findIndex(s => s.it.kind === 'photo' && s.it.images?.length < PHOTO_MIN);
  if (few >= 0) return `Berita ${few + 1}: tambahkan foto lagi (minimal ${PHOTO_MIN}, maksimal ${PHOTO_MAX}).`;
  return null;
}

async function preview() {
  const tl = timeline();
  const err = problem(tl, false);
  if (err) return setStatus(err, true);
  const from = pausedAt < tl.total - 0.2 ? pausedAt : 0;
  let last = from;
  setBusy(true);
  try {
    await document.fonts.ready;
    await playTimeline(tl, {
      from,
      onTick: (t, total) => { last = t; setProgress(Math.min(1, t / total)); setStatus(`Memutar pratinjau… ${t.toFixed(1)} / ${total.toFixed(1)} detik`); },
      isCancelled,
    });
    if (cancelled) { pausedAt = last; setStatus(`Dijeda di ${last.toFixed(1)} detik — tekan putar untuk melanjutkan.`); }
    else { pausedAt = 0; setStatus('Pratinjau selesai.'); }
  } finally {
    setBusy(false);
  }
}

async function render() {
  state.lastSaved = null;
  const tl = timeline();
  const err = problem(tl, true);
  if (err) return setStatus(err, true);
  setBusy(true);
  if (document.body.classList.contains('cc')) { document.body.classList.add('exporting'); $('putar').textContent = 'Batalkan ekspor'; }
  $('hasil').replaceChildren();
  const started = performance.now();
  try {
    await document.fonts.ready;
    if (isPhoneLayout()) goTab('pratinjau');
    if (canRenderFast()) {
      const blob = await renderVideo(tl, { onProgress: (r, msg) => { setProgress(r); setStatus(msg); }, isCancelled });
      await download(blob, 'mp4', tl.periode);
      setProgress(1);
      const secs = Math.round((performance.now() - started) / 1000);
      setStatus(state.lastSaved ? (state.lastSaved.gallery ? `Selesai dalam ${secs} detik. Video tersimpan di Galeri › ${state.lastSaved.folder}.` : `Selesai dalam ${secs} detik.`)
        : window.desktop ? `Ekspor selesai dalam ${secs} detik.` : `Selesai dalam ${secs} detik. Video MP4 30 fps sudah diunduh.`);
    } else { // browser tanpa WebCodecs: rekam real-time
      const { blob, ext } = await playTimeline(tl, {
        record: true,
        onTick: (t, total) => { setProgress(Math.min(1, t / total)); setStatus(`Merekam… ${t.toFixed(1)} / ${total.toFixed(1)} detik`); },
        isCancelled,
      });
      await download(blob, ext, tl.periode);
      setStatus(ext === 'mp4' ? 'Selesai. Video sudah diunduh.' : 'Selesai (WebM). Untuk MP4 gunakan Chrome/Edge terbaru.');
    }
  } catch (e) {
    if (cancelled) setStatus('Ekspor dibatalkan.');
    else { console.error(e); setStatus(`Ekspor gagal: ${e.message}`, true); }
    setProgress(0);
  } finally {
    document.body.classList.remove('exporting');
    setBusy(false);
    showStill();
  }
}

/** Tampilkan tombol unduh installer Windows bila tersedia di hosting (tidak di dalam aplikasi desktop). */
async function showDesktopDownload() {
  if (window.desktop) return;
  try {
    const res = await fetch('download/latest.json', { cache: 'no-store' });
    if (!res.ok) return;
    const { version, file, size } = await res.json();
    const link = $('unduhDesktop');
    link.href = `download/${encodeURIComponent(file)}?v=${encodeURIComponent(version)}`;
    $('unduhInfo').textContent = `v${version} · ${Math.round(size / 1048576)} MB`;
    link.hidden = false;
  } catch { /* installer belum diunggah: tombol tetap tersembunyi */ }
}

/** Pilihan desain di tab Pengaturan; ikut berubah bila dipilih dari halaman uji desain (tab lain). */
function initDesign() {
  const sel = $('desain'), hdr = $('desainHeader');
  const fill = () => { sel.innerHTML = visibleDesigns(state.design.design).map(d => `<option value="${d.id}">${d.name.replace(/^\d+ · /, '')}</option>`).join(''); };
  const sync = () => { fill(); sel.value = state.design.design; hdr.value = state.design.header; };
  const redraw = () => { if (!state.busy) showStill(state.items.find(i => !i.el.classList.contains('collapsed')) || state.items[0]); };
  const change = () => { state.design = { ...state.design, design: sel.value, header: hdr.value }; saveChoice(state.design); redraw(); };
  sel.addEventListener('change', change);
  hdr.addEventListener('change', change);
  document.addEventListener('design-restored', () => { sync(); redraw(); });
  addEventListener('storage', e => {
    if (e.key === STORE_KEY) { state.design = loadChoice(); sync(); redraw(); }
    if (e.key === HIDDEN_KEY) sync();
  });
  sync();
}

function showVersion() {
  $('verNo').textContent = VERSION;
  const t = $('verTime');
  if (t.textContent.includes('__B' + 'UILD')) t.textContent = '· salinan lokal'; // placeholder diisi saat deploy
}

async function init() {
  showVersion();
  showDesktopDownload();
  await initLogos();
  initMusic();
  SAMPLE_NEWS.forEach(addBerita);
  state.items.slice(1).forEach(it => it.el.classList.add('collapsed')); // hanya kartu pertama terbuka
  $('tambah').addEventListener('click', () => { if (!state.busy) openCard(addBerita()); });
  $('isiContoh').hidden = !new URLSearchParams(location.search).has('uji'); // tombol uji coba: buka dengan ?uji
  $('isiContoh').addEventListener('click', () => {
    if (state.busy) return;
    const hasMedia = state.items.some(it => it.clips?.length || it.images?.length);
    if (hasMedia && !confirm('Daftar berita sekarang (termasuk video/foto yang sudah dipilih) akan diganti 10 berita contoh. Lanjutkan?')) return;
    replaceAll(DUMMY_NEWS);
    setStatus('10 berita contoh dimuat. Pilih video/foto di tiap kartu (ketuk kartu untuk membukanya).');
  });
  $('putar').addEventListener('click', () => (state.busy ? (cancelled = true) : preview()));
  $('render').addEventListener('click', render);
  document.querySelectorAll('.tabbar [data-go]').forEach(b => b.addEventListener('click', () => goTab(b.dataset.go)));
  goTab('berita');
  ['pDari', 'pSampai', 'pakaiOpening'].forEach(id => $(id).addEventListener('input', () => { refreshTotal(); if (!state.busy) showStill(); }));
  $('pakaiPenutup').addEventListener('input', () => { refreshTotal(); if (!state.busy) showStill('outro'); });
  $('lihatPenutup').addEventListener('click', () => { showStill('outro'); if (isPhoneLayout()) goTab('pratinjau'); });
  await Promise.all(['158px Anton', '900 66px Montserrat', '600 66px "Crimson Text"', '600 18px Inter'].map(f => document.fonts.load(f)));
  await initProject();
  initDesign();
  initStageEdit($('cv'), $('stageHint'));
  if (HP) initHpUI({ problem }); else initCapcutUI();
  showStill();
}

init();

// pindah posisi pratinjau (mis. klip dipilih di timeline): putar berikutnya mulai dari sini
document.addEventListener('preview-seek', e => {
  if (state.busy) return;
  pausedAt = Math.max(0, e.detail?.t || 0);
  $('putar').textContent = pausedAt > 0 ? '▶ Putar dari sini' : '▶ Putar pratinjau';
});

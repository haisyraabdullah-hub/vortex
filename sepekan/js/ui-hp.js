// Tampilan HP / APK ala CapCut (aktif di APK dan dengan ?ui=hp): beranda daftar project, editor hitam dengan pratinjau di atas,
// timeline berplayhead di tengah (1 berita = 1 klip), menu ikon di bawah, dan lembar pengaturan dari bawah.
// Kontrol lama tetap menjadi sumber data: kartu berita dipindah sementara ke lembar, bagian lain disembunyikan lewat CSS.
import { state } from './state.js';
import { $, toast } from './dom.js';
import { INTRO } from './config.js';
import { showStill, timeline, moveItem } from './form.js';
import { drawAt } from './preview.js';
import { visibleDesigns, drawDesign, setLogos, saveChoice } from './designs.js';
import { listProjects, openProject, createProject, deleteProject, renameProject, currentProjectId } from './project.js';

const qs = new URLSearchParams(location.search);
export const HP = document.documentElement.classList.contains('hp');
const NATIVE = () => !!window.Capacitor?.isNativePlatform?.();
const plugin = name => (NATIVE() ? window.Capacitor.Plugins?.[name] : null);

/* ---------- bantuan native (APK) ---------- */
export function keepAwake(on) {
  const k = plugin('KeepAwake');
  if (k) (on ? k.tahan() : k.lepas()).catch(() => {});
}

/** Tulis hasil render ke cache aplikasi (potongan base64), lalu simpan ke Galeri (Movies/Lensa Sepekan). */
export async function nativeSaveVideo(blob, name, onProg) {
  const { Filesystem, SaveToGallery, Share } = window.Capacitor.Plugins, CH = 3 * 1024 * 1024, path = `export/${name}`;
  const b64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(b); });
  try { await Filesystem.deleteFile({ path, directory: 'CACHE' }); } catch { /* belum ada */ }
  for (let o = 0; o < blob.size; o += CH) {
    const data = await b64(blob.slice(o, o + CH));
    if (o === 0) await Filesystem.writeFile({ path, data, directory: 'CACHE', recursive: true });
    else await Filesystem.appendFile({ path, data, directory: 'CACHE' });
    onProg?.(Math.min(1, (o + CH) / blob.size));
  }
  const uri = (await Filesystem.getUri({ path, directory: 'CACHE' })).uri;
  if (SaveToGallery) {
    try { const r = await SaveToGallery.saveVideo({ path: uri, name, folder: 'Lensa Sepekan' }); return { gallery: true, folder: r.folder || 'Movies/Lensa Sepekan' }; }
    catch (e) { if (!/PERM|izin/i.test(e?.code || e?.message || '')) throw e; }
  }
  await Share.share({ title: name, files: [uri], dialogTitle: 'Simpan atau bagikan video' });
  return { gallery: false, folder: '' };
}

/** Pemilih foto/video Android (menyalin lewat ContentResolver; video HDR iPhone diubah ke SDR). Hasil: File[]. */
async function nativePick() {
  const P = plugin('MediaImport');
  if (!P) return null;
  let h = null;
  try {
    h = await P.addListener('progress', e => {
      const pct = e.phase === 'hdr' ? (e.i + (e.pct || 0) / 100) / e.n : e.size > 0 ? (e.i + e.done / e.size) / e.n : e.i / e.n;
      busyNote(`${e.phase === 'hdr' ? 'Menyesuaikan warna video HDR' : 'Menyalin dari Galeri'} ${e.i + 1} dari ${e.n} · ${Math.floor(pct * 100)}%`);
    });
    const r = await P.pick();
    const out = [];
    for (const f of r?.files || []) {
      if (f.error) continue;
      busyNote(`Membaca ${f.name}…`);
      const blob = await (await fetch(window.Capacitor.convertFileSrc(`file://${f.path}`))).blob();
      out.push(new File([blob], f.name, { type: f.mime || blob.type || 'video/mp4', lastModified: f.lastModified || Date.now() }));
    }
    P.cleanup().catch(() => {});
    if ((r?.files || []).some(f => f.error)) toast('Sebagian file gagal disalin dari Galeri');
    return out;
  } catch (e) {
    toast(`Pemilih Galeri gagal: ${e?.message || e}`);
    return [];
  } finally {
    h?.remove?.();
    busyNote('');
  }
}

/** Berikan file ke input file kartu berita (handler lama yang memuat & mengonversi media). */
async function pickInto(input) {
  if (!plugin('MediaImport')) { input.click(); return; }
  const files = await nativePick();
  if (!files?.length) return;
  const dt = new DataTransfer();
  files.forEach(f => dt.items.add(f));
  input.files = dt.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/* ---------- ikon ---------- */
const P = {
  close: 'M6 6l12 12M18 6L6 18', up: 'M12 19V6M6 11l6-6 6 6', chev: 'M6 9l6 6 6-6', check: 'M5 12.5l4.5 4.5L19 7',
  play: 'M7 4.5v15l12.5-7.5z', pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', unfull: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  add: 'M12 5v14M5 12h14', text: 'M5 6V4h14v2M12 4v16M9 20h6', design: 'M3 4h18v16H3zM3 14h18M10 14v6',
  music: 'M9 18V5l12-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM21 16a3 3 0 11-6 0 3 3 0 016 0z', open: 'M4 4h16v16H4zM10 9v6l5-3z',
  logo: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z', swap: 'M4 8h13l-3-3M20 16H7l3 3', cut: 'M6 4a2 2 0 100 4 2 2 0 000-4zM6 16a2 2 0 100 4 2 2 0 000-4zM8 7l12 10M8 17L20 7',
  scale: 'M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7', speed: 'M12 13l4-4M4 18a9 9 0 1116 0', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6',
  del: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', back: 'M11 17l-5-5 5-5M18 17l-5-5 5-5', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.8 1.1V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-2.8-1.1l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.8H3a2 2 0 110-4h.1a1.6 1.6 0 001.1-2.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.8-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.8 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.8H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z',
  cal: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', more: 'M5 12h.01M12 12h.01M19 12h.01',
};
const svg = (k, sw = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = s => { s = Math.max(0, s || 0); const m = Math.floor(s / 60), r = Math.floor(s % 60); return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`; };

/* ---------- keadaan tampilan ---------- */
const PPS = 14;          // piksel per detik di timeline
let sel = null;          // berita terpilih (objek kartu) atau null
let sheet = null;        // nama lembar yang terbuka
let rendering = false, scrubbing = false, progX = -1, headT = 0;
let borrowed = [];       // node yang dipinjam ke lembar: [{ node, parent, next }]

const playing = () => state.busy && !rendering;

function busyNote(text) {
  const n = $('hpNote');
  n.textContent = text;
  n.hidden = !text;
}

/* ---------- kerangka ---------- */
function build() {
  document.body.classList.add('hp');
  const app = document.createElement('div');
  app.className = 'hp-app';
  app.id = 'hpApp';
  app.innerHTML = `
    <header class="hp-top">
      <button type="button" class="hp-ib" id="hpClose" aria-label="Kembali ke beranda">${svg('close', 2)}</button>
      <span class="hp-flex"></span>
      <span class="hp-res">1080P</span>
      <button type="button" class="hp-export" id="hpExport">${svg('up', 2.6)}Ekspor</button>
    </header>
    <div class="hp-stage" id="hpStage"><p class="hp-note" id="hpNote" hidden></p></div>
    <div class="hp-ctrl">
      <span class="hp-time" id="hpTime"><b>00:00</b> / 00:00</span>
      <button type="button" class="hp-ib hp-play" id="hpPlay" aria-label="Putar">${svg('play')}</button>
      <span class="hp-ctrl-r"><button type="button" class="hp-ib" id="hpFull" aria-label="Layar penuh">${svg('full', 2)}</button></span>
    </div>
    <div class="hp-tl" id="hpTl">
      <div class="hp-scroll" id="hpScroll"><div class="hp-inner" id="hpInner"></div></div>
      <div class="hp-head" aria-hidden="true"></div>
      <button type="button" class="hp-plus" id="hpPlus" aria-label="Tambah berita">${svg('add', 2.6)}</button>
    </div>
    <nav class="hp-tools" id="hpTools" aria-label="Alat"></nav>
    <section class="hp-sheet" id="hpSheet" hidden>
      <div class="hp-sheethead"><div class="hp-tabs" id="hpTabs" role="tablist"></div><button type="button" class="hp-ib" id="hpDone" aria-label="Selesai">${svg('check', 2.4)}</button></div>
      <div class="hp-sheetbody" id="hpBody"></div>
      <div class="hp-sheetfoot" id="hpFoot" hidden></div>
    </section>`;
  const home = document.createElement('div');
  home.className = 'hp-home';
  home.id = 'hpHome';
  home.innerHTML = `
    <header class="hp-hometop"><span class="hp-flex"></span><button type="button" class="hp-ib" id="hpInfo" aria-label="Tentang aplikasi">${svg('gear')}</button></header>
    <button type="button" class="hp-new" id="hpNew">${svg('add', 2.4)}<span>Proyek baru</span></button>
    <div class="hp-quick">
      <button type="button" data-q="week">${svg('cal')}<span>Pekan ini</span></button>
      <button type="button" data-q="design">${svg('design')}<span>Desain</span></button>
    </div>
    <div class="hp-homehead"><h2>Proyek</h2></div>
    <div class="hp-projects" id="hpProjects"></div>`;
  const exp = document.createElement('div');
  exp.className = 'hp-exp';
  exp.id = 'hpExp';
  exp.hidden = true;
  exp.innerHTML = `
    <header class="hp-top"><button type="button" class="hp-ib" id="hpExpX" aria-label="Batalkan ekspor">${svg('close', 2)}</button></header>
    <div class="hp-expcover" id="hpExpCover"><span id="hpExpPct">0%</span></div>
    <div class="hp-expinfo"><h1 id="hpExpTitle">Mengekspor…</h1><p id="hpExpMsg">Jangan kunci layar atau pindah aplikasi.</p>
      <div class="hp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan ekspor"><i id="hpExpBar"></i></div></div>
    <div class="hp-expmeta"><div><span>Resolusi</span><span>1080 × 1920</span></div><div><span>Frame rate</span><span>30 fps</span></div><div><span>Disimpan ke</span><span>${NATIVE() ? 'Galeri › Lensa Sepekan' : 'Unduhan'}</span></div></div>
    <button type="button" class="hp-expbtn" id="hpExpBtn">Batal</button>`;
  document.body.append(app, exp, home);
  $('hpStage').prepend(document.querySelector('.side .stage'));
}

/* ---------- timeline ---------- */
function thumbOf(it) {
  const src = it.kind === 'photo' ? it.images?.[0] : it.clips?.[0]?.video;
  const key = it.kind === 'photo' ? src : it.clips?.[0];
  if (!src || !key) return null;
  if (it._hpKey === key && it._hpThumb) return it._hpThumb;
  const w0 = src.videoWidth || src.width, h0 = src.videoHeight || src.height;
  if (!w0 || !h0 || (src.readyState !== undefined && (src.readyState < 2 || state.busy))) return null;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 96;
  const k = Math.max(64 / w0, 96 / h0);
  c.getContext('2d').drawImage(src, (64 - w0 * k) / 2, (96 - h0 * k) / 2, w0 * k, h0 * k);
  it._hpKey = key; it._hpThumb = c;
  return c;
}

let missingThumbs = false;
function renderTimeline() {
  const tl = timeline(), inner = $('hpInner'), scroll = $('hpScroll');
  const half = scroll.clientWidth / 2, X = t => half + t * PPS, W = Math.max(1, tl.total * PPS);
  inner.style.width = `${W + half * 2}px`;
  const parts = [];
  for (let t = 0; t <= tl.total + 0.01; t += 2.5) {
    const major = Math.round(t * 2) % 10 === 0;
    parts.push(`<span class="hp-tick${major ? ' major' : ''}" style="left:${X(t)}px">${major ? mmss(t) : '·'}</span>`);
  }
  if (tl.intro) parts.push(`<button type="button" class="hp-chip hp-open" data-k="intro" style="left:${X(0) + 1}px;width:${INTRO * PPS - 2}px">Pembuka</button>`);
  if (tl.outro) parts.push(`<button type="button" class="hp-chip hp-open" data-k="outro" style="left:${X(tl.outroStart) + 1}px;width:${(tl.total - tl.outroStart) * PPS - 2}px">Penutup</button>`);
  missingThumbs = false;
  tl.scenes.forEach((s, i) => {
    const x = X(s.start) + 1, w = s.len * PPS - 2, d = s.data, selCls = sel === s.it ? ' sel' : '';
    const warn = !s.it.ready ? ' warn' : '';
    parts.push(`<button type="button" class="hp-clip${selCls}${warn}" data-i="${i}" style="left:${x}px;width:${w}px" aria-label="Berita ${i + 1}"><canvas width="${Math.round(w)}" height="52"></canvas><b>${String(i + 1).padStart(2, '0')}</b>${selCls ? `<em>${s.len.toFixed(1).replace('.', ',')} dtk</em>` : ''}${!s.segs.length && !s.it.images?.length ? '<i>+ Video/foto</i>' : ''}</button>`);
    if (i > 0 || tl.intro) parts.push(`<span class="hp-join" style="left:${X(s.start)}px"></span>`);
    const label = `${d.navy} ${d.biru}`.trim() || 'Judul berita';
    parts.push(`<button type="button" class="hp-txt" data-i="${i}" style="left:${x}px;width:${w}px"><b>T</b>${esc(label)}</button>`);
  });
  const m = state.music;
  const mName = m ? (m.isDefault ? 'Musik bawaan' : m.file?.name || 'Musik') : '';
  parts.push(m ? `<button type="button" class="hp-mus" style="left:${X(0)}px;width:${W}px">${svg('music', 2.2)}${esc(mName)}</button>`
    : `<button type="button" class="hp-mus empty" style="left:${X(0)}px;width:${Math.min(W, 200)}px">+ Tambah musik</button>`);
  inner.innerHTML = parts.join('');
  // thumbnail berulang di sepanjang klip
  inner.querySelectorAll('.hp-clip').forEach(b => {
    const s = tl.scenes[Number(b.dataset.i)], c = b.querySelector('canvas'), ctx = c.getContext('2d');
    const th = thumbOf(s.it);
    ctx.fillStyle = '#2A2F38'; ctx.fillRect(0, 0, c.width, c.height);
    if (!th) { if (s.segs.length || s.it.images?.length) missingThumbs = true; return; }
    for (let x = 0; x < c.width; x += 36) { ctx.drawImage(th, 0, 18, 64, 92 * 0.75, x, 0, 35, 52); }
  });
  updateTime(headT, tl.total);
}

function updateTime(t, total) {
  $('hpTime').innerHTML = `<b>${mmss(t)}</b> / ${mmss(total ?? timeline().total)}`;
}

/** Posisi garis putar (selalu di tengah): timeline digulir ke detik t. */
function scrollToT(t) {
  const sc = $('hpScroll');
  sc.scrollLeft = t * PPS;
  progX = sc.scrollLeft; // event scroll yang menyusul dari perubahan ini bukan geseran pengguna
  headT = t;
}

function initScroll() {
  const scroll = $('hpScroll');
  let raf = 0, idle = 0;
  scroll.addEventListener('scroll', () => {
    if (Math.abs(scroll.scrollLeft - progX) < 1.5) return;
    progX = -1;
    const tl = timeline();
    headT = Math.max(0, Math.min(tl.total, scroll.scrollLeft / PPS));
    updateTime(headT, tl.total);
    if (rendering) return;
    if (playing()) { $('putar').click(); return; } // menyentuh timeline saat diputar = jeda (seperti CapCut)
    scrubbing = true;
    if (state.still) { state.still = null; document.dispatchEvent(new Event('still-changed')); }
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; drawAt(timeline(), headT); });
    clearTimeout(idle);
    idle = setTimeout(() => { scrubbing = false; document.dispatchEvent(new CustomEvent('preview-seek', { detail: { t: headT } })); }, 120);
  }, { passive: true });
  document.addEventListener('preview-time', e => {
    headT = e.detail.t;
    scroll.scrollLeft = headT * PPS;
    progX = scroll.scrollLeft;
    updateTime(headT, e.detail.total);
  });
  $('hpInner').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || rendering) return;
    if (playing()) $('putar').click();
    const tl = timeline();
    if (b.classList.contains('hp-clip')) { const it = tl.scenes[Number(b.dataset.i)].it; sel === it ? selectItem(null) : selectItem(it); }
    else if (b.classList.contains('hp-txt')) { selectItem(tl.scenes[Number(b.dataset.i)].it); openSheet('text', 'judul'); }
    else if (b.classList.contains('hp-mus')) openSheet('music');
    else if (b.classList.contains('hp-open')) { selectItem(null); openSheet('design', 'open'); }
  });
}

/* ---------- pilihan berita ---------- */
function selectItem(it) {
  if (sheet && sheet !== 'design' && sheet !== 'music' && sheet !== 'logo') closeSheet();
  sel = it;
  if (it) {
    const s = timeline().scenes.find(x => x.it === it);
    if (s) { const t = s.start + Math.min(1.5, s.len / 2); scrollToT(t); updateTime(t); document.dispatchEvent(new CustomEvent('preview-seek', { detail: { t } })); }
    showStill(it);
  } else if (state.still) { state.still = null; document.dispatchEvent(new Event('still-changed')); }
  renderTools();
  renderTimeline();
}

/** Berita di posisi garis putar (atau yang pertama). */
function itemAtHead() {
  const tl = timeline();
  const s = tl.scenes.find(x => headT >= x.start && headT < x.start + x.len) || tl.scenes[0];
  return s?.it || null;
}

/* ---------- lembar pengaturan ---------- */
function borrow(node, into) {
  if (!node) return;
  borrowed.push({ node, parent: node.parentNode, next: node.nextSibling });
  into.append(node);
}
function giveBack() {
  for (const { node, parent, next } of borrowed.reverse()) parent.insertBefore(node, next && next.parentNode === parent ? next : null);
  borrowed = [];
}

const SHEETS = {
  text: { tabs: [['judul', 'Judul'], ['ket', 'Keterangan'], ['kota', 'Kota & tgl']], card: true, nav: true },
  trim: { tabs: [['potong', 'Potong & video']], card: true },
  scale: { tabs: [['skala', 'Skala & posisi']], card: true },
  speed: { tabs: [['speed', 'Kecepatan']], card: true },
  design: { tabs: [['panel', 'Panel'], ['header', 'Header'], ['open', 'Pembuka']] },
  music: { tabs: [['music', 'Musik latar']] },
  logo: { tabs: [['logo', 'Logo']] },
};
let tab = null;

function openSheet(name, which) {
  // Android: kolom yang masih fokus saat lembar dibangun ulang meninggalkan 'hantu' teks/keyboard di posisi lama.
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  const def = SHEETS[name];
  if (!def) return;
  if (def.card) { if (!sel) { const it = itemAtHead(); if (!it) return toast('Tambahkan berita dulu'); selectItem(it); } }
  giveBack();
  sheet = name;
  tab = which && def.tabs.some(([k]) => k === which) ? which : def.tabs[0][0];
  const body = $('hpBody');
  body.innerHTML = '';
  body.classList.remove('noket');
  body.dataset.mode = tab;
  $('hpSheet').dataset.sheet = name;
  if (def.card) {
    borrow(sel.el, body);
    sel.el.classList.remove('collapsed');
    sel.el.querySelector('.adv')?.setAttribute('open', '');
    if (tab === 'ket') body.prepend(ketToggle(), sizeSlider('kSc', 'Ukuran keterangan'));
    if (tab === 'judul') body.prepend(sizeSlider('jSc', 'Ukuran judul'));
    if (name === 'scale') body.insertAdjacentHTML('beforeend', '<p class="hp-hint">Bisa juga langsung di pratinjau: geser untuk memindah, cubit dua jari untuk memperbesar, ketuk dua kali untuk mengatur ulang.</p>');
    showStill(sel);
  } else fillSheet(name, body);
  renderTabs();
  renderFoot();
  $('hpSheet').hidden = false;
  document.body.classList.add('hp-sheet-open');
  body.scrollTop = 0;
}

function fillSheet(name, body) {
  const atur = [...document.querySelectorAll('section[data-tab="atur"]')]; // desain, opening, musik, logo
  if (name === 'design') {
    if (tab === 'panel') body.append(designGrid());
    else if (tab === 'header') body.append(headerPick());
    else {
      const box = document.createElement('div');
      box.className = 'hp-pane';
      body.append(box);
      borrow(atur[1].querySelector('.toggles'), box);
      borrow(document.querySelector('.periode'), box);
    }
  } else if (name === 'music') {
    const box = document.createElement('div');
    box.className = 'hp-pane';
    body.append(box);
    borrow(atur[2].querySelector('.music'), box);
    borrow(atur[2].querySelector('.sliders'), box);
  } else if (name === 'logo') {
    const box = document.createElement('div');
    box.className = 'hp-pane';
    body.append(box);
    borrow($('logoBox'), box);
  }
}

function renderTabs() {
  const def = SHEETS[sheet];
  $('hpTabs').innerHTML = def.tabs.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === tab}">${l}</button>`).join('');
}
function renderFoot() {
  const foot = $('hpFoot'), def = SHEETS[sheet];
  if (sheet === 'design' && tab === 'panel') { foot.hidden = false; foot.innerHTML = `<span>${svg('check', 2.4)}Berlaku untuk semua berita</span>`; return; }
  if (!def.nav || !sel) { foot.hidden = true; return; }
  const i = state.items.indexOf(sel), n = state.items.length;
  foot.hidden = false;
  const nb = (d, ok, label) => `<button type="button" data-nav="${d}" ${ok ? '' : 'disabled style="visibility:hidden"'}>${label}</button>`;
  foot.innerHTML = nb(-1, i > 0, `‹ Berita ${String(i).padStart(2, '0')}`) + `<b>${String(i + 1).padStart(2, '0')} / ${n}</b>` + nb(1, i < n - 1, `Berita ${String(i + 2).padStart(2, '0')} ›`);
}

function closeSheet() {
  // Android: kolom yang masih fokus saat lembar dibangun ulang meninggalkan 'hantu' teks/keyboard di posisi lama.
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  giveBack();
  sheet = null;
  $('hpSheet').hidden = true;
  $('hpBody').innerHTML = '';
  document.body.classList.remove('hp-sheet-open');
  renderTimeline();
}

/** Pakai keterangan atau judul saja (berlaku untuk semua berita, ikut tersimpan di project). */
function ketToggle() {
  const row = document.createElement('label');
  row.className = 'hp-swrow';
  row.innerHTML = '<span><b>Tampilkan keterangan</b><small>Berlaku untuk semua berita. Matikan untuk judul saja.</small></span><input type="checkbox" class="switch">';
  const box = row.querySelector('input');
  box.checked = !state.design.noKet;
  $('hpBody').classList.toggle('noket', !box.checked);
  box.addEventListener('change', () => {
    state.design = { ...state.design, noKet: !box.checked };
    saveChoice(state.design);
    $('hpBody').classList.toggle('noket', !box.checked);
    designThumbs?.clear();
    document.dispatchEvent(new Event('project-dirty'));
    if (sel) showStill(sel);
  });
  return row;
}

/** Besar huruf judul / keterangan (70–140%, berlaku untuk semua berita, ikut tersimpan di project). */
function sizeSlider(key, label) {
  const box = document.createElement('label');
  box.className = 'hp-size';
  const v = state.design[key] || 100;
  box.innerHTML = `<b>${label}</b><span class="hp-srow"><input type="range" min="70" max="140" step="5" value="${v}" aria-label="${label}"><em>${v}%</em></span>`;
  const input = box.querySelector('input'), out = box.querySelector('em');
  let raf = 0, t = 0;
  input.addEventListener('input', () => {
    out.textContent = `${input.value}%`;
    state.design = { ...state.design, [key]: Number(input.value) };
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (sel) showStill(sel); });
    clearTimeout(t);
    t = setTimeout(() => { saveChoice(state.design); designThumbs?.clear(); document.dispatchEvent(new Event('project-dirty')); }, 400);
  });
  box.addEventListener('dblclick', () => { input.value = 100; input.dispatchEvent(new Event('input')); });
  return box;
}

/* desain: kartu bergambar desain asli (digambar sekali dengan contoh berita) */
let designThumbs = null;
function designGrid() {
  const grid = document.createElement('div');
  grid.className = 'hp-dgrid';
  const cur = state.design.design;
  const list = visibleDesigns(cur);
  grid.innerHTML = list.map(d => `<button type="button" data-d="${d.id}" class="${d.id === cur ? 'on' : ''}"><span class="hp-dimg"></span><span class="hp-dname">${esc(d.name.replace(/^\d+ · /, ''))}</span></button>`).join('');
  designThumbs ||= new Map();
  const sample = { tanggal: 'Selasa, 24 November 2026', kota: 'Marabahan', navy: 'Petani Karet Batola Ikuti', biru: 'Pelatihan Penyadapan Ramah Lingkungan',
    ket: 'Sebanyak 40 petani karet Barito Kuala mengikuti pelatihan teknik penyadapan yang menjaga produktivitas sekaligus umur tanaman.', no: 4, total: 10, scale: 1, offX: 0, offY: 0, tfs: [] };
  let k = 0;
  const step = () => { // satu desain per frame agar lembar langsung terbuka
    const b = grid.children[k++];
    if (!b) return;
    const id = b.dataset.d, key = `${id}/${state.design.header}/${state.design.noKet ? 0 : 1}/${state.design.jSc || 100}/${state.design.kSc || 100}`;
    let c = designThumbs.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = 180; c.height = 320;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 320);
      g.addColorStop(0, '#5E7A55'); g.addColorStop(0.6, '#3D5638'); g.addColorStop(1, '#2C3E2A');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 180, 320);
      ctx.save(); ctx.scale(180 / 1080, 320 / 1920);
      setLogos(state.logos);
      try { drawDesign(ctx, sample, { ...state.design, design: id }); } catch (e) { console.warn(e); }
      ctx.restore();
      designThumbs.set(key, c);
    }
    const img = c.cloneNode();
    img.getContext('2d').drawImage(c, 0, 0);
    b.querySelector('.hp-dimg').append(img);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    $('desain').value = b.dataset.d;
    $('desain').dispatchEvent(new Event('change'));
    grid.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', x === b));
    document.dispatchEvent(new Event('project-dirty'));
  });
  return grid;
}

function headerPick() {
  const box = document.createElement('div');
  box.className = 'hp-pane';
  const opts = [['center', 'Logo tengah', 'Tanggal tampil di panel berita'], ['side', 'Logo kiri + tanggal', 'Tanggal di kanan atas']];
  box.innerHTML = `<div class="hp-seg" role="radiogroup" aria-label="Header">${opts.map(([v, l, s]) => `<button type="button" role="radio" data-h="${v}" aria-checked="${state.design.header === v}"><b>${l}</b><small>${s}</small></button>`).join('')}</div>`;
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-h]');
    if (!b) return;
    $('desainHeader').value = b.dataset.h;
    $('desainHeader').dispatchEvent(new Event('change'));
    box.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    document.dispatchEvent(new Event('project-dirty'));
  });
  return box;
}

/* ---------- menu bawah ---------- */
function renderTools() {
  const bar = $('hpTools');
  const isVideo = sel && sel.kind !== 'photo';
  const tools = sel
    ? [['swap', 'Ganti', () => pickInto(sel.el.querySelector('.fVideo'))], ['cut', 'Potong', () => openSheet('trim')], ['text', 'Teks', () => openSheet('text')],
       ['scale', 'Skala', () => openSheet('scale')], ...(isVideo ? [['speed', 'Kecepatan', () => openSheet('speed')]] : []),
       ['left', 'Geser kiri', () => move(-1)], ['right', 'Geser kanan', () => move(1)], ['del', 'Hapus', removeSel]]
    : [['add', 'Berita', addNews], ['text', 'Teks', () => openSheet('text')], ['design', 'Desain', () => openSheet('design')],
       ['music', 'Musik', () => openSheet('music')], ['open', 'Pembuka', () => openSheet('design', 'open')], ['logo', 'Logo', () => openSheet('logo')]];
  bar.innerHTML = (sel ? `<button type="button" class="hp-back" aria-label="Kembali">${svg('back', 2)}</button>` : '')
    + tools.map(([ic, label], i) => `<button type="button" data-t="${i}"${ic === 'del' ? ' class="danger"' : ''}>${svg(ic)}<span>${label}</span></button>`).join('');
  bar.onclick = e => {
    const b = e.target.closest('button');
    if (!b || rendering) return;
    if (playing()) $('putar').click();
    if (b.classList.contains('hp-back')) return selectItem(null);
    tools[Number(b.dataset.t)]?.[2]();
  };
  bar.scrollLeft = 0;
}

function move(dir) {
  if (!sel) return;
  giveBack();
  moveItem(sel, dir);
  selectItem(sel);
}
function removeSel() {
  if (!sel || !confirm(`Hapus berita ${state.items.indexOf(sel) + 1}?`)) return;
  const it = sel;
  closeSheet();
  sel = null;
  it.el.querySelector('.hapus').click();
  renderTools();
  setTimeout(renderTimeline, 50);
}
function addNews() {
  if (state.busy) return;
  $('tambah').click();
  const it = state.items.at(-1);
  selectItem(it);
  pickInto(it.el.querySelector('.fVideo'));
}

/* ---------- ekspor ---------- */
function startExport(problem) {
  if (state.busy) { if (playing()) $('putar').click(); else return; }
  const err = problem(timeline(), true);
  if (err) return toast(err);
  rendering = true;
  closeSheet();
  selectItem(null);
  const exp = $('hpExp');
  exp.hidden = false;
  exp.classList.remove('done', 'fail');
  $('hpExpTitle').textContent = 'Mengekspor…';
  $('hpExpMsg').textContent = 'Jangan kunci layar atau pindah aplikasi.';
  $('hpExpBtn').textContent = 'Batal';
  $('hpExpCover').prepend(document.querySelector('.stage'));
  $('render').click();
  const poll = setInterval(() => {
    const pct = Math.round(parseFloat($('prog').style.width) || 0);
    $('hpExpPct').textContent = `${pct}%`;
    $('hpExpBar').style.width = `${pct}%`;
    const msg = $('status').textContent;
    if (state.busy) { if (/Menyusun|audio|Mengemas|Galeri/i.test(msg)) $('hpExpMsg').textContent = `${msg.replace(/ · sisa.*/, '')} · jangan kunci layar.`; return; }
    clearInterval(poll);
    const ok = !$('status').classList.contains('err');
    exp.classList.add(ok ? 'done' : 'fail');
    $('hpExpTitle').textContent = ok ? 'Video tersimpan' : /dihentikan/i.test(msg) ? 'Ekspor dibatalkan' : 'Ekspor gagal';
    $('hpExpMsg').textContent = ok ? (state.lastSaved?.gallery ? `Buka Galeri › ${state.lastSaved.folder}.` : msg) : msg;
    $('hpExpPct').textContent = ok ? '✓' : '';
    $('hpExpBtn').textContent = 'Kembali ke editor';
  }, 200);
}
function closeExport() {
  if (state.busy) { $('putar').click(); return; } // batal
  rendering = false;
  $('hpExp').hidden = true;
  $('hpStage').prepend(document.querySelector('.stage'));
  showStill(sel || undefined);
  renderTimeline();
}

/* ---------- beranda ---------- */
async function renderHome() {
  const list = await listProjects(), box = $('hpProjects'), cur = currentProjectId();
  const fmt = ts => new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  box.innerHTML = list.length ? list.map(p => `
    <div class="hp-proj" data-id="${p.id}">
      <button type="button" class="hp-projopen">
        <span class="hp-projimg">${p.thumb ? `<img src="${p.thumb}" alt="">` : ''}</span>
        <span class="hp-projtxt"><b>${esc(p.name)}</b><small>${p.id === cur ? 'Terakhir dibuka · ' : ''}${fmt(p.updated)} · ${p.n} berita</small></span>
      </button>
      <button type="button" class="hp-ib hp-projmore" aria-label="Menu proyek ${esc(p.name)}">${svg('more', 3)}</button>
    </div>`).join('') : '<p class="hp-empty">Belum ada proyek. Ketuk Proyek baru untuk mulai.</p>';
}
function showHome(on) {
  $('hpHome').hidden = !on;
  if (on) { if (playing()) $('putar').click(); closeSheet(); selectItem(null); renderHome(); }
  else setTimeout(() => { renderTimeline(); showStill(); }, 60);
}
const weekRange = () => {
  const d = new Date(), day = (d.getDay() + 6) % 7, mon = new Date(d);
  mon.setDate(d.getDate() - day);
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  const iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  return { dari: iso(mon), sampai: iso(sun) };
};
function initHome() {
  $('hpNew').addEventListener('click', async () => { await createProject(weekRange()); showHome(false); });
  $('hpHome').querySelector('.hp-quick').addEventListener('click', async e => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    if (b.dataset.q === 'week') { await createProject(weekRange()); showHome(false); }
    else { showHome(false); openSheet('design'); }
  });
  $('hpProjects').addEventListener('click', async e => {
    const row = e.target.closest('.hp-proj');
    if (!row) return;
    const id = row.dataset.id;
    if (e.target.closest('.hp-projopen')) {
      busyNote('Membuka proyek…');
      const ok = await openProject(id);
      busyNote('');
      if (ok) showHome(false);
      return;
    }
    const name = row.querySelector('b').textContent;
    const act = prompt(`"${name}"\nKetik 1 untuk ganti nama, 2 untuk hapus:`, '');
    if (act === '1') {
      const nn = prompt('Nama proyek:', name);
      if (nn && nn.trim()) { if (id !== currentProjectId()) await openProject(id); await renameProject(nn.trim()); setTimeout(renderHome, 1700); }
    } else if (act === '2' && confirm(`Hapus proyek "${name}" beserta video/fotonya dari HP ini?`)) {
      await deleteProject(id);
      renderHome();
    }
  });
  $('hpInfo').addEventListener('click', () => toast(`Lensa Sepekan ${$('verNo').textContent} · Disbunnak Kalsel`));
}

/* ---------- mulai ---------- */
export function initHpUI({ problem }) {
  build();
  initScroll();
  initHome();
  $('hpClose').addEventListener('click', () => showHome(true));
  $('hpPlus').addEventListener('click', () => { if (!rendering) { if (playing()) $('putar').click(); addNews(); } });
  $('hpExport').addEventListener('click', () => startExport(problem));
  $('hpExpBtn').addEventListener('click', closeExport);
  $('hpExpX').addEventListener('click', closeExport);
  $('hpDone').addEventListener('click', closeSheet);
  // slider minimalis: bagian kiri garis berwarna putih (--p)
  const fill = el => { const a = +el.min || 0, b = +el.max || 100; el.style.setProperty('--p', `${((el.value - a) / (b - a)) * 100}%`); };
  $('hpBody').addEventListener('input', e => { if (e.target.type === 'range') fill(e.target); }, true);
  new MutationObserver(() => $('hpBody').querySelectorAll('input[type=range]').forEach(fill)).observe($('hpBody'), { childList: true, subtree: true });
  // APK: kotak pilih video/foto di lembar memakai pemilih Galeri Android
  $('hpBody').addEventListener('click', e => {
    const d = e.target.closest('.drop'), inp = d?.querySelector('input.fVideo, input.fVideo2');
    if (!inp || !plugin('MediaImport')) return;
    e.preventDefault();
    pickInto(inp);
  }, true);
  $('hpTabs').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && b.dataset.k !== tab) openSheet(sheet, b.dataset.k); });
  $('hpFoot').addEventListener('click', e => {
    const b = e.target.closest('[data-nav]');
    if (!b || !sel) return;
    const next = state.items[state.items.indexOf(sel) + Number(b.dataset.nav)];
    if (!next) return;
    const keep = [sheet, tab];
    giveBack();
    selectItem(next);
    openSheet(...keep);
  });
  $('hpPlay').addEventListener('click', () => {
    if (rendering) return;
    if (sheet) closeSheet();
    if (!playing()) { const tl = timeline(); if (headT >= tl.total - 0.2) { scrollToT(0); document.dispatchEvent(new CustomEvent('preview-seek', { detail: { t: 0 } })); } }
    $('putar').click();
  });
  const syncPlay = () => { $('hpPlay').innerHTML = svg(playing() ? 'pause' : 'play'); $('hpPlay').setAttribute('aria-label', playing() ? 'Jeda' : 'Putar'); };
  new MutationObserver(syncPlay).observe($('putar'), { childList: true, characterData: true, subtree: true });
  const setFull = on => { document.body.classList.toggle('hp-full', on); $('hpFull').innerHTML = svg(on ? 'unfull' : 'full', 2); };
  $('hpFull').addEventListener('click', () => setFull(!document.body.classList.contains('hp-full')));
  // pesan galat dari modul lama → notifikasi
  new MutationObserver(() => { if ($('status').classList.contains('err') && !rendering) toast($('status').textContent); })
    .observe($('status'), { attributes: true, childList: true, characterData: true, subtree: true });

  // timeline ikut berubah saat isi berubah (tidak saat diputar/digeser)
  let t = 0;
  const refresh = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (sel && !state.items.includes(sel)) { sel = null; renderTools(); }
      if (!playing() && !scrubbing) renderTimeline();
      if (sheet && SHEETS[sheet].nav) renderFoot();
    }, 200);
  };
  for (const ev of ['project-dirty', 'input', 'change', 'design-restored']) document.addEventListener(ev, refresh);
  new MutationObserver(refresh).observe($('daftar'), { childList: true });
  // modul lama menampilkan berita yang baru dimuat; tanpa pilihan, pratinjau tetap mengikuti garis putar
  document.addEventListener('still-changed', () => {
    if (state.busy || rendering || !$('hpHome').hidden) return;
    if (sel) { if (state.still !== sel && state.items.includes(sel)) setTimeout(() => showStill(sel), 0); return; }
    setTimeout(() => { if (!sel && !state.busy) { state.still = null; drawAt(timeline(), headT); } }, 0);
  });
  setInterval(() => { if (missingThumbs && !state.busy && !scrubbing) renderTimeline(); }, 1500);
  addEventListener('resize', () => { renderTimeline(); scrollToT(headT); });

  // tombol kembali Android: tutup lembar → lepas pilihan → keluar layar penuh → beranda → keluar
  plugin('App')?.addListener('backButton', () => {
    if (!$('hpExp').hidden) return closeExport();
    if (document.body.classList.contains('hp-full')) return setFull(false);
    if (sheet) return closeSheet();
    if (sel) return selectItem(null);
    if ($('hpHome').hidden) return showHome(true);
    plugin('App').exitApp();
  });

  syncPlay();
  renderTools();
  renderTimeline();
  scrollToT(0);
  if (qs.get('home') === '0') $('hpHome').hidden = true; else renderHome();
}

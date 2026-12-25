// Tampilan ala CapCut (tampilan utama; tampilan lama: ?ui=lama): pratinjau di atas, timeline berita, toolbar ikon,
// dan lembar pengaturan dari bawah. Semua kontrol lama dipindahkan (bukan disalin), jadi seluruh fitur tetap jalan.
import { state } from './state.js';
import { $ } from './dom.js';
import { showStill, timeline, openCard, moveItem } from './form.js';
import { drawAt } from './preview.js';
import { visibleDesigns, drawDesign, setLogos, saveChoice } from './designs.js';

/** Layar lebar (aplikasi PC & browser desktop): tata letak editor dengan panel kiri dan timeline berskala waktu (css/pc.css). */
const WIDE = matchMedia('(min-width: 900px)');

const ICONS = {
  media: '<path d="M4 6h11v12H4z"/><path d="M15 10l5-3v10l-5-3"/>',
  text: '<path d="M5 6h14M12 6v13M9 19h6"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  design: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15h16M9 15v5"/>',
  open: '<path d="M5 4l14 8-14 8z"/>',
  logo: '<circle cx="12" cy="10" r="5"/><path d="M8 20l4-5 4 5"/>',
  proj: '<path d="M4 7h6l2 2h8v10H4z"/>',
  up: '<path d="M15 6l-6 6 6 6"/>', down: '<path d="M9 6l6 6-6 6"/>',
  del: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  play: '<path d="M7 5l12 7-12 7z"/>', pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', unfull: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
const mmss = s => { const r = Math.round(s || 0); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; };

const clock = s => { const d = Math.floor((s || 0) * 10 + 0.001); return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')},${d % 10}`; };

let sel = null;          // kartu berita terpilih, 'intro', atau 'outro'
const sheets = {};       // nama → { title, node }
let sheetBox, sheetTitle, sheetBody, current = null, ntab = 'media';

/** Tab di lembar Berita (seperti tab Template/Font/Gaya di CapCut): satu kelompok kontrol per tab, tanpa gulir panjang. */
function newsTabs() {
  return [['media', 'Media'], ['teks', 'Judul & keterangan'], ['lanjut', 'Lanjutan']];
}
function renderTabs() {
  const bar = $('ccTabs');
  updateNotice(); syncTxSet();
  if (WIDE.matches) { // PC: panel cukup tinggi, semua kontrol berita tampil sekaligus tanpa tab
    bar.hidden = true; sheetBox.removeAttribute('data-ntab');
    sel?.el?.querySelector('.adv')?.setAttribute('open', '');
    return;
  }
  if (current !== 'news') { bar.hidden = true; sheetBox.removeAttribute('data-ntab'); return; }
  const tabs = newsTabs();
  if (!tabs.some(([k]) => k === ntab)) ntab = 'media';
  bar.hidden = false;
  bar.innerHTML = tabs.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === ntab}">${l}</button>`).join('');
  sheetBox.dataset.ntab = ntab;
  syncTxSet();
  if (ntab === 'lanjut') sel?.el?.querySelector('.adv')?.setAttribute('open', '');
}

/* Pengaturan teks untuk SEMUA berita (sama dengan versi HP/APK): tampilkan keterangan, ukuran judul, ukuran keterangan. */
let txset = null;
function txSetBuild() {
  txset = el('div', 'cc-txset', `
    <label class="cc-swrow"><span><b>Tampilkan keterangan</b><small>Berlaku untuk semua berita. Matikan untuk judul saja.</small></span><input type="checkbox" class="switch" data-tx="ket"></label>
    <label class="cc-size"><b>Ukuran judul</b><span class="cc-srow"><input type="range" min="70" max="140" step="5" data-tx="jSc" aria-label="Ukuran judul"><em></em></span></label>
    <label class="cc-size" data-txk><b>Ukuran keterangan</b><span class="cc-srow"><input type="range" min="70" max="140" step="5" data-tx="kSc" aria-label="Ukuran keterangan"><em></em></span></label>`);
  txset.hidden = true;
  let raf = 0, t = 0;
  const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const it = sel && typeof sel === 'object' ? sel : WIDE.matches ? state.items[0] : null; if (it) showStill(it); }); };
  const save = () => { clearTimeout(t); t = setTimeout(() => { saveChoice(state.design); document.dispatchEvent(new Event('project-dirty')); if (current === 'design') renderDesigns(); }, 300); };
  txset.addEventListener('input', e => {
    const k = e.target.dataset.tx;
    if (!k) return;
    e.stopPropagation();
    if (k === 'ket') state.design = { ...state.design, noKet: !e.target.checked };
    else state.design = { ...state.design, [k]: Number(e.target.value) };
    syncTxSet(); redraw(); save();
  });
  txset.addEventListener('change', e => e.stopPropagation());
  txset.addEventListener('dblclick', e => { const r = e.target.closest('.cc-size')?.querySelector('input'); if (r) { r.value = 100; r.dispatchEvent(new Event('input', { bubbles: true })); } });
  return txset;
}
function syncTxSet() {
  if (!txset) return;
  // PC: berlaku untuk semua berita → tempatnya di panel Desain; HP/jendela sempit: tab "Judul & keterangan"
  const home = sheets[WIDE.matches ? 'design' : 'news']?.node;
  if (home && txset.parentElement !== home) WIDE.matches ? home.append(txset) : home.prepend(txset);
  $('daftar').classList.toggle('noket', !!state.design.noKet);
  const show = WIDE.matches ? current === 'design' : current === 'news' && ntab === 'teks' && sel && typeof sel === 'object';
  txset.hidden = !show;
  if (!show) return;
  const d = state.design;
  txset.querySelector('[data-tx="ket"]').checked = !d.noKet;
  for (const k of ['jSc', 'kSc']) {
    const r = txset.querySelector(`[data-tx="${k}"]`), v = d[k] || 100;
    r.value = v; r.style.setProperty('--p', `${((v - 70) / 70) * 100}%`);
    r.nextElementSibling.textContent = `${v}%`;
  }
  txset.querySelector('[data-txk]').classList.toggle('dim', !!d.noKet);
}

/** PC: tombol kembali ke daftar + penjelasan bila berita yang dibuka belum siap. */
function updateNotice() {
  const one = current === 'news' && sel && typeof sel === 'object';
  $('ccBack').hidden = !(WIDE.matches && one);
  const tag = one ? sel.el.querySelector('.durasi') : null, warn = tag?.classList.contains('warn');
  $('ccNotice').hidden = !(WIDE.matches && warn);
  if (warn) $('ccNotice').textContent = tag.textContent;
}

function openSheet(name) {
  const s = sheets[name];
  if (!s) return;
  for (const k in sheets) sheets[k].node.hidden = k !== name;
  sheetTitle.textContent = typeof s.title === 'function' ? s.title() : s.title;
  current = name;
  if (name === 'design') renderDesigns();
  if (name === 'export') renderChecks();
  document.body.classList.add('cc-sheet-open');
  renderTabs();
  document.querySelectorAll('.cc-tool').forEach(b => b.classList.toggle('on', b.dataset.sheet === name));
  sheetBody.scrollTop = 0;
}
function closeSheet() {
  if (WIDE.matches && current !== 'news') return openSheet('news'); // layar lebar: panel kanan selalu tampil
  current = null;
  document.body.classList.remove('cc-sheet-open');
  renderTabs();
  document.querySelectorAll('.cc-tool').forEach(b => b.classList.remove('on'));
}

/** Pilih berita di timeline: pratinjau + kartu itu saja yang tampil di lembar "Berita". */
function select(it, openIt = true) {
  sel = it;
  document.querySelectorAll('#daftar > .news').forEach(n => n.classList.toggle('cc-sel', n === it?.el));
  $('daftar').classList.toggle('has-sel', !!(it && typeof it === 'object'));
  if (it && typeof it === 'object') { openCard(it, true); showStill(it); if (openIt) openSheet('news'); }
  else showStill(it || undefined);
  // posisi putar ikut pindah ke awal klip yang dipilih
  const tl = timeline(), sc = it && typeof it === 'object' ? tl.scenes.find(x => x.it === it) : null;
  const t = sc ? sc.start : it === 'outro' ? (tl.outroStart || 0) : 0;
  document.dispatchEvent(new CustomEvent('preview-seek', { detail: { t } }));
  placeHead(t);
  renderTimeline();
  renderTools();
  renderTabs();
}

function thumb(it, cv) {
  const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  const src = it.kind === 'photo' ? it.images?.[0] : it.clips[0]?.video;
  const sw = src?.videoWidth || src?.width, sh = src?.videoHeight || src?.height;
  ctx.fillStyle = '#23262D'; ctx.fillRect(0, 0, w, h);
  if (sw && sh) { const k = Math.max(w / sw, h / sh); ctx.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); }
}

function renderTimeline() {
  if (WIDE.matches) return renderWideTimeline();
  const row = $('ccTimeline');
  row.style.height = '';
  const tl = timeline();
  row.innerHTML = '<div class="cc-head" id="ccHead" hidden><i></i></div>';
  const chip = (key, label, on) => {
    const b = el('button', `cc-chip${sel === key ? ' sel' : ''}${on ? '' : ' off'}`, `<span>${label}</span>`);
    b.type = 'button';
    b.addEventListener('click', () => { select(key, false); openSheet(key === 'intro' ? 'opening' : 'opening'); });
    row.append(b);
  };
  chip('intro', 'Opening', $('pakaiOpening').checked);
  state.items.forEach((it, i) => {
    const scene = tl.scenes.find(s => s.it === it);
    const d = it.read();
    const b = el('button', `cc-clip${sel === it ? ' sel' : ''}${it.ready ? '' : ' warn'}`);
    b.type = 'button';
    const cv = Object.assign(document.createElement('canvas'), { width: 84, height: 150 });
    thumb(it, cv);
    b.append(cv, el('span', 'cc-no', String(i + 1).padStart(2, '0')), el('span', 'cc-dur', mmss(scene?.len)),
      el('span', 'cc-cap', (`${d.navy} ${d.biru}`.trim() || 'Berita tanpa judul').replace(/[<&]/g, '')));
    b.addEventListener('click', () => select(it));
    row.append(b);
  });
  const add = el('button', 'cc-add', '<span>+</span><small>Berita</small>');
  add.type = 'button';
  add.addEventListener('click', () => { if (state.busy) return; $('tambah').click(); select(state.items.at(-1)); });
  row.append(add);
  chip('outro', 'Penutup', $('pakaiPenutup').checked);
  $('ccTotal').textContent = $('totalDur').textContent;
  $('ccTotal').classList.toggle('warn', $('totalDur').classList.contains('warn'));
  placeHead(headT);
}

/* ---------- timeline PC: posisi & lebar tiap klip mengikuti waktu tayangnya ---------- */
const PAD = 16, peaksOf = new WeakMap();
/** Puncak gelombang musik, 20 titik per detik (dihitung sekali per file). */
function peaks(buffer) {
  let p = peaksOf.get(buffer);
  if (p) return p;
  const ch = buffer.getChannelData(0), step = Math.floor(buffer.sampleRate / 20);
  p = new Float32Array(Math.floor(ch.length / step));
  for (let i = 0; i < p.length; i++) { let m = 0; for (let k = i * step; k < (i + 1) * step; k += 16) m = Math.max(m, Math.abs(ch[k])); p[i] = m; }
  peaksOf.set(buffer, p);
  return p;
}
function hidpi(w, h) {
  const k = Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.round(h * k);
  c.style.cssText = `width:${w}px;height:${h}px`;
  const x = c.getContext('2d'); x.scale(k, k);
  return [c, x];
}
/** Deretan gambar di sepanjang klip: foto sesuai jatah waktunya, video sesuai cuplikannya. */
function filmstrip(it, w, h) {
  const [c, x] = hidpi(w, h), slot = h * 0.72;
  x.fillStyle = '#2C2C2F'; x.fillRect(0, 0, w, h);
  const photos = it.kind === 'photo' ? it.images || [] : null, clip = it.clips?.[0];
  for (let px = 0; px < w; px += slot) {
    const f = Math.min(0.999, px / w);
    const src = photos ? photos[Math.floor(f * photos.length)] : clip?.thumbs ? clip.thumbs[Math.floor(f * clip.thumbs.length)] : clip?.video;
    const sw = src?.videoWidth || src?.width, sh = src?.videoHeight || src?.height;
    if (!sw || !sh) continue;
    const k = Math.max(slot / sw, h / sh);
    x.save(); x.beginPath(); x.rect(px, 0, slot, h); x.clip();
    x.drawImage(src, px + (slot - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k);
    x.restore();
  }
  return c;
}
function renderWideTimeline() {
  const row = $('ccTimeline'), tl = timeline(), keep = row.scrollLeft;
  const total = Math.max(1, tl.total), pps = Math.min(40, Math.max(12, (row.clientWidth - PAD * 2) / total));
  row.innerHTML = '<div class="cc-head" id="ccHead" hidden><i></i></div>';
  const put = (node, a, len, gap = 2) => { node.style.left = `${PAD + a * pps}px`; node.style.width = `${Math.max(8, len * pps - gap)}px`; row.append(node); return Math.max(8, len * pps - gap); };
  // penggaris detik
  const ruler = el('div', 'pc-ruler'), every = pps >= 30 ? 2 : pps >= 18 ? 5 : 10;
  put(ruler, 0, total, 0);
  for (let s = 0; s <= total; s += every) { const t = el('span', '', mmss(s)); t.style.left = `${s * pps}px`; ruler.append(t); }
  const chip = (key, label, a, len) => {
    const b = el('button', `cc-chip${sel === key ? ' sel' : ''}`, `<span>${label}</span>`);
    b.type = 'button'; b.title = label;
    b.addEventListener('click', () => { if (state.busy) return; select(key, false); openSheet('opening'); });
    put(b, a, len);
  };
  if (tl.intro) chip('intro', 'Opening', 0, tl.scenes[0]?.start ?? tl.outroStart ?? tl.total);
  state.items.forEach((it, i) => {
    const s = tl.scenes.find(x => x.it === it);
    if (!s) return;
    const d = it.read(), title = `${d.navy} ${d.biru}`.trim() || 'Berita tanpa judul';
    const b = el('button', `cc-clip${sel === it ? ' sel' : ''}${it.ready ? '' : ' warn'}`);
    b.type = 'button'; b.title = it.ready ? title : `${title}\n${it.el.querySelector('.durasi').textContent}`;
    b.addEventListener('click', () => { if (!state.busy) select(it); });
    const w = put(b, s.start, s.len), cap = el('span', 'cc-cap');
    cap.textContent = `${i + 1}  ${title}`;
    b.append(cap, filmstrip(it, w, 50));
  });
  if (tl.outro) chip('outro', 'Penutup', tl.outroStart, tl.total - tl.outroStart);
  // jalur musik
  const m = state.music, mus = el('button', `pc-music${m ? '' : ' empty'}`);
  mus.type = 'button';
  mus.addEventListener('click', () => openSheet('music'));
  const mw = put(mus, 0, total);
  if (m) {
    const [c, x] = hidpi(mw, 26), p = peaks(m.buffer), vol = tl.musicVol ?? 1;
    x.fillStyle = '#5F8F86';
    for (let px = 0; px < mw; px += 3) { const v = (p[Math.floor(px / pps * 20) % p.length] || 0) * vol, h = Math.max(1, v * 20); x.fillRect(px, 13 - h / 2, 2, h); }
    mus.append(c);
  }
  const ml = el('span'); ml.textContent = m ? (m.isDefault ? 'Musik bawaan' : m.file.name) : 'Tambah musik latar'; mus.append(ml);
  const end = el('i', 'pc-end'); end.style.left = `${PAD * 2 + total * pps - 1}px`; row.append(end);
  row.scrollLeft = keep;
  const ready = state.items.filter(it => it.ready).length, left = state.items.length - ready;
  $('ccTotal').textContent = tl.over ? `Terlalu banyak berita, maksimal ${tl.maxNews}` : left ? `${left} berita belum lengkap` : `${ready} berita siap${tl.squeezed ? ', durasi dipersingkat' : ''}`;
  $('ccTotal').classList.toggle('warn', tl.over || left > 0);
  const one = sel && typeof sel === 'object', i = one ? state.items.indexOf(sel) : -1;
  $('pcLeft').disabled = i < 1; $('pcRight').disabled = !one || i >= state.items.length - 1; $('pcDel').disabled = !one;
  placeHead(Math.min(headT, tl.total));
}

/** PC: pilihan desain sebagai gambar, bukan daftar teks. */
let designKey = '';
function renderDesigns() {
  const grid = $('pcDesigns'), c0 = state.design;
  const key = JSON.stringify([c0, visibleDesigns(c0.design).map(d => d.id)]);
  if (!WIDE.matches || key === designKey) return;
  designKey = key;
  grid.innerHTML = '';
  const hasMedia = x => x?.images?.length || x?.clips?.[0]?.video?.videoWidth;
  const it = hasMedia(sel) ? sel : state.items.find(hasMedia);
  const sample = { tanggal: 'Selasa, 24 November 2026', kota: 'Marabahan', navy: 'Petani Karet Batola Ikuti', biru: 'Pelatihan Penyadapan',
    ket: 'Sebanyak 40 petani karet Barito Kuala mengikuti pelatihan teknik penyadapan yang menjaga produktivitas tanaman.', no: 4, total: 10, scale: 1, offX: 0, offY: 0, tfs: [] };
  const src = it?.kind === 'photo' ? it.images?.[0] : it?.clips?.[0]?.video;
  for (const d of visibleDesigns(c0.design)) {
    const b = el('button', d.id === c0.design ? 'on' : ''), c = Object.assign(document.createElement('canvas'), { width: 216, height: 384 }), x = c.getContext('2d');
    b.type = 'button'; b.title = d.desc || '';
    x.fillStyle = '#4C6047'; x.fillRect(0, 0, 216, 384);
    const sw = src?.videoWidth || src?.width, sh = src?.videoHeight || src?.height;
    if (sw && sh) { const k = Math.max(216 / sw, 384 / sh); x.drawImage(src, (216 - sw * k) / 2, (384 - sh * k) / 2, sw * k, sh * k); }
    x.save(); x.scale(0.2, 0.2); setLogos(state.logos);
    try { drawDesign(x, sample, { ...c0, design: d.id }); } catch (e) { console.warn(e); }
    x.restore();
    const n = el('span'); n.textContent = d.name.replace(/^\d+ · /, '');
    b.append(c, n);
    b.addEventListener('click', () => { if (state.busy) return; $('desain').value = d.id; $('desain').dispatchEvent(new Event('change', { bubbles: true })); renderDesigns(); });
    grid.append(b);
  }
}

/** PC, panel Ekspor: ringkasan hasil dan daftar berita yang masih harus dilengkapi (klik untuk membukanya). */
function renderChecks() {
  const box = $('pcChecks'), tl = timeline();
  box.innerHTML = `<dl><dt>Durasi</dt><dd>${mmss(tl.total)}</dd><dt>Ukuran</dt><dd>1080 × 1920, 30 fps</dd><dt>Format</dt><dd>MP4 (H.264)</dd></dl>`;
  const todo = state.items.filter(it => !it.ready);
  if (!todo.length) return;
  box.append(el('p', '', 'Perlu dilengkapi'));
  for (const it of todo) {
    const b = el('button'); b.type = 'button';
    b.textContent = `Berita ${state.items.indexOf(it) + 1}: ${it.el.querySelector('.durasi').textContent}`;
    b.addEventListener('click', () => select(it));
    box.append(b);
  }
}

/** Garis putar di timeline: posisi waktu t dipetakan ke klip (opening, berita, penutup) dan sebaliknya. */
function spans() {
  const tl = timeline(), row = $('ccTimeline');
  const chips = [...row.querySelectorAll('.cc-chip')], clips = [...row.querySelectorAll('.cc-clip')];
  const out = [];
  const introEnd = tl.scenes[0]?.start ?? tl.outroStart ?? tl.total;
  if (tl.intro && introEnd > 0) out.push({ e: chips[0], a: 0, b: introEnd });
  state.items.forEach((it, i) => { const s = tl.scenes.find(x => x.it === it); if (s && clips[i]) out.push({ e: clips[i], a: s.start, b: s.start + s.len }); });
  if (tl.outro) out.push({ e: chips.at(-1), a: tl.outroStart, b: tl.total });
  return { tl, list: out.filter(x => x.e) };
}
function headX(t) {
  const { list } = spans();
  if (!list.length) return null;
  let k = list.findIndex(x => t >= x.a && t < x.b);
  if (k < 0) { k = 0; list.forEach((x, i) => { if (t >= x.a) k = i; }); }
  const { e, a, b } = list[k], f = Math.max(0, Math.min(1, (t - a) / Math.max(0.001, b - a)));
  return e.offsetLeft + f * e.offsetWidth;
}
function xToT(x) {
  const { list } = spans();
  if (!list.length) return 0;
  let best = list[0];
  for (const s of list) if (x >= s.e.offsetLeft) best = s;
  const f = Math.max(0, Math.min(1, (x - best.e.offsetLeft) / best.e.offsetWidth));
  return best.a + f * (best.b - best.a);
}
function placeHead(t, follow = false) {
  const row = $('ccTimeline'), head = $('ccHead');
  headT = t;
  if ($('pcTime')) { const total = timeline().total; $('pcTime').innerHTML = `<b>${clock(t)}</b> / ${clock(total)}`; }
  const x = headX(t);
  if (x == null) { head.hidden = true; return; }
  head.hidden = false;
  head.style.transform = `translateX(${x}px)`;
  if (follow && (x < row.scrollLeft + 20 || x > row.scrollLeft + row.clientWidth - 40)) row.scrollLeft = x - row.clientWidth / 3;
}
let headT = 0;

/** Geser garis timeline (saat tidak diputar): pratinjau ikut menampilkan frame di posisi itu, putar berikutnya mulai dari sini. */
function initScrub() {
  const row = $('ccTimeline');
  let drag = false, raf = 0, pendingT = 0;
  const show = () => { raf = 0; drawAt(timeline(), pendingT); };
  const seekTo = clientX => {
    const r = row.getBoundingClientRect();
    const t = xToT(clientX - r.left + row.scrollLeft);
    placeHead(t);
    pendingT = t;
    if (!raf) raf = requestAnimationFrame(show);
    document.dispatchEvent(new CustomEvent('preview-seek', { detail: { t } }));
    $('status').textContent = `Posisi ${t.toFixed(1)} detik — tekan putar untuk mulai dari sini.`;
  };
  row.addEventListener('pointerdown', e => {
    if (!e.target.closest('#ccHead, .pc-ruler') || state.busy) return;
    drag = true; if (e.target.closest('.pc-ruler')) seekTo(e.clientX); row.setPointerCapture(e.pointerId); e.preventDefault();
    row.classList.add('scrub');
  });
  row.addEventListener('pointermove', e => { if (drag) { e.preventDefault(); seekTo(e.clientX); } });
  const end = () => { if (!drag) return; drag = false; row.classList.remove('scrub'); };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
}

function backToList() { select(null, false); openSheet('news'); }

function renderTools() {
  const bar = $('ccTools');
  const isNews = !WIDE.matches && sel && typeof sel === 'object'; // PC: menu tetap, alat edit klip ada di atas timeline
  const tools = isNews
    ? [['news', 'media', 'Media & teks'], ['up', 'up', 'Geser kiri', () => moveItem(sel, -1)], ['down', 'down', 'Geser kanan', () => moveItem(sel, 1)],
       ['del', 'del', 'Hapus', () => { sel.el.querySelector('.hapus').click(); select(null, false); closeSheet(); }],
       ['back', 'close', 'Selesai', () => { select(null, false); closeSheet(); }]]
    : [['news', 'media', 'Berita'], ['music', 'music', 'Musik'], ['design', 'design', 'Desain'], ['opening', 'open', 'Opening'],
       ['logo', 'logo', 'Logo'], ['project', 'proj', 'Project']];
  bar.innerHTML = '';
  for (const [name, ic, label, fn] of tools) {
    const b = el('button', 'cc-tool', `${svg(ic)}<span>${label}</span>`);
    b.type = 'button'; b.dataset.sheet = fn ? '' : name;
    b.classList.toggle('on', current === name && !fn);
    b.addEventListener('click', () => {
      if (fn) return fn();
      if (WIDE.matches) { // klik "Berita" saat satu berita terbuka → kembali ke daftar
        if (name === 'news' && current === 'news' && sel) return backToList();
        return openSheet(name);
      }
      if (name === 'news' && !isNews) { const first = state.items[0]; if (first) return select(first); }
      current === name ? closeSheet() : openSheet(name);
    });
    bar.append(b);
  }
}

export function initCapcutUI() {
  if (new URLSearchParams(location.search).get('ui') === 'lama') return;
  document.body.classList.add('cc');
  const sections = [...document.querySelectorAll('section[data-tab="atur"]')]; // desain, opening, musik, logo
  const berita = document.querySelector('section[data-tab="berita"]');

  // kerangka tampilan
  const top = el('header', 'cc-top', `
    <button type="button" class="cc-projbtn" id="ccProj"><strong id="ccProjName">Project</strong><small id="ccProjState"></small></button>
    <button type="button" class="cc-export" id="ccExport">Ekspor</button>`);
  const stageWrap = el('div', 'cc-stage');
  const pcBtn = (id, ic, label, text = '') => `<button type="button" class="pc-btn" id="${id}" title="${label}" aria-label="${label}">${svg(ic)}${text}</button>`;
  const ctrl = el('div', 'cc-ctrl', `<div class="pc-edit">${pcBtn('pcAdd', 'plus', 'Tambah berita', '<span>Tambah berita</span>')}<i></i>${pcBtn('pcLeft', 'up', 'Pindah ke kiri')}${pcBtn('pcRight', 'down', 'Pindah ke kanan')}${pcBtn('pcDel', 'del', 'Hapus berita')}</div><button type="button" class="cc-play" id="ccPlay" aria-label="Putar / jeda pratinjau" title="Putar / jeda (Spasi)">${svg('play')}</button><span class="pc-time" id="pcTime"></span><span class="cc-status" id="ccStatus"></span><button type="button" class="cc-full" id="ccFull" aria-label="Layar penuh">${svg('full')}</button>`);
  const tlWrap = el('div', 'cc-tl', '<div class="cc-tlhead"><span>Timeline berita</span><span class="cc-total" id="ccTotal"></span></div><div class="cc-timeline" id="ccTimeline"></div>');
  const tools = el('nav', 'cc-tools', ''); tools.id = 'ccTools';
  sheetBox = el('section', 'cc-sheet', `<div class="cc-sheethead"><button type="button" class="pc-back" id="ccBack" hidden>${svg('up')}Semua berita</button><strong id="ccSheetTitle"></strong><button type="button" class="cc-close" id="ccClose" aria-label="Selesai">${svg('check')}</button></div><div class="cc-tabs" id="ccTabs" role="tablist" hidden></div><p class="pc-notice" id="ccNotice" hidden></p><div class="cc-sheetbody" id="ccSheetBody"></div>`);
  const app = el('div', 'cc-app');
  app.append(top, stageWrap, ctrl, tlWrap, tools, sheetBox);
  document.body.prepend(app);
  sheetTitle = $('ccSheetTitle'); sheetBody = $('ccSheetBody');
  $('ccTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    ntab = b.dataset.k;
    renderTabs();
    sheetBody.scrollTop = 0;
  });

  // pindahkan kontrol lama ke tempat barunya
  stageWrap.append(document.querySelector('.side .stage'));
  const add = (name, title, ...nodes) => {
    const node = el('div', 'cc-pane'); node.hidden = true;
    nodes.filter(Boolean).forEach(n => node.append(n));
    sheetBody.append(node);
    sheets[name] = { title, node };
  };
  add('news', () => (sel && typeof sel === 'object' ? `Berita ${state.items.indexOf(sel) + 1}` : 'Berita'), txSetBuild(), $('daftar'), berita.querySelector('.add-row'));
  const designs = el('div', 'pc-designs'); designs.id = 'pcDesigns';
  add('design', 'Desain berita', designs, ...sections[0].children);
  add('opening', 'Opening, penutup & periode', berita.querySelector('.periode'), ...sections[1].children);
  add('music', 'Musik latar', ...sections[2].children);
  add('logo', 'Logo', ...sections[3].children);
  add('project', 'Project', berita.querySelector('.proj'), document.querySelector('.foot'), $('unduhDesktop'));
  const checks = el('div', 'pc-checks'); checks.id = 'pcChecks';
  add('export', 'Ekspor video', checks, document.querySelector('.side .actions'));

  // tombol atas & kontrol putar
  $('ccExport').addEventListener('click', () => openSheet('export'));
  $('ccProj').addEventListener('click', () => openSheet('project'));
  $('ccClose').addEventListener('click', closeSheet);
  $('ccPlay').addEventListener('click', () => { if (!document.body.classList.contains('exporting')) $('putar').click(); }); // saat ekspor tombol ini tidak boleh membatalkan
  const syncPlay = () => {
    const playing = state.busy && /jeda|hentikan/i.test($('putar').textContent);
    $('ccPlay').innerHTML = svg(playing ? 'pause' : 'play');
    $('ccStatus').textContent = $('status').textContent;
  };
  new MutationObserver(syncPlay).observe($('putar'), { childList: true, characterData: true, subtree: true });
  new MutationObserver(syncPlay).observe($('status'), { childList: true, characterData: true, subtree: true });
  const syncProj = () => { $('ccProjName').textContent = $('projName').value || 'Project'; $('ccProjState').textContent = $('projState').textContent; };
  new MutationObserver(syncProj).observe($('projState'), { childList: true, characterData: true, subtree: true });
  $('projName').addEventListener('input', syncProj);

  // PC: alat edit klip, klik baris di daftar berita, dan tombol Spasi
  $('ccBack').addEventListener('click', backToList);
  $('pcAdd').addEventListener('click', () => { if (state.busy) return; $('tambah').click(); select(state.items.at(-1)); });
  $('pcLeft').addEventListener('click', () => { if (sel?.el && !state.busy) { moveItem(sel, -1); select(sel); } });
  $('pcRight').addEventListener('click', () => { if (sel?.el && !state.busy) { moveItem(sel, 1); select(sel); } });
  $('pcDel').addEventListener('click', () => {
    if (state.busy || !sel?.el || !confirm(`Hapus berita ${state.items.indexOf(sel) + 1} beserta foto/videonya dari project ini?`)) return;
    sel.el.querySelector('.hapus').click();
    backToList();
  });
  $('daftar').addEventListener('click', e => {
    if (!WIDE.matches || $('daftar').classList.contains('has-sel') || e.target.closest('.grip, .icon-btn')) return;
    const it = state.items.find(x => x.el.contains(e.target));
    if (it && !state.busy) { e.stopPropagation(); select(it); }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || !WIDE.matches || e.repeat || e.target.closest?.('textarea, select, input:not([type=range]):not([type=file])')) return;
    e.preventDefault();
    $('ccPlay').click();
  });

  // timeline ikut berubah saat isi berubah
  let t = 0;
  const refresh = () => { clearTimeout(t); t = setTimeout(() => { if (sel && typeof sel === 'object' && !state.items.includes(sel)) sel = null; renderTimeline(); renderTools(); syncProj(); if (current === 'export') renderChecks(); if (current === 'news') { const k = ntab; renderTabs(); if (k !== ntab) sheetBody.scrollTop = 0; } }, 150); };
  document.addEventListener('project-dirty', refresh);
  document.addEventListener('input', refresh);
  document.addEventListener('change', refresh);
  new MutationObserver(refresh).observe($('daftar'), { childList: true });
  new ResizeObserver(refresh).observe($('ccTimeline'));
  WIDE.addEventListener('change', () => { refresh(); if (WIDE.matches && !current) openSheet('news'); });

  // garis putar berjalan selama pratinjau
  let lastT = 0;
  initScrub();
  document.addEventListener('preview-time', e => { lastT = e.detail.t; placeHead(lastT, true); });
  // layar penuh: sembunyikan semua kecuali pratinjau & kontrol putar
  const setFull = on => {
    document.body.classList.toggle('cc-full', on);
    $('ccFull').innerHTML = svg(on ? 'unfull' : 'full');
    $('ccFull').setAttribute('aria-label', on ? 'Keluar layar penuh' : 'Layar penuh');
  };
  $('ccFull').addEventListener('click', async () => {
    const on = !document.body.classList.contains('cc-full');
    setFull(on);
    try { if (on) await document.documentElement.requestFullscreen?.(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* tidak didukung: tetap mode penuh tampilan */ }
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });

  syncPlay(); syncProj(); renderTimeline(); renderTools();
  if (WIDE.matches) openSheet('news'); // di layar lebar lembar pengaturan selalu tampil di kanan
}

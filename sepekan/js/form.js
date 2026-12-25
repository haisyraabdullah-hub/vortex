// Kartu berita: media (1–2 video dengan titik potong, atau 2–3 foto), konversi otomatis, panel logo, pratinjau diam.
import { LOGOS, PHOTO_MIN, PHOTO_MAX, TARGET, MAX_TOTAL } from './config.js';
import { state, markDirty } from './state.js';
import { $, setStatus, settings, goTab, isPhoneLayout } from './dom.js';
import { formatTanggal, wordCount, loadImage, stableFile } from './utils.js';
import { buildTimeline, planVideo, neededLen } from './timeline.js';
import { drawFrame } from './canvas.js';
import { drawLiveBackground } from './preview.js';
import { convertToMp4 } from './convert.js';
import { makeThumbs, drawStrip, placeWindow, bindStrip } from './trimmer.js';
import { bindReorder } from './reorder.js';

export const timeline = () => buildTimeline(state.items, settings(), state.music?.buffer || null);

/** Tampilkan satu frame diam: opening, penutup, atau berita tertentu. */
export async function showStill(item) {
  await document.fonts.ready;
  const tl = timeline();
  if (item === 'outro') { state.still = null; document.dispatchEvent(new Event('still-changed')); return tl.outro && drawFrame(tl, tl.outroStart + 2.5, drawLiveBackground); }
  const scene = item ? tl.scenes.find(s => s.it === item) : null;
  state.still = scene ? item : null;
  document.dispatchEvent(new Event('still-changed'));
  // berita foto: tampilkan foto yang sedang dipilih (di tengah jatah waktunya)
  const n = scene?.it.kind === 'photo' ? scene.it.images?.length || 0 : 0;
  if (scene && n) drawFrame(tl, scene.start + (scene.len / n) * (Math.min(item.photoSel, n - 1) + 0.5), drawLiveBackground);
  else if (scene) drawFrame(tl, scene.start + 1.5, drawLiveBackground);
  else if (tl.intro) drawFrame(tl, 2.5, drawLiveBackground);
  else if (tl.scenes[0]) drawFrame(tl, tl.scenes[0].start + 1.5, drawLiveBackground);
}

const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const short = s => (s.length > 70 ? s.slice(0, 70) + '…' : s);
const isImageFile = f => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name);

/** Panjang tayang berita ini menurut timeline saat ini (bisa dipersingkat oleh batas 2 menit). */
const targetOf = it => timeline().scenes.find(s => s.it === it)?.len ?? TARGET;

const mmss = s => { const r = Math.round(s); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; };
/** Ringkasan total durasi di panel Daftar berita. */
export function refreshTotal() {
  const tl = timeline(), el = $('totalDur');
  const ready = state.items.filter(it => it.ready).length;
  el.textContent = `${ready} dari ${state.items.length} berita siap · isi berita ${mmss(tl.newsTotal)} / maks ${mmss(MAX_TOTAL)} · total video ${mmss(tl.total)}`
    + (tl.over ? ` · terlalu banyak berita (maks. ${tl.maxNews})` : tl.squeezed ? ' · berita dipersingkat otomatis' : '');
  el.classList.toggle('warn', tl.over || tl.squeezed);
}

function updateTag(it) {
  const d = it.read();
  const target = targetOf(it);
  const title = `${d.navy} ${d.biru}`.trim();
  it.el.querySelector('.cardTitle').textContent = title || 'Berita tanpa judul';
  it.el.querySelector('.cardMeta').textContent = [d.tanggal, d.kota].filter(Boolean).join(' · ') || '—';
  it.el.querySelector('.kata').textContent = `${wordCount(d.ket)} kata`;
  const tag = it.el.querySelector('.durasi');
  const need = Math.round(wordCount(`${d.navy} ${d.biru} ${d.ket}`) / 3 + 2); // ±3 kata/detik + 2 dtk animasi
  let text, warn = false;
  if (it.kind === 'photo') {
    if (it.photo.loading) text = 'Memuat foto…';
    else if (it.photo.bad) { warn = true; text = short(it.photo.convErr); }
    else if (it.images.length < PHOTO_MIN) { warn = true; text = `${it.images.length} foto · tambahkan ${PHOTO_MIN - it.images.length} foto lagi`; }
    else text = `${it.images.length} foto · tayang ${target.toFixed(1)} dtk · ideal ±${need} dtk`;
  } else {
    const busy = it.clips.find(c => c.converting || c.msg) || it.clips.find(c => c.loading);
    const bad = it.clips.find(c => c.bad);
    if (busy) text = busy.msg || 'Memuat video…';
    else if (bad) { warn = true; text = short(bad.convErr || 'Format video tidak didukung — ubah ke MP4 (H.264)'); }
    else if (!it.clips.length) { warn = true; text = 'Belum ada video/foto'; }
    else {
      const plan = planVideo(it, target), used = plan.segs.reduce((a, s) => a + s.len, 0), hold = target - used;
      text = `${plan.segs.length} video · tayang ${target.toFixed(1)} dtk`;
      warn = hold > 0.1 && plan.rate === 1;
      if (warn) text = `Video kurang ${hold.toFixed(1).replace('.', ',')} detik, frame terakhir ditahan`;
    }
  }
  const mediaOk = it.kind === 'photo'
    ? !it.photo.loading && !it.photo.bad && it.images.length >= PHOTO_MIN
    : it.clips.length > 0 && !it.loading && !it.bad && !it.converting;
  const hasTitle = !!(d.navy || d.biru);
  if (mediaOk && !hasTitle) { warn = true; text = 'Judul belum diisi'; }
  it.ready = mediaOk && hasTitle;
  tag.textContent = it.ready && !warn ? 'Siap' : text;
  tag.classList.toggle('ok', it.ready && !warn);
  refreshTotal();
  tag.title = it.photo?.convErr || it.clips.find(c => c.convErr)?.convErr || text;
  tag.classList.toggle('warn', warn);
  updateClipUI(it, target);
}

/* ---------- elemen UI per klip ---------- */
function clipDom(it, i) {
  const q = sel => it.el.querySelector(sel);
  return i === 0
    ? { drop: q('.drop'), name: q('.fileName'), info: q('.fileInfo'), trim: q('[data-trim="0"]') }
    : { drop: q('.drop2'), name: q('.fileName2'), info: q('.fileInfo2'), trim: q('[data-trim="1"]') };
}

/** Atur slider titik mulai, tombol video ke-2, dan keterangan sesuai durasi klip. */
function updateClipUI(it, target = targetOf(it)) {
  const isVideo = it.kind !== 'photo';
  const [a, b] = it.clips;
  updateSplit(it, target); // dulu, agar batas potongan memakai durasi video 1 terbaru
  [0, 1].forEach(i => {
    const c = it.clips[i], dom = clipDom(it, i);
    const ready = isVideo && c && c.dur && !c.bad && !c.loading;
    const need = ready ? neededLen(it, i, target) : 0, maxStart = ready ? Math.max(0, c.dur - need) : 0;
    dom.trim.hidden = !(ready && maxStart > 0.05);
    if (!ready) return;
    c.start = Math.min(c.start, maxStart);
    c.need = need;
    if (dom.trim.hidden) return;
    const strip = dom.trim.querySelector('.strip');
    placeWindow(strip, { start: c.start, need, dur: c.dur });
    dom.trim.querySelector('.t1').textContent = fmt(c.dur / 2);
    dom.trim.querySelector('.t2').textContent = fmt(c.dur);
    dom.trim.querySelector('.trimVal').textContent = `${fmt(c.start)}–${fmt(c.start + need)}`;
    if (c.thumbs) requestAnimationFrame(() => drawStrip(strip.querySelector('canvas'), c.thumbs));
    else makeThumbs(c, () => drawStrip(strip.querySelector('canvas'), c.thumbs));
    dom.trim.querySelector('.trimInfo').textContent = need > 0
      ? `Dipakai ${fmt(c.start)}–${fmt(c.start + need)} dari ${fmt(c.dur)} (${need.toFixed(1)} dtk)`
      : `Tidak terpakai — video 1 sudah ${target.toFixed(1)} detik`;
  });
  const aReady = isVideo && a?.dur && !a.bad && !a.loading;
  const firstShort = aReady && a.dur - a.start < target - 0.05;
  it.el.querySelector('.add2').hidden = !(aReady && !b && !it.show2);
  it.el.querySelector('.add2').textContent = firstShort
    ? `+ Tambah video ke-2 (video 1 hanya ${(a.dur - a.start).toFixed(1)} dtk)`
    : '+ Tambah video ke-2 (gabungkan 2 video)';
  it.el.querySelector('.clip2').hidden = !(isVideo && (b || it.show2));
}

/** Slider pembagian durasi video 1 ↔ video 2 (tampil bila kedua video siap). */
function updateSplit(it, target) {
  const [a, b] = it.clips, box = it.el.querySelector('.split');
  const ok = it.kind !== 'photo' && a?.dur && b?.dur && !a.bad && !b.bad && !a.loading && !b.loading;
  box.hidden = !ok;
  if (!ok) return;
  const max = Math.max(1, Math.min(a.dur, target - 1)), min = Math.min(1, max);
  if (!(a.len > 0)) { const avail = a.dur - a.start; a.len = avail >= target - 0.05 ? target / 2 : avail; } // bawaan: video 1 panjang → dibagi dua
  a.len = Math.min(Math.max(a.len, min), max);
  const input = box.querySelector('.fSplit');
  Object.assign(input, { min, max });
  input.value = a.len;
  const v2 = Math.min(b.dur, target - a.len);
  box.querySelector('.splitVal').textContent = `video 1: ${a.len.toFixed(1)} dtk · video 2: ${v2.toFixed(1)} dtk`;
}

/* ---------- pelepasan media ---------- */
function releaseClip(c) {
  if (!c) return;
  c.token = -1;
  const v = c.video;
  if (v) {
    v.onloadedmetadata = v.onloadeddata = v.onerror = v.onseeked = null;
    v.removeAttribute('src');
    v.load();
    v.remove();
  }
  if (c.url) { const url = c.url; setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

function releaseMedia(it) {
  it.clips.forEach(releaseClip);
  it.clips = [];
  it.show2 = false;
  it.images?.forEach(img => img.close?.());
  it.images = null;
}

function resetDrop(dom, title, info) {
  dom.drop.classList.remove('has-file');
  dom.name.textContent = title;
  dom.info.textContent = info;
}

/* ---------- foto ---------- */
/** Muat 2–3 foto (orientasi EXIF dihormati); di HP bisa ditambahkan satu per satu. */
async function loadPhotos(it, files) {
  const extra = files.length > PHOTO_MAX;
  files = files.slice(0, PHOTO_MAX);
  releaseMedia(it);
  it.photoFiles = files;
  // pengaturan tiap foto disimpan per berkas, jadi tetap terjaga saat foto ditambah satu per satu
  it.imgTf = files.map(f => (it.tfByFile[`${f.name}|${f.size}`] ||= { scale: 1, offX: 0, offY: 0 }));
  it.photoSel = Math.min(it.photoSel, files.length - 1);
  const token = it.token = (it.token || 0) + 1;
  Object.assign(it, { kind: 'photo', images: [], photo: { bad: false, loading: true, convErr: '' } });
  it.el.classList.add('is-photo');
  const dom = clipDom(it, 0);
  dom.drop.classList.add('has-file');
  dom.name.textContent = `${files.length} foto: ${files.map(f => f.name).join(', ')}`;
  dom.info.textContent = files.length < PHOTO_MAX
    ? `Pilih lagi untuk menambah foto (${files.length} dari ${PHOTO_MAX})`
    : 'Pilih lagi untuk mengganti semua foto';
  updateTag(it);
  if (extra) setStatus(`Maksimal ${PHOTO_MAX} foto per berita — ${PHOTO_MAX} foto pertama yang dipakai.`);
  for (const file of files) {
    try {
      const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
      if (token !== it.token) return image.close();
      it.images.push(image);
    } catch (e) {
      if (token !== it.token) return;
      console.warn('Foto tidak terbaca:', file.name, e);
      it.photo.bad = true;
      it.photo.convErr = /\.hei[cf]$/i.test(file.name)
        ? `${file.name}: HEIC belum didukung — ubah ke JPG (iPhone: Kamera › Format › Paling Kompatibel)`
        : `${file.name} tidak bisa dibaca — gunakan JPG atau PNG`;
      setStatus(it.photo.convErr, true);
      break;
    }
  }
  if (it.photo.bad) { it.images.forEach(img => img.close()); it.images = []; }
  it.photo.loading = false;
  updateTag(it);
  showStill(it);
  markDirty();
}

/* ---------- video ---------- */
/** Muat file ke klip ke-i (elemen video baru). Bila browser tak bisa membacanya, konversi otomatis sekali. */
function loadVideo(it, i, file, isConverted = false) {
  if (it.kind === 'photo') { releaseMedia(it); it.el.classList.remove('is-photo'); resetDrop(clipDom(it, 0), '', ''); }
  it.kind = 'video';
  releaseClip(it.clips[i]);
  const video = document.createElement('video');
  video.playsInline = true;
  video.preload = 'auto';
  $('videoPool').appendChild(video); // harus di DOM agar requestVideoFrameCallback berjalan
  const c = { file, video, url: URL.createObjectURL(file), dur: 0, start: 0, bad: false, loading: true, converting: false, msg: '', convErr: '' };
  const token = c.token = Date.now() + Math.random();
  const current = () => c.token === token && it.clips[i] === c;
  it.clips[i] = c;
  const dom = clipDom(it, i);
  dom.drop.classList.add('has-file');
  dom.name.textContent = file.name;
  dom.info.textContent = `${(file.size / 1048576).toFixed(1)} MB${isConverted ? ', hasil konversi' : ''}. Klik untuk ganti`;
  video.src = c.url;
  updateTag(it);

  let failed = false;
  const fail = () => {
    if (!current() || failed || c.converting) return;
    failed = true;
    c.loading = false;
    console.warn('Video tidak terbaca:', file.name, 'kode', video.error?.code ?? 0);
    if (isConverted) {
      c.bad = true;
      c.convErr = `Hasil konversi tidak bisa diputar browser (kode ${video.error?.code ?? 0}). Coba Chrome/Edge terbaru.`;
      setStatus(c.convErr, true);
    } else {
      c.converting = true;
      c.msg = 'Format HEVC terdeteksi — dikonversi otomatis…';
      convertToMp4(file, m => { if (current()) { c.msg = m; updateTag(it); } })
        .then(mp4 => { if (current()) loadVideo(it, i, mp4, true); })
        .catch(err => {
          if (!current()) return;
          console.error(err);
          Object.assign(c, { converting: false, bad: true, msg: '', convErr: err.message || String(err) });
          updateTag(it);
          showStill(it);
          setStatus(`Konversi gagal: ${c.convErr}`, true);
        });
    }
    updateTag(it);
    showStill(it);
  };
  video.onloadedmetadata = () => { if (current()) c.dur = video.duration; };
  video.onloadeddata = () => {
    if (!current() || failed) return;
    if (!video.videoWidth) return fail(); // HEVC: durasi terbaca tapi gambar kosong
    c.loading = false;
    updateTag(it);
    video.currentTime = Math.min(c.start + 0.1, c.dur);
    markDirty();
  };
  video.onerror = fail;
  video.onseeked = () => { if (!state.busy && current()) showStill(it); };
}

/** Akordeon: membuka satu kartu menutup kartu lain agar daftar tetap ringkas. */
export function openCard(it, open = true) {
  state.items.forEach(o => o.el.classList.toggle('collapsed', o === it ? !open : open || o.el.classList.contains('collapsed')));
  if (open && !it.el.closest('.cc-sheet')) requestAnimationFrame(() => it.el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

function renumber() {
  state.items.forEach((it, i) => { it.el.querySelector('.judulNo').textContent = String(i + 1).padStart(2, '0'); });
}

function wireDrop(drop, onFiles, accept) {
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('over');
    const files = [...e.dataTransfer.files].filter(accept);
    if (files.length) onFiles(files); else setStatus('Jenis file tidak didukung di sini.', true);
  });
}

const isVideoFile = f => f.type.startsWith('video/') || /\.(mov|mp4|m4v|webm)$/i.test(f.name);

/** Ganti seluruh daftar dengan berita contoh (untuk uji coba). */
export function replaceAll(list) {
  for (const it of [...state.items]) { it.token = -1; releaseMedia(it); it.el.remove(); }
  state.items.length = 0;
  list.forEach(addBerita);
  state.items.slice(1).forEach(it => it.el.classList.add('collapsed')); // kartu lain diciutkan agar daftar ringkas
  showStill(state.items[0]);
}

export function addBerita(pref) {
  const el = $('tplBerita').content.firstElementChild.cloneNode(true);
  const q = sel => el.querySelector(sel);
  const it = {
    el, kind: 'video', clips: [], images: null, photo: null, show2: false, offX: 0, offY: 0,
    tfByFile: {}, imgTf: [], photoSel: 0, // posisi & skala per foto (diatur di pratinjau)
    read: () => ({
      tanggal: formatTanggal(q('.fTanggal').value),
      kota: q('.fKota').value.trim(),
      navy: q('.fNavy').value.trim(),
      biru: q('.fBiru').value.trim(),
      ket: q('.fKet').value.trim(),
      scale: q('.fScale').value / 100,
      offX: it.offX, offY: it.offY, // geseran posisi (pecahan lebar/tinggi layar), diatur di pratinjau
      tfs: it.imgTf.map(tf => ({ ...tf })), // per foto: { scale, offX, offY }
      effect: q('.fEffect').value,
      fit: q('.fFit').value,
    }),
    get mode() { return q('.fMode').value; },
    // ringkasan status untuk modul lain
    get loading() { return this.kind === 'photo' ? !!this.photo?.loading : this.clips.some(c => c.loading); },
    get converting() { return this.clips.some(c => c.converting); },
    get bad() { return this.kind === 'photo' ? !!this.photo?.bad : this.clips.some(c => c.bad); },
  };
  if (pref) {
    q('.fTanggal').value = pref.tgl; q('.fKota').value = pref.kota;
    q('.fNavy').value = pref.navy; q('.fBiru').value = pref.biru; q('.fKet').value = pref.ket;
  }
  state.items.push(it);
  $('daftar').appendChild(el);
  bindReorder(q('.grip'), el, () => !state.busy && state.items.length > 1, () => {
    const order = [...$('daftar').children];
    state.items.sort((a, b) => order.indexOf(a.el) - order.indexOf(b.el));
    renumber();
    state.items.forEach(updateTag);
    showStill(it);
    markDirty();
  });

  // kotak utama: 1–2 video sekaligus (video ke-2 langsung masuk slot kedua), atau 2–3 foto
  const loadMain = files => {
    const videos = files.filter(f => !isImageFile(f));
    if (videos.length) {
      loadVideo(it, 0, videos[0]);
      if (videos[1]) { it.show2 = true; loadVideo(it, 1, videos[1]); updateClipUI(it); }
      if (videos.length > 2) setStatus('Maksimal 2 video per berita — video ke-3 dan seterusnya diabaikan.', true);
      return;
    }
    if (!files.length) return;
    const keep = it.kind === 'photo' && !it.photo?.bad && (it.photoFiles?.length || 0) < PHOTO_MAX ? it.photoFiles : [];
    loadPhotos(it, [...keep, ...files]);
  };
  // salin dulu ke memori, baru kosongkan input (urutan ini penting di Android)
  const prepared = async (files, then) => {
    const tag = q('.durasi');
    tag.textContent = 'Menyiapkan file…';
    tag.classList.remove('warn');
    try { then(await Promise.all(files.map(stableFile))); }
    catch (e) { setStatus(e.message, true); updateTag(it); }
  };
  q('.fVideo').addEventListener('change', async e => { await prepared([...e.target.files], loadMain); e.target.value = ''; });
  wireDrop(q('.drop'), files => prepared(files, loadMain), f => isVideoFile(f) || isImageFile(f));

  // video ke-2
  const loadSecond = files => loadVideo(it, 1, files[0]);
  q('.fVideo2').addEventListener('change', async e => { const f = e.target.files[0]; if (f) await prepared([f], loadSecond); e.target.value = ''; });
  wireDrop(q('.drop2'), files => prepared(files.slice(0, 1), loadSecond), isVideoFile);
  q('.add2').addEventListener('click', () => { it.show2 = true; updateClipUI(it); });
  q('.fSplit').addEventListener('input', e => {
    const a = it.clips[0];
    if (!a) return;
    a.len = Number(e.target.value);
    markDirty();
    updateTag(it);
    showStill(it);
  });
  q('.rm2').addEventListener('click', () => {
    releaseClip(it.clips[1]);
    it.clips.length = Math.min(it.clips.length, 1);
    if (it.clips[0]) delete it.clips[0].len;
    it.show2 = false;
    resetDrop(clipDom(it, 1), 'Pilih atau seret video ke-2', `Mengisi sisa waktu hingga ${TARGET} detik`);
    markDirty();
    updateTag(it);
    showStill(it);
  });

  // pemotong filmstrip tiap klip: geser kotak → titik mulai baru, pratinjau ikut pindah
  el.querySelectorAll('.strip').forEach(strip => {
    const i = Number(strip.closest('[data-trim]').dataset.trim);
    bindStrip(strip, () => { const c = it.clips[i]; return { start: c?.start || 0, need: c?.need || 0, dur: c?.dur || 1 }; }, start => {
      const c = it.clips[i];
      if (!c) return;
      c.start = start;
      markDirty();
      updateTag(it);
      if (!c.seeking) { // satu seek pada satu waktu; posisi terakhir disusulkan
        c.seeking = true;
        const go = () => { c.video.currentTime = c.start + 0.05; c.video.addEventListener('seeked', () => (Math.abs(c.video.currentTime - c.start - 0.05) > 0.05 ? go() : (c.seeking = false)), { once: true }); };
        go();
      }
    });
  });
  new ResizeObserver(() => it.clips.forEach((c, i) => c?.thumbs && drawStrip(clipDom(it, i).trim.querySelector('canvas'), c.thumbs))).observe(el);

  const scaleLabel = () => { q('.scaleVal').textContent = `${q('.fScale').value}%`; };
  q('.fScale').addEventListener('input', scaleLabel);
  q('.toggle').addEventListener('click', () => openCard(it, el.classList.contains('collapsed')));
  q('.news-sum').addEventListener('click', () => openCard(it, el.classList.contains('collapsed')));
  el.querySelectorAll('input:not([type=file]),textarea,select').forEach(i => i.addEventListener('input', () => { updateTag(it); if (!state.busy) showStill(it); }));
  q('.lihat').addEventListener('click', () => { showStill(it); if (isPhoneLayout()) goTab('pratinjau'); });
  q('.hapus').addEventListener('click', () => {
    if (state.busy) return;
    state.items.splice(state.items.indexOf(it), 1);
    it.token = -1;
    releaseMedia(it);
    el.remove();
    renumber();
    state.items.forEach(updateTag); // durasi berita lain bisa berubah (batas 2 menit)
    showStill();
    markDirty();
  });
  renumber();
  state.items.forEach(updateTag);
  markDirty();
  return it;
}

/** Muat logo (versi unggahan pengguna di localStorage bila ada) dan bangun panel penggantinya. */
export async function initLogos() {
  const box = $('logoBox');
  for (const { key, label, src } of LOGOS) {
    let url = src;
    try { url = localStorage.getItem(`logo_${key}`) || src; } catch { /* storage tidak tersedia */ }
    state.logos[key] = await loadImage(url) || await loadImage(src);

    const tile = Object.assign(document.createElement('div'), { className: 'logo-tile' });
    const img = Object.assign(document.createElement('img'), { alt: label, src: state.logos[key]?.src || '' });
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/png,image/webp,image/jpeg' });
    const pick = Object.assign(document.createElement('label'), { textContent: 'Ganti' });
    pick.append(input);
    const imgBox = Object.assign(document.createElement('div'), { className: 'img' });
    imgBox.append(img);
    tile.append(imgBox, Object.assign(document.createElement('span'), { textContent: label }), pick);
    input.addEventListener('change', async () => {
      const f = input.files[0];
      if (!f) return;
      const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
      const im = await loadImage(dataUrl);
      if (!im) return setStatus('File logo tidak bisa dibaca.', true);
      state.logos[key] = im;
      img.src = dataUrl;
      try { localStorage.setItem(`logo_${key}`, dataUrl); } catch { /* kuota penuh: logo hanya berlaku sesi ini */ }
      showStill();
    });
    box.appendChild(tile);
  }
}

/* ---------- simpan & lanjutkan project (dipakai js/project.js) ---------- */
const FIELDS = { tgl: '.fTanggal', kota: '.fKota', navy: '.fNavy', biru: '.fBiru', ket: '.fKet', scale: '.fScale', mode: '.fMode', effect: '.fEffect', fit: '.fFit' };

/** Data satu kartu berita untuk disimpan; file media dikembalikan apa adanya (disimpan terpisah). */
export function serializeItem(it) {
  const f = {};
  for (const [k, sel] of Object.entries(FIELDS)) f[k] = it.el.querySelector(sel).value;
  return {
    f, kind: it.kind, offX: it.offX, offY: it.offY, photoSel: it.photoSel, tfByFile: it.tfByFile,
    collapsed: it.el.classList.contains('collapsed'),
    clips: it.kind === 'photo' ? [] : it.clips.filter(c => c && !c.bad).map(c => ({ file: c.file, start: c.start || 0, len: c.len })),
    photos: it.kind === 'photo' && !it.photo?.bad ? [...(it.photoFiles || [])] : [],
  };
}

/** Ganti seluruh daftar berita dengan data project tersimpan. */
export function restoreItems(list) {
  for (const it of [...state.items]) { it.token = -1; releaseMedia(it); it.el.remove(); }
  state.items.length = 0;
  for (const d of list) {
    const it = addBerita();
    for (const [k, sel] of Object.entries(FIELDS)) if (d.f?.[k] != null) it.el.querySelector(sel).value = d.f[k];
    it.el.querySelector('.scaleVal').textContent = `${it.el.querySelector('.fScale').value}%`;
    // project lama yang fotonya sudah diatur sendiri (skala/posisi): pertahankan tampilan penuh layar seperti saat disimpan
    const tuned = Number(d.f?.scale ?? 100) !== 100 || Object.values(d.tfByFile || {}).some(t => t.scale !== 1 || t.offX || t.offY);
    if (d.f && d.f.fit == null && tuned) it.el.querySelector('.fFit').value = 'fill';
    Object.assign(it, { offX: d.offX || 0, offY: d.offY || 0, photoSel: d.photoSel || 0, tfByFile: d.tfByFile || {} });
    it.el.classList.toggle('collapsed', !!d.collapsed);
    if (d.photos?.length) loadPhotos(it, d.photos);
    else d.clips?.forEach((c, i) => {
      if (i) it.show2 = true;
      loadVideo(it, i, c.file);
      Object.assign(it.clips[i], { start: c.start || 0 }, c.len > 0 ? { len: c.len } : {});
    });
    updateClipUI(it);
  }
  renumber();
  state.items.forEach(updateTag);
  showStill(state.items.find(it => !it.el.classList.contains('collapsed')) || state.items[0]);
}

/** Pindahkan kartu berita satu posisi (dir −1 naik / +1 turun) — dipakai tampilan ala CapCut. */
export function moveItem(it, dir) {
  const i = state.items.indexOf(it), j = i + dir;
  if (state.busy || i < 0 || j < 0 || j >= state.items.length) return;
  const list = $('daftar'), other = state.items[j];
  list.insertBefore(it.el, dir < 0 ? other.el : other.el.nextSibling);
  state.items.sort((a, b) => [...list.children].indexOf(a.el) - [...list.children].indexOf(b.el));
  renumber();
  state.items.forEach(updateTag);
  showStill(it);
  markDirty();
}

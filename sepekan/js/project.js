// Simpan & lanjutkan project: semua isi (teks, video/foto, potongan, posisi, musik, desain) disimpan
// otomatis di perangkat (IndexedDB). File media disimpan sekali per file dan dipakai ulang.
import { state } from './state.js';
import { $, toast, setStatus } from './dom.js';
import { serializeItem, restoreItems } from './form.js';
import { restoreMusic } from './music.js';
import { saveChoice, fixChoice } from './designs.js';

const DB = 'lensa-sepekan', ACTIVE = 'lensa.project.aktif', DELAY = 1500;
let db = null, activeId = null, timer = 0, saving = false, again = false, restoring = false;
let mediaId = new WeakMap(); // File → id di store "media"

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('projects', { keyPath: 'id' });
      req.result.createObjectStore('media');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
const tx = (stores, mode, fn) => new Promise((resolve, reject) => {
  const t = db.transaction(stores, mode);
  const out = fn(t);
  t.oncomplete = () => resolve(out?.result ?? out);
  t.onerror = t.onabort = () => reject(t.error);
});
const getAll = store => tx([store], 'readonly', t => t.objectStore(store).getAll());
const get = (store, key) => tx([store], 'readonly', t => t.objectStore(store).get(key));
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const fmtTime = ts => new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Data project saat ini; file media diganti id (file baru dikumpulkan untuk disimpan). */
function snapshot() {
  const fresh = [];
  const ref = file => {
    if (!file) return null;
    let id = mediaId.get(file);
    if (!id) { id = newId(); mediaId.set(file, id); fresh.push([id, file]); }
    return id;
  };
  const items = state.items.map(it => {
    const d = serializeItem(it);
    return { ...d, clips: d.clips.map(c => ({ ...c, file: ref(c.file) })), photos: d.photos.map(ref) };
  });
  const m = state.music;
  const music = !m ? null : m.isDefault ? 'default' : { file: ref(m.file) };
  const settings = {
    dari: $('pDari').value, sampai: $('pSampai').value, intro: $('pakaiOpening').checked, outro: $('pakaiPenutup').checked,
    musicVol: $('musicVol').value, origVol: $('origVol').value,
  };
  return { data: { v: 1, items, music, settings, design: state.design }, fresh };
}
const mediaIds = data => [
  ...data.items.flatMap(it => [...it.clips.map(c => c.file), ...it.photos]),
  ...(data.music?.file ? [data.music.file] : []),
].filter(Boolean);

async function save() {
  if (!db || restoring) return;
  if (saving) { again = true; return; }
  saving = true;
  showState('Menyimpan…');
  try {
    const { data, fresh } = snapshot();
    const name = $('projName').value.trim() || 'Project tanpa nama';
    const thumb = state.busy ? (await get('projects', activeId).catch(() => null))?.thumb || '' : snapThumb();
    await tx(['projects', 'media'], 'readwrite', t => {
      for (const [id, file] of fresh) t.objectStore('media').put(file, id);
      t.objectStore('projects').put({ id: activeId, name, updated: Date.now(), data, thumb });
    });
    localStorage.setItem(ACTIVE, activeId);
    showState(`Tersimpan otomatis · ${fmtTime(Date.now())}`);
  } catch (e) {
    console.error(e);
    showState('Gagal menyimpan', true);
    setStatus(e?.name === 'QuotaExceededError'
      ? 'Penyimpanan perangkat penuh — project tidak bisa disimpan. Hapus project lama di "Buka project".'
      : `Project gagal disimpan: ${e?.message || e}`, true);
  } finally {
    saving = false;
    if (again) { again = false; schedule(); }
  }
}
/** Gambar kecil project (dari pratinjau saat ini) untuk daftar project di beranda HP. */
function snapThumb() {
  try {
    const cv = $('cv'), c = document.createElement('canvas');
    c.width = 90; c.height = 160;
    c.getContext('2d').drawImage(cv, 0, 0, 90, 160);
    return c.toDataURL('image/jpeg', 0.7);
  } catch { return ''; }
}
function schedule() { clearTimeout(timer); timer = setTimeout(save, DELAY); }
function showState(text, err = false) { const el = $('projState'); el.textContent = text; el.classList.toggle('err', err); }

/** Buka project tersimpan: isi ulang daftar berita, musik, pengaturan, desain. */
async function load(rec) {
  restoring = true;
  try {
    const files = {};
    await Promise.all(mediaIds(rec.data).map(async id => {
      const f = await get('media', id);
      if (f) { files[id] = f; mediaId.set(f, id); }
    }));
    const d = rec.data, s = d.settings || {};
    activeId = rec.id;
    $('projName').value = rec.name;
    if (s.dari) $('pDari').value = s.dari;
    if (s.sampai) $('pSampai').value = s.sampai;
    if (s.intro != null) $('pakaiOpening').checked = s.intro;
    if (s.outro != null) $('pakaiPenutup').checked = s.outro;
    for (const id of ['musicVol', 'origVol']) if (s[id] != null) { $(id).value = s[id]; $(id).dispatchEvent(new Event('input')); }
    if (d.design) { state.design = fixChoice(d.design); saveChoice(state.design); document.dispatchEvent(new Event('design-restored')); }
    restoreMusic(d.music?.file ? { file: files[d.music.file] } : d.music);
    restoreItems(d.items.map(it => ({
      ...it,
      clips: it.clips.filter(c => files[c.file]).map(c => ({ ...c, file: files[c.file] })),
      photos: it.photos.map(id => files[id]).filter(Boolean),
    })));
    localStorage.setItem(ACTIVE, rec.id);
    showState(`Dilanjutkan · terakhir disimpan ${fmtTime(rec.updated)}`);
  } finally {
    // perubahan yang dipicu pemuatan media bukan perubahan pengguna
    setTimeout(() => { restoring = false; }, 2500);
  }
}

/** Hapus file media yang tidak dipakai project mana pun. */
async function sweep() {
  const used = new Set((await getAll('projects')).flatMap(p => mediaIds(p.data)));
  const keys = await tx(['media'], 'readonly', t => t.objectStore('media').getAllKeys());
  const unused = keys.filter(k => !used.has(k));
  if (unused.length) await tx(['media'], 'readwrite', t => unused.forEach(k => t.objectStore('media').delete(k)));
}

async function newProject() {
  if (state.busy) return;
  clearTimeout(timer);
  await save();
  activeId = newId();
  restoring = true;
  $('projName').value = `Lensa Sepekan ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  restoreItems([{}]);
  restoreMusic('default');
  setTimeout(() => { restoring = false; save(); }, 300);
  toast('Project baru dibuat');
}

async function renderList() {
  const box = $('projList');
  const list = (await getAll('projects')).sort((a, b) => b.updated - a.updated);
  let usage = '';
  try { const est = await navigator.storage.estimate(); usage = `Terpakai ${(est.usage / 1048576).toFixed(0)} MB dari ${(est.quota / 1073741824).toFixed(1)} GB ruang penyimpanan.`; } catch { /* tidak didukung */ }
  box.innerHTML = list.map(p => {
    const n = p.data.items.length, media = p.data.items.filter(it => it.clips.length || it.photos.length).length;
    return `<div class="proj-item${p.id === activeId ? ' on' : ''}" data-id="${p.id}">
      <div><strong>${p.name.replace(/[<&]/g, c => (c === '<' ? '&lt;' : '&amp;'))}</strong>
      <small>${n} berita · ${media} bermedia · ${fmtTime(p.updated)}</small></div>
      ${p.id === activeId ? '<span class="proj-cur">Sedang dibuka</span>' : '<button type="button" class="btn btn-ghost proj-open">Buka</button>'}
      <button type="button" class="btn btn-text proj-del" aria-label="Hapus project">Hapus</button></div>`;
  }).join('') + `<p class="proj-usage">${usage}</p>`;
}

export async function initProject() {
  try {
    db = await open();
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) {
    console.warn('Penyimpanan project tidak tersedia:', e);
    showState('Penyimpanan tidak tersedia di browser ini', true);
    return;
  }
  // lanjutkan project terakhir; bila belum ada, project baru dari isi sekarang
  const last = localStorage.getItem(ACTIVE);
  const rec = last && await get('projects', last);
  if (rec) { await load(rec); toast(`Project "${rec.name}" dilanjutkan`); }
  else { activeId = newId(); $('projName').value = 'Lensa Sepekan'; showState('Belum disimpan'); }

  document.addEventListener('project-dirty', () => { if (!restoring) schedule(); });
  for (const ev of ['input', 'change']) document.addEventListener(ev, e => {
    if (!restoring && e.target.closest?.('#daftar, [data-tab="atur"], #projName')) schedule();
  });
  addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); save(); } });

  $('projNew').addEventListener('click', newProject);
  $('projOpen').addEventListener('click', async () => {
    const box = $('projList');
    box.hidden = !box.hidden;
    $('projOpen').setAttribute('aria-expanded', String(!box.hidden));
    if (!box.hidden) await renderList();
  });
  $('projList').addEventListener('click', async e => {
    const row = e.target.closest('.proj-item');
    if (!row || state.busy) return;
    const id = row.dataset.id;
    if (e.target.closest('.proj-open')) {
      clearTimeout(timer);
      await save();
      const r = await get('projects', id);
      if (r) { await load(r); toast(`Project "${r.name}" dibuka`); }
      $('projList').hidden = true;
      $('projOpen').setAttribute('aria-expanded', 'false');
    } else if (e.target.closest('.proj-del')) {
      const r = await get('projects', id);
      if (!r || !confirm(`Hapus project "${r.name}" beserta video/fotonya dari perangkat ini? Tidak bisa dibatalkan.`)) return;
      await tx(['projects'], 'readwrite', t => t.objectStore('projects').delete(id));
      if (id === activeId) { activeId = newId(); showState('Belum disimpan'); schedule(); }
      await sweep();
      mediaId = new WeakMap(); // file yang tersapu akan disimpan ulang pada penyimpanan berikutnya
      schedule();
      await renderList();
    }
  });
}

/* ---------- dipakai tampilan HP (js/ui-hp.js): beranda daftar project ---------- */
export const currentProjectId = () => activeId;
export async function listProjects() {
  if (!db) return [];
  return (await getAll('projects')).sort((a, b) => b.updated - a.updated)
    .map(p => ({ id: p.id, name: p.name, updated: p.updated, thumb: p.thumb || '', n: p.data.items.length,
      media: p.data.items.filter(it => it.clips.length || it.photos.length).length }));
}
export async function openProject(id) {
  if (state.busy || !db) return false;
  if (id === activeId) return true;
  clearTimeout(timer);
  await save();
  const r = await get('projects', id);
  if (!r) return false;
  await load(r);
  return true;
}
/** Project baru (opsional: periode & isi berita awal). */
export async function createProject({ dari, sampai, items } = {}) {
  if (state.busy) return;
  if (db) { clearTimeout(timer); await save(); }
  activeId = newId();
  restoring = true;
  $('projName').value = `Lensa Sepekan ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  if (dari) $('pDari').value = dari;
  if (sampai) $('pSampai').value = sampai;
  restoreItems(items?.length ? items : [{}]);
  restoreMusic('default');
  setTimeout(() => { restoring = false; save(); }, 300);
}
export async function deleteProject(id) {
  if (!db) return;
  await tx(['projects'], 'readwrite', t => t.objectStore('projects').delete(id));
  if (id === activeId) { activeId = newId(); schedule(); }
  await sweep();
  mediaId = new WeakMap();
}
export async function renameProject(name) {
  $('projName').value = name;
  schedule();
}

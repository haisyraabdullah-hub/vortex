// Panel musik latar: musik bawaan dimuat otomatis; bisa diganti file lain, dimatikan, atau dikembalikan.
import { DEFAULT_MUSIC } from './config.js';
import { state, markDirty } from './state.js';
import { $, setStatus } from './dom.js';
import { decodeAudioFile } from './audio.js';
import { stableFile } from './utils.js';

const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
let token = 0; // abaikan hasil decode yang sudah tidak relevan

function render() {
  const m = state.music;
  $('musicDrop').classList.toggle('has-file', !!m);
  $('musicName').textContent = m ? (m.isDefault ? 'Musik bawaan' : m.file.name) : 'Tanpa musik — pilih atau seret file musik ke sini';
  $('musicInfo').textContent = m
    ? `${fmtTime(m.buffer.duration)} · ${m.isDefault ? 'bawaan aplikasi' : `${(m.file.size / 1048576).toFixed(1)} MB`} · diputar berulang · klik untuk ganti`
    : 'MP3, M4A, atau WAV';
  $('musicRemove').hidden = !m;
  $('musicDefault').hidden = !!m?.isDefault;
}

async function loadMusic(file, isDefault = false) {
  const my = ++token;
  $('musicName').textContent = isDefault ? 'Musik bawaan' : file.name;
  $('musicInfo').textContent = 'Membaca musik…';
  try {
    const buffer = await decodeAudioFile(file);
    if (my !== token) return;
    state.music = { file, buffer, isDefault };
    markDirty();
  } catch (e) {
    if (my !== token) return;
    console.error(e);
    setStatus(isDefault ? 'Musik bawaan gagal dimuat.' : 'File musik tidak bisa dibaca. Gunakan MP3, M4A, atau WAV.', true);
  }
  render();
}

async function loadDefault() {
  try {
    const res = await fetch(DEFAULT_MUSIC);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await loadMusic(new File([await res.blob()], 'musik-bawaan.mp3', { type: 'audio/mpeg' }), true);
  } catch (e) {
    console.warn('Musik bawaan tidak tersedia:', e);
    render();
  }
}

function clearMusic() {
  token++;
  state.music = null;
  $('musicFile').value = '';
  render();
  markDirty();
}

export function initMusic() {
  const drop = $('musicDrop');
  $('musicFile').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (f) { try { await loadMusic(await stableFile(f)); } catch (err) { setStatus(err.message, true); } }
    e.target.value = '';
  });
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('over');
    const f = [...e.dataTransfer.files].find(x => x.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg)$/i.test(x.name));
    if (f) loadMusic(f); else setStatus('File yang diseret bukan audio.', true);
  });
  $('musicRemove').addEventListener('click', clearMusic);
  $('musicDefault').addEventListener('click', loadDefault);
  for (const id of ['musicVol', 'origVol']) {
    const show = () => { $(`${id}Val`).textContent = `${$(id).value}%`; };
    $(id).addEventListener('input', show);
    show();
  }
  loadDefault();
}

/** Untuk project tersimpan: musik bawaan, file musik sendiri, atau tanpa musik. */
export function restoreMusic(m) {
  if (m === 'default') return loadDefault();
  if (m?.file) return loadMusic(m.file);
  clearMusic();
}

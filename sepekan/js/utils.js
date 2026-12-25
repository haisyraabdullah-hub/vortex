// Fungsi murni tanpa DOM.
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Kurva ease-out kubik: 1 di awal → 0 setelah `len` detik. */
export const ease = (t, start, len) => (1 - clamp((t - start) / len, 0, 1)) ** 3;
/** Opasitas 0 → 1 selama `dur` detik. */
export const fade = (t, start, dur) => clamp((t - start) / dur, 0, 1);
export const wordCount = s => s.split(/\s+/).filter(Boolean).length;
export const sleep = ms => new Promise(r => setTimeout(r, ms));

function parseDate(s) {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatTanggal(s) {
  const d = parseDate(s);
  return d ? `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}` : '';
}

export function formatPeriode(a, b) {
  const x = parseDate(a), y = parseDate(b);
  if (!x || !y) return '';
  const end = `${y.getDate()} ${BULAN[y.getMonth()]} ${y.getFullYear()}`;
  if (x.getFullYear() !== y.getFullYear()) return `${x.getDate()} ${BULAN[x.getMonth()]} ${x.getFullYear()} – ${end}`;
  if (x.getMonth() !== y.getMonth()) return `${x.getDate()} ${BULAN[x.getMonth()]} – ${end}`;
  return `${x.getDate()} – ${end}`;
}

/**
 * Salin file pilihan pengguna ke memori. Di Android, file dari pemilih (terutama Google Photos/cloud)
 * bisa kehilangan izin baca setelah input dikosongkan atau beberapa saat kemudian (NotReadableError).
 */
export async function stableFile(file) {
  try {
    const copy = new File([await file.arrayBuffer()], file.name, { type: file.type, lastModified: file.lastModified });
    copy.srcPath = window.desktop?.pathForFile(file) || ''; // desktop: salinan memori tidak punya path, padahal ffmpeg asli butuh
    return copy;
  } catch (e) {
    throw new Error(`${file.name} tidak bisa dibaca. Pilih ulang dari Galeri/File Manager (bukan dari cloud), atau unduh dulu ke HP.`);
  }
}

export function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

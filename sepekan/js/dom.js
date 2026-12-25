// Akses elemen halaman yang dipakai banyak modul.
export const $ = id => document.getElementById(id);

export const isPhoneLayout = () => matchMedia('(max-width: 760px)').matches;

let toastTimer = 0;
/** Notifikasi singkat (dipakai di HP saat kotak status sedang tidak terlihat). */
export function toast(text, isError = false) {
  const el = $('toast');
  el.textContent = text;
  el.classList.toggle('err', isError);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
}

export function setStatus(text, isError = false) {
  const el = $('status');
  el.textContent = text;
  el.className = 'status' + (isError ? ' err' : '');
  // tampilan timeline (cc): kotak status hanya ada di panel Ekspor, jadi kesalahan dari tombol putar harus muncul sendiri
  if (isError && (document.body.classList.contains('cc') || (isPhoneLayout() && document.body.dataset.tab !== 'pratinjau'))) toast(text, true);
}

export function setProgress(ratio) {
  const w = `${Math.round(ratio * 100)}%`;
  $('prog').style.width = w;
  $('prog2').style.width = w; // garis progres di navigasi bawah (HP)
}

/** Pindah tab (tampilan HP). */
export function goTab(name) {
  document.body.dataset.tab = name;
  document.querySelectorAll('.tabbar [data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === name ? 'page' : 'false'));
  if (isPhoneLayout()) window.scrollTo({ top: 0 });
}

export function settings() {
  return {
    intro: $('pakaiOpening').checked, outro: $('pakaiPenutup').checked, dari: $('pDari').value, sampai: $('pSampai').value,
    musicVol: $('musicVol').value / 100, origVol: $('origVol').value / 100,
  };
}

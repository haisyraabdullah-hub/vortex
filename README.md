# Studio Rilis

Kode situs [studio-rilis.my.id](https://studio-rilis.my.id). Setiap perubahan yang masuk ke
cabang `main` otomatis diunggah ke hosting oleh GitHub Actions (`.github/workflows/deploy.yml`).

## Cara kerja deploy

- **Otomatis saat ada perubahan:** setiap push ke `main` langsung memicu deploy (±1 menit).
- **Jadwal harian (cron):** pukul 03:17 WITA sebagai pengaman. Kalau tidak ada yang berubah,
  tidak ada file yang diunggah.
- **Manual:** tab **Actions** → **Deploy ke hosting** → **Run workflow**.
- Hanya file yang berubah yang diunggah. Status unggahan dicatat di server dalam
  `.ftp-deploy-sync-state.json`; jangan hapus file itu.

## Nomor versi

Saat deploy, `__BUILD_TIME__` dan `__BUILD_ID__` di `index.html` dan `edit-video-rilis.html`
diganti dengan waktu commit terakhir (WITA) dan 7 karakter kode commit. Hasilnya terlihat di
footer beranda ("Versi 2.1.0 · diperbarui …") dan di tab Ekspor editor video. Kalau tulisan itu
berubah, berarti pembaruan sudah sampai di server. Kode build juga dipakai untuk memaksa
peramban memuat editor video versi terbaru.

## Aplikasi Lensa Sepekan (`sepekan/`)

Pembuat video berita 9:16 "Lensa Sepekan Disbunnak Kalsel"
([studio-rilis.my.id/sepekan](https://studio-rilis.my.id/sepekan/)). Tanpa build tool: ES modules
biasa, langsung dideploy. Render dan konversi berjalan di browser pengguna (tidak ada upload video).

```
sepekan/
├─ index.html        markup saja
├─ .htaccess         Cache-Control: no-cache untuk js/css/html (update langsung terlihat)
├─ css/app.css
├─ assets/logos/     logo default (.webp); pengguna bisa menggantinya dari aplikasi
└─ js/
   ├─ main.js        titik awal: tombol pratinjau/render, unduhan
   ├─ config.js      VERSION, ukuran, durasi, warna, daftar logo
   ├─ state.js       data bersama (berita, logo, status sibuk)
   ├─ utils.js       fungsi murni (tanggal, easing)
   ├─ dom.js         status, progres, pengaturan form
   ├─ timeline.js    susunan adegan & kecepatan klip
   ├─ canvas.js      gambar opening, overlay berita, sapuan
   ├─ form.js        kartu berita, pemuatan video, panel logo
   ├─ audio.js       whoosh, perlambatan suara (WSOLA), encoder audio
   ├─ mp4-muxer.js   pengemas MP4 (H.264 + AAC/Opus)
   ├─ render.js      render cepat WebCodecs (frame dibaca berurutan via requestVideoFrameCallback)
   ├─ preview.js     pratinjau real-time + cadangan MediaRecorder
   └─ convert.js     konversi HEVC/.MOV → MP4 (ffmpeg.wasm dari jsDelivr)
```

Setiap rilis: naikkan `VERSION` di `js/config.js`. Nomor build & waktu deploy terisi otomatis di footer.

## Editor Video Kegiatan (`editor-kegiatan/`) — uji coba

Editor video liputan acara 9:16 untuk umum ([studio-rilis.my.id/editor-kegiatan](https://studio-rilis.my.id/editor-kegiatan/)).
Satu file `index.html` tanpa build tool; semua proses di browser pengguna (tidak ada upload video).

- Potongan klip otomatis mengikuti ritme musik apa pun, dibaca langsung dari audionya: fluks spektral berbobot bass,
  tempo per jendela 10 detik (ikut kalau tempo berubah), pelacakan ketukan per ketukan (dynamic programming),
  koreksi offbeat lewat energi bass, deteksi awal birama (4/4 atau 3/4) dari pergantian akor/bass, lalu titik
  potong dipilih di ketukan terkuat (awal/tengah birama) dengan panjang rata-rata sesuai target, dan gambar berganti
  1 frame sebelum ketukan. Diuji pada 15 lagu sintetis dengan ketukan yang diketahui (72–170 BPM, sinkop, swing,
  tanpa drum, intro/breakdown, tempo berubah, lo-fi, 3/4): 100% ketukan yang ditemukan tepat (selisih 6–20 ms).
  Musik bawaan `assets/musik-default.mp3` dimuat otomatis; pengguna bisa menggantinya.
- Lower third bawaan: logo Provinsi Kalsel (`assets/logo-lt-default.png`) + nama putih + label jabatan merah dengan garis kuning; logo dan warna bisa diganti di panel Narasumber. Klip narasumber otomatis ditahan minimal 5 detik (bisa diatur 3–10 detik, tetap pas ketukan); lower third tampil selama klip itu saja dan tidak pernah bertumpuk.
- Baris logo atas (pengganti watermark satu logo): logo Provinsi Kalsel, BerAKHLAK (dengan pendar putih agar teks kecil terbaca), Bekerja Bersama Merangkul Semua, Meratus Geopark, Pekebun Peternak Sejahtera (`assets/logos/`); bisa disembunyikan per logo, diurutkan, ditambah logo sendiri, diatur tingginya, dengan gradasi gelap di belakangnya. Ikut tersimpan di proyek.
- Footer media sosial: gradasi biru tua dari tepi bawah yang memudar ke atas (tanpa kotak), ikon Instagram & TikTok dari logo yang diberikan pengguna (`assets/ic-instagram.png`, `assets/ic-tiktok.png`) + website, dengan garis pembatas emas tipis di atasnya; teks, warna gradasi, dan warna garis bisa diubah di panel Teks.
- Penutup bawaan: video `assets/closing-default.mp4` (6 detik, tanpa suara; musik tetap berjalan), bisa diganti video lain atau animasi logo + teks.
- Judul pembuka, watermark logo di atas (logo saja, tanpa teks), lower third nama & jabatan, light leak, dan penutup logo.
- Logo, warna utama, warna aksen, dan semua teks diatur pengguna; tidak ada identitas bawaan.
- Klip baru otomatis diurutkan menurut waktu rekam (galeri Android sering mengirim file terbaru dulu); bisa diganti ke nama file atau urutan pemilih. Tekan lama klip di timeline lalu geser untuk memindah.
- Transisi antar-klip: ketuk tombol di sambungan pada timeline (atau tool Transisi) — tanpa transisi, larut, fade hitam, kilat putih, light leak, zoom masuk, dorong kiri, dorong atas, Silau 2 (tiruan Glare II CapCut: bloom terang + dorong masuk, ganti di puncak cahaya); durasi 0,2–1,2 detik, berpusat di titik potong (tetap pas ketukan), bisa diterapkan ke semua sambungan atau dihapus semua sekaligus.
- Simpan proyek (tombol folder di kiri atas): tersimpan otomatis setiap perubahan ke IndexedDB browser. Di laptop file video ikut disimpan; di HP (atau bila ruang penuh) hanya pengaturan, lalu saat dibuka pengguna memilih ulang video dan aplikasi mencocokkan nama file ke posisi semula. Musik, logo, dan video penutup selalu ikut; daftar proyek (buka, hapus, simpan sebagai baru, ganti nama), tawaran melanjutkan proyek terakhir saat aplikasi dibuka, file yang tak terpakai dibersihkan otomatis.
- Pratinjau ringan (proxy) di HP: salinan 540p 15 fps dibuat di latar belakang satu per satu (sekitar 14 detik di sekitar titik mulai klip, atau seluruh klip bila dipotong beberapa kali) agar HP sanggup memutar banyak video; export tetap dari video asli. Bisa dimatikan di panel Atur.
- Tampilan ala editor HP: bar atas (resolusi 720P/1080P + Export), pratinjau, timeline geser dengan garis putar di tengah, toolbar bawah (Edit, Audio, Teks, Narasumber, Efek, Ritme, Atur), urungkan/ulangi, layar penuh.
- Ekspor frame demi frame (WebCodecs H.264 + AAC/Opus, dikemas MP4 seperti Lensa Sepekan): selalu 30 fps konstan tanpa frame hilang, berapa pun kecepatan perangkat. Cadangan: rekam real-time MediaRecorder untuk browser tanpa WebCodecs.
- Nomor build tampil di panel **Atur** untuk memastikan versi terbaru sudah sampai di server.

## Aplikasi desktop Windows (`desktop/`)

Versi desktop (Electron) dari Lensa Sepekan: antarmuka & mesin render sama dengan `sepekan/`, ditambah
ffmpeg asli untuk konversi video HEVC/.MOV yang cepat dan tanpa internet.

- **Bangun installer:** tab **Actions** → **Build aplikasi desktop** → **Run workflow**; unduh `.exe`
  dari bagian *Artifacts* run tersebut.
- **Rilis:** naikkan `version` di `desktop/package.json`, lalu push tag `desktop-vX.Y.Z`; installer otomatis
  dilampirkan di halaman **Releases**.
- Folder `desktop/` tidak ikut diunggah ke hosting.
- Uji modul konversi: `cd desktop && node test/ffmpeg.test.js <video> [path-ffmpeg]`.

## File yang tidak ada di repositori

File berikut hanya ada di server dan tidak pernah disentuh oleh deploy:

| File | Isi |
|---|---|
| `api/config.php` | kunci API & kata sandi admin |
| `api/licenses.json` | daftar lisensi |
| `api/settings.json` | pengaturan dari panel admin |
| `api/stats.json` | statistik pemakaian |
| `api/visits/` | log kunjungan situs per hari (dibuat otomatis oleh `api/track.php`, dilihat di admin → *Pengunjung situs*, disimpan 90 hari) |

## Pengaturan sekali di awal (Secrets)

Buka **Settings → Secrets and variables → Actions → New repository secret**, lalu isi:

| Nama secret | Contoh isi | Keterangan |
|---|---|---|
| `FTP_SERVER` | `ftp.studio-rilis.my.id` | alamat FTP dari cPanel/panel hosting |
| `FTP_USERNAME` | `deploy@studio-rilis.my.id` | sebaiknya akun FTP khusus deploy |
| `FTP_PASSWORD` | `••••••••` | kata sandi akun FTP tersebut |
| `FTP_SERVER_DIR` | `/` atau `/public_html/` | folder situs, **harus diakhiri `/`** |
| `FTP_PROTOCOL` | `ftps` (opsional) | isi `ftp` bila hosting tidak mendukung FTPS |
| `FTP_PORT` | `21` (opsional) | |

**Tips akun FTP khusus deploy:** di cPanel → *FTP Accounts*, buat akun baru yang foldernya
langsung mengarah ke folder situs. Dengan begitu `FTP_SERVER_DIR` cukup diisi `/`, dan akun ini
tidak bisa menyentuh folder lain di hosting.

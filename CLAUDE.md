# Catatan untuk Claude: proyek Studio Rilis / Vortex

Baca file ini dulu sebelum mengubah apa pun. Isinya ringkasan dari sesi panjang sebelumnya: apa yang
sudah dibangun, keputusan desain yang sudah disetujui pengguna, dan cara build serta uji.
Pengguna menulis dalam bahasa Indonesia, jadi balas dalam bahasa Indonesia.

## ⚠ VORTEX PC DIKUNCI — baca sebelum mengubah apa pun (20 Des 2026)

Pengguna (20 Des 2026): "sampai di sini cukup untuk pengembangan Vortex PC, simpan pengaturannya agar saat lanjut ke Vortex **tablet** tidak merusak Vortex PC".
- **Versi PC stabil = installer `Vortex-PC-Setup-v1.0.0.148.exe`, commit `42ae8f8`, cabang git `vortex-pc-stabil` (tag tidak bisa dibuat dari sesi agen).** Bila PC rusak, bandingkan dengan tag ini
  (`git fetch origin vortex-pc-stabil && git diff origin/vortex-pc-stabil -- editor-kegiatan/index.html`).
- **Fokus pengembangan sekarang: HP** (20 Des 2026 sore, pengguna: "sekarang kita lanjut pengembangan versi HP"; tablet ditunda). HP = `MOBILE`
  (`MOBDEV && !TABLET`), CSS `body.mob …`, sheet bawah, beranda `#home.hm2`, APK. Semua perubahan HP WAJIB dibatasi: CSS di bawah `body.mob …`,
  JS di dalam `if (MOBILE)` (atau `!dskOn`). JANGAN ubah aturan `body.dsk …` / `body:not(.mob) …` (PC + tablet). Uji HP: Playwright `devices['Galaxy S9+']`
  412×892 (`test/hmhp.js`, `test/hptxt.js`, `test/mlhp.js`, `test/mustrimhp.js`).
- **JANGAN utak-atik versi tablet** (pengguna 20 Des 2026: "jangan utak atik versi tablet, kita fokus versi hp dulu"). Untuk tablet nanti: tablet JUGA punya `body.dsk` — aturan `body.dsk` = PC + tablet, jadi untuk tablet saja pakai `body.tab`, untuk PC saja `body.dsk:not(.tab)`.
- **Jangan ubah tanpa permintaan pengguna:** `vortex-desktop/**` (main.js, preload.js — export, simpan sebelum render, Buka folder, `fixThumb` thumbnail
  Windows, HDR ffmpeg, X = kembali ke beranda), dialog Export/hasil (`expDialog`, `showResult`, `thumbPick`), beranda PC (`pgPage`, `.hsheet` di tengah).
- **UJI PC TIDAK DIJALANKAN LAGI untuk perubahan HP (21 Des 2026, pengguna: "aplikasi PC sudah sampai versi terakhir, nggak usah dikait-kaitin
  lagi sama versi APK, uji PC memperlambat proses").** Versi PC dibekukan di cabang `vortex-pc-stabil`; bila suatu saat installer PC dibuat lagi, bangun dari
  cabang itu (bukan `main`). Untuk perubahan HP cukup uji HP (+ tablet bila menyentuh aturan bersama). `pc-cek.sh` hanya bila pengguna kembali mengerjakan PC.
- ~~**Penjaga wajib:**~~ (tidak berlaku lagi untuk pekerjaan HP, lihat butir di atas) sebelum SETIAP commit yang menyentuh `editor-kegiatan/index.html` atau `vortex-desktop/**` jalankan
  `cd /tmp/ek && bash test/pc-cek.sh` (38 uji PC, ±12 menit, harus "VORTEX PC AMAN: 38/38"). Ada yang gagal = perbaiki dulu, jangan commit.
  Uji baru untuk fitur PC ditambahkan ke daftar `UJI` di `pc-cek.sh`.
- Uji tablet sendiri: `test/tablet.js`, `test/lbtab.js`, `test/tabmeasure.js`, `test/tabplay.js` (viewport 1280×800, sentuh, UA Android).

## Lensa Sepekan versi HP / APK (21 Des 2026)

- Pengguna minta APK Lensa Sepekan untuk HP dengan tampilan **mirip CapCut** (rancangan disetujui di kanvas desain: beranda, editor hitam, timeline
  playhead di tengah, menu ikon bawah, lembar dari bawah, layar ekspor). **Tanpa logo provinsi di UI aplikasi** (hanya di template video), tanpa tulisan
  "Lensa Sepekan" di beranda, **tanpa notifikasi besar** dan tanpa tombol "Berita contoh".
- Kode: `sepekan/js/ui-hp.js` + `sepekan/css/hp.css`, aktif bila `<html class="hp">` (skrip awal `index.html`: di APK/Capacitor atau `?ui=hp`; web biasa
  tetap tampilan `ui-cc.js`). Kontrol lama tetap sumber data: kartu berita (`it.el`) DIPINDAH SEMENTARA ke lembar (`borrow`/`giveBack`) — jangan pindahkan
  input satu-satu, karena `it.read()` mencari input di dalam `it.el`. Tab lembar memakai `data-mode` + CSS (`.col-text > :nth-child(n)`).
- `project.js` kini mengekspor `listProjects/openProject/createProject/deleteProject/renameProject` dan menyimpan `thumb` (90×160) untuk beranda.
- Pratinjau lebih mulus (`preview.js`): gambar dibatasi 30/dtk, video dijaga sinkron dengan mengubah `playbackRate` sedikit (bukan seek), video berikut
  dimulai 0,35 dtk lebih awal tanpa suara bila ada footage sebelum titik potong. Cache overlay seukuran kanvas aktif (`canvas.js`), `frost` tidak
  mengalokasi ulang kanvas tiap frame.
- APK: folder `apk-sepekan/` (appId `id.go.kalselprov.disbunnak.lensasepekan`, plugin MediaImport/SaveToGallery(param `folder`)/KeepAwake, `@capacitor/app`
  untuk tombol kembali), workflow manual `.github/workflows/sepekan-apk.yml` → release `sepekan-apk-v1.0.<N>` berisi `Lensa-Sepekan-HP-v1.0.<N>.apk`.
  Hasil render disimpan ke Galeri › Movies/Lensa Sepekan. Uji: Playwright Galaxy S9+ dengan `?ui=hp`.
- **Pakai keterangan / judul saja** (21 Des 2026, permintaan pengguna): sakelar "Tampilkan keterangan" di Teks › Keterangan (HP), berlaku untuk semua berita.
  `state.design.noKet` (ikut `saveChoice` & project); `drawDesign` mengosongkan `ket` bila aktif; kunci cache overlay ikut `noKet`.
- **Slider Ukuran judul / Ukuran keterangan** (21 Des 2026, permintaan pengguna): di Teks › Judul dan Teks › Keterangan (HP), 70–140%, semua berita.
  `state.design.jSc` / `kSc` (%) → `JS`/`KS` di `designs.js` (dipasang di `drawDesign`): mengalikan ukuran huruf judul (`titleRuns` + judul literal 4 desain)
  dan keterangan, juga `hLH`/`lLH`; panel tumbuh ke atas. 150% membuat judul Diagonal terpotong miringnya, jadi maks 140%.
- **Tema dihapus** (21 Des 2026, permintaan pengguna "hapus tema nomor 2, 4, 7, 9"): Pita Biru (`sky`), Diagonal (`diag`), Simetris (`center`),
  Lower Third (`lower`) dikeluarkan dari `DESIGNS` (sisa 7, dinomori ulang). `fixChoice` (dipakai `loadChoice` & `project.js` load) mengganti desain
  terhapus dengan bawaan `glass`. Fungsi gambarnya masih ada di `designs.js` tetapi tidak terjangkau.
- **Versi laptop (exe, `desktop/`, tampilan `ui-cc.js`) disamakan fiturnya** (23 Des 2026, permintaan pengguna): sakelar Tampilkan keterangan + slider
  Ukuran judul / Ukuran keterangan di tab "Judul & keterangan" lembar Berita (`txSetBuild`/`syncTxSet`, `.cc-txset` di `cc.css`), memakai `state.design`
  yang sama. Installer: workflow `desktop.yml` (manual) → release `desktop-v<versi>` berisi `Lensa-Sepekan-PC-Setup-v<versi>.exe`.
- **Lensa Sepekan PC 4.19.0** (25 Des 2026, permintaan pengguna):
  - **Tampilan PC dirombak** ("seperti buatan programmer profesional, bukan AI"): `css/pc.css` (layar ≥ 900px) + cabang `WIDE` di `ui-cc.js` — menu & panel di kiri,
    pratinjau di kanan, timeline selebar jendela berskala waktu (`renderWideTimeline`: penggaris, filmstrip, jalur musik), Spasi = putar/jeda, desain dipilih dari
    gambar (`renderDesigns`), panel Ekspor memuat berita yang belum lengkap (`renderChecks`). Tanpa emoji & tanpa logo provinsi di UI. Sakelar keterangan + slider
    ukuran teks di PC pindah ke panel **Desain**. Jendela sempit (< 900px) tetap tampilan lama; HP (`html.hp`) tidak berubah.
  - **Foto mendatar** (rasio > 1,1) otomatis utuh selebar layar + latar blur (`isFitted`, `blurredPhoto` di `canvas.js`), zoom 8%; pilihan **Tampilan foto** (`.fFit`:
    auto/fit/fill). Project lama yang skala/posisi fotonya sudah diatur → `fill`. Berlaku juga di HP.
  - Minimal foto per berita 1 (`PHOTO_MIN`); kesalahan putar/ekspor muncul sebagai toast. Konversi MOV di exe kini benar-benar memakai ffmpeg bawaan (`file.srcPath`).

## Gambaran besar

- **Editor Video Kegiatan** (`editor-kegiatan/index.html`) adalah editor video 9:16 untuk Disbunnak
  Kalsel dan GAPKI. Bentuknya satu file HTML (±3.600 baris) tanpa build tool. Live di
  https://studio-rilis.my.id/editor-kegiatan/.
- **Vortex** adalah aplikasi Android dari editor yang sama. Dibangun dengan Capacitor 6 (folder
  `apk/`), dan web app-nya dibundel offline di dalam APK.
- **Fokus pengembangan sekarang: VERSI DESKTOP/LAPTOP** (permintaan pengguna 11 Des 2026: "fokus di versi desktop bukan APK").
  Rancang & uji di tata letak desktop (`body.dsk`, viewport lebar, mouse). Versi HP/APK tetap jangan dirusak, tapi bukan prioritas.
- Setiap push ke `main` akan:
  - menjalankan `deploy.yml`, yang mengunggah situs lewat FTP;
  - menjalankan `apk.yml` kalau `editor-kegiatan/**` atau `apk/**` berubah, yang membuat release
    `apk-v1.0.0.<run_number>` berisi `Vortex-v1.0.0.<N>.apk`.
- **Repo pindah (14 Des 2026):** repo aktif sekarang **haisyraabdullah-hub/vortex** (akun lama raufashari/studio-rilis kena blokir tagihan Actions;
  riwayat commit lama tetap di sana, repo baru mulai dari satu commit). Nomor build melanjutkan akun lama: APK `N = run_number + 225`,
  installer laptop `N = run_number + 108`. `deploy.yml` (FTP) di repo baru hanya jalan bila Variable `FTP_ON = 1`.
  Secrets harus diisi ulang di repo baru: `APK_KEYSTORE_B64`, `APK_KEYSTORE_PASSWORD`, `APK_KEY_ALIAS` (nama kunci, kosong = `editor`; kunci tablet = `vortex`), `FTP_*`, `WA_CALLMEBOT_*`.
- Versi terakhir saat catatan ini diperbarui: **Vortex-v1.0.0.87** (6 Desember 2026).

## Arsitektur editor (`editor-kegiatan/index.html`)

**Render dan export**
- Kanvas 1080×1920, digambar oleh `render(T)`.
- Export dilakukan `renderFast` dengan WebCodecs `VideoEncoder` dan muxer MP4 buatan sendiri (`muxMP4`).
- **Export lebih cepat & tidak macet** (11 Des 2026, keluhan "lelet video 60 fps, macet di sisa 12 dtk"): export desktop kini juga membaca frame dengan
  `VideoDecoder` (`EXP_DEC()` = `USE_DEC() || !S.expNoDec`; `<video>`/`readFrames` hanya cadangan). `decodeFrames` menyalin frame ke kanvas hanya saat
  `.img` dibaca (frame 60 fps yang dilewati tidak digambar). Uji 3 klip 60 fps: 27,5 → 15 dtk (`test/f60.js`, klip `test/f60/`); `desk.js` 32 → 25 dtk.
  Anti-macet: `encode()` tidak lagi menunggu tanpa batas (`encodeQueueSize` > 4 lebih dari 15 dtk / encoder error → `encStuck`), `renderFast` lalu
  mengulang sekali dengan encoder perangkat lunak (`renderFast1(…, {sw:1})`); seek di `readFrames` diberi batas 5 dtk. Uji: `test/encstuck.js`.

**Rasio 16:9** (11 Des 2026, rancangan disetujui pengguna): `RATIO`/`L169` dibaca dari `localStorage` S.ratio **sebelum** kanvas dibuat → `W×H` = 1920×1080
  atau 1080×1920 (konstan selama halaman hidup). Ganti rasio = simpan + muat ulang: dashboard `.rsel` (`data-ratio`, untuk proyek baru), tombol `#ratioTag`
  di bar atas (`ratioSwitch`: S.ratio diubah **dulu**, proyek disimpan, `ek-open` = id), `openProject` dengan rasio lain juga muat ulang (`ek-rl` di
  sessionStorage mencegah putaran). Boot membaca `ek-open` (`'new'` = editor kosong). CSS `body.r169` (`.stage` container query, `.mon` 16:9).
  Tata letak 16:9: video tegak = tengah + latar buram (`drawSource`, `small` 96×54); judul pembuka = template 9:16 di dalam transformasi
  (`OPK` .8, `OPY0` 1150, template melihat `TW/TH` = 1080×1920 — semua `W/H` di fungsi template diganti `TW/TH`; `opGrad` dilebarkan bila `OP169`;
  geser judul di pratinjau dipetakan); lower third `LT_X/LT_Y/LT_S` (H−250, 74%); caption tengah bawah (`H−150`, maks 1340 px); header pakai `W`;
  footer apa adanya; penutup logo diperkecil 56% di tengah; video penutup tegak = latar buram (pengguna akan kirim versi landscape); kolase = panel
  berdampingan; export `outWH()` (1920×1080 / 1280×720). Uji: `test/r169.js` (export), `test/r169t.js` (12 template), `test/rswitch.js`, `test/col169.js`.

**Flag platform**
- **Tablet (14 Des 2026, Galaxy Tab A11+, rancangan A "seperti laptop" disetujui):** `MOBDEV` = UA Android/iOS (mesin: `USE_DEC`, `fastPreview`, `useProxy`,
  `useStoreMedia`, export `phoneExport`, bitrate, HEVC); `TABLET = MOBDEV && min(screen.width, screen.height) >= 600`; **`MOBILE` = `MOBDEV && !TABLET`** = tata
  letak HP saja. Tablet memakai tata letak laptop (`body.dsk`) + `body.tab`: item timeline pilih dulu baru geser (seperti HP), penggaris & pegangan playhead
  bisa diseret jari (`scrubStart` menerima sentuh bila TABLET), cubit 2 jari di timeline = zoom (berjangkar di tengah jari), pegangan ujung 22 px.
  `MainActivity.java`: `smallestScreenWidthDp >= 600` → `SCREEN_ORIENTATION_SENSOR_LANDSCAPE` (HP tidak dikunci). Uji: `test/tablet.js` (1280×800, sentuh;
  juga cek HP tetap `body.mob`). **Revisi foto tablet pengguna (14 Des 2026):** panel Media & Properti SAMA lebar di tablet (`binLebar` TABLET = 27% lebar
  panggung, 300–420 px; `binFit`/`terapkanBinW` menyalin lebarnya ke `#insp`), kartu Media 2 kolom (`body.tab .bin-g` minmax 100 px); untuk SEMUA desktop: sela
  kartu pratinjau kiri = kanan 6 px (`#pvCard` right `iw + 20`, `.ctrl` right `iw + 21`) dan pratinjau ditengahkan di atas kontrol putar (`top: calc(50% - 26px)`,
  tinggi maks `100% − 96px`; 9:16 lewat `#mon.mon` karena aturan `#mon` max-height lama menang spesifisitas). Uji: `test/pvfit.js` (1366/1920/1280 × 9:16/16:9:
  di dalam kartu, ≥ 16 px di atas kontrol, sela 6/6), `test/tabmeasure.js`. Paket Android Studio: `Vortex-AndroidStudio-*.zip` (www + apk/ + `SIAPKAN.bat`/`siapkan.ps1` yang menjalankan langkah
  `apk.yml`) — dibuat saat GitHub Actions terblokir tagihan.
- `MOBILE` adalah UA Android/iOS (kini: HP saja, lihat di atas). `NATIVE` adalah `Capacitor.isNativePlatform()`, yaitu di dalam APK.
- CSS khusus HP memakai `body.mob`.
- `USE_DEC()` bernilai `MOBILE || NATIVE || S.decTest`.

**Pembacaan video**
- Demuxer MP4/MOV buatan sendiri: `mp4Demux(file)`.
- Decoder: generator `decodeFrames(c, startAt)` yang memakai `VideoDecoder`.
- Di HP frame diambil dari decoder. Di desktop dipakai `readFrames()` lama (play/pause + rVFC).

**Impor di APK**
- Plugin native `MediaImport` (`apk/native/MediaImportPlugin.java`) membuka pemilih foto/video
  Android dan menyalin file lewat ContentResolver. JS lalu men-stream salinannya ke OPFS
  (`importFile`, `importAll`, `nativePick`).
- Alasannya: WebView gagal membaca sebagian file Galeri ("network error").

**Simpan hasil export**
- Plugin `SaveToGallery` menyimpan ke MediaStore `Movies/Vortex`.
- Fungsi terkait: `nativeSave`, dengan `nativeShare` sebagai cadangan.

**Data dan state**
- `S` berisi semua pengaturan dan disimpan di localStorage `editor-kegiatan-v1`.
- Proyek disimpan di IndexedDB (`DB`) dan file di OPFS.
- `window.__app` membuka akses internal untuk pengujian.

**Fitur yang sudah ada**
- Dashboard saat aplikasi dibuka (`HOME_OK`, sekarang **APK dan versi web desktop/HP**), dengan pilihan Editor Malas / Editor Santai,
  Buka proyek, dan Proyek terbaru. Di layar ≥900 px kontennya dibatasi 880 px di tengah. `?home=0` langsung ke editor
  (dipakai `test/desk.js`).
- **Beranda desktop = "Semua proyek" seperti Ccut** (12 Des 2026, contoh kiriman pengguna; `pgOn()` = bukan HP & lebar ≥ 900 px, `#home.pg`, `pgPage`/`pgRender`):
  bar atas logo + "Vortex › Semua proyek", tombol Kisi/Daftar (`pgView`, disimpan `ek-pgv`), kolom **Cari proyek** (`pgQ`), tombol **Proyek baru** (menu
  Video tegak 9:16 / Video landscape 16:9 → `pgNew`; rasio lain = simpan S.ratio, `ek-open='newp'`, muat ulang, langsung editor kosong). Baris alat:
  **Pilih semua** (`pgSel`) + urutan **Diubah/Dibuat/Nama ↑↓** (`data-pgsort`) + **Hapus n proyek** saat ada yang dipilih. Kartu: thumbnail 16:9 hitam
  (gambar `contain`), kotak centang kiri atas (muncul saat diarahkan), ··· kanan atas (menu lama Ganti nama/Duplikat/Hapus), label rasio kiri bawah,
  durasi kanan bawah, nama + "Dibuat <tanggal>". Klik kartu = buka proyek. **Tidak ada lagi pilihan mode editor.** HP tetap beranda lama.
  Uji: `test/pghome.js`, `test/onemode.js`, `test/rswitch.js` (keduanya kini lewat Proyek baru). `__app.DB`, `__app.showHome` untuk uji.
- **Beranda HP rancangan A** (16 Des 2026, dipilih pengguna dari `rancangan-beranda-hp.png`: "lebih minimalis dan profesional"): hero biru + slogan, pemilih
  rasio, kartu Proyek baru, dan tombol Buka proyek DIBUANG. Kini `#home.hm2`: bar logo + "Vortex", label PROYEK BARU + dua kartu **Video tegak** / **Video
  landscape** (`data-pnew` → `pgNew(r)`, rasio lain = muat ulang lewat `ek-open='newp'`), PROYEK TERBARU + **Lihat semua** (`data-h="all"`), 5 baris `homeRow2`
  (thumbnail 88×50 hitam `contain`, tanggal · durasi, ···). CSS blok `body .home.hm2` di `</style>` TERAKHIR (di `</style>` pertama kalah oleh aturan lama).
  Hanya berlaku bila `pgOn()` palsu (HP / jendela < 900 px). Uji: `test/hmhp.js`.
- Audio:
  - Ekstrak suara dari video, dan halaman Musik berisi librari Corporate dan Religi Islami
    (`MUSLIB`, file di `assets/`). Ditambah **Heroic** (`assets/musik/heroic.mp3`, 56 dtk, ±110 BPM, dari video kiriman pengguna 10 Des 2026; uji `test/heroic.js <id> <nama>`). Juga **Heroic Victory** (`heroicv`, `assets/musik/heroic-victory.mp3`, 1:56) dan **Victory** (`victory`, `assets/musik/victory.mp3`, 2:11), MP3 192 kbps kiriman pengguna. Juga **Corporate 2** (`corp2`, `assets/musik/corporate-2.mp3`, 4:06, ±122 BPM) dan **Corporate 3** (`corp3`, `assets/musik/corporate-3.mp3`, 0:37, ±115 BPM), kategori Korporat, kiriman pengguna 19 Des 2026 (uji `test/musnew.js`).
  - Slider titik mulai lagu.
  - **Musik latar diulang mulus bila lebih pendek dari video** (14 Des 2026, permintaan pengguna "backsound di-looping pada potongan yang pas"): dulu lagu
    langsung lompat kasar ke detik 0 (`loop = true`). Kini `musLoopFind(m)` (sekali per lagu, disimpan `m.loop = {s, e, bars, sc}`) memilih pasangan
    downbeat (`m.beat.down`) S < E dengan amplop energi + bas paling mirip (1 birama sebelum s.d. 2 birama sesudah titik), kenyaringan sama, bonus jarak
    kelipatan 8/4 birama; S sesudah intro, E sebelum outro (ambang 50% median RMS), E−S ≥ 12 dtk. `musLoopOn()` aktif HANYA bila `musOff + (musB−musA)`
    melebihi panjang lagu; `musMap(vEnd)` = potongan lagu sepanjang waktu musik virtual (tanpa loop: lagu utuh berulang seperti dulu). `musPlay(ctx, to,
    when, p, dur)` menjadwalkan BufferSource per potongan dengan crossfade 60 ms (`MUS_XF`) — dipakai `startAudio` (kini `srcNode` = array node) dan
    `mixAudioOffline`. `beatGrid` mengikuti `musMap` (ketukan kembar < 0,08 dtk dibuang). Timeline: tanda ↻ garis putus-putus `.aud .lpm` di tiap titik
    ulang; panel Audio menyebut titiknya. `__app.music/musLoopOn/musMap/musPlay/beatGrid` untuk uji. Uji: `test/musloop.js` (Heroic 55,6 dtk di video
    76 dtk → ulang 0:44,9 → 0:27,4, 8 birama; export tanpa hening, tanpa klik di sambungan, ketukan rata).
  - **Potong & geser musik** (10 Des 2026, `S.musIn`/`S.musEnd`, `musA()`/`musB()`): musik mulai di detik `musIn` video dan berhenti di `musEnd`
    (0 = sampai akhir); `S.musOff` = detik lagu di titik mulai. Di timeline baris musik punya pegangan kiri/kanan (`.aud .mh`): tarik kiri = awal maju
    (lagu ikut dipotong, `musOff` bertambah), tarik kanan = akhir, seret badan = geser (`musDrag`). Mouse langsung; HP harus ketuk/pilih dulu (`.aud.sel`).
    Ketukan (`beatGrid`) ikut bergeser sesuai `musIn`. Audio: `startAudio`/`mixAudioOffline` start di `musA`, stop di `musB`; `musCurve` fade-out 2,5 dtk
    sebelum `musB`, fade-in 0,3 dtk bila digeser. Juga kolom angka di panel Audio. Ganti lagu = reset potongan. Uji: `test/mustrim.js`, `test/mustrimhp.js`.
    `__app.S` membuka S untuk uji.
  - **Ekstrak suara video = baris audio sendiri** (10 Des 2026, `extractFrom`): tidak lagi mengganti musik. Suara disimpan WAV stereo 32 kHz (files store),
    jadi entri `S.vos` dengan `ext: 1` (mesin kutipan: `voSchedule`/`duckAt`, musik turun ke 40% `lvl .4`) dan digambar di jalur biru `#tx`
    di bawah trek musik (`voBars(X, true)`; `.tlw.hasx` menambah tinggi timeline hanya bila ada). Dipasang di playhead, dimundurkan bila tidak muat.
    Geser; **tarik ujung kiri/kanan** untuk memendekkan/memanjangkan (`.rzl` kiri: `t`, `a` maju/mundur, ujung kanan tetap; `.rz` kanan sampai akhir sumber; pegangan putih seperti CapCut, juga untuk kutipan; uji `test/exttrim.js`); ketuk dua kali / Ubah = modal `extEdit` (Suara audio 0–200%, Musik selama audio 0–100%, Hapus). Uji: `test/extrk.js`.
    **Ekstrak audio dari klip** (ketuk klip → **Ekstrak audio**, `clipExtract`, seperti CapCut): `extractFrom(c.file, place)` membuat satu baris biru per
    potongan klip, tepat di posisi potongan (`t = seg.start`, `a = seg.inp`, `d` = panjang potongan); suara asli klip (`c.snd`) dimatikan. Uji: `test/cext.js`.
  - **Pustaka musik desktop seperti CapCut** (`renderMusLibDsk`, `mlDsk()`): di `body.dsk` `#mlp` dipindah ke dalam panel kiri `#bin`; kiri = Impor /
    Ekstrak / Kutipan + kategori Musik (`ML_CATS`: Semua, Korporat, Semangat, Religi; `MUSLIB[].cat`), kanan = cari (`data-mlq`), kartu lagu dengan
    tombol putar (`data-mlpv`) dan + (`data-mluse`). HP / jendela sempit tetap layar penuh. Jalur audio ekstrak memakai kelas `.txk` (bukan `.tx`, yang
    dipakai teks kartu musik). Uji: `test/mldsk.js`, `test/mlhp.js`.
  - **Panel Musik kanan dari "+ Tambah musik"** (17 Des 2026, rancangan B dipilih pengguna dari `rancangan-musik-kanan.png`): di desktop/tablet, klik kotak
    `.aud.empty` di timeline (belum ada musik) → `musAddOpen()` membuka sheet `musadd` (judul "Musik") di panel Properti kanan (`dskZone = 'insp'`). Dua tab
    (`maTab`): **Pilihan musik** (kategori `ML_CATS` → `mlCat`, cari `[data-maq]` → `mlQ`, daftar `maList()`: ▶ dengar lewat `mlPrev`, **+** `maUse` = `loadLib`
    mulai detik 0, lalu `showCtx('aud')`) dan **Tambah musik** (`.mabig`: **Pilih musik MP3** → `#inMusic`, **Ekstrak audio** → `extractAudio()`). Pendengar
    klik `sheet` fase capture untuk `data-a="ma*"`; `closeSheet` menghentikan pratinjau lagu. Bila sudah ada musik, klik jalur Musik tetap `showCtx('aud')`.
    HP tidak berubah. `__app.music` kini bisa disetel (uji). Uji: `test/musadd.js`. (`test/mldsk.js` sudah gagal sebelum ini.)
  - **Kutipan narasumber** (`S.vos`, `voNew`/`voPicker`/`voSchedule`/`musCurve`): suara diambil dari video wawancara
    (WAV mono 24 kHz di files store), diputar di atas footage sebagai baris ungu di trek musik; bisa digeser,
    dipotong ujung kanan, Ubah/Hapus. Musik turun ke 22% selama kutipan (`S.voDuck`). Tersedia di Malas dan Santai
    (menu Audio). Opsi lower third otomatis saat menambah kutipan.
    Sumber bisa **video wawancara** atau **rekaman audio** (mp3/m4a/wav/aac/ogg, `#inVoA`; `voNew('audio')`). Di layar Pilih bagian
    kutipan ada slider **Suara kutipan** 0–200% (`v.vol`) dan **Musik** 0–100% (`v.lvl`, default 22%); Dengarkan memutar kutipan bersama musik.
- **Selingan footage di atas kutipan narasumber** (12 Des 2026, rancangan `rancangan-selingan.png` disetujui: wajah tampil, otomatis lalu bisa diatur,
  narasumber sampai jeda pertama). Kutipan dari **video** punya opsi **Tampilkan wajah narasumber** (`#vopFace`, bawaan aktif; `src.file` dari `voNew`):
  video wawancara dipasang di jalur Video di playhead sebagai klip `c.vo = id kutipan`, `c.vr = 'n'`, panjang persis `lenX = v.d` (`faceInsert`, `v.face = 1`).
  **Selingan** (tombol `selg` di bar/ikon kanan untuk kutipan berwajah & klip grupnya → sheet `selg` di panel kanan): **+ Tambah footage selingan** (`selPick`:
  pilih dari Media / impor `#inSel`), **Susun ulang otomatis** (`selRelayout`), **Hapus selingan**, daftar potongan (klik = lompat). `voPauses(v)` = jeda bicara
  dari energi 20 ms (diam ≥ 0,1 dtk; tanda putih di baris kutipan); `selPlan(d, P, n)`: narasumber s.d. jeda terdekat ~2 dtk, selingan 1,4–3,2 dtk dipotong di
  jeda, tiap potongan ke-3 narasumber, narasumber lagi ±1,6 dtk terakhir; `selApply` membangun ulang klip grup (`vr 's'` = footage, inp maju bila dipakai ulang).
  `faceSync()` (di `buildTimeline`): `v.t` = awal klip grup pertama, `inp` klip narasumber = `v.a` + posisinya → bibir tetap sinkron walau klip lain bergeser.
  Timeline: klip grup bergaris biru (`.seg.gN`) / kuning (`.gS`); batas di dalam grup = pegangan putih `.gbh` (ganti tombol transisi) → **tarik**, menempel ke
  jeda dalam 9 px (`selEdgeMove`, pendengar di window). Baris kutipan berwajah tidak bisa digeser (ikut klipnya). `c.vo`/`c.vr` disimpan (`CK`, serializer,
  `addMissing`, preset `addClip` termasuk `inp`). Uji: `test/selg.js` (`test/wawancara.mp4` = suara buatan dengan jeda di 2,0/4,1/6,3/8,2/10,5/12,4 dtk + `sel_*.mp4`).
  **Jalur Kutipan sendiri** (12 Des 2026, keluhan "jangan bertumpuk di musik"): baris kutipan ungu tidak lagi di dalam trek musik `#ta`, tetapi di jalur `#tq`
  (`.tqk`, kepala jalur "Kutipan") di bawah Musik; audio ekstrak tetap di `#tx` di bawahnya. Posisi/tinggi kedua jalur & tinggi `.tlw` dihitung di `drawTL`
  (dari `#ta.offsetTop`), jalur hanya tampil bila ada isinya.
  Catatan: `test/cext.js` sudah gagal sebelum fitur ini (tombol Ekstrak audio pindah ke deret ikon), belum diperbarui.
- **Panel Media desktop** (seperti CapCut, `#bin`, `MEDIA`, `binAdd`/`binRender`/`binFit`): di kiri pratinjau, hanya desktop
  (`!MOBILE`, tersembunyi bila ruang < 230 px). **Impor** (`#inBin`) / seret file ke panel = masuk Media saja, belum ke timeline.
  Tombol **+** / klik dua kali = sisipkan di playhead; seret ke timeline = sisipkan di titik lepas (`insertAt`). Label **Dipakai** bila ada di timeline.
  Footage klip proyek otomatis ikut masuk; dikosongkan saat proyek baru. Uji: `test/bin.js`.
  **Impor di desktop selalu ke Media** (`binWanted`, `importToBin`): `#inClips` (tombol +, dashboard) dan seret file dari folder masuk panel Media,
  bukan timeline; file yang dilepas tepat di atas timeline langsung disisipkan di titik lepas. Tombol + di Media memindah playhead ke akhir klip baru
  supaya klik + berikutnya menyambung berurutan. **Mouse:** klik klip selalu memilih; geser-urut dimulai saat diseret >8 px (bukan ditahan 250 ms,
  yang dulu menelan klik lambat). Sentuh tetap tekan lama 380 ms. Uji: `test/clk.js`.
  **Hapus footage dari Media** (16 Des 2026, permintaan pengguna): tombol tong sampah `.rm` SELALU tampil di kiri bawah kartu (dulu × hanya saat hover & hanya
  bila belum dipakai); tablet juga menampilkan + tanpa hover. `binRemove(m)`: belum dipakai = langsung hilang; dipakai = modal konfirmasi, klip dengan file itu ikut
  dihapus dari timeline (`commit`, bisa Ctrl+Z) — perlu karena `binRender` memasukkan lagi footage klip ke Media. Pratinjau media yang terbuka ditutup. Uji: `test/binrm.js`.
  **Media urut nama file** (22 Des 2026, keluhan pengguna: urutan impor acak): `binAdd` mengurutkan file masuk dan seluruh `MEDIA` dengan `binOrd` (nama alami, `localeCompare numeric`: IMG_299 < IMG_2947 < IMG_3001), juga lintas impor. Uji: `test/binurut.js`.
  **Status impor di panel Media** (15 Des 2026, permintaan pengguna): bilah `#binSt` di bawah kepala Media (`binStat(msg, frac)`): "Memeriksa video i dari n"
  (`fixVids(list, st)`, 0–50%) lalu "Membuat thumbnail i dari n" (`binPump`, `binTN/binTD`, 50–100%), "Selesai · n footage siap" lalu hilang 1,5 dtk. Kartu
  tanpa thumbnail berputar (`.im.wait`; gagal → `m.tfail`). `binThumb` menunda pompa 1 tugas supaya satu impor dihitung sekaligus. Uji: `test/binstat.js`.
  **Playhead ke akhir klip baru juga di APK** (15 Des 2026, foto tablet pengguna: playhead tetap di 0 setelah menambah video): di APK (`OPFS_OK`) `addFiles`
  asinkron (salin ke OPFS dulu), jadi `add` dulu tidak menemukan klip baru dan berhenti. Kini `add` memakai callback `addFiles(…, follow)` lalu mengikuti akhir
  klip tiap 0,3 dtk (`add.iv`) sampai durasi terbaca & posisi stabil (maks 20 dtk; berhenti bila pengguna memindah playhead/memutar). Uji: `test/addend.js ['&opfs=1']`.
  **Tata letak desktop seperti CapCut** (`dskLayout`, `body.dsk`, aktif bila panel ≥ 300 px): menu fitur (`#tools`/`#mtools`) dan bar aksi
  (`#ctxbar`) dipindah ke baris tab di atas panel kiri (`#binTabs`, tab pertama **Media**), dan `#sheet` terbuka di dalam panel itu.
  Bawah layar tinggal timeline. Jendela sempit = tata letak lama (elemen dikembalikan). Uji: `test/dsk2.js`.
  **Tata letak desktop baru (12 Des 2026, seperti contoh editor "Cut" kiriman pengguna, disetujui):** menu fitur = deret ikon tegak `#railL` di kiri
  panel Media (`#binTab` + `#tools`/`#mtools`, selalu tampil); bar atas = logo + nama proyek (`projStat`, "Proyek baru"), rasio, 1080P, Export;
  pratinjau di kartu `#pvCard` (posisi dari `--bw` = lebar panel, diset `binFit`) dengan `.ctrl` dipindah ke dalam `.stage` (kode waktu `tcF` jj:mm:dd:ff,
  putar, urung/ulang, layar penuh); panel Properti punya ikon tab `.irail` (Ubah · Suara · Efek · Transisi · Durasi; `irailRender`/`irailSync`,
  `irailId` tetap selama pengaturan klip terbuka di kanan; tombol Durasi/Suara/Efek/Posisi di header disembunyikan bila ada tab); bar alat
  timeline `#tlBar` dengan **Potong** (`splitAtPlayhead`, Ctrl+B: potongan dibelah jadi 2 klip, panjang persis `c.lenX` yang mengalahkan ketukan;
  Durasi menghapus `lenX`; tidak di Malas); timeline dalam kartu; aksen biru `--cy:#2ea6ff` hanya `body.dsk`. Uji: `test/uinew.js`.
  **Menu ganda dibersihkan (12 Des 2026, keluhan "terlalu banyak menu double"):** tab kanan hanya **Ubah · Suara · Durasi** (Efek & Transisi cukup di
  menu kiri); bar aksi `#ctxbar` di kepala panel kanan disembunyikan saat ada tab — Ganti/Geser/Ekstrak audio/Ubah kolase/Hapus jadi tombol `.insp-act`
  di isi tab Ubah (`data-ia` → klik tombol ctx yang sama); tombol **Kembali** tidak tampil di desktop; teks petunjuk dihapus; **Audio** di menu kiri
  langsung membuka pustaka musik (tanpa bar submenu); pindah menu kiri menutup halaman musik; hanya satu ikon kiri yang menyala (`railHi`).
  Bar alat timeline + tombol **Potong dihapus** (pengguna: tidak perlu, pemotongan sudah otomatis ikut ketukan); `splitAtPlayhead` tetap lewat Ctrl+B.
  Submenu Teks (Edit judul / Tambah caption / Tambah lower third) tampil di `#binTabs`.
  **Susunan persis contoh "Cut" (12 Des 2026, jawaban pengguna):** deret ikon kiri & kanan **ikon saja** (nama di `title`, lebar 52 px); bar atas = logo + nama
  + tag rasio/mode di sebelahnya, Export di kanan; **1080P/720P/WA pindah ke dialog Export** (`.xres`, `data-xres`; `#resBtn` disembunyikan di dsk).
  **Transform** kini Posisi X, Posisi Y, Skala X, Skala Y, Putar — tiap baris slider + kolom angka (`TFROWS`, `tfVals` membaca format lama `{s}` dan baru
  `{sx,sy,x,y,r}`; "Kunci perbandingan skala" bawaan aktif, `c.tfLock=false` untuk lepas; `drawSource` memutar di titik tengah). Bar alat timeline `#tlBar`:
  urung/ulang (dipindah dari bar pratinjau), **Hapus**, **Duplikat** (`dupItem`, Ctrl+D: klip disisipkan sesudahnya; caption/lower third/audio
  ditaruh setelah aslinya), **Penanda** (`S.marks`, tombol / tombol M, segitiga biru di penggaris, klik dua kali = hapus), zoom −/slider/+ (`setZoom`).
  **Kepala jalur** `#tlHead` (kiri timeline 110 px, `.scroller` mulai 110 px, baris mengikuti `offsetTop` jalur di `drawTL`): Video (bisukan suara video
  `S.muteV` → `colVos` dikosongkan di `voLive`; sembunyikan `S.hideV` → `drawBase` hitam), Teks, Musik (`S.muteM` → `musCurve` vol 0, juga export),
  Audio (`S.muteX`, hanya bila ada jalur ekstrak). Proyek baru mengosongkan penanda & sakelar jalur. Tombol Fit & tema terang tidak dibuat. Uji: `test/uicut.js`.
  **Aksi klip di deret ikon kanan** (12 Des 2026, revisi pengguna): Ganti / Geser / Ekstrak audio / Ubah kolase / Hapus (merah) jadi ikon di `.irail` di bawah
  garis pemisah `.irs` (`data-ia`, tooltip `title`), baris tombol `.insp-act` dihapus; bila tab Suara/Durasi terbuka, klik aksi memilih klipnya dulu. Uji: `test/irail2.js`.
  **Aksi caption/lower third/judul/musik/kutipan juga deret ikon tegak** (19 Des 2026, permintaan pengguna "vertikal seperti klik video"): `irailRender` — bila item non-klip dipilih (desktop/tablet), semua tombol `#ctxbar` (kecuali Kembali) jadi ikon `.irail` di kiri panel Properti (`data-ia` → klik tombol ctx yang sama, Hapus merah), `#ctxbar` mendatar disembunyikan lewat `.hasrail`. Uji: `test/irailtx.js`, `test/irailtx2.js`.
  **Klik caption = langsung Edit caption** (19 Des 2026, permintaan pengguna): desktop/tablet, `endLtDrag` — klik caption tanpa menyeret (bukan tarik ujung) → klik tombol ctx `edit` → `openCapEdit` di Properti, dengan `capQuiet` supaya kotak teks TIDAK difokus (Delete/Spasi tetap untuk timeline). Seret = tidak membuka. Uji: `test/capclick.js`. **Lower third sama** (19 Des 2026): klik = langsung Edit lower third (`ltId` di `endLtDrag`, `openLtEdit` juga memakai `capQuiet` sehingga kolom Nama tidak difokus). Uji: `test/ltclick.js`. (`test/tlock.js` "musik dibuka, ujung kiri bisa ditarik" sudah gagal sebelum ini.)
  **Tulisan "Properti" dihapus** (19 Des 2026, permintaan pengguna): desktop/tablet — `.insp-t` disembunyikan, `#inspH` disembunyikan bila ada deret ikon atau `#ctxbar` tersembunyi → isi panel kanan mulai dari atas (`--bt` = 0). Tab "Media | Properti" tata letak tablet B tetap. Uji: `test/noprop.js`.
  **Header & Properti dirampingkan** (12 Des 2026): kartu info klip (thumbnail, nama, durasi) di Properti dihapus — isi tab Ubah langsung Transform;
  tombol X & Proyek di bar atas disembunyikan di desktop, **klik logo = kembali ke beranda** (memanggil `#xBtn`); nama proyek tanpa tanda ✓.
  ~~Menu fitur di bar paling atas~~ (10 Des 2026, diganti 12 Des): di `dskLayout` tombol Media (`#binTab`), `#tools`, `#mtools` dipindah ke `header.top` setelah
  tombol Proyek (bar atas lama yang kosong dipakai untuk menu); baris tab panel kiri disembunyikan. Tutup/Proyek/1080P/Export tetap.
  **Pegangan playhead** (`#phk`, hanya mouse): seret pegangan putih di atas garis playhead, atau klik/seret penggaris waktu (`scrubStart`/`scrubAt`);
  selama diseret `syncScroll` tidak menggulir timeline (`scrub`), di tepi kiri/kanan timeline bergulir pelan. Uji: `test/dsk3top.js`.
  **Seret Media → timeline seperti CapCut** (`dropShow`/`dropClear`): selama diseret muncul kotak teal `#dropPh` (nama file + thumbnail) di batas
  klip terdekat dari kursor, klip & tanda sambungan sesudahnya bergeser (`translateX`); dilepas = disisipkan tepat di batas itu (tidak memotong klip). Uji: `test/dropph.js`.
  **Ganti klip dengan seret** (`dropRep`/`dropReplace`, 10 Des 2026): footage dilepas di **tengah** klip (lebih dari 22% lebar klip dari tepi, 0,25–0,9 dtk)
  = klip itu disorot `.reph` "⇄ Ganti klip" dan diganti (`replaceClip`, durasi slot tetap; potongan video panjang dipisah dulu `splitClip`).
  Footage lebih panjang → jendela **Pilih bagian footage** (`openTrim`; di desktop berupa dialog 760×620 di tengah, `body:not(.mob) #trm`, uji `test/trmshot.js`); lebih pendek → tidak diganti, toast kapsul putih "Footage yang ingin ditambahkan terlalu pendek" (`toast(m, 1)` = gaya `.toast.pill`, seperti CapCut).
  Timeline kosong di desktop tanpa kotak "Ketuk + untuk menambah klip" (`.seg.ph` hanya di HP; uji `test/emptytl.js`).
  Dekat tepi klip tetap mode sisip. Uji: `test/drepl.js` (pakai `test/ord/short_1s.mp4`).
  **Panel kanan Properti** (`#insp`, `inspRender`, sama lebar dengan panel kiri): bar aksi `#ctxbar` (klip/caption/lower third/judul/musik
  yang diklik di timeline) tampil di atasnya, kartu info item di bawahnya; panel pengaturan yang dibuka dari situ atau dari timeline terbuka
  di panel kanan (`openTool` dibungkus, `dskZone`). Submenu Audio/Teks dari menu kiri tetap di kiri. Menu kiri tetap tampil saat item dipilih. Uji: `test/insp.js`.
- **Tanpa "garis hitam panjang" di lower third & caption** (14 Des 2026, keluhan pengguna di proyek 16:9): gaya lower third `garis` dulu memasang pita gradien
  gelap SELEBAR LAYAR (`fillRect(0, …, W, 360k)`) — di 1920 px terlihat sebagai garis hitam dari ujung ke ujung. Kini bayangan lonjong radial hanya di
  belakang teks (lebar = teks + 190k). Bayangan lonjong caption `aksen` di 16:9 diringkas (+170/+110 px, 9:16 tetap +300/+170). Jangan kembali ke pita
  selebar layar. Uji: `test/ltband.js [test/gray.jpg|test/bright.jpg]` → `band_lt_*.jpg`, `band_cap_*.jpg`.
  **Gaya `garis` kini TANPA oval gelap** (17 Des 2026, pilihan C pengguna dari `pilihan_bayangan_lt.jpg`): bayangan menempel di huruf — `strokeText` tipis
  hitam 45% (lebar 0,6×lw) + bayangan halus (blur 10, turun 2 px, 55%) untuk nama & jabatan, garis emas diberi bayangan kecil. Kuatnya ikut slider
  Bayangan latar lower third (`shK('shL')`: 0 = polos, 200% = lebih tegas). Uji: `test/ltband.js test/grass.jpg`, `test/shbg.js`.
- **Menu Teks desktop = panel template** (12 Des 2026, disetujui): ikon Teks di `#railL` membuka sheet `txtpl` (bukan submenu di atas grid Media) dengan tab
  **Judul** (tombol Edit teks judul + kisi template judul `data-a="tpl"`), **Caption** (+ Tambah caption + 3 template `S.capStyle`: `aksen` Garis Aksen bawaan,
  `kotak` Kotak Gelap per baris, `sorot` kapital bergaris hitam + 1–2 kata terpanjang emas), **Lower third** (+ Tambah lower third + 3 template `S.ltStyle`:
  `label` desain G bawaan, `garis` nama besar + garis emas tipis tanpa kotak, `kapsul` kapsul putih berlogo + pita biru). Gaya berlaku untuk semua item
  (`drawCapAlt`, `drawLTAlt`; thumbnail `styleThumbs`). HP tetap submenu lama. Tombol besar Tambah dihapus (revisi pengguna): tiap kartu template punya tombol bulat biru **+** 28 px (bercincin putih; tanda + digambar CSS `::before`/`::after` 12×2 px dengan inset simetris, tepat di tengah di skala layar 100–200%, uji `plus.js`) di pojok kanan atas gambar (`.tplus`, `data-a="txAdd"`): pasang template lalu buka Tambah caption / Tambah lower third / Edit judul; klik kartu = hanya ganti template. Uji: `test/txtpl.js`. **Kartu template judul selalu berisi contoh judul** (12 Des 2026, keluhan "kosong, user bingung"): di `makeThumbs` (`demo()`) bila judul dimatikan / belum ditulis / pakai gambar, pratinjau memakai sementara `parseTitle('Kadisbunnak Kalsel membuka, Rapat Kerja Cabang GAPKI Kalimantan Selatan 2026')` + `opOn true`, `opImgOn false`; S asli dikembalikan sesudahnya. Uji: `test/tplthumb.js`.
- **Buka menu Teks tidak lagi memindah playhead** (14 Des 2026, rekaman pengguna: playhead "lari ke depan lalu kembali"): `makeThumbs` dulu menyetel
  `T = 2,6` selama ±1,4 dtk (menunggu gambar klip untuk thumbnail template judul), jadi playhead & pratinjau ikut melompat. Kini T hanya diubah di dalam
  `shoot()` dan dikembalikan pada tugas yang sama (tidak pernah tergambar); gambar klip yang belum siap memakai `c.pvImg`. Uji: `test/txtstay.js`.
- **Tombol + di kartu template caption/lower third tidak memindah playhead** (14 Des 2026, rekaman pengguna: playhead 00:37 → 00:06 saat klik + Tambah
  caption): `txAdd` mengklik kartunya dulu (`capSt`/`ltSt`), dan `capSt` dulu melompat ke caption PERTAMA untuk pratinjau gaya. Kini `txAddNow` mematikan lompatan
  itu; klik kartu biasa hanya pindah bila di playhead tidak ada item, dan ke item TERDEKAT. Uji: `test/capplus.js` (versi lama 8,24 → 2,00 dtk).
- **Ukuran caption & lower third** (17 Des 2026, permintaan pengguna): slider **Ukuran teks** (caption, 70–150%, di panel caption atas Bayangan latar) dan
  **Ukuran** (lower third, 60–140%, panel tambah + Desain lower third) — `szUI(k)` memakai mekanisme `[data-shk]` yang sama (playhead ke item terdekat).
  `S.capSc` → dikalikan di `capFont` (huruf membesar, baris tetap dibungkus di lebar caption, semua gaya caption). `S.ltSc` → `drawLT` membungkus `drawLT0`
  dengan skala di titik jangkar (`LT_X + ox`, `LT_Y + oy`), `ltBox` ikut (`ltBox0`). Uji: `test/txsize.js`, `test/txsize2.js` (→ `/tmp/sz_*.jpg`).
- **Jabatan lower third: ukuran sendiri + turun baris otomatis** (17 Des 2026, permintaan pengguna): slider **Ukuran jabatan** (`S.ltJSc`, 60–160%, di samping
  Ukuran). Jabatan TIDAK lagi diperkecil bila panjang: `ltAvail(lt, k)` = lebar dari titik jangkar ke tepi kanan frame − 40 px (ikut geseran `ox` & `S.ltSc`),
  kata yang melewatinya turun ke baris berikut (maks 3).
  **Nama lower third ikut tepi frame** (17 Des 2026, foto pengguna: Ukuran 140% → nama mepet/terpotong di tepi kanan): gaya `garis` membungkus nama ke baris 2
  (`ltGName(x, nm, AV)`: lebar min(880, `ltAvail`), maks 2 baris di 58 px, baru mengecil sampai 36; baris tambahan naik ke ATAS, garis emas & jabatan tetap;
  `ltBox0` ikut meninggi). Gaya `label` (nama = satu gambar `txt`) dan `kapsul` mengecilkan nama sampai muat lebar tersedia (min 26/24 px). Uji: `test/ltwrap.js`.
  **3 template lower third baru** (17 Des 2026, A/B/C disetujui pengguna dari `rancangan-lowerthird-baru.png`; D/E/F diminta dirancang ulang berhuruf BESAR untuk orang
  tua → `rancangan-lowerthird-DEF-besar.png`, menunggu persetujuan): `LT_STYLES` + `bilah` (Bilah Samping: bilah tegak warna aksen, tanpa kotak, stroke+bayangan
  menempel huruf), `blok` (Blok Berita: nama di kotak putih huruf gelap, jabatan di pita warna, muncul memanjang), `kaca` (Kaca Gelap: kartu bersudut 22 px,
  latar di belakangnya diburamkan — `drawImage(x.canvas…)` dengan `filter blur` di koordinat layar — + gelap transparan 55%×Bayangan latar, garis aksen pendek).
  Warna aksen = `S.ltCol` (tab Warna). Nama: `ltNameW(st…)` / `LT_NW` (ukuran awal, minimum, ruang samping) → `ltGName` (≤ 2 baris, lalu mengecil);
  2 baris diseimbangkan `ltBal` (tanpa satu kata menggantung), jabatan `ltWrapBal`. `ltBox0` meninggi sesuai baris nama. Uji: `test/ltwrap2.js`
  (env `ST=bilah,blok,kaca SC=100|140 BG=…`), `test/ltcards.js` (kartu di Teks › Lower third, kini 9).
  **3 template pita biru** (17 Des 2026, dari contoh gambar pengguna; rancangan 1/2/3 disetujui dari `rancangan-lowerthird-pita.png`): `pitaL` Pita Lengkung
  (pita putih bulat + lengkung biru tua/muda di kiri + garis biru muda di bawah, bayangan biru tua), `pitaM` Pita Miring (jajaran genjang putih, kemiringan TETAP
  34 px supaya teks di x 150 tidak tertimpa garis miring, dua garis biru di kiri, bayangan biru muda), `pitaB` Pita Biru (pita biru tua bergradasi, teks putih,
  lengkung biru muda di ujung kanan). Warna biru TETAP (`#0b2f6b`/`#5aa8f0`/`#9fd0ff`, tidak ikut tab Warna — pengguna belum memilih). Pita meninggi mengikuti
  baris nama (≤ 2, `LT_NW`) & jabatan (`ltWrapBal`), muncul memanjang dari kiri lalu teks memudar masuk. Uji: `test/ltwrap2.js` (`ST=pitaL,pitaM,pitaB`). Gaya `label`: `ltParts(…, tMax)` → `tts` (satu label oranye per baris, tinggi `rh` = 40×J, sela 6),
  garis aksen setinggi semua baris, `ltBox0` ikut. Gaya `garis`/`kapsul`: `opWrap` dengan lebar min(880/860, sisa frame), huruf ×J. Uji: `test/ltjab.js`.
- **Lower third tinggal 2 template** (19 Des 2026, permintaan pengguna "hapus semua kecuali bilah samping dan garis emas"): `LT_STYLES` = `garis` (**Garis Emas**, bawaan baru) + `bilah` (Bilah Samping). Label, Kapsul, Blok, Kaca, Pita Lengkung/Miring/Biru dikeluarkan dari menu; `dropPita()` (boot, `openProject`, impor) mengubah gaya lain ke `garis`. Kode gambarnya masih ada di `drawLT`/`drawLTAlt` tetapi tidak terjangkau. Uji: `test/ltmig.js`, `test/ltcards.js` (2 kartu). Uraian template lama di bawah hanya sejarah.
- **Logo #BanggaMelayaniBangsa menggantikan Meratus Geopark** (19 Des 2026, permintaan pengguna): `ROW_DEF` kini kalsel, berakhlak, **bmb**, bbms, pps (geopark dibuang); bawaan `rowOrder` `['kalsel','berakhlak','bmb','pps','bbms']`, `rowV` 14. `migrateRow`: proyek `rowV 13` → geopark dibuang, `bmb` disisipkan tepat sesudah `berakhlak`. File `assets/logos/bmb.png` (teks "bangga" hitam diubah putih supaya terbaca di footage gelap, 732×320) + `bmb-terang.png` (warna asli, `ROWIMG_LIGHT` untuk header kapsul putih). Uji: `test/bmblogo.js`, `test/rowlogo.js` (kini mengganti `bmb`).
- **Kolom isian PC/tablet dirampingkan** (19 Des 2026, pengguna: "kebesaran"): CSS `body.dsk input[type=text|number], select` tinggi 38 px, huruf 14 px, sudut 8 px; `#sheet .f` jarak 10 px, label 12,5 px; textarea huruf 14 px. HP (`body.mob`) tidak berubah. Uji: `test/fldsize.js`.
- **Jabatan lower third Tebal / Miring** (19 Des 2026, permintaan pengguna): baris **Gaya jabatan** (tombol B / I gaya `.cbiu .tg`, `data-a="ltJ"`) di Edit lower third › Teks; `S.ltJB` / `S.ltJI` → `ltJF(w, px)` (tebal = 750, miring = `montserrat-italic.ttf`) dipakai jabatan gaya Garis Emas (`gF`) & Bilah Samping (`tF`); berlaku semua lower third. Uji: `test/ltjstyle.js`.
- **Panel Header (menu Atur) dirapikan** (19 Des 2026, permintaan pengguna "berantakan"): `adjTab === 'header'` kini `.amu.hdp`: sakelar Tampilkan header, TATA LETAK (slider sebaris Posisi / Ukuran / Gradasi gelap + tautan **Atur ulang** `hdReset`), LOGO UTAMA (Pilih/Ganti + Hapus sebaris), LOGO MITRA (sakelar `rowOn` → Tinggi logo, Gradasi, tombol Atur urutan → `hdrRow`), IDENTITAS INSTANSI (sakelar `bdOn` → kolom nama). Slider `rowH` ganda & tombol `hdrIdent` dibuang; `rowOn`/`bdOn` di `adjust` me-render ulang panel. Tab "Closing Video" → **Penutup** (supaya tidak turun baris). Uji: `test/hdpanel.js`.
- **Klik judul = langsung Edit judul di kanan + tab Template** (19 Des 2026, permintaan pengguna): desktop/tablet, klik `.mk.op` → `showCtx('op')` lalu `dskZone = 'insp'` + `openTool('text')` (`textTab 'judul'`, `opSub 'text'`); `openTool` tidak memanggil `hideCtx` untuk `text` bila `selItem.kind === 'op'`, jadi deret ikon (Edit judul / Hapus judul) tetap. Tab Edit judul kini **Text · Blok · Gambar · Template**; `judulTplGrid()` = kartu persegi `data-a="tpl"` (thumbnail `makeThumbs`, kini juga jalan saat `tool === 'text' && opSub === 'tpl'`). `TPLS` bukan array — pakai `[...TPLS]`. Uji: `test/judulclick.js`, `test/judulhapus.js` (kini mencari Hapus judul di `.irail`).
- **Navigasi sambungan Transisi dirapikan** (19 Des 2026, permintaan pengguna): `.trnav` satu baris dalam kartu — tombol ‹ › 32 px, tengah "Sambungan n/total" + detik (tidak turun baris). Uji: `test/trnav.js`.
- **Panel Audio dirapikan** (19 Des 2026, permintaan pengguna "tidak beraturan"): `tool === 'audio'` kini `.amu`: kartu lagu (ikon, nama tanpa ekstensi, durasi · BPM), catatan ulang ↻ bila lagu lebih pendek, tombol sebaris **Ganti musik / Ekstrak audio / Hapus**, VOLUME (slider Musik), KUTIPAN NARASUMBER (tombol + sakelar Kecilkan musik). Kolom angka Mulai lagu / Mulai & berhenti di video / Tempo BPM DIHAPUS (pengguna: diatur manual di timeline; nilai `S.musOff/musIn/musEnd/bpmIn` tetap dipakai). CSS `.amu-*` di `</style>` terakhir. Uji: `test/audpanel.js`.
- **Caption Garis Aksen: bayangan menempel di huruf** (19 Des 2026, permintaan pengguna "seperti lower third, jangan oval hitam"): oval radial gelap di belakang caption `aksen` DIBUANG; `drawCaption` menggambar dulu garis tepi tipis hitam (`drawRun` `ol`, lebar 0,1×k) + bayangan halus (blur 10, turun 2 px) dengan isi bening, lalu teks putih. Kuatnya slider Bayangan latar caption (`shK('shC')`, 0 = polos, 200% = tegas). Gaya `kotak` tetap kotak gelap. Uji: `test/capshadow.js` (area jauh dari huruf tidak menggelap), `test/shbg.js`.
- **Edit lower third: pengaturan langsung di tab Teks** (19 Des 2026, permintaan pengguna): di bawah Nama/Jabatan langsung slider Ukuran, Ukuran jabatan, Bayangan latar (`szUI`/`shUI`). Tombol "Pengaturan lower third lainnya" dibuang; "Hapus lower third" hanya HP (desktop/tablet lewat deret ikon). Pilihan **Logo** + Unggah logo dihapus dari `ltdesign` (Garis Emas & Bilah Samping tidak memakai logo). Uji: `test/ltpanel.js`. (`test/txsize.js` baris lower third sudah gagal sebelum ini.)
- **Tab Template di Edit caption & Edit lower third** (19 Des 2026, permintaan pengguna): Edit caption tab **Caption · Template** di atas kotak teks (`capTop`, menggantikan label "Caption"; revisi pengguna), Edit lower third tab **Teks · Template** (`ltSub`). `tplGrid(kind)` = kartu persegi `capSt`/`ltSt` (tanpa tombol +), berlaku untuk semua item; `styleThumbs` kini juga jalan di `capone`/`ltone`. Uji: `test/edtpl.js`.
- **Semua slider desktop/tablet bergaya slider Transform** (19 Des 2026, permintaan pengguna): CSS `body.dsk input[type=range]` di `</style>` terakhir (garis 2 px, kiri putih `--p`, abu `#4a4d55`, kenop putih 13 px bersudut 4 px, `!important` karena banyak aturan lama); `rangeFill(el)` mengisi `--p` saat `input` (capture) dan tiap 0,4 dtk untuk nilai yang diubah kode (mis. `#tlbZ`). HP tidak berubah. Uji: `test/sliders.js`.
- **Semua caption rata kiri** (19 Des 2026, permintaan pengguna): `drawCapAlt` gaya `kotak` (kotak mulai `XL` = 92 / 16:9 120, teks `XL + 0,6k`) dan `sorot` (mulai `XL`) tidak lagi di tengah; `aksen` di 16:9 kini juga kiri (`X = 120`, dulu ditengahkan). Uji: `test/capleft.js`.
- **Durasi & Kecepatan baca dihapus dari Edit caption** (19 Des 2026, permintaan pengguna: durasi caption kini diatur manual dengan menarik ujung kotaknya di timeline): `capDurUI` tidak lagi dipanggil di `capone` (fungsinya masih ada). Tombol bawah **Hapus caption / Tambah caption lain** juga disembunyikan di desktop/tablet (Hapus sudah di deret ikon tegak); HP tetap. Durasi caption baru tetap dihitung otomatis `readDur`. Uji: `test/capnodur.js`.
- **Slider "Bayangan latar" untuk judul, caption, lower third** (14 Des 2026, permintaan pengguna): `S.shJ` / `S.shC` / `S.shL` 0–200% (kosong = 100% =
  tampilan lama), dibaca `shK(k)`, slider `shUI(k, label)` (`[data-shk]`, semua slider kunci sama ikut sinkron) di Edit judul › Text, Tambah/Edit caption
  (di bawah Font/Gaya), Lower third (panel tambah + Desain lower third). Yang dikalikan: `opGrad` (pita gelap judul), oval caption `aksen` + kotak caption
  `kotak`, `SCRIM_LT`/`ltScrimAt` lower third `label` (di atas 100% digambar dua kali), oval lower third `garis`. Menggeser slider caption/lower third
  memindah playhead ke item TERDEKAT bila di playhead tidak ada item (supaya terlihat). Tombol B/I/U caption di desktop 38 px (dulu 52). Uji: `test/shbg.js`.
- **Timeline desktop/tablet dirampingkan** (15 Des 2026, foto tablet pengguna: "timeline terlalu tinggi, perkecil agar layar preview lebih besar"): blok CSS
  `body.dsk` sesudah aturan `body.tab` memakai ukuran versi HP — bar alat 36 px (tablet 42), `.tlw` 160 px (hasx 188), penggaris 24, klip `.tv/.seg` top 28 ×48,
  teks `.to` top 80 ×44 (`.mk` 20 px), musik `.ta` top 127 ×28, tombol + 36 px; jalur Kutipan/Audio 24 px (`lh` di `drawTL` = 24 bila `MOBILE || dskOn`).
  Terukur 1280×800 (tablet): pratinjau 9:16 370 → 438 px tinggi. Uji: `test/tlh.js [WxH]`, `test/pvfit.js`. (`test/dsk3top.js` sudah gagal sebelumnya: mencari menu Template.)
- **Tata letak B untuk proyek 9:16 (desktop & tablet)** (15 Des 2026, rancangan B dipilih pengguna dari `rancangan-pratinjau.png`: "pratinjau penuh di kiri,
  Media & Properti digabung"): `lbApply()` (dipanggil di `binFit`) memberi `body.lb` bila `dskOn && !L169`; `.app` jadi grid 2 kolom (`--pvcol` dari `lbCol()` =
  lebar video 9:16 setinggi layar + bingkai, kanan ≥ 560 px). Kolom kiri = `.stage` (pratinjau) setinggi layar; kanan = `#side` (deret ikon `#railL` + tab
  **Media | Properti** `.sdt` + `#bin`/`#insp` yang DIPINDAH ke dalamnya) di atas `.tlbar`/`.tlw`. Tab kiri bernama menu yang terbuka (`lbLabel`: Teks, Audio,
  Transisi…). Pindah tab otomatis (`lbSync` dari `inspRender`, `MutationObserver` pada `#sheet`): pilih item di timeline / panel terbuka di kanan → Properti;
  batal pilih / ikon menu kiri → Media; titik biru di tab Properti bila ada item terpilih. `pvUkur` memakai `--bw/--iw` 0 saat lb. Proyek **16:9 tetap tata
  letak lama** (pratinjau lebar butuh lebar, bukan tinggi). Jendela sempit/HP: lb mati, `#bin`/`#insp` dikembalikan ke `.stage`, `#railL` ke `#bin`.
  **Karena `#railL` kini bisa di luar `#bin`:** pendengar penutup halaman musik dipasang di `document` (dulu `$('bin')`), dan `dskZone` menganggap klik
  `#railL` sebagai zona `bin`. Terukur 1280×800: pratinjau 254×452 → 384×682 (rev. 15 Des sore, "lebih lebar": bingkai dirapatkan, `#mon` tinggi 100%−80 px, kontrol 44 px, `lbCol` (h−80)·9/16+30); 1920×1080 → 541×962. Uji: `test/lb.js [WxH]`, `test/lb3.js`, `test/lb4.js`,
  `test/lbtab.js` (tablet sentuh); **kontrol putar di bawah pratinjau B tanpa kode waktu** (15 Des 2026, contoh pengguna: hanya tombol putar di tengah + layar penuh di kanan; `.ctrl .tc` disembunyikan khusus `body.lb`); `test/tlock.js` kini menggulir timeline ke item sebelum menyeret (timeline lebih sempit). `test/pvfit.js` 9:16 kini
  melaporkan sela kiri/kanan negatif (panel tidak lagi di samping pratinjau) — yang penting `dalam:true` & `jarakKontrol` ≥ 16.
- **Tata letak B kini HANYA TABLET** (16 Des 2026, pengguna: exe "tampilan versi tablet bukan versi PC"): `lbApply` = `dskOn && !L169 && TABLET`. PC/laptop
  (juga proyek 9:16) kembali 3 kolom: Media kiri, pratinjau tengah, Properti kanan. Uji: `test/pc916.js` (lb false), `test/lbtab.js` (tablet tetap lb).
- **Bar atas desktop dirampingkan** (15 Des 2026, pengguna: "tulisan Export masih besar, memakan ruang atas"): `body.dsk .top` padding 4 px, logo 24 px, nama
  proyek 14 px, `#expBtn` 30 px / 13,5 px → bar 52 → 38 px; padding `6px 14px 2px` + logo `margin-left:0` supaya logo lurus tepi kiri panel Media dan Export lurus tepi kanan panel Properti (14 px), Export di tengah ruang 0–42 px (uji `test/expos.js`); pratinjau 9:16 di 1280×800 kini 452 px tinggi.
- **Pratinjau media sebelum masuk timeline** (14 Des 2026, permintaan pengguna dari tablet, seperti CapCut): klik/ketuk kartu di panel Media (`.bit`, bukan
  tombol +/×) = `srcOpen(m)` → lapisan `#srcPv` (di `#stage`, posisi sama dengan kartu pratinjau, z 30) memutar video asli (`<video>` dari `m.file`, foto =
  `<img>`) dengan putar/jeda, kode waktu mm:dd:ff, penggeser, dan **Tambahkan ke timeline** (`add(m)` yang sama dengan tombol +). Kartu yang dilihat disorot
  `.bit.pv`. Ditutup `srcClose()`: X, Esc, Tambahkan, klik timeline (`#tlw` pointerdown), tombol Putar utama, item dihapus dari Media. Spasi memutar/menjeda
  video media selama terbuka (pendengar `window` capture). Klik dua kali kartu tetap = langsung tambah. `window.__srcPv` untuk uji. Uji: `test/srcpv.js` (10 cek).
- **Kartu template menu Teks = kotak persegi berisi teks saja** (14 Des 2026, permintaan pengguna: "tidak usah thumbnail gambar, square seperti Motion"):
  kanvas `canvas.sq` 240×240 di sheet `txtpl` (Judul/Caption/Lower third). `sqThumb(dst, draw)` menggambar teks di kanvas bening W×H, mencari kotak bagian
  terang (skala 1/8, kecerahan×alfa > 70), lalu meletakkannya di tengah kotak berlatar `#14161a` (warna kartu Motion). Judul memakai `drawOpening(y, TT)`
  (tanpa `render`, jadi T tidak disentuh). Menu Template HP (`tool === 'tpl'`) tetap kartu bergambar 9:16. Uji: `test/txsq.js`.
- **Hapus judul pembuka** (15 Des 2026, permintaan pengguna "fitur menghapus template judul"): `judulHapus()` = `S.opOn = false` (teks judul tetap tersimpan, bisa
  diurungkan Ctrl+Z). Jalan: kartu **Tanpa judul** (`data-a="tplNone"`, ikon ⊘, menyala bila judul mati) paling atas di Teks › Judul; memilih kartu template
  apa pun menghidupkan judul lagi (`S.opOn = true` di handler `tpl`, toast "Judul ditampilkan lagi"); judul dipilih di timeline → tombol **Hapus judul** di bar
  Properti (`opdel`, sudah ada), tombol **Delete/Backspace**, atau ikon tong sampah `#tlbDel`. Kartu template hanya bertanda `on` bila judul hidup. Uji: `test/judulhapus.js`.
- **HP disamakan dengan tablet untuk menu Teks** (16 Des 2026, permintaan pengguna): menu **Template** kini disembunyikan di SEMUA tata letak
  (`#tools [data-tool="tpl"]`), dan ikon **Teks** di HP membuka panel template `txtpl` (tab Judul/Caption/Lower third/Warna, kartu persegi, Tanpa judul) sebagai
  sheet bawah — dulu submenu `showCtx('op','menu')`. HP: 3 kartu sebaris (`body.mob .tpg`), tombol + diperkecil dengan `transform:scale(.86)` (JANGAN ubah
  width/height `.tplus`: tanda + digambar dengan inset 13/8 px dan hilang bila kotaknya < 28 px). Uji: `test/hptxt.js`. (`test/fresh.js` usang: mencari kartu Malas.)
- **Menu Template dihapus di desktop** (14 Des 2026, disetujui pengguna: "sederhanakan fitur"): tab Judul-nya dobel dengan menu Teks › Judul, jadi ikon
  `#tools [data-tool="tpl"]` disembunyikan di `body.dsk` (HP tetap punya menu Template karena Teks di HP masih submenu lama). **Tema warna** pindah ke
  menu Teks sebagai tab ke-4 **Warna** (`txTab === 'warna'` → `themeColorUI()`, `cPreset` seperti dulu). Uji: `test/tplgone.js`.
- **Geser isi kotak kolase** (12 Des 2026, keluhan pengguna "kepala terpotong tidak bisa digeser"): kotak kolase memakai
  `object-fit:cover` yang selalu memusatkan gambar, sehingga kepala/narasumber di atas foto lanskap ikut terpotong.
  Kini tiap kotak punya **ox/oy (0..1)** — `0,5` = tengah (bawaan), `0` = bagian atas/kiri, `1` = bawah/kanan. **Seret isi kotak**
  untuk menggeser; ada tombol **⌖ Tengah** bila sudah digeser. Disimpan di `col.parts[].ox/.oy` dan dipakai TIGA tempat yang
  harus tetap seragam: (1) tampilan kotak (`style="object-position:…"` di `ui()`), (2) `colRender` (`dx = bx + (bw-dw)*ox`,
  `dy = by + (bh-dh)*oy`), (3) pratinjau `colPvStart`. Uji: `test/colgeser.js`.
  **JEBAKAN yang terbukti saat mengerjakan ini:** jangan pasang pendengar `pointerdown` di `#kop` — `ui()` menulis ulang
  `innerHTML`-nya setiap kali sehingga pendengar hilang; pasang di `document` dengan syarat `box.classList.contains('on')`.
  Jangan pula memakai dua lapis pendengar (satu untuk mendeteksi gerak, satu di dalam `geserMulai`): lapisan luar melepas
  `pointermove` tepat saat gerakan pertama, sehingga pendengar dalam tidak pernah menerima gerak. Panggil `geserMulai`
  langsung dari `pointerdown`. `setPointerCapture` juga membuat fungsi berhenti sebelum pendengar terpasang.
  `const oxOf/posOf` WAJIB dideklarasikan SEBELUM `ui()` (const belum siap = error, seluruh `colNew` berhenti).
  Setelah menyeret, `colGeserBaru` mencegah ketukan itu ikut membuka pilihan bagian footage.
- **Kolase: pilihan "Tampilkan header (logo atas)"** (14 Des 2026, permintaan pengguna): sakelar `#kHdr` di panel Kolase, disimpan `c.col.hdr` (bawaan mati =
  perilaku lama). `brandA(t, hdr)`: untuk header (`drawWM`) kolase ber-`hdr` tidak menyembunyikannya; footer tetap hilang. Mengubah sakelar saat **Ubah
  kolase** langsung berlaku (tanpa menyusun ulang video). Pratinjau kolase (`colPvStart(P, getD, getHdr, onMove)`) ikut menggambar header (`drawWM(g, 5|1,2)`).
  Uji: `test/colhdr.js`.
- **Kolase: geser isi kotak langsung di layar pratinjau** (14 Des 2026, permintaan pengguna "kolase landscape bisa digeser kiri/kanan langsung di layar"):
  `#colPv` kini menangkap mouse/sentuh (`cursor:grab`); kotak di bawah kursor dicari dengan tata letak yang sama seperti `draw()`, seret = ubah `p.ox/p.oy`
  (nilai yang sama dengan geser di kotak panel kiri, dipakai `colRender`); hanya arah yang punya sisa gambar yang bergerak; kotak panel kiri ikut lewat
  `onMove`. Label pratinjau: "Pratinjau kolase · seret gambar untuk menggeser". Uji: `test/colpvdrag.js` (proyek 16:9).
- **Motion (diadopsi dari ccut, 13 Des 2026)** — permintaan pengguna "ambil motion dari ccut ke Vortex". Rumus diambil PERSIS dari `ccut/apps/web/src/animation/keyframe-presets/definitions.ts`: `MO_ZOOM` 1,3 · `MO_PULSE` 1,2 · `MO_SWING` 8° · `MO_PAN` 10% · `MO_FLOAT_Y` 3% / `MO_FLOAT_X` 1% · `MO_SHAKE` 1,5% (14 kunci/dtk, 6..30 kunci, meredup linear). 10 efek: `zoomIn, zoomOut, pulse, shake, float, swing, panLeft, panRight, panUp, panDown`. Disimpan di **`c.mo = { id, d? }`** (`d` kosong = sepanjang klip) dan ikut tersimpan di proyek (`mo: c.mo || null` pada serialisasi klip). Dihitung `motionAt(c, tSeg, len)` → `{sx, sy, dx, dy, r}`, lalu **ditumpangkan** pada Transform di `drawSource(..., tf, mo)` (`tsx = tv.sx*M.sx`, `tx = tv.x*W/1080 + M.dx`, `rot = rot0 + M.r`). **Motion adalah MENU SENDIRI di deret ikon kiri (`data-irt="mo"`, ikon bintang, `moId`), BUKAN di dalam panel Properti** — pengguna menolak versi yang menumpang di Properti. Panelnya `tool === 'mo'` di `renderSheet` + `moUI(c)`; pratinjau kecil tiap kartu digambar `moAnimasi()` (requestAnimationFrame, dihentikan di `closeSheet`). Setelah memilih efek WAJIB panggil `moSegarkan()` (bukan `inspRender()`) — kalau salah, tombol hapus tetap `disabled`. Uji: `test/motion.js`.
- **Label motion di timeline + Tanpa motion** (19 Des 2026, permintaan pengguna): label `.seg .fxbd.mobd` dulu MEMANJANG setinggi klip (aturan `body.dsk .seg .fxbd{bottom:2px}` mengalahkan `bottom:auto`) → kini pil kecil kiri atas (`top:3px!important;bottom:auto!important`). Klik label (pendengar `pointerdown` capture; click/pointerup/mouseup/dblclick ditelan) = pilih klip + buka menu Motion di panel kiri (`moId`, `openTool('mo')`). Kartu pertama **Tanpa** (`.moi.mono`, `data-mo=""`) menghapus motion klip (bisa Ctrl+Z). `moSet` kini selalu `drawTL()` supaya label ikut berubah. Uji: `test/mobadge.js`. Dialog pintasan: tombol Tutup diganti ikon X (`.schx`).
- **Menu Efek DIHAPUS + Motion "Zoom pelan"** (16 Des 2026, permintaan pengguna): ikon `#tools [data-tool="fx"]` disembunyikan (CSS, semua tata letak),
  tombol Efek di bar klip & pilihan "Efek klip ini" dibuang, `fxOf()` selalu `'none'` (tidak ada lagi Warna cerah/zoom tersembunyi). Motion item baru
  `zoomSlow` "Zoom pelan" = 100% → 110% LINEAR sepanjang klip (`MO_ZSLOW`). `fxMig()` (awal `buildTimeline`): klip lama `c.fx === 'zoom'` atau `S.zoom`
  → `c.mo = {id:'zoomSlow'}` bila belum ada motion (bukan foto), `c.fx = null`, `S.zoom/S.grade = false`. Uji: `test/zoompelan.js`.
- **Warna klip: Kecerahan / Kontras / Saturasi** (16 Des 2026, permintaan pengguna "atur brightness, video tidak sesuai aslinya"): kartu **Warna** di bawah
  Transform (Properti tab Ubah desktop/tablet, panel `ctf` HP) — `adjUI`, slider + angka −60..60 / −60..60 / −100..100, tombol atur ulang, **Terapkan ke semua
  klip** (`data-adjall`, kolase dilewati). Disimpan `c.adj = {b, k, s}` (null = asli; `CK`, serializer, `addClip` preset, klip hilang). `adjOf(c)` → filter kanvas
  `brightness/contrast/saturate` di `drawSource` (dipanggil lewat `paintSeg`, jadi pratinjau DAN export). Uji: `test/adj.js`, `test/adjexp.js` (−50 → frame 203 → 92).
  **Warna grup kutipan** (16 Des 2026, permintaan pengguna): panel **Selingan kutipan** (`tool === 'selg'`) punya kartu **Warna video narasumber** dan **Warna
  footage selingan** (`adjUIg(v, 'n'|'s')`, `data-adjg="<id>|<peran>"`), disimpan `v.adjN` / `v.adjS` dan dipaksakan ke klip grup di `faceSync()` (klip grup
  dibangun ulang saat selingan disusun/diganti). Kartu Warna per klip (`adjTgt`) pada klip grup kutipan otomatis mengatur seluruh perannya. Uji: `test/adjsel.js`.
- **Slow motion di menu Motion** (14 Des 2026, permintaan pengguna "tambahkan satu item lagi di bagian motion, itu slow motion"): item ke-11 `slow` di
  `MOTION`, disimpan `c.mo = { id: 'slow', sp }` (kecepatan 0,2–0,9, bawaan 0,5; slider **Kecepatan** `[data-mosp]` menggantikan slider Durasi). Bukan
  transformasi gambar: `moRate(c)` (fungsi deklarasi, aman saat boot) dipakai di `srcTime` (inp + (t − start) × sp), `drive` (`v.playbackRate`), export
  `renderFast1` (`st` bertambah × sp), dan `buildTimeline` (`avail / sp`). Panjang potongan tetap; footage yang terpakai lebih sedikit. Suara asli klip
  (`c.snd`) tidak diputar selama slow motion. Klip wajah narasumber (`c.vo`, `vr 'n'`) tidak pernah diperlambat. `moSet` menyimpan `sp` dan membangun
  ulang timeline. Uji: `test/slowmo.js` (`test/slowsrc.mp4` kotak bergerak 120 px/dtk, diukur `test/barx.py`: export 50% = ±30 px per 0,5 dtk).
  Catatan: `test/motion.js` sudah usang (mencari ikon Motion di panel kanan `[data-irt="mo"]`, kini `#tools [data-tool="mo"]`; juga butuh `test/uji169.mp4`
  yang tidak ada di repo).
- **Tata letak pratinjau menempel ke panel kanan** (13 Des 2026, keluhan pengguna "ada space kosong di kanan"): `#pvCard` dulu memakai `right:calc(26px + var(--bw))` sehingga ada ruang kosong simetris. Kini `right:calc(var(--iw) + 12px)` (menempel ke panel Properti) dan `left:calc(20px + var(--bw))`. `.ctrl` juga memakai `--iw`. Ukuran pratinjau dihitung **JavaScript** `pvUkur()` → variabel `--pvw` (`st.clientWidth` SUDAH tanpa padding, jadi cukup kurangi lebar sidebar + panel kanan). **JANGAN pakai `justify-content:flex-end`** — pratinjau keluar dari kartu. (Penarik `.pvdrag-z` sudah dihapus — lihat butir "Lebar pratinjau DIKUNCI".)
- **Lebar pratinjau DIKUNCI, penarik dihapus** (permintaan pengguna 13 Des 2026: "atur agar lebar layar preview maksimal ... setelah itu fix tidak bisa ditarik lagi sehingga sidebar kiri tidak terlalu kecil"). **`.pvdrag-z` dan `binPasangGagang()` sudah DIHAPUS — jangan dikembalikan.** Penyebabnya: pengguna bisa menarik batas itu selebar-lebarnya sehingga panel Media menyusut sampai tidak terbaca. Sekarang pratinjau **selalu selebar mungkin** mengisi sisa ruang, dan lebar panel Media dihitung `binLebar()` = 24% lebar panggung dijepit **260–400 px** (pustaka musik terbuka: sampai 38%/460 px), dengan sisa minimum 520 px untuk pratinjau + panel Properti. `localStorage['ek-binw']` dan variabel `binW` **tidak dipakai lagi** — jangan menghidupkannya kembali, nilai lamanya di localStorage akan mengganggu. Ambang tata letak desktop tetap 240 px.
- **Penengahan pratinjau memakai -50%, BUKAN -58%** (perbaikan 13 Des 2026): `body.dsk.r169 .mon` memakai `transform:translateY(-58%)` sehingga pada jendela sangat tinggi (uji 2560×1440) tepi atas pratinjau keluar 3 px dari kartu. Ruang untuk kontrol putar sudah disediakan `--pvw` + `max-height`, jadi tidak perlu geseran tambahan. Pratinjau 9:16 juga ditengahkan **tegak** (`top:50%;transform:translate(-50%,-50%)`) — sebelumnya `top:0` membuatnya melewati tepi atas kartu 4 px. Terukur: 1180×700 … 2560×1440 semua `diDalamKartu:true`, margin kiri/kanan 10 px.
- **Proyek baru benar-benar kosong** (laporan pengguna 13 Des 2026, dua kali): `freshProject()` dulu hanya mereset marks/klip/media/musik. Kini juga mengosongkan `lts`, `capItems`, `caps`, `vos`, mematikan `opOn`/`opImgOn` dan mengosongkan `opFull`/`op1..3`/`opBg`, serta mengembalikan `rowOrder` ke bawaan `ROW_DEF` dan `rowOff: []`. Jangan reset `rowOrder` jadi array kosong — logo bawaan harus tetap ada. **WAJIB panggil `binRender(true)` di akhir `freshProject()`**: mengosongkan `MEDIA` saja tidak menghapus kartu footage lama dari layar, sehingga proyek baru tampak masih berisi footage dan tombol + pada kartu lama tidak berbuat apa-apa (datanya sudah kosong).
- **Footage selingan bisa disunting per potongan** (permintaan pengguna 13 Des 2026: "untuk fitur wawancara saya ingin bisa di edit lagi susunan untuk footage selingan dan pengaturan lainnya"). Dulu hanya ada "Ubah footage selingan" yang mengganti **semua** potongan. Kini tiap baris `.sell` punya tombol kecil `.sb`: **`data-a="selSlotGanti"`** (⇄, `selGantiPotongan(v, tStart)` → pilih footage baru untuk satu potongan) dan **`data-a="selSlotWajah"`** (👤, `selJadikanPotongan(v, tStart, 'n')`) / **`selSlotSeling`** untuk kebalikannya. Panjang tiap potongan tetap (`lenX`), jadi kutipan tidak bergeser. Pola kemunculan (`SEL_POLA`), Susun ulang otomatis, dan Hapus selingan tetap ada di panel yang sama.
- **Video narasumber TIDAK boleh muncul di pilihan footage selingan** (bug 13 Des 2026): `selPick` dulu membandingkan `m.file !== nar` — **perbandingan objek File**, sedangkan file narasumber dan file di Media adalah dua objek berbeda untuk berkas yang sama, jadi filternya selalu gagal dan video wawancara ikut terpilih sebagai selingan. Kini dibandingkan lewat `binKey()` (nama + ukuran + `lastModified`). Aturan yang sama dipakai di `selGantiPotongan`. Jangan kembali membandingkan objek File.
- **Kontrol putar tidak menimpa pratinjau** (13 Des 2026, keluhan pengguna pada proyek 9:16): `.stage` punya padding bawah 64 px, tetapi pratinjau 9:16 bisa tumbuh melewatinya. Kini `body.dsk.r916 #mon{height:calc(100% - 64px)}` dan `max-height` serupa, jadi selalu tersisa 64 px untuk kontrol putar. Terukur: jarak pratinjau ke kontrol 38 px.
- **SEMUA scrollbar disembunyikan** (13 Des 2026, permintaan pengguna "hilangkan semua bilah scroll tapi tetap bisa scroll"): satu aturan menyeluruh `*{scrollbar-width:none;-ms-overflow-style:none}` + `*::-webkit-scrollbar{width:0;height:0;display:none}`. Gulir tetap berjalan (roda mouse, sentuhan, keyboard). Jangan tambal per elemen lagi — dulu `.bin-g` (panel Media) terlewat sehingga scrollbar masih muncul.
- **Tinggi area pratinjau dibatasi** (13 Des 2026, keluhan pengguna "layar preview terlalu besar, timeline tidak terlihat"): `.stage` memakai `flex:1` sehingga pratinjau melahap semua sisa tinggi. Kini `body.dsk .stage{flex:1 1 auto;max-height:54dvh}` dan `body.dsk.r169 .mon{max-height:calc(54dvh - 84px)}`. **Jangan pakai `flex:0 1 auto`** — stage langsung mengecil ke `min-height` (pratinjau jadi 142×80 px di semua ukuran). Terukur: 760 px → stage 410 px (54%), pratinjau 587×326, timeline 216 px terlihat penuh; 1080 px → pratinjau 880×495.
- **Daftar proyek: SEMUA thumbnail 16:9 dengan bilah hitam** (13 Des 2026, permintaan pengguna "semua berasio 16:9, kalau ada 9:16 dibuat frame hitam kiri kanannya"): `.pgl .pgc .th` dipatok `aspect-ratio:16/9; width:132px; height:74px; background:#000`, gambar `object-fit:contain` mengisi kotak itu. Proyek 9:16 tampil utuh di tengah dengan pilarbox hitam. Kisi (`.pgg`) juga 16:9 untuk semua (aturan `.pgc.r916 .th{aspect-ratio:9/16}` DIHAPUS — jangan dikembalikan). Kelas `r169`/`r916` di kartu tetap ada tetapi kini hanya penanda, tidak mengubah bentuk.
- **Panel Teks dua kolom** (13 Des 2026, permintaan pengguna seperti CapCut): `.tpg` di desktop dan proyek 16:9 memakai `repeat(2,minmax(0,1fr))` dengan `gap:8px`, bukan `auto-fill` yang membuat kartu besar memenuhi lebar panel. Terukur: kartu 193 px, dua sebaris, kanvas 181×102 (rasio 1,78).
- **Proyek 16:9: template & pustaka musik** (13 Des 2026, temuan pengguna): (1) kartu template Judul/Caption dulu dipaksa `aspect-ratio:9/16` walau kanvasnya sudah 288×162 → kini `body.r169 .tpg canvas{aspect-ratio:16/9}` + kolom `minmax(150px,1fr)`; (2) baris pustaka musik dulu memakai flex dengan dua tombol bulat 30 px di panel hanya **274 px**, sehingga lebar teks jadi **0 px** (nama terpotong total). Kini `.it` memakai grid `42px minmax(0,1fr) 26px 26px` (ikon, teks, Dengarkan, Tambah) dalam SATU baris seperti CapCut; (3) `binFit()` melebarkan panel kiri ke **420 px** selama pustaka musik terbuka (dipanggil di `openMusLib` SETELAH kelas `on` ditambahkan — kalau dipanggil sebelumnya, lebarnya tidak berubah), dan kembali normal saat `closeMusLib`; (4) pratinjau 16:9 dibatasi `body.dsk.r169 .mon{max-width:880px}` agar tidak melebar mengikuti jendela. Terukur: panel 426 px, nama musik 146 px tidak terpotong. Uji: `test/r169dsk.js`.
- **Thumbnail panel Media 16:9, tidak dipotong** (13 Des 2026, permintaan pengguna dengan contoh CapCut): `.bit .im` dahulu `aspect-ratio:16/10` + `background-size:cover` sehingga gambar terpotong dan gepeng. Kini `aspect-ratio:16/9` + `background:#000 center/contain no-repeat`: 16:9 tampil penuh memenuhi kotak, 9:16 tampil di tengah dengan bilah gelap kiri-kanan. Thumbnail-nya sendiri (`binThumb`/`binPump`) memang sudah dibuat dengan rasio asli gambar (tidak dipotong), jadi cukup CSS. Uji: `test/mediathumb.js`.
- **Thumbnail proyek mengikuti rasio** (12 Des 2026, keluhan pengguna "16:9 thumbnailnya gepeng"): kartu dashboard `.pgc` diberi kelas `r169`/`r916` dari `p.data.S.ratio`. Tampilan **daftar** (`.pgl`): kolom thumbnail `auto` (bukan 112 px tetap), `.th img` memakai `object-fit:contain` dengan `max-height:74px`; 16:9 → lebar 132 px, 9:16 → tinggi 74 px (tegak). Tampilan **kisi** (`.pgg`): `.th` tetap 16/9 untuk 16:9, dan `.pgc.r916 .th` memakai `aspect-ratio:9/16; max-width:230px` agar tidak dipaksa gepeng. Terukur: 16:9 = 321×181 (1,78), 9:16 = 230×409 (0,56). Uji: `test/thumbrasio.js` (pgView bersifat modul `let`, jadi ganti tampilan lewat klik `[data-pgv="list"]`, bukan dengan menyetel variabelnya).
- **Panel "Menyiapkan proyek" saat membuka proyek** (14 Des 2026, permintaan pengguna: "proyek dibuka benar-benar siap, tidak bisa diklik, tidak lag saat Play"):
  `openProject` → `prepShow(nama)` = `#prepOv` (layar gelap blur, z 100000, kartu: putaran, bilah kemajuan, 6 langkah `PREP_STEPS` berikon centang); klik/roda/seret
  ditelan, keyboard diblokir (pendengar `keydown` capture saat `PREP`). Langkah: file (per klip) → musik → suara & judul → **video** (`probeQ`/`probing` kosong,
  maks 30 dtk) → **thumbnail** Media (`binTQ`/`binTB`, maks 20 dtk) → **pemutar** (`prepPlayers`: T=0, pemutar potongan pertama `readyState ≥ 3`, maks 8 dtk)
  → `prepHide()` + toast "Proyek … siap". **Tampilan diringkas (revisi pengguna 14 Des 2026: "tidak usah banyak ceklis, cukup bar loading")**: kartu hanya
  putaran + judul + nama proyek + bilah + persen (`.pct`, tidak pernah mundur, `PREP.p`); daftar langkah tidak ditampilkan (langkah tetap dipakai untuk menghitung persen). Selama `PREP`, `toast()` biasa (mis. "Musik siap · 120 BPM", yang dikeluhkan pengguna) tidak tampil (`prepSub` kosong); pesan gagal tetap toast. Galat → `prepHide(true)`. Uji: `test/prepov.js` (3 video, ±7 dtk, Spasi tidak memutar, pemutar readyState 4).
- **Pintasan keyboard umum** (14 Des 2026, permintaan pengguna "aktifkan shortcut yang paling umum"): satu pendengar `keydown` (capture) sebelum `openTool`,
  daftar `SHORTCUTS` + dialog `shortcutHelp()` (tombol `?` atau ikon ⌨ `#tlbKey` di bar timeline). Baru: ←/→ 1 frame (1/30), Shift+←/→ 1 dtk, ↑/↓ ke awal
  potongan sebelum/berikut, Home/End, F layar penuh, =/− atau Ctrl+=/Ctrl+− zoom timeline (Ctrl+0 = 100%), Ctrl+S simpan proyek, Ctrl+E export, Ctrl+I impor
  (Media), Ctrl+A pilih semua klip (`msSel`), Ctrl+C/Ctrl+V salin/tempel item (`scClip` → `dupItem`), Esc menutup dialog. Spasi saat TOMBOL masih fokus
  (habis diklik) = putar/jeda, bukan menekan tombol itu lagi. Tidak aktif saat mengetik (input teks/textarea/select), di beranda, saat `PREP`, atau export.
  Lama: Spasi, Ctrl+Z/Y, Ctrl+B, Ctrl+D, M, Delete. **Aplikasi laptop: `Menu.setApplicationMenu(null)`** di `main.js` (menu bawaan Electron punya Ctrl+R muat
  ulang & Ctrl+=/− perbesar halaman yang bentrok); F12 tetap lewat `before-input-event`. `__app.T/zoom/playing/curProj` untuk uji. Uji: `test/shortcut.js` (23 cek).
- **Daftar pintasan 2 kolom** (19 Des 2026, permintaan pengguna "lebih rapi, tidak perlu di-scroll"): `shortcutHelp` kini grid `.scg` (2 kolom, urut ke bawah, `grid-template-rows` = setengah daftar), judul + Tutup sebaris (`.schd`), kotak `.box.wide.scbox` 1080 px; layar < 760 px = 1 kolom. Uji: `test/schelp.js` (1366×768 tanpa gulir).
- **Keterangan "Video berhasil disimpan" setelah Simpan MP4** (14 Des 2026, permintaan pengguna): aplikasi laptop — `main.js` memasang `session.on('will-download')`
  (tanpa `setSavePath`, jadi jendela Simpan sebagai bawaan tetap muncul) dan saat `done` mengirim IPC `unduhan-selesai` {state, path}; `preload.js`
  `vortexNative.onUnduhan(cb)`; halaman (`unduhCb`, `saveOk`) menulis "✓ Video berhasil disimpan" + lokasi file di `#mMsg.saveok`, tombol jadi
  "✓ Tersimpan" hijau (`.btn.saved`) + toast; dibatalkan → "Penyimpanan dibatalkan.". Browser komputer: `showSaveFilePicker` lalu `saveOk`. HP/APK tidak
  berubah. Uji: `test/saveok.js` (tiruan vortexNative & showSaveFilePicker). Belum dicoba di Windows sungguhan.
- **Dialog hasil export dirapikan + Buka folder** (20 Des 2026, permintaan pengguna): `showResult` kini kepala "Video selesai" + info (`#mMeta`: MB · durasi · resolusi dari `loadedmetadata`) + ikon X (`#mX`, gaya `.schx`) di kanan atas; tombol sebaris sama lebar (`.rsb`): Simpan MP4 · **Buka folder** (`#mFolder`, tersembunyi sampai tersimpan) · **Kembali** (dulu "Tutup"). `saveOk` menulis kotak hijau `#mMsg.rsok` dan memunculkan Buka folder bila `vortexNative.bukaFolder` ada dan lokasi berupa path lengkap (aplikasi laptop saja; browser tidak tahu foldernya). `main.js`: IPC `buka-folder` → `shell.showItemInFolder`, HANYA untuk path di `simpanan` (file yang selesai lewat `will-download`). Kelas `rsbox` dilepas di `openModal`. Uji: `test/rsdialog.js`. Belum dicoba di Windows sungguhan.
- **Lokasi simpan dipilih SEBELUM render** (20 Des 2026, permintaan pengguna: "tidak perlu klik Simpan lagi"): dialog Export (komputer, bukan HP/APK; `saveFirstOk()`) punya baris **Simpan ke** (`.xsv`, `#xsvL`, tombol `#xsvB` Pilih lokasi/Ganti). **Mulai render** tanpa lokasi = jendela lokasi dibuka dulu (`pickSaveTo`); dibatalkan = render tidak mulai. Aplikasi laptop: `vortexNative.pilihSimpan(def)` → `dialog.showSaveDialog` (nama usulan `expName`, folder terakhir `localStorage ek-savedir`); hasil ditulis `vortexNative.tulisFile` per 16 MB ke `<file>.part` lalu diganti nama (IPC `tulisBuka/tulisTambah/tulisTutup`, hanya path di `IZIN` dari jendela itu; selesai → `simpanan` untuk Buka folder). Chrome/Edge: `showSaveFilePicker` di klik yang sama. `startFastExport` menulis lewat `writeSaveTo` (bilah "Menyimpan video… n%") → `showResult(blob, ext, savedAt)`: tombol Simpan disembunyikan, kotak hijau + Buka folder; gagal (`savedAt === false`) = tombol Simpan biasa. `SAVE_TO` direset tiap dialog dibuka. `test/desk.js` kini menghapus `showSaveFilePicker` supaya tidak menunggu jendela. Uji: `test/savefirst.js`. Belum dicoba di Windows sungguhan.
- **Tombol dialog Export seragam** (20 Des 2026, permintaan pengguna "lebih rapi dan proporsional"): dialog Export (Batal · **Mulai render**, tombol utama di kanan), layar proses (Hentikan selebar kotak) dan dialog hasil memakai baris `.rsb` yang sama: tombol sama lebar, tinggi 44 px, sudut 10 px, huruf 14,5 px tebal; tombol Ganti/Pilih lokasi `.xsv` 34 px. Uji: `test/savefirst.js` (juga memotret `sf_proses.png`).
- **Thumbnail video hasil export** (20 Des 2026, rancangan A dipilih pengguna dari `rancangan-thumbnail.png`; keluhan: ikon file di Explorer = frame acak "jelek sekali"): dialog Export kini dibangun `expDialog()` (dipanggil ulang saat kembali dari pemilih; `SAVE_TO`/`THUMB` direset hanya di `#expBtn`). Baris **Thumbnail** (`.xsv.xth`, `#xthI` gambar kecil, `#xthL`, tombol `#xthB` Ganti); bawaan dibuat otomatis `frameAt(thumbDefT())` = 2,5 dtk bila judul pembuka hidup (judul tampil penuh), selain itu min(2, durasi/3). **Pilih thumbnail** (`thumbPick`): pratinjau `#thC`, slider `#thS` (0…durasi, `frameAt` antre: hanya permintaan terakhir), **Unggah gambar** (`#thF`, maks 1280 px), **Pakai frame ini / Pakai gambar ini**, X = kembali tanpa ubah. `frameAt(t)` memindah T sementara, menunggu pemutar siap (maks 3 dtk), menyalin `#cv` (maks 1280 px), lalu T dikembalikan. `thumbMake` → JPEG 0,88. Mulai render: `EXPORT_COVER = await THUMB.jpg` → `muxMP4({…, cover})` menulis `moov/udta/meta(hdlr mdir)/ilst/covr/data(type 13)`; ffprobe membacanya sebagai stream `attached_pic`. **Thumbnail juga = FRAME PERTAMA video** (20 Des 2026, uji 3 file di laptop pengguna `Tes-thumbnail-Windows.zip`: Windows Explorer SELALU memakai frame pertama, sampul `covr` diabaikan walau AAC/Opus): `EXPORT_FIRST = THUMB.c`, di `emit` frame 0 digambar ulang berisi thumbnail (contain, latar hitam) dan frame 1 dipaksa keyframe (`enc.encode(i, key)`); durasi & sinkron suara tidak berubah (hanya 1 frame ±33 ms diganti). **v146 masih gagal** (ikon = frame detik 2): Windows melompat ke suatu detik di awal lalu memakai SYNC SAMPLE (keyframe) terdekat sebelumnya — file uji ffmpeg berhasil hanya karena keyframe berikutnya baru di 8,3 dtk. Kini (1) tidak ada keyframe paksa sesudah frame 0 sampai max(12 dtk, 30% durasi), maks 60 dtk (`enc.encode(i, false)`), dan (2) karena encoder tetap menambah keyframe di pergantian klip, `muxMP4({noSyncBefore})` TIDAK mendaftarkan keyframe di rentang itu di `stss` (frame tetap IDR, dekode normal; hanya titik lompat). Uji: `test/thumbred.js` (→ `Tes5_render_Vortex.mp4`, stss [0, 12, 14, 16 dtk]). **Tes5 juga gagal** (ikon = frame ±2,8 dtk): Windows memakai KEYFRAME ASLI (IDR) terdekat sebelum ±3 dtk, tidak membaca `stss`; encoder WebCodecs (OpenH264) SELALU menambah keyframe di pergantian adegan (uji: `latencyMode` realtime/quality, software/hardware sama). Maka aplikasi laptop sesudah simpan menjalankan `vortexNative.fixThumb(path, K)` → IPC `fixThumb` (main.js, hanya file di `simpanan`): ffmpeg libx264 veryfast crf 18, `-sc_threshold 0 -g 100000 -force_key_frames expr:if(eq(n,0),1,gte(t,K)*gte(t-prev_forced_t,2))`, suara `-c:a copy`, `+faststart`, ganti file asli (bilah "Memasang thumbnail… n%"; gagal = toast, video tetap tersimpan). Hasil uji `Tes6`: keyframe 0, 12, 14, 16 dtk saja. Uji halaman: `test/thumbfix.js` (tiruan fixThumb). `covr` tetap ditulis untuk pemutar yang membacanya. HP/APK tidak berubah (tanpa sampul). Uji: `test/thumbpick.js` (→ `/tmp/ek/thumb_out.mp4`, `th_dialog.png`, `th_pick.png`). Belum dicoba di Windows Explorer sungguhan.
- **Kotak konfirmasi beranda di tengah** (20 Des 2026, permintaan pengguna): di PC/tablet (`body:not(.mob)`) `.hsheet-panel` tidak lagi lembar bawah selebar 720 px, tetapi kotak melayang di tengah 400 px (masuk memudar + sedikit membesar). Hapus proyek punya judul `.hsheet-ttl` ("Hapus n proyek?"), teks rata kiri, tombol kiri-kanan **Batal | Hapus** (merah penuh, kanan; `.hsheet-stack` `row-reverse`). Menu ··· dan Ganti nama ikut di tengah; Ganti nama tombol sebaris Batal | Simpan (`.hsheet-ren`). HP tetap lembar bawah. Uji: `test/hsconfirm.js`.
- **Editor HP rancangan B** (20 Des 2026, dipilih pengguna dari `rancangan-editor-hp.png`; HANYA `body.mob`/`MOBILE`): bar atas = ✕, nama proyek utuh (`.pst`
  flex 14 px putih, tanpa ✓ di HP), 9:16, Export kapsul; `#projBtn` & `#resBtn` disembunyikan. Resolusi kini dipilih di **dialog Export HP** `mobExpDialog()`
  (`.xres` 1080P / 720P / Aman WhatsApp + Batal | Mulai render → `startFastExport`; tablet tetap langsung render). Timeline 164 → 250 px (`.tlw`), pratinjau 575 → ±490 px;
  jalur lebih besar (klip 56, teks 52 dengan `.mk` 24, musik 34). Kolom ikon jalur 40 px di kiri: `#tlHead` DIPINDAH ke dalam `#tlw` saat boot (`if (MOBILE)`),
  ikon lewat `::before` + mask SVG, posisi dihitung di `drawTL` (`MOBILE && !dskOn`), `.scroller` mulai 40 px. Menu bawah 7 ikon sama lebar
  (`.tools:not(.ctx) button{flex:1 1 0}`). Uji: `test/hpb.js` (+ `hmhp`, `hptxt`, `mlhp`, `mustrimhp`, `tablet`, `lbtab`).
  **Lanjutan (20 Des 2026, disetujui pengguna dari `rancangan-hp-panel.png`):** bar aksi item (`#ctxbar`, `.tools.ctx`) juga sama lebar tanpa geser — Kembali jadi
  panah 38 px bergaris kanan, label diringkas `ctxShort()` (HP saja: Suara asli→Suara, Ekstrak audio→Ekstrak, Ubah kolase→Ubah, Tambah caption→Caption…);
  panel bawah `.sheet` maks min(55dvh, 490 px) (dulu 400, isi Audio/Ritme terpotong); Motion tanpa klip dipilih memakai klip di playhead (`segs[segAt(T)].c`).
  **Pratinjau HP lebih besar + menu standar CapCut (20 Des 2026, foto HP pengguna):** `body.mob .tlw` 250 → **178 px** (jalur: klip top 30 h50, teks top 86 h46 `.mk` 21,
  musik top 138 h32; `.tlw.hasx` tetap tumbuh lewat `drawTL`), pratinjau 9:16 di 412×892 483 → 545 px tinggi. Menu bawah & bar aksi: ikon 24 px, huruf 12 px/500,
  padding 8/10 (pengguna: "jangan terlalu kecil, standar seperti CapCut HP"). Uji: `test/hpb.js` (tlw ≥ 170).
  **Timeline & menu HP mengikuti CapCut (20 Des 2026 malam, foto CapCut pengguna):** kolom ikon jalur HP DIHAPUS (`body.mob #tlHead.tlhead{display:none!important}`,
  `.scroller` left 0; `#tlHead` tetap dipindah ke `#tlw` tapi tersembunyi). Ukuran diambil dari foto CapCut: klip top 36 h56, teks top 101 h38 (`.mk` 18), musik
  top 148 h34, `.tlw` **200 px** (jarak musik ke menu 17 px; sempat 238 px/±56 px, pengguna: "terlalu jauh"); menu bawah & bar aksi padding 14/16, ikon 22, jarak ikon-label 8, huruf 12,5/400. Pratinjau 9:16 di
  412×892 = 509 px tinggi. (Sempat 150 px dengan musik 20 px — pengguna lalu minta persis CapCut.) Uji: `test/hpb.js` (tlw 195–205, tanpa kolom ikon).
  **Bar aksi HP digeser seperti CapCut (20 Des 2026 23:34, rancangan A dipilih dari `rancangan-bar-aksi-hp.png`; keluhan "menu berdempetan"):** `#ctxbar` HP
  `overflow-x:auto`, tombol `flex:1 0 66px` (tidak lagi dipaksa muat selebar layar), Kembali `position:sticky;left:0`, ujung kanan memudar (`mask-image`) kecuali
  kelas `.end` (`ctxEnd()` saat digeser; `ctxShort()` mengembalikan `scrollLeft` ke 0). Uji: `test/ctxgeser.js`.
  **Menu utama HP berjarak sama dengan bar aksi (21 Des 2026, permintaan pengguna):** `#tools` HP kini `flex:1 0 66px`, huruf 12 px (sama `#ctxbar`), `overflow-x:auto`,
  ujung kanan memudar kecuali `.end` (pendengar scroll/resize/hidden di boot `if (MOBILE)`). 7 menu = 466 px, jadi Atur muncul sesudah digeser sedikit. Uji: `test/hpb.js`.
  **Tata letak HP seperti contoh editor kiriman pengguna (21 Des 2026, "persis seperti ini, ada logo di timeline"):** bar atas ‹ (beranda) · ▯ 9:16 ▾ di tengah ·
  Export = ikon persegi biru (nama proyek disembunyikan); tombol layar penuh `#fsBtn.hpfs` dipindah ke pojok kanan bawah pratinjau; kontrol = waktu `hpTc` m:ss.cc ·
  `#prevBtn` |◀ / Putar / `#nextBtn` ▶| (`hpJump`, ke awal potongan) · `#adjBtn` Atur · urung · ulang. **Playhead di TENGAH**: `half()` HP = setengah lebar `scroller`
  (waktu 0 di tengah, isi bergulir). Jalur `HP_Y` (tlw 268 px): Musik 12 · Caption 56 · Judul/lower third 100 (`#to` 78 px, `.mk` top 44, `.mk.cap` top 0) · Video 143 h68 ·
  strip suara video 213 (`.hpsnd`, kuning bila `c.snd`) · penggaris 238 di BAWAH (kutipan/ekstrak disisipkan di atas penggaris). **Timeline HP dirampingkan (21 Des 2026 malam, foto pengguna "timeline terlalu besar, preview jadi kecil"):** `HP_Y` musik 10 · caption 46 · judul 82 (jalur 30 px) · video 118 h44 (dulu 68) · suara 165 h12 · penggaris 182, tlw 268 → 212, Sampul 48×48; pratinjau 430 → 486 px. `#hpL` (`hpLanes`, di dalam `#inner`; tanda + ikon = SVG 12×12 `M6 1.6v8.8M1.6 6h8.8` — dulu 2 garis CSS dan lengan tidak sama panjang):
  latar jalur kosong "Ketuk untuk menambahkan caption / judul / lower third", ikon + per jalur di kiri waktu 0 (musik → Audio, T → Tambah caption, Tt (pilihan B pengguna 21 Des 2026, `rancangan-ikon-judul.png`) → Teks,
  video → `pickClips`; ikon speaker DIHAPUS 21 Des 2026 atas permintaan pengguna) dan tombol **Sampul** (kotak persegi 56×56 tanpa sudut lengkung, permintaan pengguna 21 Des 2026; → `openTool('logo')`). Tombol + mengambang & `#addBtn` disembunyikan. Uji: `test/hpvn.js`, `test/hpvn2.js`.
  **Tombol + tetap di tepi kanan jalur Video HP** (21 Des 2026, contoh VN pengguna): `#hpAdd` (dibuat di boot `if (MOBILE)`, di dalam `#tlw`, `top = HP_Y.vid`,
  66×44) → `pickClips`; posisi diatur `hpStick()`: menempel di kanan layar selama ujung video belum terlihat, lalu tepat sesudah ujung video (+4 px) saat akhir klip terlihat (`.edge` = di tepi). Pengguna MENOLAK area "Ketuk untuk tambah klip" sesudah klip terakhir / di
  belakang video penutup — jangan dibuat lagi; proyek kosong cukup latar abu `.hpbg.hpvid` tanpa tulisan. `.seg.ph` HP dibuang. Uji: `test/hpadd.js`.
  **Tombol + menambah footage di UJUNG timeline** (22 Des 2026, permintaan pengguna): `pickClips(true)` menyetel `ADD_END` → `addFiles` memakai `clips.length`, bukan `insertAt()` (playhead). Pemanggil lain tetap sisip di playhead. Uji: `test/hpaddend.js`.
  **Ikon jalur & tombol + memakai CSS `position:sticky`** (22 Des 2026, video pengguna: ikon tertinggal/ada celah saat timeline digeser — posisi lewat JS di event `scroll` selalu terlambat satu frame di HP): ikon dibungkus `.hpstk > .hpstki` (sticky `left:0`) di dalam `#hpL`; `#hpAdd` kini dibuat di `hpLanes` dalam `.hpaddw` (lebar = ujung video + 66, flex kanan) dengan `position:sticky;right:0`, klik lewat `data-hp="addend"`. `hpStick()` hanya mengganti latar `.stk`. JANGAN kembali memosisikan lewat JS. Uji: `test/hpstick.js` (cek tanpa menunggu event), `test/hpadd.js`.
  **Ikon jalur HP menempel di kiri saat digeser** (21 Des 2026, contoh VN pengguna): `hpStick()` (pendengar `scroll` di `scroller`, juga di akhir `hpLanes`) menyetel `left` tiap `.hpic` = max(posisi asal, `scrollLeft` + 4); saat menempel diberi `.stk` (latar gelap memudar ke kanan). Sampul tetap ikut bergeser. Uji: `test/hpstick.js`.
  **Tanda + di ikon jalur HP DIHAPUS** (21 Des 2026, pengguna: "terlalu ramai"); ikon jalur tetap bisa diketuk.
  **Sampul video di HP seperti PC** (21 Des 2026, permintaan pengguna): tombol **Sampul** di timeline (`data-hp="cov"`) → `hpCover()` = pemilih `thumbPick(done)`
  yang sama dengan PC (slider frame timeline + Unggah gambar; `done` mengatur tujuan sesudahnya, bawaan PC tetap `expDialog`). Frame dipilih disimpan `S.coverT`
  (ikut proyek; unggahan hanya selama aplikasi terbuka), kotak Sampul menampilkan gambarnya (`.hpcov.has`). Dialog Export HP (`mobExpDialog`) punya baris
  **Sampul** (Pilih/Ganti). Mulai render → `hpCoverReady(true)` (frame diambil ulang) → `EXPORT_COVER`/`EXPORT_FIRST` seperti PC (frame pertama + `covr`).
  Tanpa pilihan = tanpa sampul. `THUMB` direset di `openProject`/`freshProject`. Uji: `test/hpcover.js` (Chrome).
  **Notifikasi HP kecil (21 Des 2026, pengguna: "Proyek siap terlalu besar"):** `body.mob .toast.pill` padding 6/14, huruf 12 px, satu baris (113×29 px); di HP pesan buka
  proyek cukup "✓ Proyek siap" (tanpa nama proyek, `MOBILE`). PC/tablet tetap.
  **Kartu Motion HP seukuran Transisi (20 Des 2026 malam, foto pengguna):** CSS `body.mob .mog/.moi` di `</style>` terakhir — 4 kolom, kartu `#1e2126` tinggi ±64 px,
  gambar animasi 48×28, nama 11,5 px di bawah (dulu 3 kolom kotak persegi besar). Uji: `test/mohp.js`.
  **Pemutaran pratinjau HP lebih mulus (20 Des 2026, pengguna: "kurang mulus"):** salinan ringan (`makeProxy`) dulu SELALU 24 fps padahal footage 30 fps & pratinjau
  digambar 30×/dtk → ±40% gambar tampil dobel. Di HP kini fps salinan = fps asli (`bacaFps`: 24/25/30; 50/60 → 30), versi `PX_Q` 3 (salinan lama dibuat ulang);
  ambang `loop` 32 → 26 ms (HP saja). Terukur `test/hpsmooth.js test/slowsrc.mp4`: gambar diam/dobel 40% → ±22%. Tablet tetap 24 fps / 32 ms. Sinkron lewat
  `requestVideoFrameCallback` sudah dicoba: lebih buruk di simulasi, tidak dipakai.
  **Panel Teks & Kolase HP (20 Des 2026, disetujui dari `rancangan-hp-teks.png`):** paragraf petunjuk panjang di Tambah caption (bawah tombol) & Tambah lower third
  (atas kolom Nama) tidak ditampilkan bila `MOBILE`; tombol Kolase `.kop .go` / `.hd .kok` di HP biru `var(--cy)` (dulu emas #fbbf24).
- **Tombol X jendela = kembali ke Dashboard** (12 Des 2026, permintaan pengguna): di aplikasi laptop (`vortex-desktop`), menekan X atau Alt+F4 saat sedang MENGEDIT tidak menutup aplikasi — proyek disimpan dulu lalu kembali ke Dashboard berisi riwayat proyek. `main.js`: `win.on('close')` dicegah bila `!diBeranda && !bolehTutup`, lalu mengirim IPC `kembali-beranda`; halaman menjawab lewat `preload.js` (`onKembaliBeranda`, `laporBeranda`, `keluarAplikasi`). Halaman melaporkan status Dashboard (`status-beranda`) setiap klik/tombol dan tiap 4 dtk. Saat sudah di Dashboard, X tetap menutup seperti biasa. **Tombol "Keluar" di Dashboard sudah DIHAPUS** (permintaan pengguna 12 Des 2026) — jangan dibuat lagi. Ingat: perubahan `vortex-desktop/**` memicu build installer laptop, bukan APK.
- **Urung/Ulangi (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z) diperbaiki** (14 Des 2026, laporan pengguna "redo tidak berfungsi"): (1) `CK` (properti klip yang
  dicatat `snap`) tidak memuat `fx`, `mo`, `tfLock` — Efek warna & Motion/Slow motion tidak bisa diurung/diulang; kini ditambahkan. (2) Pintasan
  diabaikan bila fokus di INPUT apa pun, termasuk slider/kotak angka Transform yang masih fokus setelah diubah; kini hanya kotak KETIK (teks, textarea,
  contenteditable) yang memakai urung bawaan browser, elemen lain di-`blur` lalu urung Vortex dipakai. Properti klip baru yang harus ikut urung
  WAJIB ditambahkan ke `CK`. Uji: `test/redo.js`, `test/redo2.js`.
- **Layar penuh pratinjau hitam sampai Play** (14 Des 2026, laporan pengguna di aplikasi laptop): masuk/keluar layar penuh dulu TIDAK menggambar ulang
  kanvas (terukur: 0 kali `drawImage` ke `#cv`), kanvas hanya dipindah & diperbesar. Dugaan kuat: di Windows peralihan jendela ke layar penuh
  membangun ulang permukaan gambar sehingga isi kanvas besar hilang, dan satu-satunya yang menggambar ulang adalah Play. Di sini (headless & xvfb)
  tidak bisa ditiru persis. Perbaikan: `fsRepaint()` (frame berikut + 120/400/900 ms, hanya saat dijeda & tidak export) dipanggil di `setFs`,
  `fullscreenchange`, dan `resize`. Uji: `test/fscount.js` (harus > 0 gambar ulang), `test/fsblack.js` (kanvas tidak hitam setelah layar penuh).
  **Masih hitam di v88 (pengguna: "kembali hitam saat pertama kali diklik")** → gambar ulang saja tidak cukup: dugaan, bingkai video sumber yang DIJEDA
  (pemutar tersembunyi di VBOX) ikut hilang saat jendela Windows masuk layar penuh, jadi gambar ulang pun hitam sampai Play. Lapis kedua (v89):
  `fsSnapTake()` menyalin pratinjau ke ImageData sebelum `setFs`; `fsNudge()` mencari ulang pemutar ke posisi yang sama (bingkai baru → `seeked` →
  redraw); `fsGuard()` (sesudah tiap gambar ulang saat dijeda, juga di `redraw` pemutar) memasang salinan bila hasilnya jauh lebih gelap
  (≤ min(14, 30% terang salinan)) di T yang sama — hanya selama layar penuh + 2 dtk sesudah keluar; kejadian dicatat `console.error('layar penuh: …')`
  (masuk `vortex-log.txt`, berisi readyState pemutar). Uji: `test/fsguard.js` (meniru bingkai video jeda = hitam).
  **Lapis ketiga (v104, rekaman pengguna 14 Des 2026):** layar hitam ±1,3 dtk sesudah klik layar penuh terukur berwarna **#0e0f12 = `backgroundColor`
  jendela Electron**, bukan hitam kanvas/stage (#000) → halaman sama sekali tidak dikirim ke layar (kontrol pun tidak tampak), jadi bukan masalah kanvas.
  `main.js`: `app.commandLine.appendSwitch('disable-features','CalculateNativeWinOcclusion')` (deteksi jendela tertutup Chromium di Windows sering
  salah selama peralihan layar penuh) + `win.webContents.invalidate()` pada 0/60/200/450/900/1600 ms sesudah `enter/leave-(html-)full-screen`, `resize`,
  `restore`, `show`; peralihan dicatat `jendela: …` di `vortex-log.txt`. Tidak bisa diuji di Linux — perlu konfirmasi di laptop pengguna.
- **Timeline desktop tidak lagi "meloncat sendiri"** (14 Des 2026, keluhan pengguna: klik transisi/footage → timeline tergeser): dulu `syncScroll` selalu menyetel
  `scrollLeft = T*PPS` (model HP: playhead terkunci di tepi kiri, deretan klip yang bergeser), sehingga `selectClip` (T ke awal klip) dan klik sambungan
  (T = awal − 0,6) menggeser seluruh timeline. Kini di `dskOn` (seperti CapCut): deretan klip DIAM, garis `.phd` yang pindah; timeline bergulir hanya bila
  playhead keluar layar (saat diputar: maju satu layar; diam: ke tengah). Roda mouse/touchpad menggulir timeline TANPA memindah T (pendengar `scroll`
  keluar lebih awal bila `dskOn`). `setZoom` menjaga titik jangkar di posisi layar yang sama. `phdMove` menyembunyikan garis di luar area terlihat. HP tetap
  model lama. Uji: `test/tlstay.js` (tunggu 3 dtk sesudah tambah klip: `add` di panel Media sengaja memindah T ke akhir klip baru lagi di 900/2500 ms).
  Catatan: `test/uicut.js` dan `test/selg.js` sudah gagal sebelum perubahan ini (UI diubah sesi lain), belum diperbarui.
- **Timeline bisa diperkecil jauh + ruang kosong di ujung seperti CapCut** (14 Des 2026, permintaan pengguna): `PPSMIN` .5 → **.05** (82 dtk ≈ 230 px);
  `drawTL` desktop memberi ekor kosong `tail` = 70% lebar `scroller` sesudah klip terakhir (penggaris ikut berlanjut), jadi timeline bisa digeser ke kiri dan klip
  baru tidak menempel di tepi kanan layar; langkah penggaris adaptif (`[1,2.5,5,…,600]`, ≥ 34 px). Slider `#tlbZ` kini **log2(zoom)** (−4,32…1,58).
  **Ctrl + roda** di timeline = zoom berjangkar di kursor; **roda biasa** = geser kiri/kanan (`scroller` wheel, hanya `dskOn`). `syncScroll` desktop kini hanya
  menggulir bila T BERUBAH (`ssT`) atau sedang diputar — dulu setiap `drawTL` menarik timeline kembali ke playhead (merusak zoom di kursor & gulir roda).
  Uji: `test/tlspace.js`, `test/wheeldbg.js` (jangkar 37,33 → 37,35 dtk).
- **Tanpa bingkai 9:16 saat pratinjau 16:9 diputar/digeser cepat** (14 Des 2026, rekaman pengguna): bila pemutar klip belum siap, `paintSeg` dulu
  menggambar thumbnail timeline `c.thumbImg` (90×160, SUDAH dipotong tegak) → di proyek 16:9 `drawSource` menganggapnya video tegak (tengah + latar
  buram). Kini `setThumb` juga membuat `c.pvImg` (kanvas berasio asli, sisi terpanjang 480 px) yang dipakai sebagai pengganti; `thumbImg` hanya cadangan
  di 9:16. Uji: `test/pv169.js`.
- **Gembok jalur timeline** (14 Des 2026, permintaan pengguna "gembok untuk mengunci posisi teks, caption, lower third"; pengguna juga bertanya elemen lain → ditambah
  Musik, Kutipan, Audio): tombol `.lkb` (ikon gembok terbuka `.op` / tertutup `.cl`, kuning saat terkunci) di kepala jalur `#tlHead` lewat mekanisme `data-thb` yang
  sama dengan bisukan: `S.lockT` (judul/caption/lower third), `S.lockM` (musik: badan & pegangan `.mh`), `S.lockQ` (kutipan), `S.lockX` (audio ekstrak). Jalur terkunci
  diberi kelas `.lk` (garis-garis miring, kursor `not-allowed`, pegangan ujung disembunyikan). `trackLocked(ltDrag)` menghentikan geser/tarik ujung item (klik,
  pilih, klik dua kali untuk mengubah isi tetap jalan) + toast "Jalur ini terkunci…". Video sengaja TIDAK diberi gembok (sisip/ganti/selingan ikut terblokir).
  Proyek baru mengosongkan gembok. Uji: `test/tlock.js` (8 cek).
- **Kotak seleksi timeline hanya dari area kosong** (14 Des 2026, keluhan pengguna "saat men-drag ikut menyeleksi"): pendengar `pointerdown` kotak seleksi
  (`tlBoxDrag`, `msSel`) kini keluar bila sasaran berada di dalam item (`.seg,.jn,.add,.mk,.aud,#ruler,.gbh,#phk,.phd,#tq > *,#tx > *,.rz,.rzl,.mh,#dropPh`),
  jadi menyeret caption/lower third/judul/musik/kutipan/klip tidak lagi menggambar kotak biru & memilih klip lain. Item timeline baru WAJIB ditambahkan ke daftar
  itu. Uji: `test/tlboxitem.js`.
- **Panel Transisi kini di sidebar KIRI** (14 Des 2026, permintaan pengguna "pindah bagian transisi dari panel kanan ke kiri seperti media"; MENGGANTIKAN butir di bawah): di `openTool` `trans` masuk `selaluKiri` bersama `mo`, klik sambungan `.jn` menyetel `dskZone = 'bin'`. Panel menggantikan daftar Media, ikon Transisi di `#railL` menyala, Properti kanan tidak memuatnya. Uji: `test/translft.js`, `test/transdrag.js` (kini harus `induk=bin`). `desk.js` kini ±8,8 MB (proyek baru kosong dari sesi lain), bukan 23 MB.
- ~~**Panel Transisi selalu di Properti kanan**~~ (12 Des 2026, keluhan pengguna "munculnya di kotak merah, bukan di sebelah kanan"): `openTool` dibungkus — untuk `t === 'trans'` panel SELALU dipindah ke `#insp` (sebelumnya mengikuti `dskZone`, sehingga sering menutupi daftar Media di kiri). Klik tombol sambungan di timeline juga menyetel `dskZone = 'insp'` sebelum membuka. Jangan kembalikan perilaku lama.
- **Seret efek transisi ke sambungan** (12 Des 2026): kartu `.trg [data-tr]` kini `draggable="true"`. Pendengar `dragstart`/`dragover`/`dragleave`/`drop` di `document` (fase capture) memakai penanda `trDrag`; sambungan sasaran `.jn[data-jn]` diberi kelas `.trhover`, dan lepas = `setTr(k, tipe, …)` + `buildTimeline` + `commit` + `autosave`. Efek galeri/usap/sapu/kilau otomatis 1,5 dtk saat pertama dipasang. Uji: `test/transdrag.js`.
- **Pola kemunculan narasumber** (12 Des 2026, permintaan pengguna "hanya ingin menampilkan di awal dan akhir saja, atau awal dan tengah"): `v.npat` menyimpan pola, `SEL_POLA` = `awalAkhir` (bawaan), `awalTengah`, `awalTengahAkhir`, `awalSaja`. Dipilih lewat tombol `.selpola` di panel **Selingan kutipan**; `selPlan(v.d, voPauses(v), list.length, v.npat)` menyusun ulang potongan. Slot tengah dipilih dari potongan yang **paling dekat titik tengah** dan tidak pernah potongan pertama (kalau ikut yang pertama, ia menyatu dengan kepala sehingga narasumber hanya muncul sekali di awal). Mengganti pola langsung menyusun ulang (`selRelayout` bila ada selingan, `selApply(v, [])` bila hanya narasumber).
- **Seret footage dari Media ke kotak selingan** (12 Des 2026): `selGantiSatu(id, start, mediaItem)` mengganti footage **satu** potongan saja (potongan lain tetap). Pendengar `dragover`/`dragleave`/`drop` dipasang di `document` dengan syarat `tool === 'selg'` dan sasaran `.sell [data-seg="s"]`; baris yang jadi sasaran diberi kelas `.dsdrag`. Baris selingan membawa `data-slot="<start>"`. Footage lebih pendek dari potongan → toast penolakan. Uji: `test/selpola.js`.
- **Kolase** (`colNew`/`colRender`, tombol Kolase di bilah Santai dan Malas): 2–3 foto/video landscape ditumpuk
  1080×1920 dengan jarak 12 px, disusun jadi satu MP4 (klip biasa, `c.col`, `cut`, `len` = durasi slider) dan disisipkan
  di playhead. Suara satu video (🔊) disimpan WAV dan diputar lewat mesin kutipan (`colVos` di `voLive`), musik mengecil.
  Selama kolase header & footer disembunyikan (`brandA` di `render`, pudar 0,25 dtk).
  Bisa diubah lagi (ketuk → **Ubah kolase** / ketuk dua kali): file asli tiap kotak disimpan di OPFS (`col.parts`, dijaga gc).
  Musik saat kolase turun ke 40% (`COL_DUCK`, kutipan tetap 22%), naik lagi halus (smoothstep 0,9 dtk).
  Suara kolase fade in 0,2 dtk dan fade out 1,2 dtk; kutipan 0,06/0,25 dtk (`voSchedule`, `fi`/`fo`).
  **Perbaikan 11 Des 2026 (video kolase diam, hanya suara):** `colRender` dulu mencari (seek) `<video>` per frame bila decoder tidak bisa (mis. HEVC .MOV iPhone)
  → sering macet di satu gambar. Sekarang: decoder dicoba dulu (frame pertama diuji, gagal = pindah), cadangannya video **diputar sungguhan** dan frame
  diambil berurutan (dijeda bila mendahului). **Pilih bagian footage per kotak** (tombol **✂ Pilih bagian** di kotak video yang lebih panjang dari durasi
  kolase): memakai `openTrim(obj, D, done)` (parameter `done` = mode Kolase, tidak menyentuh timeline); `p.inp` disimpan di `col.parts[].inp`, suara kolase
  ikut digeser (`col.sndA`, dipakai di `colVos`). **Ketuk video di kotak = Geser** (pilih bagian, seperti Geser klip); tombol **Ganti** (`data-krep`) menukar file; tombol ✂ Geser selalu tampil di kotak video (video yang tidak lebih panjang dari durasi → toast). Durasi kolase bawaan maks 8 dtk. Uji: `test/colpick.js` (`fb` = paksa tanpa decoder), `test/colplay2.js` (HP/desktop).
- **Kolase tersendat-sendat lewat jalur pemutar** (14 Des 2026, keluhan pengguna "durasi 4 detik tersendat-sendat"): footage yang tidak bisa didekode
  (HEVC iPhone di laptop) dibaca `colRender` lewat `<video>`; dulu pemutar dijeda/diputar tiap frame dan gambar yang sedang tampil diambil → **72% frame
  kembar**, diam ±0,3 dtk lalu loncat. Kini `colVid` merekam SETIAP frame yang tampil via `requestVideoFrameCallback` (kanvas + `mediaTime`) ke antrean
  `o.q` (maks 8, pemutar dijeda bila penuh; kanvas didaur ulang `o.pool`); `frameAt` mengambil frame terakhir ≤ target. Halaman sibuk membuat pemutar
  melewatkan frame, jadi `playbackRate` mulai 0,25 dan dibelah dua tiap ada lompatan > 1,6 frame (min 1/16×). Tidak ada frame baru 1,5 dtk → `o.stall`
  (cari-frame seperti dulu). Hasil: kembar 72% → ±1%; susun kolase 4 dtk 60 fps 13 → 37 dtk. `o.vPakai` = penanda jalur pemutar untuk diagnosis.
  Uji: `test/col4s.js <durasi> [fb]` + `python3 test/smooth.py col4sfb.mp4`. (`colfreeze.js stall` sudah habis waktu sebelum perubahan ini.)
- **Kolase di panel kiri (desktop)** (12 Des 2026, keluhan "layar segede gaban"): `colNew` memindah `#kop` ke dalam `#bin` bila `dskOn` (CSS `body.dsk #bin #kop`:
  absolut di samping deret ikon, slot selebar panel 112 px, tombol **Pasang** biru di kepala + **Pasang kolase** di bawah, aksen `--cy`), ikon Kolase di deret kiri
  menyala selama terbuka; pindah menu kiri menutupnya; sheet/pustaka musik yang terbuka ditutup dulu. HP tetap layar penuh. Uji: `test/colpanel.js`.
- **Kolase anti-diam** (12 Des 2026, rekaman pengguna: video di kolase membeku): `colRender` kini (1) bila decoder berhenti padahal video masih panjang → pindah
  ke pemutar video mulai detik itu (`colVid`); (2) pemutar cadangan ditempel ke halaman (`attachV`/VBOX) supaya pasti didekode; (3) pemutar yang tidak maju
  0,7 dtk → `o.stall`, selanjutnya frame dicari langsung (`seekTo`, lambat tapi tidak diam). Kejadian dicatat `console.error('kolase: …')` (masuk
  `vortex-log.txt` di aplikasi laptop). Penyebab pasti di laptop pengguna belum diketahui (di sini 30/60 fps .mov selalu bergerak). Uji: `test/colfreeze.js
  [''|fb|stall]` (`test/movtest1.mov`/`movtest2.mov` 60 fps; `stall` = tanpa decoder + `play()` dimatikan).
  **Masih diam di laptop pengguna (v57)** → dugaan: MP4 kolase dari encoder kartu grafis (prefer-hardware) di Windows hanya terputar frame pertamanya di
  `<video>` Vortex (gambar diam, suara jalan, thumbnail hitam; export biasa tidak kena karena tidak diputar ulang di Vortex). `colRender` kini memakai
  `createVideoEncoder(…, { sw: 1, keyEvery: 15 })` (perangkat lunak, keyframe 0,5 dtk). `colfreeze.js` juga cek pemutaran di `<video>` (frame 0,5 vs 3 dtk beda).
  Kolase lama yang sudah membeku harus dibuat ulang (Ubah kolase → Simpan).
  **Diagnosis otomatis kolase** (v59): `colRender` mengukur tiap kotak video bergerak (`colSig` 8×8 tiap 10 frame → `gerak` n/m) dan memutar file hasil
  di `<video>` (`colPlayCheck`: 0,3 dtk vs 70% durasi → 'bergerak'/'DIAM'/galat); hasil `file._diag` (encoder, jalur decoder/pemutar/cari-frame, codec,
  ukuran) dicatat `console.error('kolase: diagnosis …')`; bila ada yang diam muncul modal **Kolase mungkin diam** (`colDiagShow`) untuk difoto. Uji: `test/colstill.js`.
  **Perbaikan isi diagnosis** (12 Des 2026): jalur **pemutar** dulu selalu melaporkan `codec:"-"` dan `ukuran:"0x0"` karena `o.v` sudah
  dilepas (`removeAttribute('src')`) sebelum `dg` disusun. Sekarang ukuran dibaca dulu ke `o.vw`/`o.vh` sebelum dilepas, dan jalur
  pemutar ditandai `codec: '- (lewat pemutar)'`. Ini penting: jalur pemutar justru yang dipakai HEVC iPhone, jadi tabelnya harus berisi.
  **Pratinjau kolase di layar preview** (permintaan pengguna): selama panel Kolase terbuka (desktop/web, bukan HP) kanvas `#colPv` + label "Pratinjau kolase"
  menutupi `#cv` dan memutar video tiap kotak berulang dari titik mulainya selama durasi (`colPvStart`/`colPvStop`, `COLPV.sync` saat isi kotak berubah);
  hilang saat Pasang/tutup/pindah menu. Uji: `test/colpanel.js` (cek kanvas bergerak).
  **PENYEBAB KOLASE DIAM DITEMUKAN** (v59, foto modal diagnosis pengguna): sumber **HEVC 10-bit iPhone** (`hvc1.2.4.L120.b0`, 1920×1080) lewat jalur  **decoder** → frame keluar tetapi gambarnya tidak pernah berganti (gerak 0/25), sementara `<video>` (pratinjau) memutarnya normal. Perbaikan (v60):
  `decodeSupported` mengembalikan `null` untuk `hvc1/hev1` di laptop/web (bukan HP/APK) → kolase & export membaca HEVC lewat pemutar `<video>`;
  plus uji 1 dtk pertama di `colRender`: gambar decoder tidak berganti → pindah ke pemutar (`colVid`). `vidOk` tidak mengonversi HEVC itu karena
  Windows punya dekoder HEVC perangkat keras (video bisa diputar).
- **Video diam di tablet APK (15 Des 2026, rekaman pengguna, video iPhone):** tiap klip tampil 1 gambar diam sepanjang potongannya, timeline tetap jalan — bug
  dekoder yang sama seperti laptop (frame decoder tidak berganti), kini di Android; pratinjau ringan (proxy) & pemutaran dibuat dari frame itu. `decFrozen(c)`
  (di `decodeSupported`, sekali per file, `DEC_FROZEN`): dekode ±1,6 dtk mulai 25% durasi, sidik 12×12 tiap 6 frame; beda rata-rata < 1,5 → `null` = baca
  lewat pemutar `<video>`. Diuji untuk SEMUA video di tablet/HP (`MOBDEV || NATIVE`), di laptop hanya HEVC. Video tripod yang benar-benar diam ikut lewat
  pemutar (lebih lambat, tetap benar). Hasil tercatat `dlog('uji dekoder …')` (Tes perangkat). Uji: `test/decfrozen.js` (`test/diam.mp4`), `test/tabplay.js`.
- **Hasil terlalu terang dari video HDR iPhone di tablet (16 Des 2026, foto + file pengguna):** file iPhone = HEVC Main10, **HLG** (arib-std-b67), BT.2020,
  Dolby Vision 8.4, rotasi −90. Chrome desktop men-tone-map HLG dengan benar saat `drawImage` (uji `test/hlgprobe.js` + `test/hlg.webm`: 0% piksel terpotong),
  tetapi WebView Android MEMOTONG bagian terang (cocok persis dengan simulasi "HLG linear, putih acuan 203 nit, clip"). Koreksi kurva sesudahnya tidak
  bisa (detail terang sudah hilang). Perbaikan: **APK mengubah video HDR ke SDR saat impor** — `MediaImportPlugin.isHdr` (MediaExtractor
  `KEY_COLOR_TRANSFER` HLG/ST2084 atau `video/dolby-vision`) → `toSdr` = **Media3 Transformer 1.4.1** (`HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL`, H.264,
  audio apa adanya, API ≥ 29), event progress `phase:'hdr'` ("Menyesuaikan warna video HDR i dari n"), hasil `{hdr:'sdr'}` / `{hdrErr}` (gagal = file asli).
  Dependensi ditambah lewat `sed` di `apk.yml` (`media3-transformer/effect/common`, `annotation-experimental`); kelas plugin `@OptIn(UnstableApi)`.
  **Impor panel Media di APK kini lewat `nativePick`** (`binImport` → `importAll` → `binAdd`), dulu `<input>` WebView (tidak lewat konversi).
  Video yang SUDAH diimpor sebelum versi ini tetap HDR — harus diimpor ulang.
  **Laptop juga kena** (pengguna: "hasil render di laptop cerah banget"; Chrome headless Linux benar, Electron Windows tidak): `mp4Demux` kini mengembalikan
  `hdr` ('hlg' dari `colr` nclx/nclc transfer 18, 'pq' = 16, 'dv' = dvcC/dvvC); `fixVids` di aplikasi laptop mengubah file HDR lewat `toH264(src, prog, {hdr:true})`
  WALAU `vidOk` bisa membacanya. **Pilihan B (17 Des 2026, dipilih pengguna dari `pilihan_warna.jpg`, video iPhone 15 HLG+DV8.4):** `main.js` `HDR_B` =
  `zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv` (warna benar, tanpa bagian terbakar); bila ffmpeg
  gagal (mis. tanpa zscale) → `HDR_A` cara lama `scale=…bt2020→bt709,eq=saturation=1.15` (pucat) + catatan di `vortex-log.txt`. Uji asap CI mencetak `FFMPEG zscale … tonemap …`. Uji: `test/hdrdet.js`, `test/hdrlaptop.js` (tiruan vortexNative), file uji `test/iphone_hlg.mp4`
  TIDAK disimpan di repo (milik pengguna). Tablet (Media3) tetap tone mapping OpenGL.
  **Impor tidak lagi menunggu konversi HDR** (17 Des 2026, keluhan pengguna "tiap impor menunggu, bagaimana kalau 100 footage"; meniru CapCut): HDR yang
  gambarnya BISA dibaca (`vidOk`, Windows punya dekoder HEVC) langsung masuk Media/timeline, lalu `hdrQueue(f)` mengubah warnanya di latar (2 sekaligus,
  `HDR_RUN`, ffmpeg berprioritas rendah di `main.js`), label "Warna HDR n%" (`.bit .hq`) di kartu. Selesai → `hdrSwap`: file diganti di MEDIA (key baru) & semua
  klip yang memakainya (`c.file/url`, pemutar dilepas, thumbnail timeline dibuat ulang, autosave); `HDR_DONE` (kunci asli → hasil) mencegah impor ulang dikonversi
  lagi. Export (`startFastExport`, `startExport`) menunggu `hdrWait`. Video yang TIDAK bisa dibaca tetap diubah dulu (memblokir) seperti dulu. LUT 3D pengganti
  zscale sudah dicoba: hampir tidak lebih cepat (hambatan di decode) dan warna meleset → tidak dipakai. Uji: `test/hdrbg.js` (`window.__vidOkTest` = tiruan dekoder HEVC).
  **Lanjutan (17 Des 2026, rujukan FreeCut/Shotcut, disetujui pengguna):** (1) pengguna didahulukan — `hdrBusy()` (Play / `scrub`, bukan saat export) membuat
  `hdrPump` tidak memulai video baru (cek ulang tiap 0,7 dtk; yang sedang jalan tetap, prioritas rendah). (2) proyek dibuka lagi → `hdrScan()` (1,5 dtk sesudah
  `prepHide` di `openProject`) memeriksa klip video yang masih HDR dan memasukkannya ke antrean; file dari proyek tersimpan tidak punya lokasi disk, jadi
  `vortexNative.tmpFile(blob, name)` (preload → IPC `tmpOpen/tmpAppend/tmpClose` per 16 MB) menyalinnya ke folder `vortex-h264`, lalu `toH264(…, {rmSrc:true})`
  menghapus salinan itu sesudah selesai. Hasil disimpan lewat autosave (`storedOk = false`). Uji: `test/hdrbg2.js`.
- **Video HEVC iPhone** (11 Des 2026, kolase foto+video diam, hanya suara): Chromium tanpa dekoder HEVC perangkat keras membaca suaranya saja.
  `vidOk(f)` (codec hvc1/hev1 + `VideoDecoder.isConfigSupported` + cek `<video>.videoWidth`) dan `fixVids(list)` dipanggil di semua jalur impor
  (`#inClips`, drop, `#inBin`, `#inSwap` Ganti, `#inCol` Kolase). Di **aplikasi laptop** `window.vortexNative.toH264(path, onProg)` (preload
  `vortex-desktop/preload.js`, `webUtils.getPathForFile`) → `ipcMain 'toH264'` menjalankan **ffmpeg-static** (libx264 veryfast crf 18 + AAC, folder temp
  `vortex-h264`, dilayani `app://vortex/__tmp/…`) → File H.264 baru. Di browser biasa: toast 9 dtk berisi petunjuk (Kamera › Format › Paling Kompatibel).
  Uji asap CI juga mengecek `vortexNative` + ffmpeg ada. Uji: `test/colfoto.js [video] [nat|fb]` (`test/hevc.mov`, `nat` = tiruan vortexNative).
- **Suara asli klip** (ketuk klip → **Suara asli**, `clipSound`, `c.snd = {key, vol}`): suara video dipakai di semua potongannya,
  musik turun ke 40% selama klip lalu naik halus, suara fade in 0,2 / out 1,2 dtk (entri di `colVos`). Label klip "🔊 SUARA".
  Tombol **Suara** membuka panel **Suara klip** (`csndUI`, `clipSndSet`): sakelar suara asli, slider **Suara video** 0–200% (`snd.vol`)
  dan **Musik** 0–100% selama klip (`snd.duck`, default 40%), tombol Putar bagian ini dan Kembali ke awal. Berlaku untuk semua potongan video itu.
- **Logo baris kanan atas** (panel Logo / tombol Sampul, 11 Des 2026): tiap logo punya **Ganti** (`data-row-rep` → `#inRowRep` → `addRowLogo`, logo baru
  menempati posisi logo lama di `S.rowOrder`) dan **Hapus** (juga logo bawaan; dikeluarkan dari `S.rowOrder`). Tombol **Kembalikan logo bawaan yang dihapus**
  (`rowDef`). Logo Provinsi (kalsel) saat identitas kiri aktif ditandai "dipakai di kiri" tanpa tombol. Uji: `test/rowlogo.js` (`hp` untuk HP).
- Lower third huruf **Aa** (`niceCase`): kata yang diketik huruf besar semua tetap kapital (TPPKK, DPRD), plus daftar singkatan `NC_ACR`;
  nama/jabatan selalu dihitung ulang dari teks asli (`l.raw`) di `refreshLTS`.
- **Geser item timeline di HP harus pilih dulu**: caption / lower third / kutipan yang belum dipilih tidak menangkap sentuhan
  (`touch-action:pan-x`, pointerdown keluar lebih awal kalau `pointerType !== 'mouse'` dan bukan `selItem`), jadi sapuan jari
  menggulir timeline. Ketuk sekali → terpilih (garis putih, `touch-action:none`) → baru bisa digeser/ditarik ujungnya. Mouse tetap langsung.
- Timeline teks dua jalur (`.to` 50 px / HP 44 px): atas = judul & lower third, bawah = caption (`.mk.cap{top:…}`); trek musik `.ta` di bawahnya.
- Klip: Ganti footage (durasi slot tetap) dan Geser (memilih bagian footage panjang, `openTrim`).
- **Transform klip (Skala & Posisi, seperti CapCut)** (`c.tf = {s, x, y}`, x/y px kanvas 1080×1920, `drawSource(..., tf)`): desktop = kartu **Transform**
  di panel Properti saat klip dipilih (`tfUI`: slider + angka Skala 10–300%, Posisi X/Y, tombol atur ulang); seret gambar di pratinjau saat klip terpilih
  menggeser posisi (`clipMove`, menempel di tengah ±12 px). HP/jendela sempit: tombol **Posisi** di bar klip → panel `ctf`. Skala < 100% = tepi hitam.
  Disimpan di proyek (`CK`, `tf`). Uji: `test/ctf.js`, `test/ctf2.js`.
  **Tampilan gaya CapCut** (12 Des 2026, permintaan pengguna dengan contoh tangkapan layar CapCut): `tfUI` disusun ulang —
  baris **Skala** (slider + angka %), sakelar **Skala seragam (X = Y)** gaya CapCut (checkbox `[data-tflock]`, sakelar biru),
  **Posisi** X & Y sebaris (`.tfxy`), **Putar** (slider + derajat), lalu **Skala X / Y** terpisah untuk pemakaian lanjutan.
  Logika lama dipertahankan: seragam aktif (`c.tfLock !== false`) → mengubah X ikut mengubah Y. Uji: `test/tfcapcut.js`.
  **DISETEL PERSIS SEPERTI CONTOH (12 Des 2026, pengguna: "harus sama persis seperti ini, jangan ada thumbnail"):** susunan
  final = label KIRI + kendali KANAN (`.tfr2`/`.tlb`/`.tfctl`), bahasa **Inggris**: Scale (slider `.tfrange` + kotak angka
  berpanah), Uniform scale (sakelar `.tfsw2`), Position (kotak `X` & `Y`), Rotate (kotak derajat + tombol `[data-tfrot]` putar 90°).
  Kotak angka `.tfn`/`input.tfnum` berisi label, angka, satuan, dan panah ▲▼ (`[data-tfstep]` = +1/−1). **Slider Rotate dan baris
  Skala X/Y terpisah DIHAPUS** — jangan dikembalikan. Thumbnail klip di panel Properti (`#inspB .insp-c .th`) juga dihapus.
  **Penyempurnaan 12 Des 2026 (contoh CapCut kedua dari pengguna):** baris **Scale** kini dua tingkat — label di ATAS
  (`.tfscale`), lalu `.tfsrow` berisi slider garis tipis selebar baris + kotak `%` (`.tfbadge`) + kotak panah terpisah
  (`.tfbadges`). Bagian kiri slider putih memakai variabel `--p` (diisi `tfSync`). **Tombol Rotate kini KNOB yang DISERET
  melingkar** (`.tfrot` + `.tfrk` cincin putus-putus + `.tfdot` titik penanda), bukan tombol klik 90°: sudut jari = sudut
  video (searah jarum jam = positif, sesuai `bctx.rotate(rot)`), nilai `c.tf.r` kini 1 desimal (bukan bulat).
  **JEBAKAN CSS yang menimpa:** `input[type=range]{height:28px}` (baris ~568) dan `.tfn input,.tfxy input` (baris ~320)
  mengalahkan aturan baru — slider jadi kotak tebal dan kotak angka bergaris ganda. Aturan baru WAJIB memakai
  `.tfx .tfrange` / `.tfx input.tfnum` agar menang. Panah % di `.tfbadges` tidak tertangkap handler lama karena handler
  mencari `input` di dalam `.tfn` saja → error "Cannot read properties of null". Handler kini mencari wadah `.tfn` atau
  `.tfsrow`, memakai `[data-tfrow]`. Uji: `test/tfrot.js`.
- **Modal Footage selingan** (12 Des 2026, keluhan "kotak kecil dan thumbnail tidak tampil"): `openModal(html, wide)` punya
  varian lebar `.box.wide` (760 px) — sebelumnya `.box` dikunci 440 px sehingga kartu hanya 111×70 px. Kartu `.selpk` kini
  `minmax(168px,1fr)` (≈151×94 px), thumbnail `background-size:cover`, dan durasi/foto jadi label `em` di pojok gambar.
  **PENTING:** thumbnail di `MEDIA` dibuat **belakang layar** (`binThumb`/`binPump`); kalau modal dibuka sebelum thumbnail
  siap, modal tidak pernah digambar ulang dan kartunya tetap hitam selamanya. Karena itu `selPick` menggambar ulang tiap
  0,7 dtk (maks 20 detik) sampai semua thumbnail siap, dengan placeholder `.selpk span.wait` (animasi kilau).
  Uji: `test/selpk.js`.
- **Durasi potongan per ketukan** (ketuk klip → **Durasi**, `cdurUI`/`cdurStep`, `c.beats`): panjang satu potongan diatur ±1 ketukan
  musik (tanpa musik ±0,5 dtk), tetap berhenti tepat di ketukan (`buildTimeline`: `bAt(lb(t) + c.beats)`); **Kembali otomatis** menghapus `c.beats`.
  Potongan dari video panjang dipisah dulu (`splitClip`). Dibatasi panjang footage.
- **Transisi "Geser galeri"** (`galeri`, `mixGaleri`, ditiru dari transisi CapCut kiriman pengguna, diukur per frame): gambar mengecil ±66% +
  **perspektif 3D** (sisi kanan menjauh: garis atas turun, garis bawah naik ke kanan; irisan vertikal `GAL_M`, kuat 0,33 — bukan skew), ubin A/B papan catur dengan **celah putih 18 px** (`GAL_G`), **baris tengah geser ke kanan, baris atas/bawah ke kiri**
  sejauh 3 ubin, blur gerak 16 sampel, lalu membesar di B. Durasi bawaan 1,5 dtk; slider transisi kini 0,2–2 dtk (`trAt` clamp 2).
  **Cara meniru transisi CapCut:** pengguna memasang transisi di antara `dev/editor-kegiatan/test/transisi/Klip-A.mp4` & `Klip-B.mp4`
  (grid, sudut berwarna, kotak-kotak, nomor frame; dibuat `klip.py`), export, kirim → pecah per frame → tiru → `test/galeri.js` export
  dengan klip sama → video berdampingan CapCut | Vortex → setujui → rilis.
- **Transisi "Usap layar"** (`usap`, `mixUsap`, ditiru dari CapCut, posisi kartu diukur per frame): kartu bersudut bulat 75,6% di latar
  `#e0e0e0` + bayangan, carousel: A keluar kiri, B masuk kanan (jarak 195 px, geser 30–77%, `io`), lalu membesar. **Tanpa tangan/jari**
  (pengguna menolak tangan ilustrasi). Durasi bawaan 1,5 dtk. Uji: `test/usap.js`.
- **Transisi "Sapu jeda"** (`sapu`, `mixSapu`, tiruan CapCut): B menyapu kiri→kanan bertepi tegas + garis putih ±5,5 px di tepinya, di atas A yang diam; cepat, nyaris berhenti
  di tengah, lalu melaju keluar. Posisi tepi = tabel `SAPU_X` hasil ukur per frame (51 titik, 1,67 dtk; hasil ekspor selisih ≤3 px). Uji: `test/sapu.js`.
- **Transisi "Kilau warna"** (`kilau`, `mixKilau`, tiruan CapCut 11 Des 2026, disetujui pengguna): lapisan cahaya warna-warni digabung mode **screen**
  (cyan → ungu → merah-jingga → kuning hampir putih → B memudar dari merah muda). Lapisan diukur per frame dari `test/transisi/capcut-kilau-warna.mp4`
  (model screen, selisih 0,7%) dan disimpan sebagai kisi 9×16 RGB × 44 frame (`KILAU_G`, base64; skrip `test/transisi/kilau_fit.py`), A→B di frame 26
  (`KILAU_CUT`). Durasi bawaan 1,5 dtk. Uji: `test/kilau.js`.
- **Menu Transisi** sekarang: Tanpa transisi, Larut, Fade hitam, Kilat putih, Zoom masuk, Geser galeri, Usap layar, Sapu jeda, Kilau warna. **Dihapus atas permintaan
  pengguna:** Light leak, Dorong kiri, Dorong atas, Silau 2, Geser buram, Belah vertikal. Proyek lama: tipe lama (`TR_OLD`) diputar sebagai Larut,
  light leak tidak dipasang lagi. `MALAS_TR = ['dissolve','zoom','fade']`. Kode gambarnya masih ada di `mixTrans` (tidak terjangkau).
- Caption:
  - Durasi otomatis (`readDur`: 0,6 + karakter / `S.capCps`, pilihan Normal 18 / Cepat 22 / Sangat cepat 27), maksimal 4 baris,
    dipecah per frasa. Durasi satu caption bisa manual (`c.dMan`): tarik ujung kanan kotak di timeline atau slider di Edit caption.
  - Tab Font dan Gaya. **Pilihan font di desktop** (14 Des 2026, keluhan "nama font bertabrakan"): `.cfont` 5 kolom di panel kiri sempit → nama font
    saling menimpa. Kini nama di `<span>` (nowrap + ellipsis) dan `body.dsk .cfont` = `auto-fill minmax(62px,1fr)` (3 + 2 tombol, nama utuh 10,5 px). Uji: `test/capfont.js`.
  - **Caption TIDAK dipotong otomatis lagi** (17 Des 2026, permintaan pengguna "caption tidak terpotong otomatis dan dimuat sepanjangnya"): `capChunks` langsung
    mengembalikan seluruh teks (pemecahan lama hanya bila `S.capSplit`), jadi tambah/ubah/ganti font tidak lagi membuat caption lanjutan. `capFit`: ≤ 4 baris
    36→30 px seperti dulu; lebih panjang boleh 5–6 baris di 30 px, lalu mengecil sampai 24 px; durasi tetap otomatis dari panjang teks (`readDur`). Uji: `test/capfull.js`.
  - **Tambah caption tidak lagi melompat ke awal video** (14 Des 2026, keluhan pengguna): `capSlot` dulu, bila sesudah playhead tidak ada ruang, menaruh
    caption di celah kosong PERTAMA dari awal video, dan playhead (`T = c.t + 1`) + timeline ikut melompat ke sana. Kini diambil celah kosong yang PALING
    DEKAT dengan playhead (boleh sebelum playhead). Uji: `test/capnear.js` (playhead 62 dtk, sesudahnya penuh → caption di 50 dtk, dulu 6,7 dtk).
  - **Caption tidak tampil bersamaan dengan lower third** (`capAvoidLT`, dipanggil di akhir `refreshLTS`, dilewati selama lower third
    diseret): caption yang mulai saat lower third tampil (atau >50% tertutup) digeser ke akhir lower third + 0,15 dtk, caption sesudahnya
    ikut terdorong, urutan tetap, tidak dipindah bila melewati akhir video. Caption yang **diseret pengguna** diberi `c.tMan = 1` dan tidak
    disentuh lagi. Proyek lama ikut dirapikan saat dibuka. Uji: `test/capLt.js`.
- **Layar penuh pratinjau:** desktop punya bar kontrol seperti CapCut (`#fsCtl`: putar/jeda, timecode `tcF` jj:mm:dd:ff 30 fps, seek `#fsSeek`, keluar `#fsQuit`;
  tombol X lama disembunyikan). Semua kontrol (desktop & HP) hilang sendiri 2,5 dtk tanpa gerakan mouse/sentuhan (`fsWake`, `.fsidle`, kursor ikut hilang),
  muncul lagi saat mouse bergerak/layar disentuh (ketukan yang membangunkan tidak ikut men-toggle `fshide` di HP). Uji: `test/fsctl.js`.
- Footer media sosial:
  - Gaya baris tipis (default) atau satu kapsul.
  - Posisi Standar atau Aman Reels/TikTok (`S.ftPos`, naik 80 px).
- Export 1080P, 720P, dan **Aman WhatsApp** (`S.res === 'wa'`):
  - 720P dengan bitrate 4 Mbps.
  - Footer dibuat SemiBold, diberi pita latar lebih pekat dan tepi huruf gelap tipis.
  - Layout footer tidak berubah.
- Urutan klip default mengikuti urutan dipilih (`S.order = 'pick'`).

## Template judul: sudah disetujui, jangan diubah tanpa diminta

Menu **Template** punya tab **Judul** dan **Tema warna**. Tab Judul dibagi dua bagian:

| Bagian | Nama | `opStyle` | Isi |
|---|---|---|---|
| Judul panjang | Aksi Besar | `pjAnt` | Antonio: subjek SemiBold emas, kegiatan Bold besar, penutup Light |
| Judul panjang | Oswald | `pjOsw` | kegiatan Oswald Bold, subjek dan penutup Montserrat |
| Judul panjang | Bebas | `pjBeb` | kegiatan Bebas Neue, subjek dan penutup Montserrat |
| Judul panjang | Editorial Kiri | `pjEdk` | garis emas pendek, kicker emas, subjek Light + kata kerja Bold sebaris, objek/ekor Antonio Bold besar, kata terakhir emas; rata kiri |
| Judul panjang | Pesan Besar | `pjPsn` | subjek + kata kerja Oswald Medium kecil, objek Bebas besar putih, ekor Bebas besar emas; tengah |
| Judul panjang | Ritme Tipis-Tebal | `pjRtm` | Antonio per frasa bergantian Bold/Thin (subjek, kata kerja, objek, ekor emas); rata kiri |
| Judul berpita | Pita Miring | `pjPtMir` | label biru miring + //, subjek, JUDUL putih metalik, pita cyan miring (teks biru tua), penutup + kata akhir biru muda, garis cahaya; blok diputar −3° |
| Judul berpita | Kapsul Tengah | `pjPtKap` | kapsul putih bergaris kiri-kanan, subjek tipis, JUDUL metalik, pita biru membulat menyala, penutup bergaris kiri-kanan |
| Judul berpita | Pita Bertumpuk | `pjPtTum` | label biru, subjek di pita putih, JUDUL metalik 3D biru, pita biru muda (bukan kuning), garis cahaya; diputar −4° |
| Judul berpita | Garis Kiri | `pjPtGar` | garis biru tegak di kiri, rata kiri, JUDUL metalik, pita biru miring, garis cahaya |
| Judul pendek | Dua Warna | `pdDuo` | dua baris Antonio Bold, baris kedua emas |
| Judul pendek | Tipis + Tebal | `pdTT` | kata pertama Antonio Light, sisanya Bold |

**Judul berpita DIHAPUS (15 Des 2026, permintaan pengguna):** 4 template Pita Miring/Kapsul Tengah/Pita Bertumpuk/Garis Kiri dikeluarkan dari `TSTYLES` (menu kini
hanya Judul panjang 6 + Judul pendek 2). `dropPita()` memindah proyek lama ber-`pjPt*` ke `pjAnt` (saat boot, `openProject`, impor). Fungsi gambarnya (`jtPita`,
`OP_STYLES.pjPt*`) masih ada tetapi tidak terjangkau. Uji: `test/pitagone.js`. Uraian di bawah hanya sejarah.
**Judul berpita** (11 Des 2026, ditiru dari contoh desain pengguna — **pengecualian disetujui** dari aturan "tanpa tulisan di pita"; tanpa grafis tepi
layar & **tanpa kuning**): `jtPita(x, t, out, kind)` + `ptSplit()` (Atas · Subjek · Judul · pita = Bawah judul s.d. kata sambung pertama · penutup =
sisanya + label/tanggal bila ditulis). Judul satu kalimat (terpecah di koma ke op2/op3): Atas = kata sebelum kata kerja di op2, Judul = 2 kata pertama op3.
Huruf Roboto Condensed ExtraBold/SemiBold Italic (`BD Cond`, `PT Cond6`). Fitur Blok tidak dipakai di template ini. Uji: `test/pita.js` (video `test/asn.mp4`).
**Tahun di akhir judul tidak lagi dijadikan label "Tahun 2026"** (aturan "bare year" di `parseTitle` dihapus; pengguna menolak tulisan tambahan).

**Fungsi terkait:** `jtPhr` + `jtLong2` (tiga template baru: frasa dipecah di koma / kata sambung), `jtStyled`, `jtSplitLong`, `jtRender`, `jtLong`, `jtShort`, `jtBalance`, dan `OP_STYLES`.

**Aturan dari pengguna**
- Judul selalu **kapital**.
- Font ramping tapi besar, dengan referensi gaya seperti League Gothic/Antonio.
- **Ukuran huruf harus proporsional.** Semua tingkat dikecilkan bersama dengan satu faktor.
- **Urutan tampil wajib mengikuti urutan judul yang ditulis.** Jangan memindah baris kedua ke bawah judul.
- **Tidak boleh ada tulisan di dalam blok/pita sebagai desain bawaan.**
- Fitur Blok (Edit judul → Blok) tetap harus berfungsi. Kata yang diblok diberi kotak emas.
- Ukuran tiap bagian bisa diatur dengan mengetuk kotak bagian di Edit judul → Text (`S.jtSz`, 60–160%).
- **Letak judul** (Edit judul → Text): `S.opAlign` `left` / `center`; kosong = otomatis (template panjang tengah, pendek kiri). Semua template membaca `opTitleAlign()`.

**Judul dari gambar** (Edit judul → tab **Gambar**, `opImgUI`/`opImgSet`/`drawOpImg`): PNG transparan (mis. buatan AI) disimpan di
files store (`S.opImgKey`, `S.opImgOn`, ukuran `S.opImgSc` 40–150%). Tampilan disetujui: **B · Bayangan Lembut** (gradien radial gelap
di belakang, footage tetap tajam, drop shadow, masuk membesar halus). Header & footer disembunyikan selama judul gambar (`brandA`).
Posisi digeser di pratinjau (berbagi `S.opOx/opOy` + `OPBOX`).
**Bayangan latar kini pilihan** (14 Des 2026, pengguna: noda hitam besar di belakang banner berbingkai "tidak bagus", setuju dihapus): lingkaran gelap
di belakang judul gambar dikendalikan `S.opImgSh` 0–100% (slider **Bayangan latar** `[data-opimgsh]` di tab Gambar), **bawaan 0** — juga untuk proyek lama.
Bila dinyalakan, jari-jarinya 0,62× (dulu 0,82×) sisi terpanjang judul. Bayangan tipis menempel di tepi gambar (blur 18, turun 6 px) selalu ada.
Uji: `test/opimgsh.js` (proyek 16:9 + `test/judulbanner.png`).
**Hapus background** (tab Gambar, `opBgCut`/`opBgApply`/`opBgRefresh`, `S.opBg = {on, tol, all}`): untuk JPG berlatar polos, offline.
Warna latar = warna terbanyak di tepi; mode **Dari tepi** (flood fill, isi huruf aman) atau **Semua warna serupa**; slider Kekuatan 4–60
(default 18); tepi dihaluskan + sisa warna latar dibuang. JPG otomatis `on`. File asli tetap disimpan (`OPIMG_SRC`), hasil = `OPIMG` (kanvas, tanpa encode PNG; `.src` = pratinjau kecil). Cepat: piksel + jarak warna di-cache per gambar (`OPBG_C`, maks 1200 px), tombol Area langsung menyala lalu proses. Uji: `test/opbg.js`, `test/opbg2.js` (HP, CPU 6× lebih lambat: Area ±0,1 dtk).

**Template lama sudah dibuang:** Editorial, Kondensed, dan Pita Berita. Proyek lama otomatis beralih
ke `pjAnt` lewat `S.jtMig`.

**Yang ditolak pengguna:** desain dengan teks di dalam pita/kotak, serta desain bertitik dan berpita
besar. Font huruf sambung dan serif tidak dipilih.

**Font judul** (lisensi OFL ada di `assets/fonts/`): `antonio.ttf`, `oswald.ttf`, `bebas.ttf`.

## Dua mode editor: Malas dan Santai

> **12 Des 2026: Editor Malas dan Editor Manual DIHAPUS atas permintaan pengguna ("kita fokus di editor ini saja").** `isMalas()` / `isManual()` kini selalu
> `false`, `enterMode` selalu `santai`, beranda hanya punya kartu **Proyek baru** (`data-h="santai"`, `.cards.mc.one`), `#modeTag` disembunyikan. Proyek
> lama bermode malas/manual dibuka sebagai editor biasa. Kode Malas/Manual di bawah masih ada tetapi tidak terjangkau; uraian di bawah hanya sejarah.
> Uji: `test/onemode.js`. (`test/manual.js` & uji Malas lama tidak berlaku lagi.)

Dashboard (`showHome`) menampilkan dua kartu mode, bukan lagi satu tombol "Video baru".
Pilihan disimpan di `S.mode`, jadi proyek yang dibuka lagi memakai modenya sendiri.

**Editor Malas** (`S.mode === 'malas'`): pengguna memasukkan video, mengubah judul, menambah
caption, dan menambah lower third. Menu bawah berganti menjadi tiga tombol (`#mtools`: Judul /
Caption / Lower Third). Di HP dan mode Malas, kontrol timeline ada di rail kiri (`.tl-rail`), bukan panel `.side` yang disembunyikan: baris pertama dua tombol besar sejajar — **Bisukan audio** dan **Sampul** (membuka panel Logo) — lalu di bawah Sampul dua tombol kecil bertumpuk, **Audio** (pustaka musik) dan **Teks** (Edit judul). Lebar rail 108px dan `.scroller` mulai di 108px. Alat lain diblokir
lewat `openTool` → `malasTool`, dengan toast "Editor Malas mengatur bagian ini otomatis".

- `autoMalas()` mengembalikan seluruh keputusan editing ke preset resmi: `HD_DEF`,
  `cut 2.5`, ketukan musik aktif, `order: 'time'`, efek warna cerah, header/footer/penutup
  menyala. Caption buatan pengguna **tidak** dihapus.
- `malasFitClip(c)` menentukan jumlah potongan dari panjang klip. Dipanggil saat durasi klip
  terbaca, saat mode masuk, setelah klip dihapus, dan setelah urutan digeser.
- `malasTransisi()` (dipanggil di akhir `buildTimeline`) hanya memasang transisi pada
  sambungan yang jatuh di awal birama musik, dengan jarak minimal `MALAS_TR_GAP` (12 detik);
  tanpa musik tiap potongan keempat. Ini supaya hasilnya tidak berisik.
- Klip **bisa** diketuk (Ganti / Geser / Hapus), digeser urutannya dengan tekan lama, dan
  diketuk dua kali untuk membuka **Pilih bagian footage**. Jangan menambahkan lagi aturan
  `pointer-events:none` pada `.seg` di mode ini — itu pernah membuat klip tidak responsif.
- Istilah fitur memakai nama standar aplikasi: **lower third**, bukan "narasumber".
- Label `Malas` di bar atas (`#modeTag`) memindahkan proyek ke Editor Santai setelah konfirmasi.

**Editor Santai** (`S.mode === 'santai'`, default untuk proyek lama): editor penuh seperti
sebelumnya, tanpa perubahan perilaku. Yang dijaga: `body.malas` hanya ditambahkan pada mode
Malas, dan `showCtx('clip')`, geser-urut klip, serta `startReorder` menolak hanya ketika
mode Malas aktif.

**Editor Manual** (`S.mode === 'manual'`, kartu ke-3 di dashboard): untuk video yang sudah jadi. Memakai tampilan terbatas Malas
(`isMalas()` true juga untuk manual; cek khusus lewat `isManual()`, `body.manual`, label `#modeTag` "Manual"). Di `malasFitClip`: satu klip = video utuh
(`pieces 1`, `len = dur - inp`, `inp 0`), suara asli otomatis lewat `manualSnd` (antre satu per satu, `voPrepare` → `c.snd`). Tanpa musik (`music = null`),
`beatOn false`, tanpa transisi (`malasTransisi`), tanpa efek warna, tanpa penutup (`ouOn false`); tetap: logo header, footer medsos, judul pembuka.
Tombol Kolase disembunyikan. Uji: `test/manual.js` (HP).

**Proyek baru (semua mode):** editor terbuka **kosong** — tidak ada pemilih video otomatis (dulu `setTimeout(pickClips)`), musik `null`
(`freshProject`), video ditambah lewat tombol +. Bawaan yang tetap: header/footer, judul pembuka, penutup (kecuali Manual). Malas tanpa musik =
transisi tiap potongan ke-4 sampai musik dipilih. `#home` diberi kelas `on` sejak HTML (dilepas bila `?home=0`) supaya editor tidak terlihat sekejap
saat aplikasi dibuka. Uji: `test/fresh.js` (HP).

**Aturan saat mengubah editor:** jangan pernah mematikan fitur untuk semua mode. Setiap
pemblokiran harus lewat `isMalas()` supaya Editor Santai tetap utuh.

## Hal yang sengaja dihapus atau ditunda

- **Mode "perbesar header/footer untuk WA" dihapus atas permintaan pengguna.** Yang tersisa hanya
  pilihan export Aman WhatsApp.
- **Template caption ditunda** karena pengguna belum suka desainnya. Patch-nya ada di
  `dev/editor-kegiatan/caption-templates-wip.patch`. Jangan diterapkan tanpa diminta.
- Menu Edit dihapus. Saat item di timeline diketuk, muncul bar aksi (`showCtx`): Kembali / Ganti /
  Geser / Hapus untuk klip, atau Ubah / Hapus untuk teks.

## Build dan rilis APK

- Workflow: `.github/workflows/apk.yml`.
  1. `npx cap add android`.
  2. Salin `apk/res` dan `apk/native/*.java`.
  3. Ubah manifest dengan `sed`.
  4. `assembleRelease`.
  5. Tanda tangani dengan **zipalign + apksigner** (v1/v2/v3). Jangan pakai `npx cap build`, karena
     hasilnya "Aplikasi tidak terinstal".
- `versionCode` diambil dari `run_number`. Nama file wajib menyertakan perangkat + versi (sejak 16 Des 2026, permintaan pengguna): release APK berisi
  **`Vortex-HP-v1.0.0.<N>.apk`** dan **`Vortex-Tablet-v1.0.0.<N>.apk`** (isi sama persis), installer laptop **`Vortex-PC-Setup-v1.0.0.<N>.exe`**.
- **Tanda tangan:** sejak **v1.0.0.55** (5 Desember 2026) APK ditandatangani **kunci permanen** dari secret
  `APK_KEYSTORE_B64` + `APK_KEYSTORE_PASSWORD` (log build: `SIGNED: tetap`; sertifikat `CN=Vortex, O=Studio Rilis
  Disbunnak Kalsel`, SHA-256 `DC:45:41:7C:…:4D:D3`). Mulai versi itu APK baru bisa dipasang menimpa yang lama.
  **Jangan ganti kunci ini**, karena semua pengguna harus menghapus aplikasi lagi. Salinan kunci dipegang
  pengguna (`Vortex-kunci-*.txt`). Dengan kunci tetap, APK juga diunggah ke situs `editor-kegiatan/download/`.
- **Notifikasi WhatsApp (CallMeBot):** setelah release sukses, workflow mengirim pesan teks + tautan unduh jika Secrets
  `WA_CALLMEBOT_PHONE` (62… tanpa +) dan `WA_CALLMEBOT_APIKEY` diisi. Daftar di callmebot.com: kirim ke +34 684 72 95 67
  pesan `I allow callmebot to send me messages`, lalu salin API key ke Secret repo.
- **Mengambil APK** (di PC Windows; `gh auth login` sebagai **raufashari**):
  1. Setelah push ke `main`: `gh run list --workflow apk.yml -L 1`, lalu `gh run watch <id>` sampai selesai.
  2. Rilis GitHub: tag `apk-v1.0.0.<run_number>`, aset `Vortex-v1.0.0.<N>.apk`.
  3. Unduh ke folder tetap pengguna:
     - PowerShell: `New-Item -ItemType Directory -Force -Path E:\A1STUDIRILIS\APK`
     - `gh release download apk-v1.0.0.<N> -R raufashari/studio-rilis -p "*.apk" -D E:\A1STUDIRILIS\APK`
  4. Beri tahu pengguna **nama file** dan **path penuh**; lampirkan APK di chat jika diminta.
- **BUILD HANYA BILA DIMINTA (16 Des 2026, pengguna: "jangan membuat file kecuali saya bilang buat, karena menghabiskan kuota Actions GitHub"):**
  `apk.yml` dan `vortex-desktop.yml` kini HANYA `workflow_dispatch` (push ke `main` tidak lagi membangun apa pun). Saat pengguna minta APK/exe:
  `gh workflow run apk.yml -R haisyraabdullah-hub/vortex --ref main` (atau `vortex-desktop.yml`), tunggu run selesai, unduh asetnya, kirim. Jangan
  memicu build tanpa diminta, jangan menjalankan ulang build yang gagal tanpa bertanya bila penyebabnya bukan gangguan sementara.
- **Alur wajib setiap selesai satu perubahan** (editor/APK): regresi/sintaks (jika `index.html` berubah) → commit → push `main`. **Sejak 15 Des 2026 (permintaan pengguna: "tidak perlu membuat exe kalau tidak saya minta") installer `.exe` dan APK TIDAK ditunggu/diunduh/dikirim kecuali pengguna memintanya** — CI tetap membuatnya otomatis di release GitHub. Tunjukkan hasil dengan screenshot saja.
- Agent Linux terisolasi sering tidak punya `gh`; jalankan langkah di atas di PC pengguna. Alternatif API: REST `gh api` (GraphQL `gh` kadang diblokir di CI/agent).

## Installer laptop Windows (Vortex)

- Folder **`vortex-desktop/`** (Electron: `main.js`, `package.json`) + workflow **`.github/workflows/vortex-desktop.yml`** (runner Windows).
  Editor-kegiatan disalin ke `vortex-desktop/app/` dan dimuat lewat skema `app://` (localStorage, IndexedDB, OPFS, WebCodecs jalan;
  file media dilayani dengan Range). Uji asap `npx electron . --smoke` (cek `__app`, dashboard, WebCodecs) sebelum `electron-builder`.
- Hasil: release `vortex-desktop-v1.0.0.<N>` berisi `Vortex-Setup-v1.0.0.<N>.exe`, juga diunggah ke `editor-kegiatan/download/laptop/`.
  Installer belum bertanda tangan sertifikat → SmartScreen: "Info selengkapnya" → "Tetap jalankan".
- **Diagnosis layar hitam** (12 Des 2026, keluhan "layar hitam saat diinstal"): skrip penjaga di awal `<body>` mencatat galat (`window.__bootErr`) dan bila
  `#home.on` masih kosong setelah ±5–11 dtk menampilkan kotak "Vortex gagal membuka beranda" berisi pesan galat + **Muat ulang** / **Muat ulang (bersihkan
  status)**. `showHome` membaca proyek dengan batas 5 dtk dan jatuh ke beranda lama bila `pgPage` galat. Electron: **F12 / Ctrl+Shift+I** = DevTools; galat
  konsol, renderer mati, gagal muat dicatat di `%APPDATA%\Vortex\vortex-log.txt`. Uji asap kini juga wajib `homeKids > 0` dan menyimpan `smoke.png`
  (unggah artifact `continue-on-error`, kuota artifact pernah penuh).
- **Penyebab layar hitam ditemukan** (12 Des 2026, foto kotak galat dari pengguna): `Cannot access 'VOB' before initialization` — di desktop `drawTL` → `voBars`
  dipanggil sebelum blok boot saat proyek punya kutipan/audio ekstrak, padahal `const VOB/VOF/VO_*` dan `ICON_MIC` dideklarasikan tepat di atas boot. Kini
  dipindah ke sesudah `let clips = []` (awal skrip). Uji: `test/bootvo.js` (desktop, beranda biasa, S berisi kutipan + ekstrak; versi lama gagal persis sama).
- **Folder `desktop/` dan `desktop.yml` adalah milik aplikasi Lensa Sepekan (`sepekan/`). Jangan disentuh untuk Vortex.**

## Pengujian

Kit uji ada di `dev/editor-kegiatan/` dan tidak ikut di-deploy.

```bash
mkdir -p /tmp/ek && cp editor-kegiatan/index.html /tmp/ek/ && cp -r editor-kegiatan/assets /tmp/ek/ && cp -r dev/editor-kegiatan/test /tmp/ek/
(cd /tmp/ek && setsid nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
cd /tmp/ek && NODE_PATH=$(npm root -g) node test/desk.js   # regresi desktop: export ±23 MB, "errors []"
```

- **Wajib menjalankan regresi desktop** sebelum commit perubahan di `editor-kegiatan/index.html`.
- Uji buka-ulang `test/boot.js`: simpan S berisi kutipan/caption/lower third lalu reload, dashboard harus tampil tanpa error.
  **Variabel global yang dipakai saat boot (`buildTimeline`/`drawTL`/`render`) harus dideklarasikan sebelum blok `/* ---- boot ---- */`**
  (pernah: `VOB` dideklarasikan di bawah → "Cannot access before initialization" → aplikasi terbuka tanpa dashboard).
- Simulasi HP memakai Playwright `devices['Galaxy S9+']` dengan viewport 412×892.
- Sebelum commit, cek sintaks semua `<script>` dengan `new Function(...)`.

## Cara kerja dengan pengguna

- Pengguna mengirim screenshot dari HP. Tunjukkan perubahan dengan screenshot hasil render. **Setiap selesai satu perubahan:** push ke `main` saja; installer/APK hanya dikirim bila pengguna meminta.
- Untuk desain baru, **tampilkan rancangan gambar dulu** dan tunggu pilihan pengguna. Tanda centang
  artinya disetujui, coretan artinya ditolak.
- Penjelasan singkat dalam bahasa Indonesia sehari-hari. Sebutkan yang belum dicoba di HP sungguhan.
- Akhiri commit dengan baris atribusi yang diminta sistem.
- **Hasil render terasa NGELAG** (laporan pengguna 13 Des 2026, file "HAUR BARU.mp4"): akarnya **fps ekspor dipaksa 30** padahal footage drone DJI 25 fps. Mengukur file hasil memperlihatkan pola khas: **setiap frame ke-5 identik** (103 dari 131 frame = 79% duplikat). Perbaikan: `bacaFps(clip)` menghitung fps asli dari tabel waktu MP4 (`mp4Demux`: jumlah sampel / durasi), lalu `expFps()` memilih fps standar terdekat (24/25/30/48/50/60) dan `renderFast1` memakai fps itu; `colRender` melakukan hal yang sama untuk kolase. Hasil uji: duplikat 79% → 5%. **JANGAN mengembalikan `const FPS = 30`.** Catatan: nilai `bacaFps` tidak bulat (24,75 untuk 25 fps) — cocokkan ke fps standar terdekat, jangan `Math.abs(f-max) < .6`.
- **`vidOk` harus memeriksa ISI frame, bukan hanya `videoWidth`** (bug 13 Des 2026): sebagian build Chromium/WebView melaporkan HEVC dengan `videoWidth > 0` tetapi yang tergambar HITAM. `vidOk` lama menjawab "bisa", footage dipakai apa adanya, dan kolase jadi diam. Sekarang frame tengah dicari lalu dirata-ratakan: di bawah 6 dianggap tidak terbaca → jalur konversi H.264 (`vortexNative.toH264`) dipakai.
- **`seekTo` tidak boleh menunggu 2,5 dtk per frame**: kalau posisi sudah sama, langsung selesai (dulu render bisa menggantung berjam-jam). Batas waktunya 1,2 dtk.
- **Footage selingan LANGSUNG impor dari berkas komputer** (permintaan pengguna 13 Des 2026: "footage selingan langsung import dari komputer saja jadi tidak perlu menampilkan thumbnail"): jendela kartu `.selpk` dibuang dari `selPick` dan `selGantiPotongan` — rekaman HEVC tidak bisa dibuatkan thumbnail oleh browser, jadi kartunya kosong dan tidak bisa dipilih. Sekarang `$('inSel').click()` (atau `nativePick()` di APK) langsung terbuka; footage yang diimpor tetap masuk panel Media. Dulu ada bug lain di sini: `selPick` membandingkan **objek File** (`m.file !== nar`) padahal file narasumber dan file di Media adalah dua objek berbeda untuk berkas yang sama — sekarang dibandingkan lewat `binKey()`.

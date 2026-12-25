// Konstanta aplikasi: ukuran kanvas, durasi, warna, dan daftar logo.
export const VERSION = '4.19.0';
export const MAX_TOTAL = 120;  // durasi maksimal isi berita (detik); opening & penutup tidak dihitung
export const MIN_NEWS = 5;     // durasi minimal satu berita saat dipersingkat otomatis
export const DEFAULT_MUSIC = 'assets/music/bawaan.mp3'; // musik latar bawaan (bisa diganti pengguna)

export const W = 1080;
export const H = 1920;
export const FPS = 30;          // fps hasil render
export const INTRO = 3.2;       // durasi opening (detik)
export const OUTRO = 3.5;       // durasi penutup (detik)
export const WIPE = 0.9;        // durasi sapuan transisi antarberita
export const CLOSE_IN = 0.7;    // transisi ke penutup: lingkaran membuka penutup (detik sebelum penutup)
export const TARGET = 8;        // durasi minimal per berita
export const MAXLEN = 12;       // durasi maksimal per berita
export const MINSPEED = 0.6;    // perlambatan maksimal (mode gerak lambat)
export const PHOTO_MIN = 1, PHOTO_MAX = 3; // jumlah foto per berita
export const PHOTO_SECS = 4;    // durasi per foto (detik)
export const PAN_TRAVEL = 160;  // jarak total efek 'geser halus' foto (px pada kanvas 1080)
export const FIT_RATIO = 1.1;   // foto lebih lebar dari ini (lebar/tinggi) dianggap mendatar → tampil utuh dengan latar blur
export const FIT_CY = 750;      // titik tengah foto utuh (px): di antara baris logo dan panel judul
export const FIT_ZOOM = 0.08;   // zoom foto utuh lebih kecil agar tepi foto tidak banyak terpotong
export const ZOOM = 0.06;       // zoom pelan latar video sepanjang adegan (Ken Burns)
export const WIPE_W = 4600;     // lebar pita sapuan
export const CUTP = (W + 1885) / (W + WIPE_W); // titik layar tertutup penuh oleh pita
export const SAMPLE_RATE = 48000;
export const PREVIEW_SCALE = 0.5; // pratinjau digambar di 540×960 (tampil ±340 px), render tetap 1080×1920

export const COLOR = {
  navy: '#0B2A5B', blue: '#1F6FD6', sky: '#8DBBF7',
  light: '#F3F7FD', red: '#DA3428', text: '#1C3557',
  paper: '#F5F7FA', // palet inti: navy (gelap) · blue (utama, kontras 4,9:1 dengan putih) · putih
};

export const LOGOS = [
  { key: 'kalsel', label: 'Prov. Kalsel' },
  { key: 'lencana', label: 'Lencana' },
  { key: 'berakhlak', label: 'BerAKHLAK' },
  { key: 'geopark', label: 'Geopark' },
  { key: 'bekerja_bulat', label: 'Bekerja Bersama' },
].map(l => ({ ...l, src: `assets/logos/${l.key}.webp` }));

export const SOCIAL = [
  ['ig', 'disbunnak.provkalsel'],
  ['tt', 'disbunnak.provkalselofficial'],
  ['web', 'www.disbunnak.kalselprov.go.id'],
];

export const SAMPLE_NEWS = [
  { tgl: '2026-11-25', kota: 'Banjarbaru', navy: 'Disbunnak Kalsel Matangkan', biru: 'RAD Kelapa Sawit 2026–2030',
    ket: 'Disbunnak Kalsel melanjutkan pertemuan pembentukan Tim Penyusun Rencana Aksi Daerah Kelapa Sawit Berkelanjutan (RAD‑KSB) di Hotel Rodhita Banjarbaru.' },
  { tgl: '2026-11-26', kota: 'Banjarbaru', navy: 'GAPKI Kalsel Gelar Raker 2026,', biru: 'Menuju Sawit Bebas Karhutla',
    ket: 'GAPKI Cabang Kalimantan Selatan menggelar Rapat Kerja Tahun 2026 di Hotel Aeris, Banjarbaru, untuk memperkuat sinergi menuju perkebunan sawit bebas karhutla.' },
];

/** 10 berita contoh untuk uji coba (tombol "Isi 10 berita contoh"). Isi fiktif. */
export const DUMMY_NEWS = [
  { tgl: '2026-11-23', kota: 'Banjarbaru', navy: 'Disbunnak Kalsel Gelar Rakor', biru: 'Percepatan Peremajaan Sawit Rakyat',
    ket: 'Disbunnak Kalsel menggelar rapat koordinasi bersama dinas kabupaten/kota untuk mempercepat program peremajaan sawit rakyat tahun 2027.' },
  { tgl: '2026-11-23', kota: 'Pelaihari', navy: 'Vaksinasi PMK Massal', biru: 'Sasar 5.000 Ekor Sapi di Tanah Laut',
    ket: 'Petugas kesehatan hewan melaksanakan vaksinasi penyakit mulut dan kuku secara serentak di sentra peternakan sapi Kabupaten Tanah Laut.' },
  { tgl: '2026-11-24', kota: 'Banjarmasin', navy: 'Paripurna DPRD Kalsel', biru: 'Tetapkan Propemperda dan APBD 2027',
    ket: 'Disbunnak Kalsel menghadiri Rapat Paripurna DPRD Provinsi Kalimantan Selatan yang membahas Propemperda dan APBD Tahun Anggaran 2027.' },
  { tgl: '2026-11-24', kota: 'Marabahan', navy: 'Petani Karet Batola Ikuti', biru: 'Pelatihan Penyadapan Ramah Lingkungan',
    ket: 'Sebanyak 40 petani karet Barito Kuala mengikuti pelatihan teknik penyadapan yang menjaga produktivitas sekaligus umur tanaman.' },
  { tgl: '2026-11-25', kota: 'Banjarbaru', navy: 'Disbunnak Kalsel Matangkan', biru: 'RAD Kelapa Sawit 2026–2030',
    ket: 'Disbunnak Kalsel melanjutkan pertemuan pembentukan Tim Penyusun Rencana Aksi Daerah Kelapa Sawit Berkelanjutan (RAD‑KSB) di Hotel Rodhita Banjarbaru.' },
  { tgl: '2026-11-25', kota: 'Barabai', navy: 'Inseminasi Buatan Digenjot,', biru: 'Populasi Sapi Bali HST Meningkat',
    ket: 'Program inseminasi buatan di Hulu Sungai Tengah terus diperluas untuk meningkatkan populasi dan mutu genetik sapi bali peternak lokal.' },
  { tgl: '2026-11-26', kota: 'Banjarbaru', navy: 'GAPKI Kalsel Gelar Raker 2026,', biru: 'Menuju Sawit Bebas Karhutla',
    ket: 'GAPKI Cabang Kalimantan Selatan menggelar Rapat Kerja Tahun 2026 di Hotel Aeris, Banjarbaru, untuk memperkuat sinergi menuju perkebunan sawit bebas karhutla.' },
  { tgl: '2026-11-26', kota: 'Rantau', navy: 'Disbunnak Salurkan Bibit Kopi', biru: 'untuk Kelompok Tani di Tapin',
    ket: 'Bantuan ribuan bibit kopi liberika diserahkan kepada kelompok tani di Kabupaten Tapin sebagai upaya pengembangan komoditas unggulan daerah.' },
  { tgl: '2026-11-27', kota: 'Banjarbaru', navy: 'Pasar Murah Produk Peternakan,', biru: 'Telur dan Daging Ayam Lebih Terjangkau',
    ket: 'Warga antusias memadati pasar murah produk peternakan yang digelar Disbunnak Kalsel untuk menjaga stabilitas harga menjelang akhir tahun.' },
  { tgl: '2026-11-28', kota: 'Tanjung', navy: 'Pengawasan Lalu Lintas Ternak', biru: 'Diperketat Jelang Natal dan Tahun Baru',
    ket: 'Petugas memperketat pemeriksaan kesehatan dan dokumen hewan ternak yang masuk melalui pos perbatasan Kabupaten Tabalong.' },
];

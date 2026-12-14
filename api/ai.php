<?php
/*
 * Perantara AI untuk Studio Rilis Disbunnak (RelayRouter, format OpenAI).
 * Kunci disimpan di config.php (di server), jadi tidak terlihat di kode halaman.
 * Hanya meneruskan dua alamat: /chat/completions dan /models.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
@set_time_limit(150);

function gagal($kode, $pesan) {
    http_response_code($kode);
    echo json_encode(['error' => ['message' => $pesan]]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$cfg = require __DIR__ . '/config.php';
require __DIR__ . '/common.php';
$set = srd_read('settings.json');
if (isset($set['enabled']) && !$set['enabled']) {
    gagal(503, !empty($set['notice']) ? $set['notice'] : 'Layanan AI dinonaktifkan sementara oleh admin');
}
$base = rtrim(isset($cfg['ai_base']) ? $cfg['ai_base'] : 'https://api.relayrouter.app/v1', '/');
$path = isset($_GET['p']) ? $_GET['p'] : '';
if (!in_array($path, ['/chat/completions', '/models'], true)) {
    gagal(400, 'Alamat tidak diizinkan');
}

/* Jika pengguna mengisi kunci sendiri di Pengaturan, pakai kunci itu; jika tidak, pakai kunci server. */
$key = !empty($set['ai_key']) ? $set['ai_key'] : (isset($cfg['ai_key']) ? $cfg['ai_key'] : '');
$auth = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '';
if (preg_match('/^Bearer\s+(sk-[A-Za-z0-9_\-]{10,})$/', $auth, $m)) { $key = $m[1]; }
if ($key === '' || strpos($key, 'GANTI') !== false) {
    gagal(500, 'Kunci AI belum diisi di api/config.php');
}

/* Batas sederhana per alamat IP per jam */
$batas = !empty($set['limit_per_hour']) ? (int)$set['limit_per_hour'] : (isset($cfg['limit_per_hour']) ? (int)$cfg['limit_per_hour'] : 60);
$ipFile = sys_get_temp_dir() . '/srd_' . md5($_SERVER['REMOTE_ADDR']);
$hits = @json_decode(@file_get_contents($ipFile), true) ?: [];
$now = time();
$hits = array_values(array_filter($hits, function ($t) use ($now) { return $t > $now - 3600; }));
if (count($hits) >= $batas) {
    gagal(429, 'Terlalu banyak permintaan, coba lagi nanti');
}
$hits[] = $now;
@file_put_contents($ipFile, json_encode($hits));

$ch = curl_init($base . $path);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Content-Type: application/json'],
    CURLOPT_TIMEOUT => 140,
]);
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents('php://input'));
}
$body = curl_exec($ch);
if ($body === false) {
    srd_stat(false);
    gagal(502, 'Server tidak bisa menghubungi layanan AI: ' . curl_error($ch));
}
$kode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
if ($path === '/chat/completions') srd_stat($kode >= 200 && $kode < 300);
http_response_code($kode);
echo $body;

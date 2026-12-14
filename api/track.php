<?php
/*
 * Pencatat kunjungan situs (dipanggil halaman lewat navigator.sendBeacon).
 * Lokasi diperkirakan dari alamat IP (ipwho.is, cadangan ip-api.com) dan disimpan
 * per hari (WITA) di api/visits/AAAA-BB-HH.jsonl. Dilihat di admin.php?m=kunjungan.
 * Alamat IP tidak disimpan utuh: di log hanya versi tersamar, di cache lokasi hanya hash.
 */
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
require __DIR__ . '/common.php';
http_response_code(204);

$ua = substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 400);
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|monitor/i', $ua)) exit;

/* Hanya terima dari halaman situs ini sendiri. */
$host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if ($origin !== '' && strtolower((string)parse_url($origin, PHP_URL_HOST)) !== preg_replace('/:\d+$/', '', $host)) exit;

$ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
if (!filter_var($ip, FILTER_VALIDATE_IP)) exit;

/* Batas 60 catatan per IP per jam, supaya log tidak bisa dibanjiri. */
$rf = sys_get_temp_dir() . '/srd_v_' . md5($ip);
$hits = array_values(array_filter(@json_decode(@file_get_contents($rf), true) ?: [], function ($t) { return $t > time() - 3600; }));
if (count($hits) >= 60) exit;
$hits[] = time(); @file_put_contents($rf, json_encode($hits));

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) $in = [];
$page = substr(preg_replace('/[^A-Za-z0-9._\/-]/', '', (string)($in['p'] ?? '/')), 0, 80) ?: '/';
$ref = strtolower((string)parse_url((string)($in['r'] ?? ''), PHP_URL_HOST));
if ($ref === preg_replace('/:\d+$/', '', $host)) $ref = '';
$ref = substr(preg_replace('/[^a-z0-9.-]/', '', $ref), 0, 80);

$dir = srv_dir();
$salt = srv_salt($dir);
$tz = new DateTimeZone('Asia/Makassar');
$now = new DateTime('now', $tz);

/* Balas ke peramban dulu, cari lokasi sesudahnya (pengunjung tidak ikut menunggu). */
ignore_user_abort(true);
if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
elseif (function_exists('litespeed_finish_request')) litespeed_finish_request();

$geo = srv_geo($dir, $ip, $salt);
$rec = [
    't'   => time(),
    'v'   => substr(hash('sha256', $salt . '|' . $ip . '|' . $ua . '|' . $now->format('Y-m-d')), 0, 12),
    'ip'  => srv_mask($ip),
    'cc'  => $geo['cc'] ?? '',
    'co'  => $geo['co'] ?? '',
    'rg'  => $geo['rg'] ?? '',
    'ct'  => $geo['ct'] ?? '',
    'isp' => $geo['isp'] ?? '',
    'la'  => $geo['la'] ?? null,
    'lo'  => $geo['lo'] ?? null,
    'p'   => $page,
    'r'   => $ref,
] + srv_ua($ua);
@file_put_contents($dir . '/' . $now->format('Y-m-d') . '.jsonl', json_encode($rec, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

/* Sesekali buang log yang lebih tua dari 90 hari. */
if (random_int(1, 50) === 1) {
    $batas = (clone $now)->modify('-90 days')->format('Y-m-d');
    foreach (glob($dir . '/*.jsonl') ?: [] as $f) { if (basename($f, '.jsonl') < $batas) @unlink($f); }
}

/* ---------- pembantu ---------- */

function srv_salt($dir) {
    $f = $dir . '/salt.txt';
    $s = trim((string)@file_get_contents($f));
    if (strlen($s) < 32) { $s = bin2hex(random_bytes(24)); @file_put_contents($f, $s, LOCK_EX); }
    return $s;
}

function srv_mask($ip) {
    if (strpos($ip, ':') !== false) { $p = explode(':', $ip); return implode(':', array_slice($p, 0, 3)) . ':…'; }
    $p = explode('.', $ip); $p[3] = 'x'; return implode('.', $p);
}

function srv_ua($ua) {
    $d = preg_match('/iPad|Tablet|(Android(?!.*Mobile))/i', $ua) ? 'Tablet' : (preg_match('/Mobi|iPhone|Android/i', $ua) ? 'Ponsel' : 'Komputer');
    $os = 'Lainnya';
    foreach (['Windows' => '/Windows/', 'Android' => '/Android/', 'iOS' => '/iPhone|iPad|iPod/', 'macOS' => '/Mac OS X|Macintosh/', 'Linux' => '/Linux|X11/', 'ChromeOS' => '/CrOS/'] as $n => $re) { if (preg_match($re, $ua)) { $os = $n; break; } }
    $b = 'Lainnya';
    foreach (['Edge' => '/Edg\//', 'Opera' => '/OPR\/|Opera/', 'Samsung Internet' => '/SamsungBrowser/', 'UC Browser' => '/UCBrowser/', 'Firefox' => '/Firefox|FxiOS/', 'Chrome' => '/Chrome|CriOS/', 'Safari' => '/Safari/'] as $n => $re) { if (preg_match($re, $ua)) { $b = $n; break; } }
    return ['d' => $d, 'os' => $os, 'b' => $b];
}

/* Cari lokasi IP; hasil disimpan 14 hari di geo.json (kunci = hash IP). */
function srv_geo($dir, $ip, $salt) {
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) return ['co' => 'Jaringan lokal'];
    $key = substr(hash('sha256', $salt . '|geo|' . $ip), 0, 16);
    $cf = $dir . '/geo.json';
    $cache = @json_decode(@file_get_contents($cf), true) ?: [];
    if (isset($cache[$key]) && $cache[$key]['t'] > time() - 14 * 86400 && isset($cache[$key]['g']['la'])) return $cache[$key]['g'];

    $g = null;
    $j = srv_get('https://ipwho.is/' . rawurlencode($ip) . '?fields=success,country,country_code,region,city,latitude,longitude,connection');
    if ($j && !empty($j['success'])) {
        $g = ['cc' => $j['country_code'] ?? '', 'co' => $j['country'] ?? '', 'rg' => $j['region'] ?? '', 'ct' => $j['city'] ?? '', 'isp' => $j['connection']['isp'] ?? ($j['connection']['org'] ?? ''), 'la' => $j['latitude'] ?? null, 'lo' => $j['longitude'] ?? null];
    } else {
        $j = srv_get('http://ip-api.com/json/' . rawurlencode($ip) . '?fields=status,country,countryCode,regionName,city,lat,lon,isp');
        if ($j && ($j['status'] ?? '') === 'success') $g = ['cc' => $j['countryCode'] ?? '', 'co' => $j['country'] ?? '', 'rg' => $j['regionName'] ?? '', 'ct' => $j['city'] ?? '', 'isp' => $j['isp'] ?? '', 'la' => $j['lat'] ?? null, 'lo' => $j['lon'] ?? null];
    }
    if (!$g) return [];   /* layanan lokasi gagal: catat tanpa lokasi, coba lagi di kunjungan berikutnya */
    $la = is_numeric($g['la']) ? round((float)$g['la'], 2) : null; $lo = is_numeric($g['lo']) ? round((float)$g['lo'], 2) : null;
    unset($g['la'], $g['lo']);
    $g = array_map(function ($v) { return mb_substr((string)$v, 0, 80); }, $g);
    $g['la'] = $la; $g['lo'] = $lo;
    $g['rg'] = srv_provinsi($g['rg']);

    $fh = @fopen($cf, 'c+');
    if ($fh && flock($fh, LOCK_EX)) {
        $cache = json_decode(stream_get_contents($fh), true) ?: [];
        $cache[$key] = ['t' => time(), 'g' => $g];
        if (count($cache) > 5000) { uasort($cache, function ($a, $b) { return $b['t'] <=> $a['t']; }); $cache = array_slice($cache, 0, 4000, true); }
        ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($cache, JSON_UNESCAPED_UNICODE)); fflush($fh); flock($fh, LOCK_UN);
    }
    if ($fh) fclose($fh);
    return $g;
}

function srv_get($url) {
    if (!function_exists('curl_init')) return null;
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 5, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_USERAGENT => 'StudioRilis-Visits/1.0']);
    $b = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ($b !== false && $code === 200) ? json_decode($b, true) : null;
}

function srv_provinsi($r) {
    static $map = [
        'Aceh' => 'Aceh', 'North Sumatra' => 'Sumatera Utara', 'West Sumatra' => 'Sumatera Barat', 'Riau' => 'Riau', 'Riau Islands' => 'Kepulauan Riau',
        'Jambi' => 'Jambi', 'South Sumatra' => 'Sumatera Selatan', 'Bangka-Belitung Islands' => 'Kepulauan Bangka Belitung', 'Bangka Belitung Islands' => 'Kepulauan Bangka Belitung',
        'Bengkulu' => 'Bengkulu', 'Lampung' => 'Lampung', 'Jakarta' => 'DKI Jakarta', 'Special Capital Region of Jakarta' => 'DKI Jakarta', 'West Java' => 'Jawa Barat',
        'Banten' => 'Banten', 'Central Java' => 'Jawa Tengah', 'Yogyakarta' => 'DI Yogyakarta', 'Special Region of Yogyakarta' => 'DI Yogyakarta', 'East Java' => 'Jawa Timur',
        'Bali' => 'Bali', 'West Nusa Tenggara' => 'Nusa Tenggara Barat', 'East Nusa Tenggara' => 'Nusa Tenggara Timur', 'West Kalimantan' => 'Kalimantan Barat',
        'Central Kalimantan' => 'Kalimantan Tengah', 'South Kalimantan' => 'Kalimantan Selatan', 'East Kalimantan' => 'Kalimantan Timur', 'North Kalimantan' => 'Kalimantan Utara',
        'North Sulawesi' => 'Sulawesi Utara', 'Gorontalo' => 'Gorontalo', 'Central Sulawesi' => 'Sulawesi Tengah', 'West Sulawesi' => 'Sulawesi Barat',
        'South Sulawesi' => 'Sulawesi Selatan', 'Southeast Sulawesi' => 'Sulawesi Tenggara', 'Maluku' => 'Maluku', 'North Maluku' => 'Maluku Utara',
        'Papua' => 'Papua', 'West Papua' => 'Papua Barat', 'Southwest Papua' => 'Papua Barat Daya', 'Central Papua' => 'Papua Tengah', 'Highland Papua' => 'Papua Pegunungan', 'South Papua' => 'Papua Selatan',
    ];
    return $map[$r] ?? $r;
}

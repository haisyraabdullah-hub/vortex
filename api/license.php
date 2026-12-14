<?php
/* Verifikasi kode lisensi berformat SRL-XXXX-XXXX-XXXX (dibuat di admin.php). */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
require __DIR__ . '/common.php';
function balas($ok, $msg, $extra = []) { echo json_encode(array_merge(['ok' => $ok, 'msg' => $msg], $extra)); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') balas(false, 'Metode tidak didukung');
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$code = strtoupper(preg_replace('/\s+/', '', (string)($in['code'] ?? '')));
$dev = preg_replace('/[^a-f0-9]/', '', strtolower((string)($in['device'] ?? '')));
if (!preg_match('/^SRL-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/', $code) || strlen($dev) < 16) balas(false, 'Kode tidak valid.');

/* Batas percobaan salah per alamat IP: 10 per jam */
$ff = sys_get_temp_dir() . '/srd_f_' . md5($_SERVER['REMOTE_ADDR']);
$fails = array_values(array_filter(@json_decode(@file_get_contents($ff), true) ?: [], function ($t) { return $t > time() - 3600; }));
if (count($fails) >= 10) { http_response_code(429); balas(false, 'Terlalu banyak percobaan, coba lagi nanti.'); }
$gagal = function ($msg) use ($ff, $fails) { $fails[] = time(); @file_put_contents($ff, json_encode($fails)); sleep(1); balas(false, $msg); };

$all = srd_read('licenses.json');
if (!isset($all[$code])) $gagal('Kode tidak valid.');
$r = $all[$code];
if (!empty($r['revoked'])) balas(false, 'Kode ini sudah dicabut.');
if (!empty($r['exp']) && $r['exp'] < time()) balas(false, 'Masa berlaku kode sudah habis.');
$devs = isset($r['devices']) && is_array($r['devices']) ? $r['devices'] : [];
if (!isset($devs[$dev]) && count($devs) >= max(1, (int)($r['max'] ?? 1))) balas(false, 'Batas perangkat untuk kode ini sudah tercapai.');
$devs[$dev] = time();
$r['devices'] = $devs;
if (empty($r['exp']) && !empty($r['days'])) $r['exp'] = time() + (int)$r['days'] * 86400;   /* masa berlaku dihitung sejak aktivasi pertama */
if (empty($r['first'])) $r['first'] = time();
$all[$code] = $r;
srd_write('licenses.json', $all);
balas(true, 'OK', ['exp' => (int)($r['exp'] ?? 0)]);

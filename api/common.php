<?php
/* Pembantu bersama: baca/tulis pengaturan admin (settings.json) dan statistik (stats.json). */
function srd_read($f) { $j = @json_decode(@file_get_contents(__DIR__ . '/' . $f), true); return is_array($j) ? $j : []; }
function srd_write($f, $d) { return @file_put_contents(__DIR__ . '/' . $f, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX) !== false; }
function srd_stat($ok) {
    $s = srd_read('stats.json'); $d = date('Y-m-d');
    if (!isset($s[$d])) $s[$d] = ['ok' => 0, 'gagal' => 0];
    $s[$d][$ok ? 'ok' : 'gagal']++;
    krsort($s); $s = array_slice($s, 0, 30, true);
    srd_write('stats.json', $s);
}
/* Folder log kunjungan (api/visits), dibuat otomatis dan ditutup dari akses publik. */
function srv_dir() {
    $d = __DIR__ . '/visits';
    if (!is_dir($d)) @mkdir($d, 0755);
    if (!is_file($d . '/.htaccess')) @file_put_contents($d . '/.htaccess', "Require all denied\n");
    return $d;
}
/* Baca catatan kunjungan $hari terakhir (WITA), terbaru di depan. */
function srv_read($hari) {
    $dir = srv_dir(); $tz = new DateTimeZone('Asia/Makassar'); $out = [];
    for ($i = 0; $i < $hari; $i++) {
        $f = $dir . '/' . (new DateTime('now', $tz))->modify("-$i days")->format('Y-m-d') . '.jsonl';
        if (!is_file($f)) continue;
        $rows = [];
        foreach (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $ln) { $r = json_decode($ln, true); if (is_array($r)) $rows[] = $r; }
        $out = array_merge($out, array_reverse($rows));
        if (count($out) > 200000) break;
    }
    return $out;
}

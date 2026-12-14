<?php
/* Pengaturan publik untuk aplikasi (tanpa kunci/sandi). */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
require __DIR__ . '/common.php';
$s = srd_read('settings.json');
echo json_encode([
    'enabled' => !isset($s['enabled']) || $s['enabled'],
    'notice' => isset($s['notice']) ? (string)$s['notice'] : '',
    'prompt' => isset($s['prompt']) ? (string)$s['prompt'] : '',
    'models' => isset($s['models']) && is_array($s['models']) ? $s['models'] : [],
    'default' => isset($s['default']) ? (string)$s['default'] : '',
    'trial_hours' => !empty($s['trial_hours']) ? (int)$s['trial_hours'] : 120,
    'license_required' => !empty($s['license_required']),
    'revoked' => isset($s['revoked']) && is_array($s['revoked']) ? array_values($s['revoked']) : [],
], JSON_UNESCAPED_UNICODE);

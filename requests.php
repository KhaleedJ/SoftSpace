<?php
// Softspace: stores anonymous requests in MySQL (XAMPP). Put this file next to index.html.
const DB_HOST = '127.0.0.1';
const DB_USER = 'root';          // XAMPP default
const DB_PASS = '';              // XAMPP default (empty)
const DB_NAME = 'softspace';
const ADMIN_TOKEN = 'change-me-to-a-long-secret';   // CHANGE THIS before reading the list

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function out($code, $data) { http_response_code($code); echo json_encode($data); exit; }
function clip($v, $n) {
    if ($v === null || $v === '' || is_array($v) || is_object($v)) return null;
    return mb_substr((string)$v, 0, $n);
}

try {
    $pdo = new PDO('mysql:host=' . DB_HOST . ';charset=utf8mb4', DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::MYSQL_ATTR_FOUND_ROWS => true,
    ]);
    $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . DB_NAME . '` CHARACTER SET utf8mb4');
    $pdo->exec('USE `' . DB_NAME . '`');
    $pdo->exec("CREATE TABLE IF NOT EXISTS requests (
        id          VARCHAR(20)  NOT NULL PRIMARY KEY,
        type        ENUM('booking','advice_request') NOT NULL,
        alias       VARCHAR(60)  NOT NULL,
        therapist   VARCHAR(80)  NULL,
        slot        VARCHAR(60)  NULL,
        mood        VARCHAR(20)  NULL,
        sleep_hours DECIMAL(4,1) NULL,
        danger      TINYINT(1)   NOT NULL DEFAULT 0,
        note        VARCHAR(500) NULL,
        status      VARCHAR(20)  NOT NULL DEFAULT 'new',
        created_at  DATETIME     NOT NULL,
        updated_at  DATETIME     NOT NULL
    ) CHARACTER SET utf8mb4");
} catch (PDOException $e) {
    out(500, ['error' => 'database unavailable (is MySQL started in XAMPP?)']);
}

$method = $_SERVER['REQUEST_METHOD'];

// Admin: list requests (send the token in the X-Admin-Token header)
if ($method === 'GET') {
    if (ADMIN_TOKEN === 'change-me-to-a-long-secret') {
        out(403, ['error' => 'set ADMIN_TOKEN in requests.php first (or use phpMyAdmin)']);
    }
    $sent = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
    if (!hash_equals(ADMIN_TOKEN, $sent)) out(403, ['error' => 'forbidden']);
    out(200, $pdo->query('SELECT * FROM requests ORDER BY created_at DESC')->fetchAll(PDO::FETCH_ASSOC));
}

if ($method !== 'POST' && $method !== 'PATCH') out(405, ['error' => 'method not allowed']);

$raw = file_get_contents('php://input');
if (strlen($raw) > 10000) out(413, ['error' => 'too large']);
$d = json_decode($raw === '' ? '{}' : $raw, true);
if (!is_array($d)) out(400, ['error' => 'bad request']);

// Create a request
if ($method === 'POST') {
    $type  = $d['type'] ?? '';
    $alias = clip($d['alias'] ?? null, 60);
    if (!in_array($type, ['booking', 'advice_request'], true) || !$alias) out(400, ['error' => 'bad request']);
    $moods = ['happy', 'okay', 'sad', 'stress', 'tired', 'angry', 'other'];
    $mood  = in_array($d['mood'] ?? null, $moods, true) ? $d['mood'] : null;
    $sleep = isset($d['sleep_hours']) && is_numeric($d['sleep_hours']) ? max(0, min(24, (float)$d['sleep_hours'])) : null;
    $id    = 'REQ-' . strtoupper(bin2hex(random_bytes(5)));   // random, not guessable
    $now   = gmdate('Y-m-d H:i:s');
    $st = $pdo->prepare('INSERT INTO requests (id,type,alias,therapist,slot,mood,sleep_hours,danger,note,status,created_at,updated_at)
                         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
    $st->execute([$id, $type, $alias, clip($d['therapist'] ?? null, 80), clip($d['slot'] ?? null, 60),
                  $mood, $sleep, !empty($d['danger']) ? 1 : 0, clip($d['note'] ?? null, 500), 'new', $now, $now]);
    out(201, ['id' => $id, 'alias' => $alias, 'created_at' => $now]);
}

// Reschedule a booking (only the time slot can change): PATCH requests.php?id=REQ-XXXXXXXXXX
$id   = $_GET['id'] ?? '';
$slot = clip($d['slot'] ?? null, 60);
if (!preg_match('/^REQ-[0-9A-F]{10}$/', $id) || !$slot) out(400, ['error' => 'bad request']);
$st = $pdo->prepare("UPDATE requests SET slot=?, status='rescheduled', updated_at=? WHERE id=? AND type='booking'");
$st->execute([$slot, gmdate('Y-m-d H:i:s'), $id]);
$st->rowCount() ? out(200, ['id' => $id]) : out(404, ['error' => 'not found']);

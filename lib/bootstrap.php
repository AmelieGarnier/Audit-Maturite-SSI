<?php
/**
 * SSI Audit — Amorçage commun : configuration, session, CSRF, base SQLite, journal.
 */
declare(strict_types=1);

const APP_VERSION = '1.5';
const MAX_BODY = 8 * 1024 * 1024;

$config = require __DIR__ . '/../config.php';
define('APP_PASSWORD_HASH', (string)($config['password_hash'] ?? ''));
define('APP_DATA_DIR', rtrim((string)($config['data_dir'] ?? (__DIR__ . '/../data')), '/\\'));

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('SSIAUDIT');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $https,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');

function auth_required(): bool
{
    return APP_PASSWORD_HASH !== '';
}

/** Sans mot de passe, l'outil ne répond qu'au réseau local : un audit décrit des faiblesses et contient des noms. */
function open_to_internet(): bool
{
    if (auth_required()) return false;
    foreach (['REMOTE_ADDR', 'HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP'] as $k) {
        foreach (explode(',', (string)($_SERVER[$k] ?? '')) as $ip) {
            $ip = trim($ip);
            if ($ip !== '' && filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false) return true;
        }
    }
    return false;
}

function is_logged_in(): bool
{
    if (empty($_SESSION['auth']) || ($_SESSION['auth_until'] ?? 0) < time()) {
        return false;
    }
    return true;
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function check_csrf(): void
{
    $sent = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['csrf'] ?? ''));
    if ($sent === '' || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) {
        http_response_code(403);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'error' => 'Jeton de sécurité invalide. Rechargez la page.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    if (!is_dir(APP_DATA_DIR) && !mkdir(APP_DATA_DIR, 0770, true) && !is_dir(APP_DATA_DIR)) {
        throw new RuntimeException('Dossier de données inaccessible.');
    }
    $deny = APP_DATA_DIR . '/.htaccess';
    if (!is_file($deny)) {
        @file_put_contents($deny, "Require all denied\n");
    }
    $pdo = new PDO('sqlite:' . APP_DATA_DIR . '/ssi-audit.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL');
    $pdo->exec('PRAGMA foreign_keys = ON');
    $pdo->exec('CREATE TABLE IF NOT EXISTS audits (
        id TEXT PRIMARY KEY, organisation TEXT NOT NULL, date_audit TEXT, demo INTEGER NOT NULL DEFAULT 0,
        data TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS journal (
        id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, audit_id TEXT, action TEXT NOT NULL, client TEXT)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS q_campaigns (
        id TEXT PRIMARY KEY, audit_id TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, titre TEXT NOT NULL,
        organisation TEXT NOT NULL, questions TEXT NOT NULL, statut TEXT NOT NULL DEFAULT \'ouvert\',
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS q_responses (
        id TEXT PRIMARY KEY, campaign_id TEXT NOT NULL, data TEXT NOT NULL, client TEXT, created_at TEXT NOT NULL)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS q_responses_campaign ON q_responses (campaign_id, created_at)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS login_failures (ip TEXT NOT NULL, at INTEGER NOT NULL)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS login_failures_ip ON login_failures (ip, at)');
    return $pdo;
}

/** Sel aléatoire propre à l'installation : sans lui, les empreintes d'adresses IP pourraient être recalculées. */
function install_salt(): string
{
    static $salt = null;
    if ($salt !== null) return $salt;
    $db = db();
    $db->exec('CREATE TABLE IF NOT EXISTS reglages (cle TEXT PRIMARY KEY, valeur TEXT NOT NULL)');
    $db->prepare('INSERT OR IGNORE INTO reglages (cle, valeur) VALUES (\'sel\', :v)')->execute([':v' => bin2hex(random_bytes(32))]);
    return $salt = (string)$db->query('SELECT valeur FROM reglages WHERE cle = \'sel\'')->fetchColumn();
}

// ---------- Limitation des tentatives de connexion ----------
const LOGIN_WINDOW = 900;          // fenêtre d'observation : 15 minutes
const LOGIN_MAX_PER_IP = 5;        // échecs tolérés par adresse IP dans la fenêtre
const LOGIN_MAX_GLOBAL = 50;       // échecs tolérés toutes adresses confondues (attaque distribuée)

/** Empreinte de l'adresse IP seule (le navigateur, modifiable par l'attaquant, n'entre pas en compte). */
function ip_hash(): string
{
    $salt = install_salt();
    return substr(hash('sha256', 'login|' . $salt . '|' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 24);
}

/** Secondes d'attente imposées avant une nouvelle tentative (0 si autorisée). */
function login_wait(PDO $db): int
{
    $now = time();
    $db->prepare('DELETE FROM login_failures WHERE at < :old')->execute([':old' => $now - 86400]);
    $st = $db->prepare('SELECT COUNT(*), MIN(at) FROM login_failures WHERE ip = :ip AND at > :since');
    $st->execute([':ip' => ip_hash(), ':since' => $now - LOGIN_WINDOW]);
    [$n, $first] = $st->fetch(PDO::FETCH_NUM);
    if ((int)$n >= LOGIN_MAX_PER_IP) return max(1, (int)$first + LOGIN_WINDOW - $now);
    $g = $db->prepare('SELECT COUNT(*), MIN(at) FROM login_failures WHERE at > :since');
    $g->execute([':since' => $now - LOGIN_WINDOW]);
    [$gn, $gfirst] = $g->fetch(PDO::FETCH_NUM);
    if ((int)$gn >= LOGIN_MAX_GLOBAL) return max(1, (int)$gfirst + LOGIN_WINDOW - $now);
    return 0;
}

function login_failed(PDO $db): void
{
    $db->prepare('INSERT INTO login_failures (ip, at) VALUES (:ip, :at)')->execute([':ip' => ip_hash(), ':at' => time()]);
}

function login_succeeded(PDO $db): void
{
    $db->prepare('DELETE FROM login_failures WHERE ip = :ip')->execute([':ip' => ip_hash()]);
}

/** Client pseudonymisé : empreinte de l'adresse IP et du navigateur, salée par l'installation. */
function client_hash(): string
{
    $salt = install_salt();
    return substr(hash('sha256', $salt . '|' . ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . ($_SERVER['HTTP_USER_AGENT'] ?? '')), 0, 16);
}

const JOURNAL_KEEP = '-12 months';   // durée de conservation du journal

function journal(PDO $db, string $auditId, string $action): void
{
    $db->exec("DELETE FROM journal WHERE at < datetime('now', '" . JOURNAL_KEEP . "')");
    $st = $db->prepare('INSERT INTO journal (at, audit_id, action, client) VALUES (:at, :id, :action, :client)');
    $st->execute([':at' => gmdate('Y-m-d H:i:s'), ':id' => $auditId, ':action' => $action, ':client' => client_hash()]);
}

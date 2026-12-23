<?php
// Every request starts here. On your PC: composer dev
declare(strict_types=1);

use Shop\App;
use Shop\Database;
use Shop\Request;
use Shop\Settings;

// The server of PHP sends the pictures, styles and scripts by itself.
if (PHP_SAPI === 'cli-server') {
    $path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
    if (str_starts_with($path, '/static/') && !str_contains($path, '..') && is_file(__DIR__ . $path)) {
        return false;
    }
}

// Warnings go into the log. A visitor must not see them, and they would break the JSON.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
header_remove('X-Powered-By');

require __DIR__ . '/../vendor/autoload.php';

try {
    $settings = Settings::load(__DIR__ . '/../.env');
} catch (RuntimeException $e) {
    error_log($e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json');
    echo '{"detail":"The shop is closed. Its log says why."}';
    return;
}

$app = new App(Database::open($settings->database), $settings, error_log(...));
$app->handle(Request::fromGlobals())->send();

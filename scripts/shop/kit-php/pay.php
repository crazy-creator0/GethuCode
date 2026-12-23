<?php
// A pretend payment company. No real money moves.
// It sends the same kind of signed message that a real one sends:
//   php pay.php ORDER_ID AMOUNT_IN_PAISE
//   php pay.php ORDER_ID AMOUNT_IN_PAISE evt-1     (choose the event ID, to send it twice)
// Your shop must be running on port 8000. The secret comes from your .env file.
declare(strict_types=1);

$stop = function (string $message): never {
    fwrite(STDERR, $message . PHP_EOL);
    exit(1);
};
$orderId = $argv[1] ?? '';
$amount = $argv[2] ?? '';
$eventId = $argv[3] ?? 'evt-' . bin2hex(random_bytes(4));
if (!ctype_digit($orderId) || !ctype_digit($amount)) {
    $stop('How to use: php pay.php ORDER_ID AMOUNT_IN_PAISE [EVENT_ID]');
}
$env = is_file(__DIR__ . '/.env') ? file_get_contents(__DIR__ . '/.env') : '';
if (!preg_match('/^SHOP_PAY_SECRET=[ "\']*([^"\'\r\n]+)/m', $env, $found)) {
    $stop('SHOP_PAY_SECRET is missing. Put it in your .env file.');
}

$body = json_encode([
    'event_id' => $eventId, 'type' => 'payment.captured',
    'order_id' => (int) $orderId, 'amount_paise' => (int) $amount,
]);
$signature = hash_hmac('sha256', $body, trim($found[1]));
$shop = @fopen('http://127.0.0.1:8000/payments/webhook', 'r', false, stream_context_create(['http' => [
    'method' => 'POST', 'content' => $body, 'ignore_errors' => true, 'timeout' => 10,
    'header' => "Content-Type: application/json\r\nX-Shop-Signature: $signature",
]]));
if ($shop === false) {
    $stop('Could not reach your shop on port 8000. Is it running?');
}
echo stream_get_meta_data($shop)['wrapper_data'][0], PHP_EOL, stream_get_contents($shop), PHP_EOL;

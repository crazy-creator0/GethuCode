<?php
declare(strict_types=1);

namespace Shop;

use Closure;

/** Day 7: the payment company tells us that an order is paid. */
final class Payments
{
    public function __construct(
        private readonly Database $db,
        private readonly Orders $orders,
        private readonly Settings $settings,
        private readonly Closure $log,
    ) {
    }

    public function webhook(Request $request): array
    {
        // First the raw text, exactly as it was signed. Only then the JSON.
        $expected = hash_hmac('sha256', $request->body, $this->settings->paySecret);
        if (!hash_equals($expected, $request->header('X-Shop-Signature'))) {
            throw new ShopError(401, 'Wrong signature');
        }
        $data = $request->json();
        $event = Check::text($data['event_id'] ?? null, 'event_id');
        $type = Check::text($data['type'] ?? null, 'type');
        $order = Check::wholeNumber($data['order_id'] ?? null, 'order_id', 1);
        $amount = Check::wholeNumber($data['amount_paise'] ?? null, 'amount_paise', 0);

        $this->db->write(function () use ($event, $type, $order, $amount) {
            $isNew = $this->db->run('INSERT OR IGNORE INTO payment_events VALUES (?)', $event) === 1;
            if (!$isNew || $type !== 'payment.captured') {
                return;
            }
            $fits = $this->db->value('SELECT 1 FROM orders WHERE id = ? AND total_paise = ?', $order, $amount) !== false;
            if (!$fits || !$this->orders->move($order, 'pending', 'paid')) {
                ($this->log)("Payment $event does not fit order $order. A person must look at it.");
            }
        });
        return ['ok' => true];
    }
}

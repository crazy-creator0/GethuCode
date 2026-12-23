<?php
declare(strict_types=1);

namespace Shop;

/** Day 5 and 6: from basket to order, and back again. */
final class Orders
{
    public function __construct(private readonly Database $db, private readonly Cart $cart)
    {
    }

    public function read(int $id): array
    {
        $order = $this->db->row('SELECT id, status, total_paise, created_at FROM orders WHERE id = ?', $id);
        $order['items'] = $this->db->rows(
            'SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise
            FROM order_items WHERE order_id = ? ORDER BY product_id', $id);
        return $order;
    }

    /** $where is our own text. Values of a visitor only come in through the question marks. */
    public function list(string $where = '1', string|int ...$values): array
    {
        $ids = array_column($this->db->rows("SELECT id FROM orders WHERE $where ORDER BY id DESC", ...$values), 'id');
        return ['items' => array_map($this->read(...), $ids), 'total' => count($ids)];
    }

    /** Changes the status only when it is still the old one. Says if it worked. */
    public function move(int $id, string $from, string $to): bool
    {
        return $this->db->run('UPDATE orders SET status = ? WHERE id = ? AND status = ?', $to, $id, $from) === 1;
    }

    public function mine(array $me, string $id): array
    {
        // Somebody else's order and an order that does not exist get the same answer.
        $found = $this->db->value('SELECT id FROM orders WHERE id = ? AND user_id = ?', (int) $id, $me['id']);
        return $found === false ? throw new ShopError(404, 'No such order') : $this->read($found);
    }

    public function checkout(array $me, Request $request): Response
    {
        $key = Check::text($request->header('Idempotency-Key'), 'The header Idempotency-Key');
        [$status, $id] = $this->db->write(fn () => $this->place($me['id'], $key));
        return Response::json($status, $this->read($id));
    }

    /** Runs inside of a transaction: every ShopError undoes everything. */
    private function place(int $userId, string $key): array
    {
        $before = $this->db->value('SELECT id FROM orders WHERE user_id = ? AND key = ?', $userId, $key);
        if ($before !== false) {
            return [200, $before];
        }
        $cart = $this->cart->read($userId);
        if ($cart['items'] === []) {
            throw new ShopError(409, 'Your basket is empty');
        }
        $this->db->run('INSERT INTO orders(user_id, key, total_paise) VALUES (?, ?, ?)', $userId, $key, $cart['total_paise']);
        $id = $this->db->lastId();
        foreach ($cart['items'] as ['product_id' => $product, 'name' => $name, 'price_paise' => $price, 'quantity' => $quantity]) {
            if (!$this->db->run('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', $quantity, $product, $quantity)) {
                throw new ShopError(409, "Not enough $name in stock");
            }
            $this->db->run('INSERT INTO order_items VALUES (?, ?, ?, ?, ?)', $id, $product, $name, $price, $quantity);
        }
        $this->cart->clear($userId);
        return [201, $id];
    }

    public function cancel(array $me, Request $request, string $id): array
    {
        return $this->db->write(function () use ($me, $id) {
            $order = $this->mine($me, $id);
            if (!$this->move($order['id'], 'pending', 'cancelled')) {
                throw new ShopError(409, 'Only an unpaid order can be cancelled');
            }
            foreach ($order['items'] as $item) {
                $this->db->run('UPDATE products SET stock = stock + ? WHERE id = ?', $item['quantity'], $item['product_id']);
            }
            return $this->read($order['id']);
        });
    }
}

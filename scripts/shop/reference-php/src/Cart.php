<?php
declare(strict_types=1);

namespace Shop;

/** Day 4: the basket. It stores only which product and how many. The price always comes from the shelf. */
final class Cart
{
    public function __construct(private readonly Database $db, private readonly Catalog $catalog)
    {
    }

    public function read(int $userId): array
    {
        $items = $this->db->rows(
            'SELECT product_id, name, price_paise, quantity, price_paise * quantity AS line_paise
            FROM cart_items JOIN products ON products.id = product_id
            WHERE user_id = ? ORDER BY product_id', $userId);
        return ['items' => $items, 'total_paise' => array_sum(array_column($items, 'line_paise'))];
    }

    public function put(array $me, Request $request, string $id): array
    {
        $quantity = Check::wholeNumber($request->json()['quantity'] ?? null, 'quantity', 1);
        return $this->db->write(function () use ($me, $id, $quantity) {
            $product = $this->catalog->find($id);
            if ($quantity > $product['stock']) {
                throw new ShopError(409, 'Not enough in stock');
            }
            $this->db->run('INSERT INTO cart_items VALUES (?, ?, ?)
                ON CONFLICT DO UPDATE SET quantity = excluded.quantity', $me['id'], $product['id'], $quantity);
            return $this->read($me['id']);
        });
    }

    public function remove(array $me, Request $request, string $id): Response
    {
        $this->db->run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', $me['id'], (int) $id);
        return new Response(204);
    }

    public function clear(int $userId): void
    {
        $this->db->run('DELETE FROM cart_items WHERE user_id = ?', $userId);
    }
}

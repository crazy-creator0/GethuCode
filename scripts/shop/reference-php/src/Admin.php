<?php
declare(strict_types=1);

namespace Shop;

/** Day 8: the shopkeeper's side. App puts one guard in front of every route in this file. */
final class Admin
{
    private const PAID = "status IN ('paid', 'shipped')";

    public function __construct(private readonly Database $db, private readonly Catalog $catalog, private readonly Orders $orders)
    {
    }

    public function routes(): array
    {
        return [
            ['POST', '/products', $this->add(...)],
            ['PATCH', '/products/{id}', $this->change(...)],
            ['GET', '/orders', $this->list(...)],
            ['POST', '/orders/{id}/ship', $this->ship(...)],
            ['GET', '/report', $this->report(...)],
        ];
    }

    /** The checks for each column. The names of the columns come from this list, never from the request. */
    private function check(string $field, mixed $value): string|int
    {
        return match ($field) {
            'name', 'category' => Check::text($value, $field),
            'price_paise' => Check::wholeNumber($value, $field, 1),
            'stock' => Check::wholeNumber($value, $field, 0),
        };
    }

    private function add(Request $request): Response
    {
        $data = $request->json();
        $values = array_map(fn ($field) => $this->check($field, $data[$field] ?? null), ['name', 'category', 'price_paise', 'stock']);
        $this->db->run('INSERT INTO products(name, category, price_paise, stock) VALUES (?, ?, ?, ?)', ...$values);
        return Response::json(201, $this->catalog->find((string) $this->db->lastId()));
    }

    private function change(Request $request, string $id): array
    {
        $data = $request->json();
        return $this->db->write(function () use ($data, $id) {
            $product = $this->catalog->find($id);
            foreach (['name', 'category', 'price_paise', 'stock'] as $field) {
                // isset() would call null "not sent"
                if (array_key_exists($field, $data)) {
                    $this->db->run("UPDATE products SET $field = ? WHERE id = ?", $this->check($field, $data[$field]), $product['id']);
                }
            }
            return $this->catalog->find($id);
        });
    }

    private function list(Request $request): array
    {
        if (!isset($request->query['status'])) {
            return $this->orders->list();
        }
        $status = Check::choice($request->query['status'], 'status', ['pending', 'paid', 'shipped', 'cancelled']);
        return $this->orders->list('status = ?', $status);
    }

    private function ship(Request $request, string $id): array
    {
        if ($this->db->value('SELECT 1 FROM orders WHERE id = ?', (int) $id) === false) {
            throw new ShopError(404, 'No such order');
        }
        if (!$this->orders->move((int) $id, 'paid', 'shipped')) {
            throw new ShopError(409, 'Only a paid order can be shipped');
        }
        return $this->orders->read((int) $id);
    }

    private function report(Request $request): array
    {
        $sum = $this->db->row('SELECT count(*) AS orders, coalesce(sum(total_paise), 0) AS revenue_paise FROM orders WHERE ' . self::PAID);
        $top = $this->db->rows('SELECT product_id, products.name, sum(quantity) AS quantity FROM order_items
            JOIN orders ON orders.id = order_id JOIN products ON products.id = product_id
            WHERE ' . self::PAID . ' GROUP BY product_id ORDER BY sum(quantity) DESC, product_id LIMIT 3');
        return $sum + ['top_products' => $top];
    }
}

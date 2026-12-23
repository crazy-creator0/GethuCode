<?php
declare(strict_types=1);

namespace Shop;

/** Day 1 and 2: the shelves, search and pages. */
final class Catalog
{
    private const ORDER = ['price' => 'price_paise, id', '-price' => 'price_paise DESC, id', 'name' => 'name, id'];

    public function __construct(private readonly Database $db)
    {
    }

    public function find(string $id): array
    {
        $product = preg_match('/^\d{1,15}$/D', $id) ? $this->db->row('SELECT * FROM products WHERE id = ?', (int) $id) : null;
        return $product ?? throw new ShopError(404, 'No such product');
    }

    public function search(Request $request): array
    {
        $query = $request->query;
        $order = isset($query['sort']) ? self::ORDER[Check::choice($query['sort'], 'sort', array_keys(self::ORDER))] : 'id';
        $limit = Check::numberText($query['limit'] ?? '50', 'limit', 1, 100);
        $offset = Check::numberText($query['offset'] ?? '0', 'offset', 0);

        // instr() looks for plain text, so % and _ are ordinary letters here. LIKE would treat them as wildcards.
        $where = 'instr(lower(name), lower(?)) > 0';
        $values = [Check::text($query['q'] ?? '', 'q', min: 0)];
        if (isset($query['category'])) {
            $where .= ' AND category = ?';
            $values[] = Check::text($query['category'], 'category', min: 0);
        }
        return [
            'items' => $this->db->rows("SELECT * FROM products WHERE $where ORDER BY $order LIMIT ? OFFSET ?", ...[...$values, $limit, $offset]),
            'total' => $this->db->value("SELECT count(*) FROM products WHERE $where", ...$values),
        ];
    }
}

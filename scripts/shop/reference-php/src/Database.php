<?php
declare(strict_types=1);

namespace Shop;

use PDO;

/** One SQLite file. Each request opens it again, because PHP forgets everything after a request. */
final class Database
{
    private const SCHEMA = <<<'SQL'
        CREATE TABLE products(
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price_paise INTEGER NOT NULL CHECK (price_paise > 0),
            stock INTEGER NOT NULL CHECK (stock >= 0));
        CREATE TABLE users(
            id INTEGER PRIMARY KEY,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'customer');
        CREATE TABLE sessions(
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id));
        CREATE TABLE cart_items(
            user_id INTEGER NOT NULL REFERENCES users(id),
            product_id INTEGER NOT NULL REFERENCES products(id),
            quantity INTEGER NOT NULL CHECK (quantity > 0),
            PRIMARY KEY (user_id, product_id));
        CREATE TABLE orders(
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id),
            key TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            total_paise INTEGER NOT NULL,
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
            UNIQUE (user_id, key));
        CREATE TABLE order_items(
            order_id INTEGER NOT NULL REFERENCES orders(id),
            product_id INTEGER NOT NULL REFERENCES products(id),
            name TEXT NOT NULL,
            price_paise INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            PRIMARY KEY (order_id, product_id));
        CREATE TABLE payment_events(id TEXT PRIMARY KEY);
        SQL;

    private function __construct(private readonly PDO $pdo)
    {
    }

    public static function open(string $file): self
    {
        $pdo = new PDO("sqlite:$file", options: [
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 10, // seconds to wait while somebody else writes
        ]);
        $pdo->exec('PRAGMA foreign_keys = ON');
        $db = new self($pdo);
        if ($db->isNew()) {
            $db->write($db->prepare(...));
        }
        return $db;
    }

    /** SQLite keeps this number for us. It is 0 in a new file. */
    private function isNew(): bool
    {
        return $this->value('PRAGMA user_version') === 0;
    }

    /** Creates the tables and fills the shelves. */
    private function prepare(): void
    {
        if (!$this->isNew()) {
            return; // another request was faster
        }
        $this->pdo->exec(self::SCHEMA);
        $products = json_decode((string) file_get_contents(__DIR__ . '/../products.json'), true, flags: JSON_THROW_ON_ERROR);
        foreach ($products as $p) {
            $this->run('INSERT INTO products(name, category, price_paise, stock) VALUES (?, ?, ?, ?)', $p['name'], $p['category'], $p['price_paise'], $p['stock']);
        }
        $this->pdo->exec('PRAGMA user_version = 1');
    }

    /** All or nothing. IMMEDIATE takes the pen at once: nobody else can write until we are done. */
    public function write(callable $work): mixed
    {
        $this->pdo->exec('BEGIN IMMEDIATE');
        try {
            $result = $work();
            $this->pdo->exec('COMMIT');
            return $result;
        } catch (\Throwable $e) {
            $this->pdo->exec('ROLLBACK');
            throw $e;
        }
    }

    /** Changes something. Returns how many rows changed. */
    public function run(string $sql, string|int ...$values): int
    {
        return $this->ask($sql, $values)->rowCount();
    }

    public function rows(string $sql, string|int ...$values): array
    {
        return $this->ask($sql, $values)->fetchAll();
    }

    public function row(string $sql, string|int ...$values): ?array
    {
        return $this->ask($sql, $values)->fetch() ?: null;
    }

    /** The first column of the first row, or false when there is no row. */
    public function value(string $sql, string|int ...$values): mixed
    {
        return $this->ask($sql, $values)->fetchColumn();
    }

    public function lastId(): int
    {
        return (int) $this->pdo->lastInsertId();
    }

    private function ask(string $sql, array $values): \PDOStatement
    {
        $statement = $this->pdo->prepare($sql);
        foreach (array_values($values) as $i => $value) {
            $statement->bindValue($i + 1, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
        }
        $statement->execute();
        return $statement;
    }
}

<?php
declare(strict_types=1);

namespace Shop;

use RuntimeException;

/** The settings of the shop. They come from the environment, and on your PC from the file .env. */
final readonly class Settings
{
    public function __construct(
        #[\SensitiveParameter] public string $paySecret,
        public string $adminEmail,
        #[\SensitiveParameter] public string $adminPassword,
        public string $database = 'shop.db',
    ) {
    }

    public static function load(string $file): self
    {
        $values = is_file($file) ? parse_ini_file($file, false, INI_SCANNER_RAW) : [];
        // The real environment wins, also when it is empty: "no secret" must not turn into "some secret".
        $get = function (string $name) use ($values): string {
            $value = getenv($name);
            return $value !== false ? $value : (string) ($values[$name] ?? '');
        };
        foreach (['SHOP_ADMIN_EMAIL', 'SHOP_ADMIN_PASSWORD', 'SHOP_PAY_SECRET'] as $name) {
            if ($get($name) === '') {
                throw new RuntimeException("$name is missing. Copy .env.example to .env and fill it in.");
            }
        }
        $database = $get('SHOP_DB') ?: 'shop.db';
        // PHP works in the folder public. A plain file name means the folder of the shop.
        if (!preg_match('~^(/|[A-Za-z]:|:memory:)~', $database)) {
            $database = dirname(__DIR__) . '/' . $database;
        }
        return new self($get('SHOP_PAY_SECRET'), $get('SHOP_ADMIN_EMAIL'), $get('SHOP_ADMIN_PASSWORD'), $database);
    }
}

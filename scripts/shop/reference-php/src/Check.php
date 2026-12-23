<?php
declare(strict_types=1);

namespace Shop;

/** Small checks for what comes in. Each one returns the clean value or throws a 422. */
final class Check
{
    public static function wholeNumber(mixed $value, string $name, int $min, int $max = PHP_INT_MAX): int
    {
        if (!is_int($value) || $value < $min || $value > $max) {
            throw new ShopError(422, "$name must be a whole number from $min");
        }
        return $value;
    }

    /** A whole number that came as text, from the address. */
    public static function numberText(mixed $text, string $name, int $min, int $max = PHP_INT_MAX): int
    {
        if (!is_string($text) || !preg_match('/^-?\d{1,15}$/D', $text)) {
            throw new ShopError(422, "$name must be a whole number");
        }
        return self::wholeNumber((int) $text, $name, $min, $max);
    }

    public static function text(mixed $value, string $name, int $min = 1, int $max = 100, bool $trim = true): string
    {
        if (!is_string($value) || str_contains($value, "\0")) {
            throw new ShopError(422, "$name must be a text");
        }
        $clean = $trim ? trim($value) : $value;
        $letters = mb_strlen($clean);
        if ($letters < $min || $letters > $max) {
            throw new ShopError(422, "$name needs $min to $max letters");
        }
        return $clean;
    }

    public static function choice(mixed $value, string $name, array $options): string
    {
        if (!in_array($value, $options, true)) {
            throw new ShopError(422, "$name must be one of: " . implode(', ', $options));
        }
        return $value;
    }
}

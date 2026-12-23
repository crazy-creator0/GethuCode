<?php
declare(strict_types=1);

namespace Shop;

/** An error that the customer may read. Everything else becomes a 500 without details. */
final class ShopError extends \RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

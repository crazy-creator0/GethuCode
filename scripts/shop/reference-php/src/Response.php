<?php
declare(strict_types=1);

namespace Shop;

final class Response
{
    public function __construct(public readonly int $status, public readonly string $body = '', public array $headers = [])
    {
    }

    public static function json(int $status, mixed $data, array $headers = []): self
    {
        $body = json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        return new self($status, $body, ['Content-Type' => 'application/json'] + $headers);
    }

    public function send(): void
    {
        http_response_code($this->status);
        foreach ($this->headers as $name => $value) {
            header("$name: $value");
        }
        echo $this->body;
    }
}

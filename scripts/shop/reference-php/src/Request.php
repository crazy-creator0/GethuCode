<?php
declare(strict_types=1);

namespace Shop;

/** One request. The tests build it by hand, the web page gets it from fromGlobals(). */
final readonly class Request
{
    public string $path;
    public array $query;
    private array $headers;

    public function __construct(public string $method, string $url, public string $body = '', array $headers = [])
    {
        $this->path = rawurldecode((string) parse_url($url, PHP_URL_PATH));
        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
        $this->query = $query;
        $this->headers = array_change_key_case($headers);
    }

    public static function fromGlobals(): self
    {
        $headers = [];
        foreach ($_SERVER as $name => $value) {
            if (str_starts_with($name, 'HTTP_')) {
                $headers[str_replace('_', '-', substr($name, 5))] = $value;
            }
        }
        return new self($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI'], (string) file_get_contents('php://input'), $headers);
    }

    public function header(string $name): string
    {
        return $this->headers[strtolower($name)] ?? '';
    }

    /** The body as an array of fields. Only a JSON object is one: a list or a single number is not. */
    public function json(): array
    {
        $data = json_decode($this->body);
        if (!$data instanceof \stdClass) {
            throw new ShopError(422, 'Send a JSON object');
        }
        return (array) $data;
    }
}

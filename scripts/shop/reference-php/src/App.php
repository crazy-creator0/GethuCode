<?php
declare(strict_types=1);

namespace Shop;

use Closure;

/** Joins the parts of the shop, and turns one request into one response. */
final class App
{
    private array $routes = [];

    public function __construct(private readonly Database $db, Settings $settings, private readonly Closure $log)
    {
        $accounts = new Accounts($db, $settings);
        $catalog = new Catalog($db);
        $cart = new Cart($db, $catalog);
        $orders = new Orders($db, $cart);
        $payments = new Payments($db, $orders, $settings, $log);
        $admin = new Admin($db, $catalog, $orders);

        $this->open('GET', '/', fn () => new Response(200, (string) file_get_contents(__DIR__ . '/../public/static/index.html'), ['Content-Type' => 'text/html; charset=utf-8']));
        $this->open('GET', '/health', fn () => ['status' => $db->value('SELECT count(*) FROM products') === false ? 'broken' : 'ok']);
        $this->open('GET', '/products', $catalog->search(...));
        $this->open('GET', '/products/{id}', fn ($r, $id) => $catalog->find($id));
        $this->open('POST', '/signup', $accounts->signup(...));
        $this->open('POST', '/login', $accounts->login(...));
        $this->open('POST', '/payments/webhook', $payments->webhook(...));

        // Each of these handlers gets the person who asks as its first value.
        $user = fn (Closure $handler) => fn (Request $r, string ...$id) => $handler($accounts->needUser($r), $r, ...$id);
        $this->open('GET', '/me', $user(fn ($me) => $me));
        $this->open('POST', '/logout', $user(fn ($me, $r) => $accounts->logout($r)));
        $this->open('GET', '/cart', $user(fn ($me) => $cart->read($me['id'])));
        $this->open('PUT', '/cart/items/{id}', $user($cart->put(...)));
        $this->open('DELETE', '/cart/items/{id}', $user($cart->remove(...)));
        $this->open('POST', '/orders', $user($orders->checkout(...)));
        $this->open('GET', '/orders', $user(fn ($me) => $orders->list('user_id = ?', $me['id'])));
        $this->open('GET', '/orders/{id}', $user(fn ($me, $r, $id) => $orders->mine($me, $id)));
        $this->open('POST', '/orders/{id}/cancel', $user($orders->cancel(...)));

        // One guard for the whole room. Every route that starts with /admin goes through it.
        foreach ($admin->routes() as [$method, $path, $handler]) {
            $this->open($method, "/admin$path", function (Request $r, string ...$id) use ($accounts, $handler) {
                $accounts->needShopkeeper($r);
                return $handler($r, ...$id);
            });
        }
    }

    private function open(string $method, string $path, Closure $handler): void
    {
        $pattern = '~^' . str_replace('\{id\}', '([^/]+)', preg_quote($path, '~')) . '$~D';
        $this->routes[] = [$method, $pattern, $handler];
    }

    public function handle(Request $request): Response
    {
        $id = bin2hex(random_bytes(6));
        $start = hrtime(true);
        try {
            $response = $this->answer($request);
        } catch (ShopError $e) {
            $response = Response::json($e->status, ['detail' => $e->getMessage()], $e->status === 401 ? ['WWW-Authenticate' => 'Bearer'] : []);
        } catch (\Throwable $e) {
            ($this->log)("$id $e");
            $response = Response::json(500, ['detail' => 'Something went wrong']);
        }
        $response->headers['X-Request-ID'] = $id;
        ($this->log)(sprintf('%s %s %s %d %dms', $id, $request->method, addcslashes($request->path, "\0..\37\177"), $response->status, (hrtime(true) - $start) / 1e6));
        return $response;
    }

    private function answer(Request $request): Response
    {
        foreach ($this->routes as [$method, $pattern, $handler]) {
            if ($method === $request->method && preg_match($pattern, $request->path, $found)) {
                $answer = $handler($request, ...array_slice($found, 1));
                return $answer instanceof Response ? $answer : Response::json(200, $answer);
            }
        }
        throw new ShopError(404, 'There is nothing here');
    }
}

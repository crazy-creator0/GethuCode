<?php
declare(strict_types=1);

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shop\App;
use Shop\Database;
use Shop\Request;
use Shop\Settings;

/** Tests of the shop's own promises. Each test gets an empty database in memory. */
final class ShopTest extends TestCase
{
    private const SECRET = 'test-secret';
    private App $app;

    protected function setUp(): void
    {
        $settings = new Settings(self::SECRET, 'kavi@example.com', 'admin-password');
        $this->app = new App(Database::open(':memory:'), $settings, function () {});
    }

    /** Sends one request. Returns [status, data]. */
    private function call(string $method, string $url, mixed $body = null, ?string $token = null, array $headers = []): array
    {
        $text = is_string($body) ? $body : ($body === null ? '' : json_encode($body));
        if ($token !== null) {
            $headers['Authorization'] = "Bearer $token";
        }
        $response = $this->app->handle(new Request($method, $url, $text, $headers));
        return [$response->status, json_decode($response->body, true)];
    }

    private function login(string $email = 'ravi@example.com', string $password = 'long-password'): string
    {
        $this->call('POST', '/signup', ['email' => $email, 'password' => $password]);
        return $this->call('POST', '/login', ['email' => $email, 'password' => $password])[1]['token'];
    }

    private function order(string $who, int $product = 1, int $quantity = 2, string $key = 'k1'): array
    {
        $this->call('PUT', "/cart/items/$product", ['quantity' => $quantity], $who);
        return $this->call('POST', '/orders', null, $who, ['Idempotency-Key' => $key]);
    }

    private function pay(array $order, ?int $amount = null, string $secret = self::SECRET): int
    {
        $body = json_encode(['event_id' => 'e1', 'type' => 'payment.captured', 'order_id' => $order['id'], 'amount_paise' => $amount ?? $order['total_paise']]);
        return $this->call('POST', '/payments/webhook', $body, null, ['X-Shop-Signature' => hash_hmac('sha256', $body, $secret)])[0];
    }

    private function stock(int $product = 1): int
    {
        return $this->call('GET', "/products/$product")[1]['stock'];
    }

    public function testSearchTreatsPercentAsText(): void
    {
        $this->assertSame(['100% Ragi Biscuit'], array_column($this->call('GET', '/products?q=%25')[1]['items'], 'name'));
    }

    public function testAnEmailIsUsedOnce(): void
    {
        $this->login();
        $this->assertSame(409, $this->call('POST', '/signup', ['email' => 'RAVI@example.com', 'password' => 'long-password'])[0]);
    }

    public function testWrongPasswordAndUnknownEmailLookTheSame(): void
    {
        $this->login();
        $wrong = $this->call('POST', '/login', ['email' => 'ravi@example.com', 'password' => 'wrong-password']);
        $unknown = $this->call('POST', '/login', ['email' => 'nobody@example.com', 'password' => 'wrong-password']);
        $this->assertSame(401, $wrong[0]);
        $this->assertSame($wrong, $unknown);
    }

    #[DataProvider('badQuantities')]
    public function testABadQuantityIsRefused(mixed $quantity): void
    {
        $this->assertSame(422, $this->call('PUT', '/cart/items/1', ['quantity' => $quantity], $this->login())[0]);
    }

    public static function badQuantities(): array
    {
        return ['zero' => [0], 'minus' => [-1], 'half' => [1.5], 'text' => ['2'], 'true' => [true], 'null' => [null]];
    }

    public function testCheckoutTakesTheStockOnce(): void
    {
        $who = $this->login();
        $before = $this->stock();
        $first = $this->order($who);
        $second = $this->call('POST', '/orders', null, $who, ['Idempotency-Key' => 'k1']);
        $this->assertSame([201, 200], [$first[0], $second[0]]);
        $this->assertSame($first[1], $second[1]);
        $this->assertSame($before - 2, $this->stock());
    }

    public function testAFailedCheckoutChangesNothing(): void
    {
        $ravi = $this->login();
        $meena = $this->login('meena@example.com');
        $this->call('PUT', '/cart/items/1', ['quantity' => 1], $ravi);
        $this->call('PUT', '/cart/items/9', ['quantity' => 1], $ravi);
        $this->assertSame(201, $this->order($meena, 9, 1)[0]);
        $before = $this->stock();
        $this->assertSame(409, $this->call('POST', '/orders', null, $ravi, ['Idempotency-Key' => 'k1'])[0]);
        $this->assertSame($before, $this->stock());
        $this->assertCount(2, $this->call('GET', '/cart', null, $ravi)[1]['items']);
    }

    public function testOrdersArePrivate(): void
    {
        $order = $this->order($this->login())[1];
        $this->assertSame(404, $this->call('GET', "/orders/{$order['id']}", null, $this->login('meena@example.com'))[0]);
    }

    public function testCancelGivesTheStockBackOnce(): void
    {
        $who = $this->login();
        $before = $this->stock();
        $order = $this->order($who)[1];
        $this->assertSame(200, $this->call('POST', "/orders/{$order['id']}/cancel", null, $who)[0]);
        $this->assertSame(409, $this->call('POST', "/orders/{$order['id']}/cancel", null, $who)[0]);
        $this->assertSame($before, $this->stock());
    }

    #[DataProvider('payments')]
    public function testPayments(?int $amount, string $secret, int $code, string $status): void
    {
        $who = $this->login();
        $order = $this->order($who)[1];
        $this->assertSame($code, $this->pay($order, $amount, $secret));
        $this->assertSame($status, $this->call('GET', "/orders/{$order['id']}", null, $who)[1]['status']);
    }

    public static function payments(): array
    {
        return ['right' => [null, self::SECRET, 200, 'paid'], 'too small' => [100, self::SECRET, 200, 'pending'], 'forged' => [null, 'guess', 401, 'pending']];
    }

    public function testACustomerIsNotTheShopkeeper(): void
    {
        $this->assertSame(403, $this->call('GET', '/admin/orders', null, $this->login())[0]);
    }

    public function testOldOrdersKeepTheirPrice(): void
    {
        $who = $this->login();
        $kavi = $this->login('kavi@example.com', 'admin-password');
        $order = $this->order($who)[1];
        $this->assertSame(200, $this->call('PATCH', '/admin/products/1', ['price_paise' => 1], $kavi)[0]);
        $this->assertSame($order, $this->call('GET', "/orders/{$order['id']}", null, $who)[1]);
    }

    public function testOnlyPaidOrdersShip(): void
    {
        $kavi = $this->login('kavi@example.com', 'admin-password');
        $order = $this->order($this->login())[1];
        $this->assertSame(409, $this->call('POST', "/admin/orders/{$order['id']}/ship", null, $kavi)[0]);
        $this->pay($order);
        $this->assertSame('shipped', $this->call('POST', "/admin/orders/{$order['id']}/ship", null, $kavi)[1]['status']);
    }
}

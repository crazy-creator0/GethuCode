<?php
declare(strict_types=1);

namespace Shop;

/** Day 3: who are you? Also creates the shopkeeper of Day 8. */
final class Accounts
{
    public function __construct(private readonly Database $db, private readonly Settings $settings)
    {
    }

    public function signup(Request $request): Response
    {
        [$email, $password] = $this->readLogin($request, 8);
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new ShopError(422, 'That is not an email address');
        }
        $this->prepareShopkeeper($email);
        $hash = password_hash($password, PASSWORD_DEFAULT);
        if (!$this->db->run('INSERT OR IGNORE INTO users(email, password) VALUES (?, ?)', $email, $hash)) {
            throw new ShopError(409, 'This email already has an account');
        }
        return Response::json(201, ['id' => $this->db->lastId(), 'email' => $email]);
    }

    public function login(Request $request): array
    {
        [$email, $password] = $this->readLogin($request, 0);
        $this->prepareShopkeeper($email);
        $user = $this->db->row('SELECT id, password FROM users WHERE email = ?', $email);
        if ($user === null) {
            password_hash($password, PASSWORD_DEFAULT); // takes as long as a check, so the time tells nothing
        }
        if ($user === null || !password_verify($password, $user['password'])) {
            throw new ShopError(401, 'Wrong email or password');
        }
        $token = bin2hex(random_bytes(32));
        $this->db->run('INSERT INTO sessions VALUES (?, ?)', self::tokenHash($token), $user['id']);
        return ['token' => $token];
    }

    public function logout(Request $request): Response
    {
        $this->db->run('DELETE FROM sessions WHERE token_hash = ?', self::tokenHash($this->token($request)));
        return new Response(204);
    }

    /** The person who asks, or a 401. */
    public function needUser(Request $request): array
    {
        return $this->db->row('SELECT users.id, email, role FROM sessions JOIN users ON users.id = user_id WHERE token_hash = ?', self::tokenHash($this->token($request)))
            ?? throw new ShopError(401, 'Please log in');
    }

    public function needShopkeeper(Request $request): void
    {
        if ($this->needUser($request)['role'] !== 'admin') {
            throw new ShopError(403, 'Only for the shopkeeper');
        }
    }

    private function token(Request $request): string
    {
        return preg_match('/^bearer +(\S+)$/iD', $request->header('Authorization'), $found) ? $found[1] : '';
    }

    private static function tokenHash(string $token): string
    {
        return hash('sha256', $token);
    }

    /** @return array{string, string} */
    private function readLogin(Request $request, int $minPassword): array
    {
        $data = $request->json();
        $password = Check::text($data['password'] ?? null, 'password', $minPassword, 72, trim: false);
        if (strlen($password) > 72) {
            throw new ShopError(422, 'password is too long'); // password_hash() would ignore everything after 72 bytes
        }
        return [strtolower(Check::text($data['email'] ?? null, 'email', max: 200)), $password];
    }

    /**
     * PHP has no moment "when the shop starts". So the settings are compared when this email logs in:
     * the shopkeeper always gets in with the password of today's settings.
     */
    private function prepareShopkeeper(string $email): void
    {
        $settings = $this->settings;
        if ($email !== strtolower(trim($settings->adminEmail))) {
            return;
        }
        $user = $this->db->row('SELECT password, role FROM users WHERE email = ?', $email);
        if ($user && $user['role'] === 'admin' && password_verify($settings->adminPassword, $user['password'])) {
            return;
        }
        $this->db->run(
            "INSERT INTO users(email, password, role) VALUES (?, ?, 'admin')
            ON CONFLICT(email) DO UPDATE SET password = excluded.password, role = 'admin'",
            $email, password_hash($settings->adminPassword, PASSWORD_DEFAULT),
        );
    }
}

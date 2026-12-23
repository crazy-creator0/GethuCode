// Day 3: who are you? Also creates the shopkeeper of Day 8.
import { createHash, randomBytes, scrypt, scryptSync, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Router } from 'express';
import { object, text } from './check.js';
import { ShopError } from './errors.js';

const slowHash = promisify(scrypt); // runs beside your code, so nobody else waits
const save = (salt, hash) => `${salt.toString('hex')}$${hash.toString('hex')}`;

async function hashPassword(password) {
  const salt = randomBytes(16);
  return save(salt, await slowHash(password, salt, 32));
}

async function passwordOk(password, stored) {
  const [salt, hash] = stored.split('$').map(part => Buffer.from(part, 'hex'));
  return timingSafeEqual(await slowHash(password, salt, 32), hash);
}

const NOBODY = await hashPassword(randomBytes(16).toString('hex')); // checked when the email is unknown, so both take as long
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const pleaseLogIn = () => new ShopError(401, 'Please log in', { 'WWW-Authenticate': 'Bearer' });

/** Fills req.user, or answers 401. */
export const needUser = db => (req, res, next) => {
  const [, token] = /^bearer +(\S+)$/i.exec(req.get('authorization') ?? '') ?? [];
  const user = token && db.prepare(`SELECT users.id, email, role FROM sessions JOIN users ON users.id = user_id
    WHERE token_hash = ?`).get(tokenHash(token));
  if (!user) throw pleaseLogIn();
  req.user = user;
  req.tokenHash = tokenHash(token);
  next();
};

export function needShopkeeper(req, res, next) {
  if (req.user.role !== 'admin') throw new ShopError(403, 'Only for the shopkeeper');
  next();
}

function readLogin(body, minPassword) {
  const data = object(body);
  return {
    email: text(data.email, 'email', { max: 200 }).toLowerCase(),
    password: text(data.password, 'password', { min: minPassword, max: 200, trim: false })
  };
}

export function accounts(db) {
  const router = Router();

  router.post('/signup', async (req, res) => {
    const { email, password } = readLogin(req.body, 8);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ShopError(422, 'That is not an email address');
    const hash = await hashPassword(password);
    const { changes, lastInsertRowid } = db.prepare('INSERT OR IGNORE INTO users(email, password) VALUES (?, ?)').run(email, hash);
    if (!changes) throw new ShopError(409, 'This email already has an account');
    res.status(201).json({ id: Number(lastInsertRowid), email });
  });

  router.post('/login', async (req, res) => {
    const { email, password } = readLogin(req.body, 0);
    const user = db.prepare('SELECT id, password FROM users WHERE email = ?').get(email);
    const right = await passwordOk(password, user?.password ?? NOBODY);
    if (!user || !right) throw new ShopError(401, 'Wrong email or password');
    const token = randomBytes(32).toString('base64url');
    db.prepare('INSERT INTO sessions VALUES (?, ?)').run(tokenHash(token), user.id);
    res.json({ token });
  });

  router.post('/logout', needUser(db), (req, res) => {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.tokenHash);
    res.status(204).end();
  });

  router.get('/me', needUser(db), (req, res) => res.json(req.user));
  return router;
}

export function prepareShopkeeper(db, email, password) {
  const salt = randomBytes(16);
  db.prepare(`INSERT INTO users(email, password, role) VALUES (?, ?, 'admin')
    ON CONFLICT(email) DO UPDATE SET password = excluded.password, role = 'admin'`)
    .run(email.trim().toLowerCase(), save(salt, scryptSync(password, salt, 32)));
}

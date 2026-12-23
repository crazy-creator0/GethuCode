// Small checks for what comes in. Each one returns the clean value or throws a 422.
import { ShopError } from './errors.js';

const wrong = message => new ShopError(422, message);

export function wholeNumber(value, name, min, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isInteger(value) || value < min || value > max) throw wrong(`${name} must be a whole number from ${min}`);
  return value;
}

/** A whole number that came as text, from the address. */
export function numberText(text, name, min, max) {
  if (typeof text !== 'string' || !/^-?\d{1,15}$/.test(text)) throw wrong(`${name} must be a whole number`);
  return wholeNumber(Number(text), name, min, max);
}

export function text(value, name, { min = 1, max = 100, trim = true } = {}) {
  if (typeof value !== 'string') throw wrong(`${name} must be a text`);
  const clean = trim ? value.trim() : value;
  if (clean.length < min || clean.length > max) throw wrong(`${name} needs ${min} to ${max} letters`);
  return clean;
}

export function choice(value, name, options) {
  if (!options.includes(value)) throw wrong(`${name} must be one of: ${options.join(', ')}`);
  return value;
}

export function object(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) throw wrong('Send a JSON object');
  return body;
}

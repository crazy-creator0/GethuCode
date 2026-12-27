/**
 * Node.js in the browser, small but honest: the parts of Node and Express that the lesson uses.
 * scripts/check_node.mjs runs every lesson block and every exercise here AND in real Node with real
 * Express, and fails when the output differs. Add a feature only together with a block that uses it.
 */
import { guardLoops, loopPrelude } from './loopGuard.js';

/**
 * Runs INSIDE the sandbox. It is serialised with toString, so it must not use anything outside itself.
 * options: { env, files, modules (compiled local files), web (answers for fetch), print }
 */
export function nodeKit(options) {
  'use strict';
  const o = options || {};
  const logs = [];
  const tests = [];
  const servers = new Map();
  const G = globalThis;
  const later = G.setTimeout.bind(G);

  // ---------- console, printed the way Node prints ----------
  function quote(s) {
    const q = !s.includes("'") ? "'" : !s.includes('"') ? '"' : !s.includes('`') ? '`' : "'";
    return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').split(q).join('\\' + q).replace(/^\\(['"`])$/, '$1') + q;
  }
  function inspect(v, depth, seen) {
    depth = depth || 0;
    seen = seen || [];
    if (typeof v === 'string') return quote(v);
    if (typeof v === 'function') return /^class\b/.test(Function.prototype.toString.call(v)) ? '[class ' + (v.name || '(anonymous)') + ']' : '[' + (v.constructor.name) + (v.name ? ': ' + v.name : ' (anonymous)') + ']';
    if (typeof v === 'bigint') return v + 'n';
    if (Object.is(v, -0)) return '-0';
    if (v === null || typeof v !== 'object') return String(v);
    if (seen.includes(v)) return '[Circular *1]';
    if (v instanceof Error) return depth ? '[' + v.name + ': ' + v.message + ']' : v.name + ': ' + v.message;
    if (v instanceof Date) return v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (v instanceof Buffer) return '<Buffer' + [...v].slice(0, 50).map(b => ' ' + b.toString(16).padStart(2, '0')).join('') + '>';
    if (typeof v.then === 'function') return 'Promise { <pending> }';
    const isArray = Array.isArray(v);
    const name = v.constructor && v.constructor !== Object && !isArray ? v.constructor.name : Object.getPrototypeOf(v) === null ? '[Object: null prototype]' : '';
    if (depth > 2) return isArray ? '[Array]' : '[' + (name || 'Object') + ']';
    const next = seen.concat([v]);
    const sub = x => inspect(x, depth + 1, next).split('\n').join('\n  ');
    let parts, open = '{', close = '}', head = name ? name + ' ' : '';
    if (v instanceof Map) { head = 'Map(' + v.size + ') '; parts = [...v].map(e => sub(e[0]) + ' => ' + sub(e[1])); }
    else if (v instanceof Set) { head = 'Set(' + v.size + ') '; parts = [...v].map(sub); }
    else if (isArray) { open = '['; close = ']'; parts = v.map(sub); }
    else parts = Object.keys(v).map(k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : quote(k)) + ': ' + sub(v[k]));
    if (!parts.length) return head + open + close;
    const oneLine = head + open + ' ' + parts.join(', ') + ' ' + close;
    const flat = parts.every(p => !p.includes('\n')) && parts.join('').length + parts.length <= 72;
    if (flat && (parts.length <= 6 || !isArray)) return oneLine;
    return head + open + '\n  ' + parts.join(',\n  ') + '\n' + close;
  }
  function format(args) {
    args = [...args];
    let out = '';
    if (typeof args[0] === 'string' && /%[sdjo]/.test(args[0]) && args.length > 1) {
      out = args.shift().replace(/%[sdjo]/g, m => !args.length ? m : m === '%j' ? JSON.stringify(args.shift()) : m === '%o' ? inspect(args.shift()) : String(args.shift()));
      if (args.length) out += ' ';
    }
    return out + args.map(a => typeof a === 'string' ? a : inspect(a)).join(' ');
  }
  const print = kind => function () {
    const line = format(arguments);
    logs.push(line);
    if (o.print) o.print(line, kind);
  };
  const console = { log: print('log'), info: print('log'), debug: print('log'), warn: print('warn'), error: print('err'), dir: v => print('log')(v), time() {}, timeEnd() {} };
  console.table = rows => rows.forEach(r => console.log(r));

  // ---------- Buffer ----------
  const bytesOf = s => new TextEncoder().encode(s);
  class Buffer extends Uint8Array {
    static from(v, enc) {
      if (typeof v !== 'string') return new Buffer(v);
      if (enc === 'hex') return new Buffer((v.match(/../g) || []).map(h => parseInt(h, 16)));
      if (enc === 'base64' || enc === 'base64url') return new Buffer([...atob(v.replace(/-/g, '+').replace(/_/g, '/').replace(/[^\w+/]/g, ''))].map(c => c.charCodeAt(0)));
      return new Buffer(bytesOf(v));
    }
    static alloc(n) { return new Buffer(n); }
    static byteLength(v) { return typeof v === 'string' ? bytesOf(v).length : v.length; }
    static isBuffer(v) { return v instanceof Buffer; }
    static concat(list) {
      const out = new Buffer(list.reduce((n, b) => n + b.length, 0));
      let at = 0;
      for (const b of list) { out.set(b, at); at += b.length; }
      return out;
    }
    toString(enc) {
      if (enc === 'hex') return [...this].map(b => b.toString(16).padStart(2, '0')).join('');
      if (enc === 'base64' || enc === 'base64url') {
        const s = btoa(String.fromCharCode(...this));
        return enc === 'base64' ? s : s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      }
      return new TextDecoder().decode(this);
    }
    equals(b) { return this.length === b.length && this.every((x, i) => x === b[i]); }
  }

  // ---------- node:events ----------
  // No #private fields in this function: the build turns them into helpers outside of it, and only its text goes into the page.
  const listeners = new WeakMap();
  const heard = em => { if (!listeners.has(em)) listeners.set(em, new Map()); return listeners.get(em); };
  class EventEmitter {
    on(name, fn) { heard(this).set(name, [...(heard(this).get(name) || []), fn]); return this; }
    addListener(name, fn) { return this.on(name, fn); }
    once(name, fn) {
      const one = (...a) => { this.off(name, one); fn.apply(this, a); };
      one.fn = fn;
      return this.on(name, one);
    }
    off(name, fn) {
      const list = heard(this).get(name) || [], i = list.findLastIndex(f => f === fn || f.fn === fn);
      if (i >= 0) heard(this).set(name, list.filter((_, k) => k !== i));
      return this;
    }
    removeListener(name, fn) { return this.off(name, fn); }
    listenerCount(name) { return (heard(this).get(name) || []).length; }
    emit(name, ...args) {
      const list = heard(this).get(name) || [];
      if (!list.length && name === 'error') throw args[0] instanceof Error ? args[0] : new Error('Unhandled error. (' + inspect(args[0]) + ')');
      list.forEach(fn => fn.apply(this, args));
      return list.length > 0;
    }
  }
  const eventOnce = (em, name) => new Promise((yes, no) => { em.once(name, (...a) => yes(a)); if (name !== 'error') em.once('error', no); });

  // ---------- node:crypto ----------
  const K = [], H0 = [];
  (function () {
    const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
    for (let n = 2; K.length < 64; n++) {
      let prime = true;
      for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
      if (prime) { if (H0.length < 8) H0.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); }
    }
  })();
  function sha256(msg) {
    const len = msg.length, data = new Uint8Array(((len + 8) >> 6) * 64 + 64);
    data.set(msg);
    data[len] = 128;
    const view = new DataView(data.buffer), h = H0.slice(), w = new Int32Array(64);
    view.setUint32(data.length - 8, Math.floor(len / 536870912));
    view.setUint32(data.length - 4, len << 3);
    const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let at = 0; at < data.length; at += 64) {
      for (let i = 0; i < 64; i++) {
        if (i < 16) w[i] = view.getInt32(at + i * 4);
        else {
          const a = w[i - 15], b = w[i - 2];
          w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0;
        }
      }
      let [a, b, c, d, e, f, g, k] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (k + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, k].forEach((x, i) => { h[i] = (h[i] + x) | 0; });
    }
    const out = new Buffer(32), ov = new DataView(out.buffer);
    h.forEach((x, i) => ov.setInt32(i * 4, x));
    return out;
  }
  const raw = v => typeof v === 'string' ? Buffer.from(v) : new Buffer(v);
  function hmac(key, msg) {
    key = raw(key);
    if (key.length > 64) key = sha256(key);
    const pad = x => { const b = new Buffer(64).fill(x); key.forEach((k, i) => { b[i] ^= k; }); return b; };
    return sha256(Buffer.concat([pad(92), sha256(Buffer.concat([pad(54), msg]))]));
  }
  function pbkdf1(pass, salt, size) {
    const blocks = [];
    for (let i = 1; blocks.length * 32 < size; i++) blocks.push(hmac(pass, Buffer.concat([salt, new Buffer([i >>> 24, i >>> 16, i >>> 8, i])])));
    return new Buffer(Buffer.concat(blocks).slice(0, size));
  }
  function scryptSync(pass, salt, size) {
    const N = 16384, words = 256, b = pbkdf1(raw(pass), raw(salt), 1024);
    let x = new Int32Array(b.buffer.slice(0, 1024)), y = new Int32Array(words);
    const v = new Int32Array(N * words), t = new Int32Array(16), s = new Int32Array(16);
    const mix = function () {
      for (let i = 0; i < 16; i++) t[i] = x[words - 16 + i];
      for (let block = 0; block < 16; block++) {
        for (let i = 0; i < 16; i++) { t[i] ^= x[block * 16 + i]; s[i] = t[i]; }
        const q = (a, c, d, e) => {
          let u = s[a] + s[e]; s[c] ^= (u << 7) | (u >>> 25);
          u = s[c] + s[a]; s[d] ^= (u << 9) | (u >>> 23);
          u = s[d] + s[c]; s[e] ^= (u << 13) | (u >>> 19);
          u = s[e] + s[d]; s[a] ^= (u << 18) | (u >>> 14);
        };
        for (let i = 0; i < 4; i++) { q(0, 4, 8, 12); q(5, 9, 13, 1); q(10, 14, 2, 6); q(15, 3, 7, 11); q(0, 1, 2, 3); q(5, 6, 7, 4); q(10, 11, 8, 9); q(15, 12, 13, 14); }
        const to = ((block & 1) * 8 + (block >> 1)) * 16;
        for (let i = 0; i < 16; i++) { t[i] = (t[i] + s[i]) | 0; y[to + i] = t[i]; }
      }
      const swap = x; x = y; y = swap;
    };
    for (let i = 0; i < N; i++) { v.set(x, i * words); mix(); }
    for (let i = 0; i < N; i++) {
      const j = (x[words - 16] & (N - 1)) * words;
      for (let k = 0; k < words; k++) x[k] ^= v[j + k];
      mix();
    }
    return pbkdf1(raw(pass), new Buffer(x.buffer.slice(0, 1024)), size);
  }
  const randomBytes = n => { const b = new Buffer(n); G.crypto.getRandomValues(b); return b; };
  const digest = (parts, fn) => ({ update(v) { parts.push(raw(v)); return this; }, digest(enc) { const out = fn(Buffer.concat(parts)); return enc ? out.toString(enc) : out; } });
  const onlySha = name => { if (name !== 'sha256') throw new Error('This page only knows sha256.'); };
  const crypto = {
    randomBytes,
    randomInt: (a, b) => b === undefined ? Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a)),
    randomUUID() {
      const b = randomBytes(16);
      b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      return b.toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
    },
    createHash(name) { onlySha(name); return digest([], sha256); },
    createHmac(name, key) { onlySha(name); return digest([], m => hmac(key, m)); },
    timingSafeEqual(a, b) {
      if (a.length !== b.length) throw new RangeError('Input buffers must have the same byte length');
      return Buffer.from(a).equals(b);
    },
    scryptSync,
    scrypt(p, salt, n, cb) { later(() => { let out; try { out = scryptSync(p, salt, n); } catch (e) { cb(e); return; } cb(null, out); }, 0); }
  };

  // ---------- node:path and node:fs (files live in memory) ----------
  const path = {
    sep: '/',
    normalize(p) {
      const abs = p.startsWith('/'), out = [];
      for (const s of p.split('/')) {
        if (s === '..' && out.length && out.at(-1) !== '..') out.pop();
        else if (s === '..' && abs) continue;
        else if (s && s !== '.') out.push(s);
      }
      return (abs ? '/' : '') + out.join('/') || (abs ? '/' : '.');
    },
    join: (...p) => path.normalize(p.filter(Boolean).join('/') || '.'),
    resolve(...p) { let r = ''; for (const s of ['/app', ...p]) r = s.startsWith('/') ? s : r + '/' + s; return path.normalize(r); },
    basename(p, ext) { const b = p.replace(/\/+$/, '').split('/').pop(); return ext && b.endsWith(ext) ? b.slice(0, -ext.length) : b; },
    dirname(p) { const i = p.replace(/\/+$/, '').lastIndexOf('/'); return i > 0 ? p.slice(0, i) : i === 0 ? '/' : '.'; },
    extname(p) { const b = path.basename(p), i = b.lastIndexOf('.'); return i > 0 ? b.slice(i) : ''; },
    isAbsolute: p => p.startsWith('/')
  };
  const files = new Map(), dirs = new Set(['/', '/app']);
  const addDirs = d => { for (; !dirs.has(d); d = path.dirname(d)) dirs.add(d); };
  Object.entries(o.files || {}).forEach(([name, text]) => { const p = path.resolve(name); files.set(p, String(text)); addDirs(path.dirname(p)); });
  const fsError = (code, text, call, p) => Object.assign(new Error(code + ': ' + text + ', ' + call + " '" + p + "'"), { code, syscall: call, path: p });
  const encodingOf = e => typeof e === 'string' ? e : e && e.encoding;
  const need = (p, call) => { const f = path.resolve(p); if (dirs.has(f)) throw Object.assign(new Error('EISDIR: illegal operation on a directory, read'), { code: 'EISDIR' }); if (!files.has(f)) throw fsError('ENOENT', 'no such file or directory', call, p); return f; };
  const fsSync = {
    readFileSync(p, e) { const text = files.get(need(p, 'open')); return encodingOf(e) ? text : Buffer.from(text); },
    writeFileSync(p, data, e) {
      const f = path.resolve(p);
      if (!dirs.has(path.dirname(f))) throw fsError('ENOENT', 'no such file or directory', 'open', p);
      if (e && e.flag === 'wx' && files.has(f)) throw fsError('EEXIST', 'file already exists', 'open', p);
      files.set(f, data instanceof Uint8Array ? new TextDecoder().decode(data) : String(data));
    },
    appendFileSync(p, data) { const f = path.resolve(p); fsSync.writeFileSync(p, (files.get(f) || '') + data); },
    existsSync(p) { const f = path.resolve(p); return files.has(f) || dirs.has(f); },
    mkdirSync(p, e) {
      const f = path.resolve(p);
      if (dirs.has(f)) { if (e && e.recursive) return; throw fsError('EEXIST', 'file already exists', 'mkdir', p); }
      if (!dirs.has(path.dirname(f)) && !(e && e.recursive)) throw fsError('ENOENT', 'no such file or directory', 'mkdir', p);
      addDirs(f);
    },
    readdirSync(p) {
      const d = path.resolve(p);
      if (!dirs.has(d)) throw fsError('ENOENT', 'no such file or directory', 'scandir', p);
      return [...files.keys(), ...dirs].filter(f => f !== d && path.dirname(f) === d).map(f => path.basename(f)).sort();
    },
    unlinkSync(p) { files.delete(need(p, 'unlink')); },
    rmSync(p, e) { const f = path.resolve(p); if (!fsSync.existsSync(p) && !(e && e.force)) throw fsError('ENOENT', 'no such file or directory', 'lstat', p); [...files.keys()].forEach(k => { if (k === f || k.startsWith(f + '/')) files.delete(k); }); dirs.delete(f); },
    renameSync(a, b) { const f = need(a, 'rename'); fsSync.writeFileSync(b, files.get(f)); files.delete(f); },
    copyFileSync(a, b) { fsSync.writeFileSync(b, files.get(need(a, 'copyfile'))); },
    statSync(p) { const f = path.resolve(p); if (!fsSync.existsSync(p)) throw fsError('ENOENT', 'no such file or directory', 'stat', p); return { size: files.has(f) ? bytesOf(files.get(f)).length : 4096, isFile: () => files.has(f), isDirectory: () => dirs.has(f) }; },
    accessSync(p) { if (!fsSync.existsSync(p)) throw fsError('ENOENT', 'no such file or directory', 'access', p); }
  };
  const fsPromises = {};
  Object.keys(fsSync).filter(k => k !== 'existsSync').forEach(k => {
    fsPromises[k.replace('Sync', '')] = (...a) => new Promise((yes, no) => later(() => { try { yes(fsSync[k](...a)); } catch (e) { no(e); } }, 0));
  });
  const ops = [];
  Object.keys(fsSync).forEach(k => { const real = fsSync[k]; fsSync[k] = (...a) => { ops.push(k.replace('Sync', '') + ' ' + a[0]); return real(...a); }; });
  const fs = { ...fsSync, promises: fsPromises };
  Object.keys(fsPromises).forEach(k => { fs[k] = (...a) => { const cb = a.pop(); fsPromises[k](...a).then(v => cb(null, v), cb); }; });

  // ---------- streams: async iterables, as in modern Node ----------
  class Readable extends EventEmitter {
    constructor(source) { super(); this.source = source; }
    static from(source) { return new Readable(typeof source === 'string' ? [source] : source); }
    async *[Symbol.asyncIterator]() { for await (const x of this.source) yield x; }
  }
  class Writable extends EventEmitter {
    constructor(opt) { super(); this.opt = opt || {}; }
    write(chunk) { let ok = true; this.opt.write.call(this, typeof chunk === 'string' ? Buffer.from(chunk) : chunk, 'utf8', e => { if (e) ok = e; }); return ok; }
    end(chunk) { if (chunk !== undefined) this.write(chunk); (this.opt.final || (cb => cb()))(() => {}); G.queueMicrotask(() => this.emit('finish')); }
  }
  fs.createReadStream = (p, e) => new Readable((async function* () {
    const buf = Buffer.from(files.get(need(p, 'open'))), step = (e && e.highWaterMark) || 65536, dec = new TextDecoder();
    for (let i = 0; i < buf.length; i += step) { const part = buf.slice(i, i + step); yield encodingOf(e) ? dec.decode(part, { stream: true }) : new Buffer(part); }
  })());
  fs.createWriteStream = p => { fsSync.writeFileSync(p, ''); return new Writable({ write(c, enc, cb) { fsSync.appendFileSync(p, c.toString()); cb(); } }); };
  async function pipeline(...stages) {
    let flow = stages.shift();
    if (typeof flow === 'function') flow = flow();
    for (const stage of stages) {
      if (typeof stage === 'function') flow = stage(flow);
      else { for await (const chunk of flow) { const ok = stage.write(chunk); if (ok instanceof Error) throw ok; } stage.end(); return undefined; }
    }
    return await flow;
  }
  const readline = {
    createInterface: ({ input }) => ({
      async *[Symbol.asyncIterator]() {
        let rest = '';
        for await (const chunk of input) { const lines = (rest + chunk).split(/\r?\n/); rest = lines.pop(); yield* lines; }
        if (rest) yield rest;
      },
      close() {}
    })
  };

  // ---------- node:http ----------
  const STATUS_CODES = { 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Payload Too Large', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' };
  class IncomingMessage extends EventEmitter {
    constructor(method, url, headers, chunks) {
      super();
      Object.assign(this, { method, url, headers, httpVersion: '1.1', socket: { remoteAddress: '127.0.0.1' }, complete: false });
      Object.defineProperty(this, 'chunks', { value: chunks });
    }
    setEncoding(e) { this.enc = e; return this; }
    on(name, fn) {
      super.on(name, fn);
      if (name === 'data') later(() => { this.chunks.forEach(c => this.emit('data', this.enc ? c.toString() : c)); this.emit('end'); }, 0);
      return this;
    }
    async *[Symbol.asyncIterator]() { for (const c of this.chunks) yield this.enc ? c.toString() : c; }
  }
  class ServerResponse extends EventEmitter {
    constructor(req, done) {
      super();
      this.statusCode = 200; this.headersSent = false; this.writableEnded = false; this.req = req;
      Object.defineProperties(this, { h: { value: {} }, parts: { value: [] }, done: { value: done } });
    }
    setHeader(k, v) { if (this.headersSent) throw Object.assign(new Error('Cannot set headers after they are sent to the client'), { code: 'ERR_HTTP_HEADERS_SENT' }); this.h[k.toLowerCase()] = v; return this; }
    getHeader(k) { return this.h[k.toLowerCase()]; }
    removeHeader(k) { delete this.h[k.toLowerCase()]; }
    getHeaders() { return { ...this.h }; }
    writeHead(status, headers) { Object.entries(headers || {}).forEach(([k, v]) => this.setHeader(k, v)); this.statusCode = status; this.headersSent = true; return this; }
    flushHeaders() { this.headersSent = true; }
    write(c) { if (this.writableEnded) throw new Error('write after end'); this.headersSent = true; this.parts.push(raw(c)); this.emit('part'); return true; }
    end(c) {
      if (this.writableEnded) return this;
      if (c !== undefined && c !== null) this.parts.push(raw(c));
      this.headersSent = true; this.writableEnded = true;
      later(() => { this.emit('finish'); this.emit('close'); }, 0);
      this.done(this);
      return this;
    }
  }
  class Server extends EventEmitter {
    constructor(handler) { super(); this.listening = false; if (handler) this.on('request', handler); }
    listen(port, ...rest) {
      const cb = rest.find(x => typeof x === 'function');
      if (port && typeof port === 'object') port = port.port;
      port = Number(port) || 49152 + servers.size;
      if (servers.has(port)) { later(() => { const e = Object.assign(new Error('listen EADDRINUSE: address already in use :::' + port), { code: 'EADDRINUSE', port }); this.emit('error', e); if (cb && this.express) cb(e); }, 0); return this; }
      servers.set(port, this);
      this.port = port;
      later(() => { this.listening = true; this.emit('listening'); if (cb) cb(); }, 0);
      return this;
    }
    address() { return this.port ? { address: '::', family: 'IPv6', port: this.port } : null; }
    close(cb) { servers.delete(this.port); this.listening = false; later(() => { this.emit('close'); if (cb) cb(); }, 0); return this; }
    closeAllConnections() {}
    closeIdleConnections() {}
  }
  /** Sends one request to a server, an Express app or a plain handler, without a network. */
  function request(target, method, url, opt) {
    opt = opt || {};
    const headers = { host: 'localhost:3000', connection: 'close' };
    Object.entries(opt.headers || {}).forEach(([k, v]) => { headers[k.toLowerCase()] = String(v); });
    let body = opt.body;
    if (body !== undefined && typeof body !== 'string') { body = JSON.stringify(body); if (!headers['content-type']) headers['content-type'] = 'application/json'; }
    const chunks = [];
    if (body !== undefined) {
      const buf = Buffer.from(body);
      headers['content-length'] = String(buf.length);
      for (let i = 0; i < buf.length; i += 16) chunks.push(new Buffer(buf.slice(i, i + 16)));
    }
    return new Promise((yes, no) => {
      const req = new IncomingMessage(method, url, headers, chunks);
      const answer = res => {
        clearTimeout(timer);
        const text = method === 'HEAD' ? '' : Buffer.concat(res.parts).toString();
        const type = String(res.getHeader('content-type') || '');
        let parsed = text;
        if (/json/.test(type)) try { parsed = JSON.parse(text); } catch { /* stays text */ }
        yes({ status: res.statusCode, headers: Object.fromEntries(Object.entries(res.h).map(([k, v]) => [k, Array.isArray(v) ? v.map(String) : String(v)])), body: parsed, text, ended: res.writableEnded });
      };
      const timer = later(() => {
        if (opt.wait) { answer(res); req.emit('close'); res.emit('close'); return; }
        no(new Error(method + ' ' + url + ' got no answer. Does every way through the handler end with res.end(), res.json() or next()?'));
      }, opt.wait || 1500);
      const res = new ServerResponse(req, answer);
      const crash = e => { clearTimeout(timer); no(new Error('The server crashed: ' + (e && e.message || e))); };
      if (opt.open) opt.open({ req, res });
      try {
        if (target instanceof Server) { target.emit('request', req, res); return; }
        const r = target(req, res);
        if (r && r.catch) r.catch(crash);
      } catch (e) { crash(e); }
    });
  }
  const http = { createServer: (a, b) => new Server(b || a), Server, STATUS_CODES, METHODS: ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT'] };

  // ---------- express 5 ----------
  function matcher(pattern, end) {
    const names = [];
    const src = String(pattern).replace(/\/$/, '').replace(/[.+?^$()|[\]\\]/g, '\\$&')
      .replace(/\{([^}]*)\}/g, '(?:$1)?')
      .replace(/([:*])(\w+)/g, (_, kind, name) => { names.push([name, kind]); return kind === ':' ? '([^/]+)' : '(.+)'; });
    const re = new RegExp('^' + src + (end ? '/?$' : '(?=/|$)'), 'i');
    return p => {
      const m = re.exec(p);
      if (!m) return null;
      const params = Object.create(null);
      names.forEach(([n, kind], i) => { if (m[i + 1] !== undefined) params[n] = kind === '*' ? m[i + 1].split('/').map(decodeURIComponent) : decodeURIComponent(m[i + 1]); });
      return { params, path: m[0] };
    };
  }
  function makeRouter() {
    const stack = [];
    function router(req, res, done) {
      const base = req.baseUrl || '', url = req.url, outer = req.params;
      let i = 0;
      const next = err => {
        if (err === 'route' || err === 'router') err = undefined;
        req.baseUrl = base; req.url = url; req.params = outer;
        const at = url.split('?')[0];
        while (i < stack.length) {
          const layer = stack[i++];
          if (layer.method && layer.method !== req.method && !(layer.method === 'GET' && req.method === 'HEAD') && layer.method !== 'ALL') continue;
          if (!!err !== (layer.fn.length === 4)) continue;
          const hit = layer.match(at);
          if (!hit) continue;
          req.params = { ...(layer.fn.stack ? outer : {}), ...hit.params };
          Object.setPrototypeOf(req.params, null);
          if (!layer.method) { req.baseUrl = base + hit.path; req.url = url.slice(hit.path.length) || '/'; if (!req.url.startsWith('/')) req.url = '/' + req.url; }
          let called = false;
          const step = e => { if (called) return; called = true; next(e); };
          try {
            const r = err ? layer.fn(err, req, res, step) : layer.fn(req, res, step);
            if (r && typeof r.then === 'function') r.then(null, e => step(e || new Error('Rejected promise')));
          } catch (e) { step(e); }
          return;
        }
        done(err);
      };
      next();
    }
    const add = (method, p, fns) => {
      fns = fns.flat(Infinity);
      const paths = Array.isArray(p) ? p : [p];
      fns.forEach(fn => {
        if (typeof fn !== 'function') throw new TypeError('argument handler must be a function');
        const ms = paths.map(x => x === '/' && !method ? () => ({ params: {}, path: '' }) : matcher(x, !!method));
        stack.push({ method, fn, match: at => { for (const m of ms) { const hit = m(at); if (hit) return hit; } return null; } });
      });
      return router;
    };
    router.stack = stack;
    router.use = (p, ...fns) => typeof p === 'string' || Array.isArray(p) && typeof p[0] === 'string' ? add(null, p, fns) : add(null, '/', [p, ...fns]);
    ['get', 'post', 'put', 'patch', 'delete', 'options', 'head', 'all'].forEach(m => { router[m] = (p, ...fns) => add(m.toUpperCase(), p, fns); });
    router.route = p => { const r = {}; ['get', 'post', 'put', 'patch', 'delete', 'all'].forEach(m => { r[m] = (...fns) => { router[m](p, ...fns); return r; }; }); return r; };
    return router;
  }
  const httpError = (status, message, more) => Object.assign(new Error(message), { status, statusCode: status, expose: status < 500 }, more);
  function bodyParser(type, parse, opt) {
    const units = { b: 1, kb: 1024, mb: 1048576 }, lim = (opt && opt.limit) || '100kb';
    const limit = typeof lim === 'number' ? lim : (m => m[1] * units[m[2] || 'b'])(/^([\d.]+)(b|kb|mb)?$/i.exec(lim.toLowerCase()));
    return async function parser(req, res, next) {
      const wanted = opt && opt.type ? new RegExp('^' + opt.type.replace(/[.+*]/g, c => c === '*' ? '.*' : '\\' + c), 'i') : type;
      if (req.body !== undefined || req.headers['content-length'] === undefined || !wanted.test(req.headers['content-type'] || '')) { next(); return; }
      if (Number(req.headers['content-length']) > limit) { next(httpError(413, 'request entity too large', { type: 'entity.too.large', limit, expected: Number(req.headers['content-length']) })); return; }
      const text = Buffer.concat(req.chunks).toString();
      let value;
      try { value = parse(text); } catch (e) { next(Object.assign(e, { status: 400, statusCode: 400, expose: true, type: 'entity.parse.failed', body: text })); return; }
      req.body = value;
      next();
    };
  }
  const queryOf = text => { const q = Object.create(null); new URLSearchParams(text).forEach((v, k) => { q[k] = k in q ? [].concat(q[k], v) : v; }); return q; };
  function express() {
    const router = makeRouter(), settings = { 'x-powered-by': true, env: 'development' };
    const reqExtra = {
      get(name) { return this.headers[name.toLowerCase()]; }, header(name) { return this.get(name); },
      is(t) { const c = (this.headers['content-type'] || '').split(';')[0]; return c && (c === t || c.endsWith('/' + t)) ? t : false; }
    };
    const resExtra = {
      status(c) { this.statusCode = c; return this; },
      set(k, v) { if (typeof k === 'object') Object.entries(k).forEach(([a, b]) => this.set(a, b)); else this.setHeader(k, k.toLowerCase() === 'content-type' && !/charset/.test(v) && /^text|json/.test(v) ? v + '; charset=utf-8' : Array.isArray(v) ? v : String(v)); return this; },
      header(k, v) { return this.set(k, v); },
      get(k) { return this.getHeader(k); },
      type(t) { return this.set('Content-Type', t.includes('/') ? t : { json: 'application/json', html: 'text/html', text: 'text/plain', txt: 'text/plain' }[t] || t); },
      json(v) { if (!this.getHeader('content-type')) this.set('Content-Type', 'application/json'); return this.send(JSON.stringify(v)); },
      send(v) {
        if (v !== null && typeof v === 'object' && !(v instanceof Uint8Array) || typeof v === 'boolean' || typeof v === 'number') return this.json(v);
        const text = v === undefined || v === null ? '' : v;
        if (!this.getHeader('content-type') && typeof text === 'string') this.set('Content-Type', 'text/html');
        if (this.statusCode === 204 || this.statusCode === 304) { this.removeHeader('content-type'); this.end(); return this; }
        this.setHeader('Content-Length', String(raw(text).length));
        this.end(text);
        return this;
      },
      sendStatus(c) { this.status(c).type('txt'); return this.send(STATUS_CODES[c] || String(c)); },
      location(u) { return this.set('Location', u); },
      redirect(a, b) { const code = b === undefined ? 302 : a, url = b === undefined ? a : b; this.location(url); this.status(code).type('txt'); return this.send(STATUS_CODES[code] + '. Redirecting to ' + url); },
      append(k, v) { const old = this.getHeader(k); this.setHeader(k, old ? [].concat(old, v) : v); return this; },
      cookie(name, value, c) {
        c = c || {};
        let s = name + '=' + encodeURIComponent(typeof value === 'object' ? 'j:' + JSON.stringify(value) : value);
        if (c.maxAge !== undefined) s += '; Max-Age=' + Math.floor(c.maxAge / 1000);
        s += '; Path=' + (c.path || '/');
        if (c.maxAge !== undefined || c.expires) s += '; Expires=' + (c.expires || new Date(Date.now() + c.maxAge)).toUTCString();
        if (c.httpOnly) s += '; HttpOnly';
        if (c.secure) s += '; Secure';
        if (c.sameSite) s += '; SameSite=' + (c.sameSite === true ? 'Strict' : c.sameSite[0].toUpperCase() + c.sameSite.slice(1));
        return this.append('Set-Cookie', s);
      },
      clearCookie(name) { return this.cookie(name, '', { expires: new Date(1) }); }
    };
    const page = text => '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Error</title>\n</head>\n<body>\n<pre>' + text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/\n/g, '<br>') + '</pre>\n</body>\n</html>\n';
    function app(req, res, next) {
      if (!req.app) {
        Object.assign(req, reqExtra, { app, originalUrl: req.url, protocol: 'http', secure: false, ip: '::1', hostname: 'localhost' });
        Object.defineProperty(req, 'path', { get: () => req.url.split('?')[0], configurable: true });
        Object.defineProperty(req, 'query', { get: () => queryOf(req.url.split('?')[1] || ''), configurable: true });
        Object.assign(res, resExtra, { app, locals: Object.create(null) });
        if (settings['x-powered-by']) res.setHeader('X-Powered-By', 'Express');
      }
      router(req, res, next || (err => {
        if (res.writableEnded) return;
        if (err && res.headersSent) { res.end(); return; }
        const status = err ? (err.status >= 400 && err.status) || (err.statusCode >= 400 && err.statusCode) || (res.statusCode >= 400 && res.statusCode) || 500 : 404;
        res.statusCode = status;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        if (err && status >= 500) console.error((err.name || 'Error') + ': ' + (err.message || err));
        res.end(page(err ? (settings.env === 'production' ? STATUS_CODES[status] : (err.name || 'Error') + ': ' + (err.message || err)) : 'Cannot ' + req.method + ' ' + req.originalUrl.split('?')[0]));
      }));
    }
    Object.assign(app, router, { locals: Object.create(null) });
    app.stack = router.stack;
    app.set = (k, v) => { settings[k] = v; return app; };
    app.disable = k => app.set(k, false);
    app.enable = k => app.set(k, true);
    const routeGet = router.get;
    app.get = (p, ...fns) => fns.length ? (routeGet(p, ...fns), app) : settings[p];
    ['use', 'post', 'put', 'patch', 'delete', 'options', 'head', 'all'].forEach(m => { app[m] = (...a) => { router[m](...a); return app; }; });
    app.listen = (...a) => { const s = new Server(app); s.express = true; return s.listen(...a); };
    return app;
  }
  express.Router = makeRouter;
  express.json = opt => bodyParser(/^application\/([\w.-]+\+)?json/i, text => {
    if (!text) return {};
    if (!/^\s*[[{]/.test(text)) JSON.parse('#' + text.trim());
    return JSON.parse(text);
  }, opt);
  express.urlencoded = opt => bodyParser(/^application\/x-www-form-urlencoded/i, queryOf, opt);
  express.text = opt => bodyParser(/^text\/plain/i, t => t, opt);

  // ---------- fetch: reaches the servers of this page, and the answers an exercise prepared ----------
  async function kitFetch(url, opt) {
    opt = opt || {};
    const u = new URL(url), signal = opt.signal;
    if (signal && signal.aborted) throw signal.reason;
    const local = /^(localhost|127\.0\.0\.1)$/.test(u.hostname) && servers.get(Number(u.port || 80));
    const given = !local && o.web && o.web(url, opt);
    if (!local && !given) throw Object.assign(new TypeError('fetch failed'), { cause: new Error('connect ECONNREFUSED ' + u.host) });
    const work = local ? request(local, opt.method || 'GET', u.pathname + u.search, { headers: opt.headers && opt.headers.entries ? Object.fromEntries(opt.headers) : opt.headers, body: opt.body })
      : new Promise(yes => later(() => yes({ status: given.status || 200, text: typeof given.body === 'string' ? given.body : JSON.stringify(given.body), headers: { 'content-type': 'application/json', ...given.headers } }), given.delay || 0));
    const r = await (signal ? Promise.race([work, new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason)))]) : work);
    const h = new Map(Object.entries(r.headers));
    return { status: r.status, ok: r.status >= 200 && r.status < 300, statusText: STATUS_CODES[r.status] || '', url, headers: { get: k => h.has(k.toLowerCase()) ? String(h.get(k.toLowerCase())) : null }, json: async () => JSON.parse(r.text), text: async () => r.text };
  }

  // ---------- node:assert and node:test ----------
  class AssertionError extends Error { constructor(m) { super(m); this.name = 'AssertionError'; this.code = 'ERR_ASSERTION'; } }
  function same(a, b) {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date) return +a === +b;
    if (a instanceof Error) return a.message === b.message && a.name === b.name;
    if (a instanceof Map || a instanceof Set) return a.size === b.size && same([...a], [...b]);
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
  }
  const bad = (msg, own) => { throw own instanceof Error ? own : new AssertionError(own || msg); };
  const assert = (v, m) => { if (!v) bad('The expression evaluated to a falsy value', m); };
  const fits = (e, want) => {
    if (!want) return true;
    if (want instanceof RegExp) return want.test(String(e));
    if (typeof want === 'function') return want.prototype && e instanceof want || !want.prototype && want(e) === true;
    return Object.keys(want).every(k => want[k] instanceof RegExp ? want[k].test(e[k]) : same(e[k], want[k]));
  };
  Object.assign(assert, {
    AssertionError, ok: assert,
    equal(a, b, m) { if (!Object.is(a, b)) bad('Expected values to be strictly equal:\n\n' + inspect(a) + ' !== ' + inspect(b) + '\n', m); },
    notEqual(a, b, m) { if (Object.is(a, b)) bad('Expected "actual" to be strictly unequal to: ' + inspect(b), m); },
    deepEqual(a, b, m) { if (!same(a, b)) bad('Expected values to be strictly deep-equal: ' + inspect(a) + ' and ' + inspect(b), m); },
    notDeepEqual(a, b, m) { if (same(a, b)) bad('Expected values not to be deep-equal', m); },
    match(s, re, m) { if (!re.test(s)) bad('The input did not match the regular expression ' + re + '. Input: ' + inspect(s), m); },
    fail(m) { bad('Failed', m); },
    throws(fn, want, m) { try { fn(); } catch (e) { if (!fits(e, want)) { if (want && typeof want === 'object' && !(want instanceof RegExp)) bad('The error is different: ' + e.message, m); throw e; } return; } bad('Missing expected exception.', m); },
    async rejects(p, want, m) { try { await (typeof p === 'function' ? p() : p); } catch (e) { if (!fits(e, want)) { if (want && typeof want === 'object' && !(want instanceof RegExp)) bad('The error is different: ' + e.message, m); throw e; } return; } bad('Missing expected rejection.', m); }
  });
  assert.strictEqual = assert.equal; assert.deepStrictEqual = assert.deepEqual; assert.notStrictEqual = assert.notEqual; assert.strict = assert;
  let group = { name: '', before: [], after: [], up: null };
  function test(name, opt, fn) { if (typeof opt === 'function') { fn = opt; opt = {}; } tests.push({ name, fn, opt: opt || {}, group }); return Promise.resolve(); }
  test.skip = (name, fn) => test(name, { skip: true }, fn);
  const describe = (name, fn) => { group = { name, before: [], after: [], up: group }; fn(); group = group.up; };
  const mockFn = impl => { const f = (...a) => { f.mock.calls.push({ arguments: a }); return impl ? impl(...a) : undefined; }; f.mock = { calls: [], callCount: () => f.mock.calls.length }; return f; };
  Object.assign(test, { test, it: test, describe, suite: describe, beforeEach: fn => { group.before.push(fn); }, afterEach: fn => { group.after.push(fn); }, before: fn => { let ran; group.before.push(() => ran || (ran = Promise.resolve(fn()))); }, after() {}, mock: { fn: mockFn } });
  /** Runs the tests the code has registered. */
  async function runTests() {
    const out = [];
    for (const t of tests.splice(0)) {
      const chain = [];
      for (let g = t.group; g; g = g.up) chain.unshift(g);
      const label = chain.slice(1).map(g => g.name + ' > ').join('') + t.name;
      if (t.opt.skip) { out.push({ name: label, skipped: true, ok: true }); continue; }
      let error = null;
      try {
        for (const g of chain) for (const f of g.before) await f();
        await t.fn({ mock: test.mock, test: async (n, f) => f({}) });
        for (const g of chain.reverse()) for (const f of g.after) await f();
      } catch (e) { error = e; }
      out.push({ name: label, ok: !error, error: error && String(error.message || error) });
    }
    return out;
  }

  // ---------- process, util, timers ----------
  const process = Object.assign(new EventEmitter(), {
    env: Object.assign({ NODE_ENV: 'development' }, o.env), argv: ['/usr/bin/node', '/app/server.js', ...(o.argv || [])], platform: 'linux', version: 'v26.15.1', versions: { node: '26.15.1' }, pid: 4242, exitCode: undefined,
    cwd: () => '/app', uptime: () => G.performance.now() / 1000, memoryUsage: () => ({ rss: 5e7, heapUsed: 5e6 }), nextTick: (fn, ...a) => G.queueMicrotask(() => fn(...a)),
    hrtime: { bigint: () => BigInt(Math.round(G.performance.now() * 1e6)) },
    exit(code) { process.exitCode = code === undefined ? process.exitCode || 0 : code; process.exited = true; },
    stdout: { write: s => { console.log(String(s).replace(/\n$/, '')); return true; } }
  });
  const promisify = fn => (...a) => new Promise((yes, no) => fn(...a, (e, v) => e ? no(e) : yes(v)));
  const sleep = (ms, value, opt) => new Promise((yes, no) => {
    const stop = opt && opt.signal, t = later(() => yes(value), ms);
    if (stop) stop.addEventListener('abort', () => { clearTimeout(t); no(Object.assign(new Error('The operation was aborted'), { name: 'AbortError', code: 'ABORT_ERR' })); });
  });
  // Real Node timers have unref(); the browser gives a plain number.
  const timer = make => (...a) => { const id = make(...a); return { unref() { return this; }, ref() { return this; }, hasRef: () => true, [Symbol.toPrimitive]: () => id, id }; };
  const clear = stop => t => stop(t && typeof t === 'object' ? t.id : t);

  const D = (mod, main) => ({ ...mod, default: main || mod });
  const modules = {
    events: D({ EventEmitter, once: eventOnce }, Object.assign(EventEmitter, { EventEmitter, once: eventOnce })),
    http: D(http), crypto: D(crypto), path: D(path), fs: D(fs), 'fs/promises': D(fsPromises), assert: D(assert, assert), 'assert/strict': D(assert, assert),
    test: D(test, test), process: D(process, process), buffer: D({ Buffer }), util: D({ promisify, inspect: v => inspect(v), format: (...a) => format(a) }),
    'timers/promises': D({ setTimeout: sleep, setImmediate: v => sleep(0, v) }), stream: D({ Readable, Writable }), 'stream/promises': D({ pipeline }),
    readline: D(readline), url: D({ URL, URLSearchParams, fileURLToPath: u => new URL(u).pathname }), os: D({ cpus: () => Array(4).fill({}), EOL: '\n', availableParallelism: () => 4 })
  };
  const loaded = {};
  function load(name) {
    if (name === 'express') return D(express, express);
    const key = name.replace(/^node:/, '');
    if (Object.hasOwn(modules, key)) return modules[key];
    if (/^\.{1,2}\//.test(name)) {
      if (loaded[name]) return loaded[name];
      const local = o.modules && o.modules[name];
      if (!local) throw Object.assign(new Error("Cannot find module '" + name + "'"), { code: 'ERR_MODULE_NOT_FOUND' });
      return (loaded[name] = local(kit.scope));
    }
    if (/^node:/.test(name)) throw new Error('This page does not have ' + name + '. Run this one on your PC.');
    throw Object.assign(new Error("Cannot find package '" + name + "'. In the browser only express is installed. Run this one on your PC."), { code: 'ERR_MODULE_NOT_FOUND' });
  }
  const kit = {
    scope: {
      __load: load, process, Buffer, console, fetch: kitFetch, setImmediate: fn => later(fn, 0), global: G,
      setTimeout: timer(later), setInterval: timer(G.setInterval.bind(G)), clearTimeout: clear(G.clearTimeout.bind(G)), clearInterval: clear(G.clearInterval.bind(G))
    },
    tools: { request: (t, m, u, x) => request(t && typeof t.default === 'function' ? t.default : t, m, u, x), logs, runTests, files: { ops, read: p => files.get(path.resolve(p)), has: p => files.has(path.resolve(p)), list: () => [...files.keys()].map(f => f.replace('/app/', '')).sort() }, servers, process, Buffer, sleep, same, mockFn, fetch: kitFetch }
  };
  return kit;
}

const SCOPE = ['__load', 'process', 'Buffer', 'console', 'fetch', 'setImmediate', 'global', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'];

/** ES module source to the body of an async function. Line numbers stay the same. */
export function moduleBody(source) {
  const names = [];
  const lines = s => '\n'.repeat((s.match(/\n/g) || []).length);
  const code = source
    .replace(/^import\s+(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\}|\*\s*as\s+([\w$]+))?\s*from\s*(['"])([^'"]+)\4;?/gm, (all, main, list, star, q, name) => {
      const from = `__load(${JSON.stringify(name)})`;
      return [main && `const ${main} = ${from}.default;`, star && `const ${star} = ${from};`,
        list !== undefined && `const {${list.replace(/\s+as\s+/g, ': ').replace(/\s*\n\s*/g, ' ')}} = ${from};`].filter(Boolean).join(' ') + lines(all);
    })
    .replace(/^import\s*(['"])([^'"]+)\1;?/gm, (_, q, name) => `__load(${JSON.stringify(name)});`)
    .replace(/^export\s+default\s+(async\s+function\*?|function\*?|class)(\s+[\w$]+)/gm, (_, kind, name) => { names.push('default:' + name.trim()); return kind + name; })
    .replace(/^export\s+default\s+/gm, () => { names.push('default:__default'); return 'const __default = '; })
    .replace(/^export\s+((?:async\s+)?function\*?|class|const|let|var)(\s+)([\w$]+)/gm, (_, kind, gap, name) => { names.push(name + ':' + name); return kind + gap + name; })
    .replace(/^export\s*\{([^}]*)\};?/gm, (all, list) => {
      list.split(',').map(x => x.trim()).filter(Boolean).forEach(x => { const [a, b] = x.split(/\s+as\s+/); names.push((b || a) + ':' + a); });
      return lines(all);
    });
  return { code, names };
}

const wrap = (source, kind) => {
  const { code, names } = moduleBody(source);
  return `(function(__scope){var {${SCOPE.join(',')}}=__scope;return (${kind}function(){'use strict';${code}\n;return {${names.join(',')}}})()})`;
};

/**
 * A script that defines lab(options): it runs the learner's module in a fresh Node and resolves to
 * { ...what the module exports, request, logs, runTests, files, ... }.
 */
export function nodeProgram(source, setup = {}) {
  const local = Object.entries(setup.modules || {}).map(([name, code]) => JSON.stringify(name) + ':' + wrap(code, '')).join(',');
  return `${loopPrelude(1500)}
var __kit=${nodeKit.toString()};
var __local={${local}};
var __main=${wrap(guardLoops(source, { prelude: false }), 'async ')};
async function lab(more){
  var setup=Object.assign(${JSON.stringify({ env: setup.env, files: setup.files, argv: setup.argv })},more);
  setup.modules=Object.assign({},__local,setup.modules);
  var kit=__kit(setup);
  var out=await __main(kit.scope);
  return Object.assign({},kit.tools,out,{lab:out});
}`;
}

/** Test cases say `run` (code with the exports and tools in scope) or `runCode` is built from it here. */
export function nodeCases(challenge) {
  return challenge.testCases.map(tc => {
    const setup = [];
    if (tc.web) setup.push('web:' + tc.web);
    for (const key of ['env', 'files', 'argv']) if (tc[key]) setup.push(key + ':' + JSON.stringify(tc[key]));
    if (tc.modules) setup.push('modules:{' + Object.entries(tc.modules).map(([n, c]) => JSON.stringify(n) + ':' + wrap(c, '')).join(',') + '}');
    const names = ['request', 'logs', 'runTests', 'files', 'process', 'Buffer', 'sleep', 'fetch', 'mockFn', ...(challenge.exports || [])];
    return { description: tc.description, expected: tc.expected, error: tc.error, hint: tc.hint,
      runCode: `return lab({${setup.join(',')}}).then(async function(__lab){var {${names.join(',')}}=__lab;${tc.run}\n});` };
  });
}

/** Checks a node-code exercise. executeCode is passed in, so tests can bring their own. */
export function gradeNode(executeCode, challenge, source) {
  let program;
  try {
    program = nodeProgram(source, challenge.setup);
  } catch (e) {
    return Promise.resolve({ ok: false, error: e.message, results: [] });
  }
  return executeCode(program, nodeCases(challenge), 'lab', 12000, { raw: true });
}

/** The `// try: POST /orders {"tea": 2} with Authorization: Bearer abc` lines at the end of a server example. */
export function tryLines(source) {
  return [...source.matchAll(/^\/\/ try: ([A-Z]+) (\S+)(?: (?!with )(.*?))?(?: with (.+))?$/gm)].map(([, method, url, body, headers]) => ({
    method, url, ...(body ? { body } : {}),
    headers: Object.fromEntries((headers || '').split(' and ').filter(Boolean).map(h => { const i = h.indexOf(':'); return [h.slice(0, i).trim(), h.slice(i + 1).trim()]; }))
  }));
}

/** After the module has run: send its try lines to the server and run its tests. Serialised, like nodeKit. */
export async function nodeAfterRun(kit, tries, print) {
  await kit.sleep(20);
  for (const t of tries) {
    const server = [...kit.servers.values()].at(-1);
    if (!server) { print('No server is listening. Is app.listen(…) missing?', 'err'); return; }
    if (t.body !== undefined && !t.headers['Content-Type']) t.headers['Content-Type'] = 'application/json';
    print('→ ' + t.method + ' ' + t.url + (t.body ? ' ' + t.body : ''), 'req');
    try {
      const r = await kit.request(server, t.method, t.url, { headers: t.headers, body: t.body, wait: /\/(events|stream)\b/.test(t.url) ? 400 : 0 });
      const cookie = r.headers['set-cookie'];
      if (cookie) print('  Set-Cookie: ' + [].concat(cookie).join(' | '), 'res');
      if (r.headers.location) print('  Location: ' + r.headers.location, 'res');
      const text = /^<!DOCTYPE/.test(r.text) ? (/<pre>([\s\S]*?)(<br>|<\/pre>)/.exec(r.text) || ['', r.text])[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"') : r.text;
      print('← ' + r.status + (text ? ' ' + text.trimEnd() : ''), r.status < 400 ? 'res' : 'bad');
    } catch (e) { print('✗ ' + e.message, 'err'); }
  }
  for (const t of await kit.runTests()) print((t.skipped ? '﹣ ' : t.ok ? '✔ ' : '✖ ') + t.name + (t.error ? '\n    ' + t.error.split('\n').filter(Boolean).join('\n    ') : ''), t.ok ? 'res' : 'err');
}

/** The preview page: runs the code in its own frame and prints like a terminal. */
export function nodePreviewDoc(source, setup) {
  const safe = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  let program;
  try { program = nodeProgram(source, setup); } catch (e) { program = 'throw new Error(' + JSON.stringify(e.message) + ')'; }
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:12px 14px;background:#14181f;color:#d5dbe4;font:13.5px/1.6 ui-monospace,Menlo,Consolas,monospace}' +
    'div{white-space:pre-wrap;overflow-wrap:anywhere}.warn{color:#f9e2af}.err,.bad{color:#ffb4ab}.req{color:#8ab4ff;margin-top:6px}.res{color:#9ff0c9}.note{color:#8a93a3}</style></head><body><script>' +
    'var __n=0,__h=function(){parent.postMessage({gcVizHeight:document.documentElement.scrollHeight},"*")};' +
    'function __print(t,k){if(++__n>400)return;var d=document.createElement("div");d.className=k||"log";d.textContent=__n===400?"… and more":t;document.body.appendChild(d);__h()}' +
    'function __fail(e){__print("✗ "+(e&&e.name&&e.name!=="Error"?e.name+": ":"")+(e&&e.message||e),"err")}' +
    'window.onerror=function(m){__print("✗ "+String(m).replace(/^Uncaught /,""),"err");return true};addEventListener("unhandledrejection",function(e){e.preventDefault();__fail(e.reason)});<\/script>' +
    '<script>' + safe(program) + ';var __after=' + safe(nodeAfterRun.toString()) + ';' +
    'lab({print:__print}).then(function(kit){return __after(kit,' + safe(JSON.stringify(tryLines(source))) + ',__print)}).then(function(){if(!__n)__print("Finished. Nothing was printed.","note")},__fail);<\/script></body></html>';
}

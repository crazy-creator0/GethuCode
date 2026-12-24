/**
 * A small file system in memory, with the calls that Go's js/wasm port makes (the callback style of Node's fs).
 * The compiler, the linker and the learner's program each get one. `files` maps a full path to its bytes.
 */
const DIR = { directory: true };
const enc = new TextEncoder();
const fail = code => Object.assign(new Error(code), { code });
/** Enough to say that a program without an end prints without an end. */
const MAX_OUTPUT = 200000;

export class TooMuchOutput extends Error {}

export function memfs(files, { stdin = '', cwd = '/', onWrite } = {}) {
  const entries = new Map([['/', DIR], ['/tmp', DIR]]);
  const full = p => {
    const parts = [];
    for (const part of (p.startsWith('/') ? p : cwd + '/' + p).split('/')) {
      if (part === '..') parts.pop();
      else if (part && part !== '.') parts.push(part);
    }
    return '/' + parts.join('/');
  };
  const parent = p => p.slice(0, p.lastIndexOf('/')) || '/';
  const addDirs = p => { for (let d = parent(p); !entries.has(d); d = parent(d)) entries.set(d, DIR); };
  addDirs(full(cwd) + '/x');
  for (const [p, data] of files) { addDirs(p); entries.set(p, { data, length: data.length }); }

  const open = new Map();
  let nextFd = 10, printed = 0;
  const input = { data: enc.encode(stdin), at: 0 };
  const stat = e => {
    const size = e.directory ? 0 : e.length;
    return { dev: 0, ino: 0, mode: e.directory ? 0o40755 : 0o100644, nlink: 1, uid: 0, gid: 0, rdev: 0, size, blksize: 4096, blocks: Math.ceil(size / 512), atimeMs: 0, mtimeMs: 0, ctimeMs: 0, isDirectory: () => !!e.directory };
  };
  const print = (fd, bytes) => {
    if ((printed += bytes.length) > MAX_OUTPUT) throw new TooMuchOutput();
    onWrite?.(fd, bytes);
    return bytes.length;
  };
  /** Grows by doubling, so that many small writes stay quick. */
  const grow = (e, length) => {
    if (length > e.data.length) { const more = new Uint8Array(Math.max(length, e.data.length * 2, 1024)); more.set(e.data.subarray(0, e.length)); e.data = more; }
    else if (length < e.length) e.data.fill(0, length, e.length);
    e.length = length;
  };
  /** Every call answers through its callback: with a value, or with an error that has a code. */
  const call = work => (...args) => {
    const done = args.pop();
    let value;
    try { value = work(...args); } catch (e) { if (!e.code) throw e; done(e); return; }
    done(null, value);
  };
  const need = p => { const e = entries.get(full(p)); if (!e) throw fail('ENOENT'); return e; };
  const children = p => { const start = p === '/' ? '/' : p + '/'; return [...entries.keys()].filter(k => k !== '/' && k.startsWith(start) && !k.slice(start.length).includes('/')).map(k => k.slice(start.length)); };

  const fs = {
    constants: { O_WRONLY: 1, O_RDWR: 2, O_CREAT: 64, O_EXCL: 128, O_TRUNC: 512, O_APPEND: 1024, O_DIRECTORY: 65536 },
    writeSync: print,
    write(fd, buffer, offset, length, position, done) {
      const bytes = buffer.subarray(offset, offset + length);
      if (fd < 3) { done(null, print(fd, bytes)); return; }
      const f = open.get(fd);
      if (!f) { done(fail('EBADF')); return; }
      const at = f.append ? f.entry.length : position ?? f.at;
      if (at + length > f.entry.length) grow(f.entry, at + length);
      f.entry.data.set(bytes, at);
      if (position == null) f.at = at + length;
      done(null, length);
    },
    read(fd, buffer, offset, length, position, done) {
      const f = fd === 0 ? { at: input.at, entry: { data: input.data, length: input.data.length } } : open.get(fd);
      if (!f) { done(fail('EBADF')); return; }
      if (f.entry.directory) { done(fail('EISDIR')); return; }
      const at = position ?? f.at, n = Math.max(0, Math.min(length, f.entry.length - at));
      buffer.set(f.entry.data.subarray(at, at + n), offset);
      if (fd === 0) input.at += n; else if (position == null) f.at += n;
      done(null, n);
    },
    open: call((p, flags) => {
      p = full(p);
      let entry = entries.get(p);
      if (entry && flags & 64 && flags & 128) throw fail('EEXIST');
      if (!entry) {
        if (!(flags & 64)) throw fail('ENOENT');
        if (!entries.get(parent(p))?.directory) throw fail('ENOENT');
        entries.set(p, entry = { data: new Uint8Array(0), length: 0 });
      }
      if (entry.directory && flags & 3) throw fail('EISDIR');
      if (flags & 512 && !entry.directory) { entry.data = new Uint8Array(0); entry.length = 0; }
      open.set(nextFd, { entry, at: 0, append: !!(flags & 1024) });
      return nextFd++;
    }),
    close: call(fd => { open.delete(fd); }),
    fstat: call(fd => stat(fd < 3 ? { length: 0 } : open.get(fd).entry)),
    stat: call(p => stat(need(p))),
    lstat: call(p => stat(need(p))),
    readdir: call(p => { if (!need(p).directory) throw fail('ENOTDIR'); return children(full(p)); }),
    mkdir: call(p => { p = full(p); if (entries.has(p)) throw fail('EEXIST'); if (!entries.has(parent(p))) throw fail('ENOENT'); entries.set(p, { directory: true }); }),
    rmdir: call(p => { if (!need(p).directory) throw fail('ENOTDIR'); if (children(full(p)).length) throw fail('ENOTEMPTY'); entries.delete(full(p)); }),
    unlink: call(p => { if (need(p).directory) throw fail('EISDIR'); entries.delete(full(p)); }),
    rename: call((from, to) => {
      need(from);
      [from, to] = [full(from), full(to)];
      for (const [k, e] of [...entries]) if (k === from || k.startsWith(from + '/')) { entries.delete(k); entries.set(to + k.slice(from.length), e); }
    }),
    truncate: call((p, length) => grow(need(p), length)),
    ftruncate: call((fd, length) => grow(open.get(fd).entry, length)),
    fsync: call(() => {}), chmod: call(() => {}), fchmod: call(() => {}), chown: call(() => {}), fchown: call(() => {}), lchown: call(() => {}), utimes: call(() => {}),
    readlink: call(() => { throw fail('EINVAL'); }), link: call(() => { throw fail('ENOSYS'); }), symlink: call(() => { throw fail('ENOSYS'); })
  };
  const read = p => { const e = entries.get(p); return e && !e.directory ? e.data.subarray(0, e.length) : undefined; };
  return { fs, read, chdir: p => { if (!need(p).directory) throw fail('ENOTDIR'); cwd = full(p); }, cwd: () => cwd };
}

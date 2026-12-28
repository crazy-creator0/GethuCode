const __store = {};
const __listeners = {};

globalThis.localStorage = {
  getItem: (key) => __store[key] ?? null,
  setItem: (key, value) => { __store[key] = String(value); },
  removeItem: (key) => { delete __store[key]; },
  clear: () => { Object.keys(__store).forEach(k => delete __store[k]); },
};

function makeEl() {
  return {
    className: '', textContent: '', style: {}, id: '', _children: [],
    appendChild: function(c) { if (c) this._children.push(c); },
    removeChild: function(c) { var i = this._children.indexOf(c); if (i>=0) this._children.splice(i,1); },
    querySelectorAll: function() { return []; },
    setAttribute: function() {},
    getAttribute: function() {},
    addEventListener: function() {},
    removeEventListener: function() {},
    focus: function() {},
    click: function() {},
    parentNode: null,
    classList: { add: function(){}, remove: function(){}, contains: function(){return false;} },
  };
}

globalThis.requestAnimationFrame = function(cb) { cb(); };
globalThis.cancelAnimationFrame = function() {};
globalThis.document = {
  body: Object.assign(makeEl(), { appendChild: function(c) { if (c) c.parentNode = this; } }),
  getElementById: () => null,
  createTextNode: text => ({ textContent: String(text) }),
  createElement: function() { return makeEl(); },
  addEventListener: (type, handler) => {
    if (!__listeners[type]) __listeners[type] = [];
    __listeners[type].push(handler);
  },
  removeEventListener: (type, handler) => {
    if (!__listeners[type]) return;
    __listeners[type] = __listeners[type].filter(h => h !== handler);
  },
  dispatchEvent: (event) => {
    const handlers = __listeners[event.type] || [];
    handlers.forEach(h => h(event));
  },
  querySelectorAll: () => [],
  querySelector: () => null,
  activeElement: null,
};

globalThis.window = { origin: 'http://localhost' };

Object.assign(globalThis.URL, { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} });

globalThis.KeyboardEvent = class KeyboardEvent extends Event {
  constructor(type, opts) {
    super(type);
    this.key = (opts && opts.key) || '';
    this.shiftKey = (opts && opts.shiftKey) || false;
  }
};

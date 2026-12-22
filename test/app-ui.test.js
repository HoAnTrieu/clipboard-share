const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { JSDOM } = require('jsdom');

const publicDirectory = path.join(__dirname, '..', 'public');
const htmlSource = readFileSync(path.join(publicDirectory, 'index.html'), 'utf8');
const highlightSource = readFileSync(path.join(publicDirectory, 'highlight.js'), 'utf8');
const appSource = readFileSync(path.join(publicDirectory, 'app.js'), 'utf8');

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   createdAt?: number,
 *   locked?: boolean,
 *   hasPassword?: boolean,
 *   unlocked?: boolean,
 *   expiresAt?: number,
 * }} TestBoard
 */

/**
 * @typedef {{
 *   id: string,
 *   type: string,
 *   content?: string,
 *   createdAt?: number,
 *   expiresAt?: number,
 *   [key: string]: any,
 * }} TestClip
 */

/**
 * @typedef {{
 *   method: string,
 *   url: URL,
 *   headers: Headers,
 *   body?: any,
 * }} ApiCall
 */

/** @typedef {(call: ApiCall) => Response | null | undefined | Promise<Response | null | undefined>} RequestHandler */

/**
 * @typedef {{
 *   url?: string,
 *   boards?: TestBoard[],
 *   clips?: TestClip[],
 *   handleRequest?: RequestHandler,
 *   online?: boolean,
 *   iosStandalone?: boolean,
 *   uploadStatus?: number,
 *   waitForLogin?: boolean,
 * }} BootOptions
 */

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createDeferred() {
  /** @type {() => void} */
  let resolve = () => {};
  /** @type {Promise<void>} */
  const promise = new Promise((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

async function waitFor(predicate, message = 'condition', timeout = 2500) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeout) {
    if (predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  throw new Error(`Timed out waiting for ${message}`);
}

/** @param {BootOptions} [options] */
async function bootApp(options = {}) {
  const {
    url = 'https://wklejka.test/?lang=pl',
    boards = [{ id: 'default', name: 'Schowek', createdAt: Date.now() - 60_000 }],
    clips = [],
    handleRequest,
    online = true,
    uploadStatus = 200,
  } = options;
  const dom = new JSDOM(htmlSource, {
    pretendToBeVisual: true,
    runScripts: 'outside-only',
    url,
  });
  const { window } = dom;
  if (options.iosStandalone) {
    Object.defineProperty(window.navigator, 'standalone', { value: true });
    // Use the same File implementation as the blobs returned by Node's fetch.
    window.File = File;
  }
  const calls = [];
  const scrollTargets = [];

  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value: online,
  });

  window.matchMedia = query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; },
  });
  Object.defineProperty(window, 'CSS', {
    configurable: true,
    value: { escape: value => String(value).replace(/["\\]/g, '\\$&') },
  });
  window.HTMLElement.prototype.scrollIntoView = function (options) {
    scrollTargets.push({ element: this, options });
  };

  let socket;
  const sockets = [];
  class FakeWebSocket {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;

    /** @type {(() => void) | null} */
    onclose = null;

    constructor(url) {
      this.url = url;
      socket = this;
      sockets.push(this);
      this.readyState = FakeWebSocket.CONNECTING;
    }

    close() {
      this.readyState = FakeWebSocket.CLOSED;
    }

    serverClose() {
      this.readyState = FakeWebSocket.CLOSED;
      this.onclose?.();
    }
  }
  window.WebSocket = /** @type {any} */ (FakeWebSocket);
  class FakeXMLHttpRequest {
    /** @type {(() => void) | null} */
    onload = null;
    /** @type {(() => void) | null} */
    onabort = null;
    upload = {};
    status = uploadStatus;
    statusText = uploadStatus === 401 ? 'Unauthorized' : 'OK';
    responseText = uploadStatus === 200
      ? JSON.stringify({ id: 'uploaded', type: 'file', originalName: 'old.jpg', createdAt: Date.now() })
      : JSON.stringify({ error: 'Authentication required', code: 'UNAUTHORIZED' });

    open() {}
    headers = new Headers();
    setRequestHeader(key, value) { this.headers.set(key, value); }
    getResponseHeader(name) {
      return name.toLowerCase() === 'content-type' ? 'application/json' : null;
    }
    send() {
      queueMicrotask(() => this.onload?.());
    }
    abort() {
      this.onabort?.();
    }
  }
  window.XMLHttpRequest = /** @type {any} */ (FakeXMLHttpRequest);

  window.fetch = async (input, init = {}) => {
    const requestUrl = new URL(String(input), window.location.href);
    const method = String(init.method || 'GET').toUpperCase();
    /** @type {any} */
    let body;
    if (typeof init.body === 'string' && init.body) body = JSON.parse(init.body);
    const call = { method, url: requestUrl, body, headers: new Headers(init.headers) };
    calls.push(call);

    const customResponse = await handleRequest?.(call);
    if (customResponse) return customResponse;

    if (method === 'GET' && requestUrl.pathname === '/api/boards') {
      return jsonResponse(boards);
    }
    if (method === 'GET' && /^\/api\/boards\/[^/]+\/clips$/.test(requestUrl.pathname)) {
      return jsonResponse({ items: clips, total: clips.length, nextCursor: null });
    }
    if (method === 'PUT' && /^\/api\/boards\/[^/]+\/clips\/[^/]+$/.test(requestUrl.pathname)) {
      const clipId = decodeURIComponent(requestUrl.pathname.split('/').at(-1));
      const current = clips.find(clip => clip.id === clipId) || { id: clipId, type: 'text', content: '' };
      const updated = { ...current, updatedAt: Date.now() };
      if (body?.expiresIn) updated.expiresAt = Date.now() + body.expiresIn;
      if (body?.expiresAt === null) delete updated.expiresAt;
      return jsonResponse(updated);
    }
    if (method === 'POST' && /^\/api\/boards\/[^/]+\/clips$/.test(requestUrl.pathname)) {
      return jsonResponse({
        id: `created-${calls.length}`,
        type: body?.type,
        content: body?.content,
        createdAt: Date.now(),
      });
    }
    if (method === 'POST' && requestUrl.pathname === '/api/boards') {
      return jsonResponse({
        id: `board-${calls.length}`,
        name: body?.name,
        createdAt: Date.now(),
      });
    }
    return jsonResponse({ error: `Unexpected request: ${method} ${requestUrl.pathname}` }, 404);
  };

  window.eval(highlightSource);
  window.eval(appSource);
  if (options.waitForLogin) {
    await waitFor(() => window.document.querySelector('#login-screen:not(.hidden)'), 'login screen');
  } else {
    await waitFor(
      () => window.document.querySelector('#clips')?.getAttribute('aria-busy') === 'false'
        && window.document.querySelector('#result-count')?.textContent !== '',
      'initial board and clip load',
    );
  }

  return {
    calls,
    close: () => dom.window.close(),
    document: window.document,
    receiveMessage: message => socket.onmessage({ data: JSON.stringify(message) }),
    closeSocket: () => socket.serverClose(),
    socketUrl: () => new URL(socket.url),
    socketCount: () => sockets.length,
    scrollTargets,
    window,
  };
}

test('an expired session discovered after a realtime disconnect returns to login instead of reconnecting forever', async (t) => {
  let authenticated = true;
  const app = await bootApp({
    url: 'https://clipboard.test/',
    handleRequest: async ({ url }) => {
      if (url.pathname === '/api/sync' && !authenticated) return jsonResponse({ code: 'UNAUTHORIZED' }, 401);
      if (url.pathname === '/api/auth/me') {
        return jsonResponse({ user: authenticated
          ? { id: 'admin', username: 'admin', role: 'admin' }
          : null });
      }
      return null;
    },
  });
  t.after(app.close);
  authenticated = false;
  app.closeSocket();
  await waitFor(
    () => !app.document.querySelector('#login-screen')?.classList.contains('hidden'),
    'expired session login screen',
  );
  assert.equal(app.document.querySelector('#status-text').hasAttribute('hidden'), true);
  assert.equal(app.document.querySelector('#logout-btn').classList.contains('hidden'), true);
});

test('a temporary HTTP outage during reconnect keeps the session and retries', async (t) => {
  let down = false;
  const app = await bootApp({
    handleRequest: ({ url }) => {
      if (down) return jsonResponse({ error: 'Unavailable' }, 503);
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'member', role: 'user' } });
    },
  });
  t.after(app.close);
  down = true;
  app.closeSocket();
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(app.document.getElementById('login-screen').classList.contains('hidden'));
  await waitFor(() => app.socketCount() > 1, 'retry after outage', 4000);
});

test('incorrect room password does not end the account session', async (t) => {
  const app = await bootApp({
    boards: [{ id: 'default', name: 'Clipboard' }, { id: 'family', name: 'Family', hasPassword: true }],
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'member', role: 'user' } });
      if (url.pathname.endsWith('/unlock')) return jsonResponse({ code: 'INVALID_BOARD_PASSWORD', error: 'Wrong' }, 401);
    },
  });
  t.after(app.close);
  app.document.getElementById('board-tab-family').click();
  app.document.getElementById('board-password-submit').click();
  await waitFor(() => app.document.getElementById('board-password-error').textContent === 'Wrong');
  assert.ok(app.document.getElementById('login-screen').classList.contains('hidden'));
});

test('HTTP fallback keeps a session with no account ID in open mode', async t => {
  const app = await bootApp({ url: 'https://clipboard.test/',
    handleRequest: ({ url }) => url.pathname === '/api/sync'
      ? jsonResponse({ userId: null, revision: 'one' }) : null });
  t.after(app.close);
  app.closeSocket();
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(app.document.getElementById('login-screen').classList.contains('hidden'));
  assert.equal(app.document.getElementById('status-text').textContent, 'Syncing via HTTP');
});

test('HTTP fallback shows remote clips while WebSocket handshakes fail', async (t) => {
  const clips = [];
  let revision = 'one';
  const app = await bootApp({
    clips,
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'member', role: 'user' } });
      if (url.pathname === '/api/sync') return jsonResponse({ userId: 'member', revision });
    },
  });
  t.after(app.close);
  app.closeSocket();
  await waitFor(() => app.calls.filter(call => call.url.pathname.endsWith('/clips')).length === 2);
  clips.push({ id: 'other', type: 'text', content: 'remote message', createdAt: Date.now() });
  revision = 'two';
  await waitFor(() => app.document.getElementById('clips').textContent.includes('remote message'),
    'clip from HTTP fallback', 6500);
});

test('a healthy session reconnects its WebSocket after a transient server disconnect', async (t) => {
  const app = await bootApp({
    url: 'https://clipboard.test/',
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'admin', role: 'admin' } });
      if (url.pathname === '/api/sync') return jsonResponse({ userId: 'admin', revision: 'one' });
    },
  });
  t.after(app.close);
  app.closeSocket();
  await waitFor(() => app.socketCount() > 1, 'realtime reconnect', 4000);
  assert.equal(app.document.getElementById('status-text').textContent, 'Syncing via HTTP');
});

async function pendingUpload(t) {
  const app = await bootApp({ url: 'https://clipboard.test/',
    handleRequest: ({ url }) => url.pathname === '/api/auth/me'
      ? jsonResponse({ user: { id: 'member', role: 'user' } }) : null });
  t.after(app.close);
  const xhr = new app.window.XMLHttpRequest();
  xhr.send = () => {};
  app.window.XMLHttpRequest = /** @type {any} */ (function () { return xhr; });
  const input = app.document.querySelector('#file-input');
  Object.defineProperty(input, 'files', { value: [new File(['abc'], 'test.bin')] });
  let expire = () => {};
  const schedule = app.window.setTimeout.bind(app.window);
  app.window.setTimeout = /** @type {any} */ ((fn, delay) => {
    if (delay === 120000) { expire = fn; return 123456; }
    return schedule(fn, delay);
  });
  input.dispatchEvent(new app.window.Event('change'));
  return { app, xhr: /** @type {any} */ (xhr), expire: () => expire() };
}

test('upload waits for server confirmation and times out without resending', async t => {
  const { app, xhr, expire } = await pendingUpload(t);
  xhr.upload.onprogress({ lengthComputable: true, loaded: 3, total: 3 });
  const card = app.document.querySelector('#uploading');
  assert.match(card.textContent, /Waiting for server confirmation/);
  expire();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(card.textContent, /Check the room/);
  assert.match(card.textContent, /Retry/);
});

test('upload rejects an HTML success page without losing the retry card', async t => {
  const { app, xhr } = await pendingUpload(t);
  xhr.responseText = '<html>Proxy</html>';
  xhr.onload();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(app.document.querySelector('#uploading').textContent, /Check the room/);
});

for (const status of [200, 502, 504]) {
  test(`upload keeps retry and warns on incomplete confirmation (${status})`, async t => {
    const { app, xhr } = await pendingUpload(t);
    xhr.status = status;
    xhr.responseText = JSON.stringify({ id: 'partial', type: 'file' });
    xhr.onload();
    await new Promise(resolve => setImmediate(resolve));
    assert.match(app.document.querySelector('#uploading').textContent, /Check the room/);
  });
}

test('a late upload 401 cannot sign out a new session', async t => {
  const { app, xhr } = await pendingUpload(t);
  app.window.eval('currentUser = {id:"other",role:"user"}');
  xhr.status = 401;
  xhr.onload();
  assert.ok(app.document.getElementById('login-screen').classList.contains('hidden'));
});

test('reads and uploads identify the active account when a cookie changes in another tab', async t => {
  const { app, xhr } = await pendingUpload(t);
  const read = app.calls.find(call => call.url.pathname === '/api/boards');
  assert.equal(read.headers.get('X-Clipboard-User'), 'member');
  assert.equal(xhr.headers.get('X-Clipboard-User'), 'member');
  assert.equal(app.calls[0].headers.has('X-Clipboard-User'), false);
  assert.equal(app.socketUrl().searchParams.get('userId'), 'member');
});

test('a replaced browser session clears drafts and clips before another socket can deliver data', async t => {
  let replaced = false;
  const app = await bootApp({
    clips: [{ id: 'old', type: 'text', content: 'old account', createdAt: Date.now() }],
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'old', role: 'admin' } });
      if (replaced) return jsonResponse({ code: 'SESSION_CHANGED' }, 401);
    },
  });
  t.after(app.close);
  const doc = app.document;
  const input = /** @type {HTMLTextAreaElement} */ (doc.getElementById('text-input'));
  input.value = 'private draft';
  input.dispatchEvent(new app.window.Event('input'));
  app.window.dispatchEvent(new app.window.Event('offline'));
  replaced = true;
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => doc.querySelector('#login-screen:not(.hidden)'));
  assert.equal(input.value, '');
  assert.equal(doc.querySelector('.clip'), null);
  assert.equal(doc.querySelector('#admin-btn:not(.hidden)'), null);
});

test('a failed admin operation stays visible in the open dialog and can be retried', async t => {
  const app = await bootApp({
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'admin', role: 'admin' } });
      if (url.pathname === '/api/admin/users') return jsonResponse([]);
      if (url.pathname === '/api/admin/clear-default-board') return jsonResponse({ error: 'Service unavailable' }, 503);
    },
  });
  t.after(app.close);
  app.window.confirm = () => true;
  const doc = app.document;
  doc.getElementById('admin-btn').click();
  /** @type {HTMLElement} */ (doc.querySelector('.admin-tab[data-tab=settings]')).click();
  const button = /** @type {HTMLButtonElement} */ (doc.getElementById('clear-default-btn'));
  button.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(doc.querySelector('#admin-modal[open] [role=alert]')?.textContent, 'Service unavailable');
  assert.equal(button.disabled, false);
});

test('an upload 401 returns the user to login instead of leaving a failed upload card active', async (t) => {
  const app = await bootApp({
    url: 'https://clipboard.test/',
    uploadStatus: 401,
    handleRequest: async ({ url }) => url.pathname === '/api/auth/me'
      ? jsonResponse({ user: { id: 'admin', username: 'admin', role: 'admin' } }) : null,
  });
  t.after(app.close);
  const input = app.document.querySelector('#file-input');
  const file = new File(['old image'], 'old.jpg', { type: 'image/jpeg' });
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  input.dispatchEvent(new app.window.Event('change'));
  await waitFor(
    () => !app.document.querySelector('#login-screen')?.classList.contains('hidden'),
    'upload authentication login screen',
  );
  assert.equal(app.document.querySelectorAll('.clip-uploading').length, 0);
});

test('the initial English page and member session use MyClipboard branding and member controls', async (t) => {
  const app = await bootApp({
    url: 'https://clipboard.test/',
    handleRequest: async ({ url }) => url.pathname === '/api/auth/me'
      ? jsonResponse({ user: { id: 'family', username: 'family', role: 'user' } }) : null,
  });
  t.after(app.close);
  app.receiveMessage({ type: 'clip-added', boardId: 'default', clip: {
    id: 'note', type: 'text', content: 'hello', createdAt: Date.now(),
  } });
  assert.equal(app.document.title, 'MyClipboard');
  assert.equal(app.document.getElementById('board-tab-default').draggable, false);
  assert.equal(app.document.getElementById('storage-export').hidden, true);
  const initial = new JSDOM(htmlSource).window.document;
  assert.equal(initial.querySelector('textarea').placeholder, 'Type or paste text here...');
  assert.equal(initial.querySelector('#send-btn').textContent, 'Send');
  assert.equal(initial.querySelector('#tabs').getAttribute('aria-label'), 'Clipboard tabs');
});

test('drafts follow the signed-in account and logout clears filters and pending input', async t => {
  const member = { id: 'first', role: 'user' };
  const admin = { id: 'second', role: 'admin' };
  const app = await bootApp({
    handleRequest: ({ url, body }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: member });
      if (url.pathname === '/api/auth/logout') return jsonResponse({ ok: true });
      if (url.pathname === '/api/auth/login') return jsonResponse({ user: body.username === 'first' ? member : admin });
    },
  });
  t.after(app.close);
  const doc = app.document;
  const input = /** @type {HTMLTextAreaElement} */ (doc.getElementById('text-input'));
  const search = /** @type {HTMLInputElement} */ (doc.getElementById('search-input'));
  const filter = /** @type {HTMLSelectElement} */ (doc.getElementById('type-filter'));
  const scope = /** @type {HTMLSelectElement} */ (doc.getElementById('cleanup-scope'));
  const switchUser = async id => {
    doc.getElementById('logout-btn').click();
    await waitFor(() => doc.querySelector('#login-screen:not(.hidden)'));
    app.window.dispatchEvent(new app.window.Event('beforeunload'));
    /** @type {HTMLInputElement} */ (doc.getElementById('login-username')).value = id;
    doc.getElementById('login-form').dispatchEvent(new app.window.Event('submit', { cancelable: true }));
    await waitFor(() => doc.getElementById('board-tab-default')
      && doc.getElementById('clips').getAttribute('aria-busy') === 'false');
  };
  input.value = 'member draft';
  input.dispatchEvent(new app.window.Event('input'));
  search.value = 'secret search';
  search.dispatchEvent(new app.window.Event('input'));
  filter.value = 'file';
  filter.dispatchEvent(new app.window.Event('change'));
  await switchUser('second');
  assert.deepEqual([input.value, search.value, filter.value], ['', '', 'all']);
  assert.equal(scope.options[1].disabled, false);
  scope.value = 'all';
  input.value = 'admin draft';
  input.dispatchEvent(new app.window.Event('input'));
  await switchUser('first');
  assert.equal(input.value, 'member draft');
  assert.equal(scope.value, 'board');
  assert.equal(scope.options[1].disabled, true);
});

test('an offline startup retries the session on reconnect without showing private data first', async t => {
  let offline = true;
  const app = await bootApp({
    url: 'https://clipboard.test/?lang=en', waitForLogin: true, online: false,
    handleRequest: ({ url }) => {
      if (url.pathname !== '/api/auth/me') return;
      if (offline) throw new TypeError('Network offline');
      return jsonResponse({ user: { id: 'first', role: 'user' } });
    },
  });
  t.after(app.close);
  assert.equal(app.socketCount(), 0);
  assert.equal(app.document.getElementById('board-tab-default'), null);
  offline = false;
  Object.defineProperty(app.window.navigator, 'onLine', { value: true });
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => app.document.getElementById('board-tab-default'), 'automatic session recovery');
  assert.equal(app.socketCount(), 1);
  assert.ok(app.document.querySelector('#login-screen.hidden'));
});

test('a signed-out browser stays signed out when the network returns', async t => {
  const app = await bootApp({
    waitForLogin: true,
    handleRequest: ({ url }) => url.pathname === '/api/auth/me' ? jsonResponse({ user: null }) : null,
  });
  t.after(app.close);
  app.window.dispatchEvent(new app.window.Event('online'));
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(app.document.querySelector('#login-screen:not(.hidden)'));
  assert.equal(app.socketCount(), 0);
  assert.equal(app.calls.length, 1);
});

test('the cached app retries a failed session read even if the browser never fires online', async t => {
  let reachable = false;
  const app = await bootApp({
    waitForLogin: true,
    handleRequest: ({ url }) => {
      if (url.pathname !== '/api/auth/me') return;
      if (!reachable) throw new TypeError('Failed to fetch');
      return jsonResponse({ user: { id: 'member', role: 'user' } });
    },
  });
  t.after(app.close);
  assert.ok(app.window.navigator.onLine);
  assert.equal(app.socketCount(), 0);
  reachable = true;
  await waitFor(() => app.document.getElementById('board-tab-default'), 'silent network recovery', 3500);
  assert.equal(app.socketCount(), 1);
  assert.ok(app.document.querySelector('#login-screen.hidden'));
});

test('a member cleanup request always applies to the current room', async t => {
  const app = await bootApp({
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'member', role: 'user' } });
      if (url.pathname === '/api/status') return jsonResponse({ storage: {} });
      if (url.pathname === '/api/maintenance/cleanup') return jsonResponse({ matched: { clips: 0 } });
    },
  });
  t.after(app.close);
  app.document.getElementById('storage-btn').click();
  const scope = /** @type {HTMLSelectElement} */ (app.document.getElementById('cleanup-scope'));
  assert.equal(scope.options[1].disabled, true);
  scope.value = 'all';
  app.document.getElementById('cleanup-preview').click();
  const call = app.calls.find(c => c.url.pathname === '/api/maintenance/cleanup');
  assert.equal(call.body.boardId, 'default');
});

test('a late text send cannot populate the next account or erase its draft', async t => {
  const pending = createDeferred();
  const app = await bootApp({
    handleRequest: async ({ method, url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'first', role: 'user' } });
      if (url.pathname === '/api/auth/logout') return jsonResponse({ ok: true });
      if (url.pathname === '/api/auth/login') return jsonResponse({ user: { id: 'second', role: 'user' } });
      if (method === 'POST' && url.pathname.endsWith('/clips')) {
        await pending.promise;
        return jsonResponse({ id: 'late', type: 'text', content: 'same draft', createdAt: Date.now() });
      }
    },
  });
  t.after(app.close);
  const doc = app.document;
  const input = /** @type {HTMLTextAreaElement} */ (doc.getElementById('text-input'));
  input.value = 'same draft';
  input.dispatchEvent(new app.window.Event('input'));
  doc.getElementById('send-btn').click();
  await waitFor(() => app.calls.some(c => c.method === 'POST' && c.url.pathname.endsWith('/clips')));
  doc.getElementById('logout-btn').click();
  await waitFor(() => doc.querySelector('#login-screen:not(.hidden)'));
  doc.getElementById('login-form').dispatchEvent(new app.window.Event('submit', { cancelable: true }));
  await waitFor(() => doc.getElementById('board-tab-default')
    && doc.getElementById('clips').getAttribute('aria-busy') === 'false');
  input.value = 'same draft';
  input.dispatchEvent(new app.window.Event('input'));
  pending.resolve();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(input.value, 'same draft');
  assert.equal(doc.querySelector('[data-id=late]'), null);
});

test('an unlock broadcast restores clip controls without clearing the room password grant', async t => {
  const room = { id: 'family', name: 'Family', hasPassword: true };
  const app = await bootApp({
    boards: [{ ...room, unlocked: true }],
    clips: [{ id: 'note', type: 'text', content: 'shared', createdAt: Date.now() }],
  });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('selection-toggle').click();
  doc.getElementById('select-all-visible').click();
  app.receiveMessage({ type: 'board-updated', board: { ...room, locked: true } });
  assert.equal(doc.querySelector('[data-action=pin]'), null);
  assert.ok(doc.getElementById('selection-toolbar').hidden);
  app.receiveMessage({ type: 'board-updated', board: room });
  assert.ok(doc.querySelector('[data-action=pin]'));
  assert.equal(doc.querySelector('#board-tab-family .tab-state'), null);
});

test('editing text survives a new clip and a background refresh but stops on lock', async t => {
  const clip = { id: 'note', type: 'text', content: 'original', createdAt: Date.now() };
  const app = await bootApp({ url: 'https://clipboard.test/', clips: [clip] });
  t.after(app.close);
  const doc = app.document;
  const edit = Array.from(doc.querySelectorAll('#clips button')).find(b => b.textContent === 'Edit');
  /** @type {HTMLButtonElement} */ (edit).click();
  const editor = /** @type {HTMLTextAreaElement} */ (doc.querySelector('.clip-editor'));
  editor.focus();
  editor.value = 'work in progress';
  editor.setSelectionRange(2, 6);
  app.receiveMessage({ type: 'clip-added', boardId: 'default', clip: { ...clip, id: 'another', content: 'second' } });
  assert.equal(doc.activeElement, editor);
  assert.equal(editor.selectionStart, 2);
  assert.match(doc.getElementById('clips').textContent, /second/);
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => doc.querySelectorAll('#clips .clip').length === 1);
  assert.equal(doc.activeElement, editor);
  assert.equal(editor.value, 'work in progress');
  app.receiveMessage({ type: 'board-updated', board: { id: 'default', name: 'Clipboard', locked: true } });
  assert.equal(doc.querySelector('.clip-editor'), null);
});

test('a refresh keeps the loaded page containing an unsaved edit', async t => {
  const first = { id: 'first', type: 'text', content: 'first', createdAt: 2 };
  const last = { id: 'last', type: 'text', content: 'last', createdAt: 1 };
  const app = await bootApp({
    url: 'https://clipboard.test/',
    handleRequest: ({ url }) => {
      if (!url.pathname.endsWith('/clips')) return;
      return jsonResponse(url.searchParams.has('cursor')
        ? { items: [last], total: 2, nextCursor: null }
        : { items: [first], total: 2, nextCursor: 'more' });
    },
  });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('load-more').click();
  await waitFor(() => doc.querySelector('[data-id=last]'));
  const edit = Array.from(doc.querySelectorAll('[data-id=last] button')).find(b => b.textContent === 'Edit');
  /** @type {HTMLButtonElement} */ (edit).click();
  const editor = /** @type {HTMLTextAreaElement} */ (doc.querySelector('.clip-editor'));
  editor.value = 'editing later page';
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => app.calls.filter(c => c.url.pathname.endsWith('/clips')).length > 2
    && doc.getElementById('clips').getAttribute('aria-busy') === 'false');
  assert.equal(doc.querySelector('.clip-editor'), editor);
  editor.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(doc.querySelector('.clip-editor'), null);
  assert.equal(doc.querySelector('[data-id=last] pre').textContent, 'last');
});

test('a background refresh leaves a private link password entry intact', async t => {
  const app = await bootApp({
    url: 'https://clipboard.test/#clip=family:note',
    boards: [{ id: 'default', name: 'Clipboard' }, { id: 'family', name: 'Family', hasPassword: true }],
  });
  t.after(app.close);
  await waitFor(() => app.document.querySelector('#board-password-modal[open]'));
  const field = /** @type {HTMLInputElement} */ (app.document.getElementById('board-password-input'));
  field.value = 'typing';
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => app.calls.filter(c => c.url.pathname.endsWith('/clips')).length === 2);
  await new Promise(resolve => app.window.requestAnimationFrame(resolve));
  assert.equal(field.value, 'typing');
});

test('a private clip link keeps its target through the room password dialog', async t => {
  const room = { id: 'family', name: 'Family', hasPassword: true, unlocked: false };
  const app = await bootApp({
    url: 'https://clipboard.test/?lang=en#clip=family:note',
    boards: [{ id: 'default', name: 'Clipboard' }, room],
    handleRequest: ({ url }) => {
      if (url.pathname.endsWith('/unlock')) return jsonResponse({ ...room, unlocked: true });
      if (url.pathname === '/api/boards/family/clips') return jsonResponse({
        items: [{ id: 'note', type: 'text', content: 'target', createdAt: Date.now() }], total: 1,
      });
    },
  });
  t.after(app.close);
  const doc = app.document;
  await waitFor(() => doc.querySelector('#board-password-modal[open]'));
  assert.doesNotMatch(doc.getElementById('clips').textContent, /target/);
  doc.getElementById('board-password-submit').click();
  await waitFor(() => doc.querySelector('li[data-id=note]'));
  assert.equal(app.window.location.hash, '#clip=family:note');
  await waitFor(() => doc.activeElement?.getAttribute('data-id') === 'note');
});

test('cancelling a private link stops later synchronizations from reopening the dialog', async t => {
  const app = await bootApp({
    url: 'https://clipboard.test/?lang=en#clip=family:note',
    boards: [{ id: 'default', name: 'Clipboard' }, { id: 'family', name: 'Family', hasPassword: true }],
  });
  t.after(app.close);
  await waitFor(() => app.document.querySelector('#board-password-modal[open]'));
  app.document.getElementById('board-password-cancel').click();
  await new Promise(resolve => app.window.requestAnimationFrame(resolve));
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => app.calls.filter(c => c.url.pathname.endsWith('/clips')).length === 2);
  assert.equal(app.window.location.hash, '');
  assert.equal(app.document.querySelector('#board-password-modal[open]'), null);
});

test('an open media preview survives unrelated realtime messages and refreshes', async t => {
  const media = { id: 'song', type: 'file', originalName: 'song.wav', fileUrl: '/api/files/sound', createdAt: Date.now() };
  const app = await bootApp({ clips: [media] });
  t.after(app.close);
  const doc = app.document;
  /** @type {HTMLButtonElement} */ (doc.querySelector('.media-load-button')).click();
  const player = doc.querySelector('audio');
  assert.ok(player);
  app.receiveMessage({ type: 'clip-added', boardId: 'default',
    clip: { id: 'new', type: 'text', content: 'a new text', createdAt: Date.now() + 1 } });
  assert.equal(doc.querySelector('audio'), player);
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => doc.querySelectorAll('#clips .clip').length === 1);
  assert.equal(doc.querySelector('audio'), player);
});

test('clearing the shared clipboard removes its clips from another browser immediately', async t => {
  const app = await bootApp({ clips: [{ id: 'note', type: 'text', content: 'discard me', createdAt: Date.now() }] });
  t.after(app.close);
  app.receiveMessage({ type: 'board-cleared', boardId: 'default' });
  assert.equal(app.document.querySelector('#clips .clip'), null);
  assert.ok(app.document.querySelector('#clips .empty-state'));
});

test('a delayed read cannot resurrect a cleared clip or keep its share open', async t => {
  const note = { id: 'note', type: 'text', content: 'discard me', createdAt: Date.now() };
  const read = createDeferred();
  let delay = false;
  const app = await bootApp({ clips: [note], handleRequest: async ({ url }) => {
    if (delay && url.pathname.endsWith('/clips')) {
      await read.promise;
      return jsonResponse({ items: [note], total: 1 });
    }
  } });
  t.after(app.close);
  const doc = app.document;
  /** @type {HTMLButtonElement} */ (doc.querySelector('#clips [data-action=share]')).click();
  delay = true;
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => doc.getElementById('clips').getAttribute('aria-busy') === 'true');
  app.receiveMessage({ type: 'board-cleared', boardId: 'default' });
  app.receiveMessage({ type: 'clip-added', boardId: 'default', clip: { ...note, id: 'second', content: 'new' } });
  read.resolve();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(doc.querySelector('#share-modal[open]'), null);
  assert.equal(doc.querySelector('[data-id=note]'), null);
  assert.ok(doc.querySelector('[data-id=second]'));
});

test('deleting an individual clip closes the share dialog on another browser', async t => {
  const app = await bootApp({ clips: [{ id: 'note', type: 'text', content: 'old', createdAt: Date.now() }] });
  t.after(app.close);
  const doc = app.document;
  /** @type {HTMLButtonElement} */ (doc.querySelector('#clips [data-action=share]')).click();
  app.receiveMessage({ type: 'clip-deleted', boardId: 'default', clipId: 'note' });
  assert.equal(doc.querySelector('#share-modal[open]'), null);
});

test('a removed room cannot be selected by an in-flight password reply', async t => {
  const room = { id: 'family', name: 'Family', hasPassword: true };
  const wait = createDeferred();
  const app = await bootApp({
    boards: [{ id: 'default', name: 'Clipboard' }, room],
    handleRequest: async ({ url }) => {
      if (!url.pathname.endsWith('/unlock')) return;
      await wait.promise;
      return jsonResponse({ ...room, unlocked: true });
    },
  });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('board-tab-family').click();
  doc.getElementById('board-password-submit').click();
  app.receiveMessage({ type: 'board-deleted', boardId: room.id });
  wait.resolve();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(doc.querySelector('#board-password-modal[open]'), null);
  assert.ok(doc.getElementById('board-tab-default').classList.contains('active'));
  assert.equal(app.calls.some(call => call.url.pathname === '/api/boards/family/clips'), false);
});

test('clearing the shared tab from a private room preserves the active room and its results', async t => {
  const app = await bootApp({
    boards: [{ id: 'default', name: 'Clipboard' }, { id: 'family', name: 'Family' }],
    handleRequest: ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'owner', role: 'admin' } });
      if (url.pathname === '/api/admin/clear-default-board') return jsonResponse({ ok: true });
      if (url.pathname === '/api/boards/family/clips') return jsonResponse({
        items: [{ id: 'private', type: 'text', content: 'private note', createdAt: Date.now() }], total: 1,
      });
    },
  });
  t.after(app.close);
  const doc = app.document;
  app.window.confirm = () => true;
  doc.getElementById('board-tab-family').click();
  await waitFor(() => doc.querySelector('[data-id=private]'));
  doc.getElementById('clear-default-btn').click();
  await new Promise(resolve => setImmediate(resolve));
  app.receiveMessage({ type: 'board-cleared', boardId: 'default' });
  app.receiveMessage({ type: 'clip-added', boardId: 'family',
    clip: { id: 'second', type: 'text', content: 'more', createdAt: Date.now() } });
  assert.equal(doc.querySelectorAll('#clips li.clip').length, 2);
  assert.ok(doc.querySelector('[data-id=private]'));
});

test('removing a room closes its share even when the room disappeared during fallback', async t => {
  const boards = [{ id: 'default', name: 'Clipboard' }, { id: 'family', name: 'Family' }];
  const app = await bootApp({ boards, handleRequest: ({ url }) => {
    if (url.pathname === '/api/boards/family/clips') return jsonResponse({
      items: [{ id: 'private', type: 'text', content: 'private note', createdAt: Date.now() }], total: 1,
    });
  } });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('board-tab-family').click();
  await waitFor(() => doc.querySelector('#clips [data-action=share]'));
  /** @type {HTMLButtonElement} */ (doc.querySelector('#clips [data-action=share]')).click();
  boards.pop();
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => !doc.getElementById('board-tab-family'));
  assert.equal(doc.querySelector('#share-modal[open]'), null);
  assert.equal(doc.querySelector('[data-id=private]'), null);
});

test('a database reset closes private shares and removes stale tabs on other devices', async t => {
  const boards = [{ id: 'default', name: 'Clipboard' }, { id: 'family', name: 'Family' }];
  const clips = [{ id: 'note', type: 'text', content: 'private note', createdAt: Date.now() }];
  const app = await bootApp({ boards, clips });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('board-tab-family').click();
  await waitFor(() => doc.querySelector('#clips [data-action=share]'));
  /** @type {HTMLButtonElement} */ (doc.querySelector('#clips [data-action=share]')).click();
  assert.ok(doc.querySelector('#share-modal[open]'));
  boards.pop();
  clips.pop();
  app.receiveMessage({ type: 'db-reset' });
  assert.equal(doc.querySelector('#share-modal[open]'), null);
  assert.doesNotMatch(doc.getElementById('clips').textContent, /private note/);
  await waitFor(() => !doc.getElementById('board-tab-family'));
  assert.equal(doc.getElementById('board-tab-default').getAttribute('aria-selected'), 'true');
});

test('room revocation hides private clips immediately even with delayed and failed reads', async (t) => {
  const room = { id: 'private', name: 'Private', hasPassword: true, unlocked: true };
  const pending = createDeferred();
  let delayReads = false;
  const app = await bootApp({
    boards: [{ id: 'default', name: 'Clipboard' }, room],
    handleRequest: async ({ url }) => {
      if (url.pathname === '/api/boards/private/clips') {
        if (delayReads) await pending.promise;
        return jsonResponse({
          items: [{ id: 'secret', type: 'text', content: 'private note', createdAt: Date.now() }],
          total: 1, nextCursor: null,
        });
      }
      if (delayReads) return jsonResponse({ error: 'Unavailable' }, 503);
    },
  });
  t.after(app.close);
  const doc = app.document;
  const clips = doc.querySelector('#clips');
  doc.getElementById('board-tab-private').click();
  await waitFor(() => clips.textContent.includes('private note'));
  const update = { type: 'board-updated', board: { ...room, name: 'Renamed', unlocked: false } };
  app.receiveMessage({ ...update, unlocksRevoked: false });
  assert.equal(doc.querySelector('#board-heading').textContent, 'Renamed');
  assert.equal(doc.querySelector('#board-tab-private .tab-state'), null);
  assert.match(clips.textContent, /private note/);

  delayReads = true;
  app.receiveMessage({ type: 'clip-updated', boardId: room.id,
    clip: { id: 'secret', type: 'text', content: 'private note', createdAt: Date.now() } });
  await waitFor(() => clips.getAttribute('aria-busy') === 'true');
  /** @type {HTMLButtonElement} */ (doc.querySelector('[data-action="share"]')).click();
  assert.ok(doc.querySelector('#share-modal[open]'));
  app.receiveMessage({ ...update, unlocksRevoked: true });
  pending.resolve();
  assert.doesNotMatch(clips.textContent, /private note/);
  assert.equal(doc.querySelector('#share-modal[open]'), null);
  assert.ok(doc.querySelector('#board-tab-private .tab-state'));
  await waitFor(() => clips.getAttribute('aria-busy') === 'false');
  assert.doesNotMatch(clips.textContent, /private note/);
});

test('an unlock reply from before rotation cannot reopen a revoked room', async (t) => {
  const room = { id: 'family', name: 'Family', hasPassword: true, unlocked: false };
  const pending = createDeferred();
  const app = await bootApp({
    boards: [{ id: 'default', name: 'Clipboard' }, room],
    async handleRequest({ url }) {
      if (url.pathname === '/api/boards/family/unlock') {
        await pending.promise;
        return jsonResponse({ ...room, unlocked: true });
      }
    },
  });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('board-tab-family').click();
  doc.getElementById('board-password-submit').click();
  await waitFor(() => app.calls.some(call => call.url.pathname.endsWith('/unlock')));
  app.receiveMessage({ type: 'board-updated', board: room, unlocksRevoked: true });
  pending.resolve();
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(doc.querySelector('#board-tab-family .tab-state'));
  assert.equal(doc.querySelector('.tab.active').getAttribute('data-board-id'), 'default');
});

test('when a rotation was missed, resume sync hides clips before loading shared content', async (t) => {
  const room = { id: 'family', name: 'Family', hasPassword: true, unlocked: true };
  const app = await bootApp({
    boards: [{ id: 'default', name: 'Clipboard' }, room],
    async handleRequest({ url }) {
      if (url.pathname === '/api/boards/family/clips') {
        return jsonResponse({ items: [{ id: 'note', type: 'text', content: 'private note', createdAt: Date.now() }], total: 1 });
      }
    },
  });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('board-tab-family').click();
  await waitFor(() => doc.querySelector('#clips').textContent.includes('private note'));
  room.unlocked = false;
  app.window.dispatchEvent(new app.window.Event('online'));
  await waitFor(() => doc.querySelector('#board-password-modal[open]'));
  assert.doesNotMatch(doc.querySelector('#clips').textContent, /private note/);
  assert.equal(app.calls.filter(call => call.url.pathname === '/api/boards/default/clips').length, 2);
});

test('relative clip time shows the exact local creation time on hover', async (t) => {
  const createdAt = new Date(Date.now() - 2 * 86_400_000);
  const app = await bootApp({
    clips: [{ id: 'note', type: 'text', content: 'Note', createdAt: createdAt.getTime() }],
  });
  t.after(app.close);

  const time = app.document.querySelector('.clip-header time');
  assert.ok(time);
  assert.equal(time.textContent, '2 dn. temu');
  assert.equal(time.getAttribute('title'), createdAt.toLocaleString('pl', { dateStyle: 'long', timeStyle: 'medium' }));
});

test('clip expiry requires an explicit new deadline', async (t) => {
  const clip = {
    id: 'expiring',
    type: 'text',
    content: 'Temporary note',
    createdAt: Date.now() - 60_000,
    expiresAt: Date.now() + 7 * 86_400_000,
  };
  const app = await bootApp({ clips: [clip] });
  t.after(app.close);

  const expiryButton = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('button[data-action="expiry"]')
  );
  assert.ok(expiryButton);
  expiryButton.click();

  const select = /** @type {HTMLSelectElement} */ (app.document.querySelector('#clip-expiry-value'));
  const save = /** @type {HTMLButtonElement} */ (app.document.querySelector('#clip-expiry-save'));
  assert.ok(select);
  assert.ok(save);
  assert.equal(select.value, 'unchanged');
  assert.equal(save.disabled, true);
  assert.equal(app.calls.filter(call => call.method === 'PUT').length, 0);

  select.value = '86400000';
  select.dispatchEvent(new app.window.Event('change', { bubbles: true }));
  assert.equal(save.disabled, false);
  save.click();

  await waitFor(
    () => app.calls.some(call => call.method === 'PUT'),
    'expiry update request',
  );
  const update = app.calls.find(call => call.method === 'PUT');
  assert.deepEqual(update.body, { expiresIn: 86_400_000 });
  await waitFor(
    () => !app.document.querySelector('#clip-expiry-modal')?.hasAttribute('open'),
    'expiry dialog close',
  );
  await new Promise(resolve => app.window.requestAnimationFrame(() => resolve(undefined)));
  assert.equal(app.document.activeElement, app.document.querySelector('button[data-action="expiry"]'));
});

test('repeated keyboard submission creates one in-flight clip per board', async (t) => {
  for (const modifier of ['ctrlKey', 'metaKey']) {
    await t.test(modifier === 'ctrlKey' ? 'Ctrl+Enter' : 'Cmd+Enter', async (t) => {
      const releasePost = createDeferred();
      const app = await bootApp({
        async handleRequest(call) {
          if (call.method !== 'POST' || call.url.pathname !== '/api/boards/default/clips') return null;
          await releasePost.promise;
          return jsonResponse({
            id: `created-with-${modifier}`,
            type: 'text',
            content: call.body.content,
            createdAt: Date.now(),
          });
        },
      });
      t.after(app.close);

      const input = /** @type {HTMLTextAreaElement} */ (app.document.querySelector('#text-input'));
      assert.ok(input);
      input.value = 'Send once';
      input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
      const send = /** @type {HTMLButtonElement} */ (app.document.querySelector('#send-btn'));
      assert.ok(send);
      assert.equal(send.disabled, false);
      const eventInit = { key: 'Enter', bubbles: true, cancelable: true, [modifier]: true };
      input.dispatchEvent(new app.window.KeyboardEvent('keydown', eventInit));
      input.dispatchEvent(new app.window.KeyboardEvent('keydown', eventInit));

      await waitFor(
        () => app.calls.some(call => call.method === 'POST'),
        'clip creation request',
      );
      assert.equal(app.calls.filter(call => call.method === 'POST').length, 1);
      assert.equal(send.disabled, true);

      releasePost.resolve();
      await waitFor(() => input.value === '', 'successful submission');
      assert.equal(app.calls.filter(call => call.method === 'POST').length, 1);
      assert.equal(send.disabled, true);
    });
  }
});

test('a failed filtered request remains an inline error until retry succeeds', async (t) => {
  let filteredRequests = 0;
  const clip = {
    id: 'existing',
    type: 'text',
    content: 'Existing entry',
    createdAt: Date.now() - 60_000,
  };
  const app = await bootApp({
    clips: [clip],
    handleRequest(call) {
      if (call.method !== 'GET' || call.url.searchParams.get('q') !== 'missing') return null;
      filteredRequests++;
      if (filteredRequests === 1) return jsonResponse({ error: 'Nie udało się wyszukać' }, 503);
      return jsonResponse({ items: [], total: 0, nextCursor: null });
    },
  });
  t.after(app.close);

  const search = /** @type {HTMLInputElement} */ (app.document.querySelector('#search-input'));
  assert.ok(search);
  search.value = 'missing';
  search.dispatchEvent(new app.window.Event('input', { bubbles: true }));

  await waitFor(() => app.document.querySelector('.error-state'), 'inline filter error');
  const error = app.document.querySelector('.error-state');
  assert.match(error.textContent, /Nie udało się wyszukać/);
  assert.doesNotMatch(app.document.querySelector('#clips').textContent, /Brak wyników/);
  assert.equal(app.document.querySelector('#result-count').textContent, '');

  const retry = /** @type {HTMLButtonElement} */ (error.querySelector('button'));
  assert.ok(retry);
  retry.click();
  await waitFor(
    () => filteredRequests === 2
      && app.document.querySelector('#clips')?.getAttribute('aria-busy') === 'false'
      && /Brak wyników/.test(app.document.querySelector('#clips')?.textContent || ''),
    'successful filter retry',
  );
  assert.match(app.document.querySelector('#clips').textContent, /Brak wyników/);
  assert.equal(app.document.querySelector('#result-count').textContent, '0 z 0');
});

test('an unavailable clip target is reported and removed from the URL', async (t) => {
  const scenarios = [
    { name: 'missing clip in an existing board', hash: '#clip=default:missing' },
    { name: 'missing board', hash: '#clip=missing-board:missing' },
  ];

  for (const scenario of scenarios) {
    await t.test(scenario.name, async (t) => {
      const app = await bootApp({
        url: `https://wklejka.test/?lang=pl${scenario.hash}`,
      });
      t.after(app.close);

      await waitFor(
        () => app.document.querySelector('.toast')?.textContent === 'Wpis wygasł lub został usunięty.',
        'unavailable clip feedback',
      );
      assert.equal(app.window.location.hash, '');
      assert.equal(app.window.location.search, '?lang=pl');
      assert.equal(app.document.querySelector('#board-heading').textContent, 'Schowek');
    });
  }
});

test('board management stays outside the tablist and follows the active board', async (t) => {
  const customBoard = {
    id: 'project',
    name: 'Projekt',
    createdAt: Date.now() - 30_000,
  };
  const app = await bootApp({
    boards: [
      { id: 'default', name: 'Schowek', createdAt: Date.now() - 60_000 },
      customBoard,
    ],
  });
  t.after(app.close);

  const tablist = app.document.querySelector('#tabs');
  const manageButton = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('#manage-board-btn')
  );
  assert.ok(tablist);
  assert.ok(manageButton);
  assert.equal(tablist.contains(manageButton), false);
  assert.equal(tablist.querySelector('button:not([role="tab"])'), null);
  assert.equal(tablist.querySelector('[aria-haspopup]'), null);
  assert.equal(manageButton.hidden, true);

  const customTab = /** @type {HTMLButtonElement} */ (
    tablist.querySelector(`[role="tab"][data-board-id="${customBoard.id}"]`)
  );
  assert.ok(customTab);
  customTab.click();

  await waitFor(
    () => app.document.querySelector('#board-heading')?.textContent === customBoard.name
      && app.document.querySelector('#clips')?.getAttribute('aria-busy') === 'false'
      && app.calls.some(call => call.method === 'GET'
        && call.url.pathname === `/api/boards/${customBoard.id}/clips`)
      && app.scrollTargets.some(target => target.element.id === 'main-content'),
    'custom board load',
  );

  assert.equal(manageButton.hidden, false);
  assert.equal(manageButton.getAttribute('aria-label'), 'Zarządzaj kartą Projekt');
});

test('theme toggle accessible name includes its visible state', async (t) => {
  const app = await bootApp();
  t.after(app.close);

  const toggle = /** @type {HTMLButtonElement} */ (app.document.querySelector('#theme-toggle'));
  assert.ok(toggle);
  for (let index = 0; index < 3; index++) {
    const visibleState = toggle.textContent.trim();
    assert.ok(visibleState);
    assert.match(toggle.getAttribute('aria-label') || '', new RegExp(`${visibleState}$`));
    toggle.click();
  }
});

test('changing cleanup scope invalidates a preview that has not arrived yet', async t => {
  const gate = createDeferred();
  const app = await bootApp({
    handleRequest: async ({ url }) => {
      if (url.pathname === '/api/auth/me') return jsonResponse({ user: { id: 'admin', role: 'admin' } });
      if (url.pathname === '/api/status') return jsonResponse({ storage: {} });
      if (url.pathname === '/api/maintenance/cleanup') {
        await gate.promise;
        return jsonResponse({ dryRun: true, matched: { clips: 5 } });
      }
    },
  });
  t.after(app.close);
  const doc = app.document;
  doc.getElementById('storage-btn').click();
  const scope = /** @type {HTMLSelectElement} */ (doc.getElementById('cleanup-scope'));
  scope.value = 'all';
  const preview = /** @type {HTMLButtonElement} */ (doc.getElementById('cleanup-preview'));
  preview.click();
  await waitFor(() => app.calls.some(call => call.url.pathname === '/api/maintenance/cleanup'));
  scope.value = 'board';
  scope.dispatchEvent(new app.window.Event('change'));
  gate.resolve();
  await waitFor(() => !preview.disabled);
  assert.ok(doc.getElementById('cleanup-confirm').hidden);
  assert.equal(doc.getElementById('cleanup-result').textContent, '');
});

test('a new cleanup preview can be confirmed after a previous cleanup succeeded', async t => {
  const app = await bootApp({
    handleRequest: ({ url, body }) => {
      if (url.pathname === '/api/status') return jsonResponse({ storage: {} });
      if (url.pathname === '/api/maintenance/cleanup') {
        return jsonResponse(body.dryRun ? { matched: { clips: 2 } } : { deleted: { clips: 2 } });
      }
    },
  });
  t.after(app.close);
  app.window.confirm = () => true;
  const doc = app.document;
  const confirm = /** @type {HTMLButtonElement} */ (doc.getElementById('cleanup-confirm'));
  doc.getElementById('storage-btn').click();
  doc.getElementById('cleanup-preview').click();
  await waitFor(() => !confirm.hidden);
  confirm.click();
  await waitFor(() => confirm.hidden);
  doc.getElementById('cleanup-preview').click();
  await waitFor(() => !confirm.hidden);
  assert.equal(confirm.disabled, false);
});

test('storage dialog focuses its title while the status request is pending', async (t) => {
  const releaseStatus = createDeferred();
  const app = await bootApp({
    async handleRequest(call) {
      if (call.method !== 'GET' || call.url.pathname !== '/api/status') return null;
      await releaseStatus.promise;
      return jsonResponse({
        boards: 1,
        clips: 0,
        websocketClients: 0,
        storage: { usedBytes: 0, activeUploadBytes: 0, maxBytes: 1024 },
        limits: { maxClipsPerBoard: 100, maxTotalClips: 1000, maxBulkDelete: 100 },
      });
    },
  });
  t.after(app.close);

  const storageButton = /** @type {HTMLButtonElement} */ (app.document.querySelector('#storage-btn'));
  const storageTitle = /** @type {HTMLElement} */ (app.document.querySelector('#storage-title'));
  const refreshButton = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('#storage-refresh')
  );
  assert.ok(storageButton);
  assert.ok(storageTitle);
  assert.ok(refreshButton);
  storageButton.click();

  await waitFor(
    () => app.calls.some(call => call.method === 'GET' && call.url.pathname === '/api/status'),
    'pending storage status request',
  );
  await waitFor(() => app.document.activeElement === storageTitle, 'storage title focus');
  assert.equal(refreshButton.disabled, true);

  releaseStatus.resolve();
  await waitFor(() => refreshButton.disabled === false, 'completed storage status request');
});

test('unlock input has a static label and prompt description', async (t) => {
  const app = await bootApp();
  t.after(app.close);

  const input = /** @type {HTMLInputElement} */ (app.document.querySelector('#unlock-input'));
  const label = app.document.querySelector('label[for="unlock-input"]');
  const labelText = app.document.querySelector('#unlock-name-label');
  assert.ok(input);
  assert.ok(label);
  assert.ok(labelText);
  assert.equal(label.contains(input), true);
  assert.equal(label.contains(labelText), true);
  assert.equal(labelText.classList.contains('visually-hidden'), true);
  assert.equal(labelText.textContent, 'Nazwa');
  assert.equal(input.getAttribute('aria-describedby'), 'unlock-prompt');
  assert.equal(input.labels?.length, 1);
  assert.equal(input.labels?.[0], label);
});

test('clip actions stay in the compact action row for every clip type', async (t) => {
  const clips = [
    { id: 'text', type: 'text', content: 'Text', createdAt: Date.now() - 3_000 },
    {
      id: 'image',
      type: 'image',
      imageUrl: '/images/example.png',
      createdAt: Date.now() - 2_000,
    },
    {
      id: 'file',
      type: 'file',
      originalName: 'example.pdf',
      fileUrl: '/files/example.pdf',
      createdAt: Date.now() - 1_000,
    },
  ];
  const scenarios = [
    {
      name: 'unlocked',
      board: { id: 'default', name: 'Schowek', createdAt: Date.now() },
      expected: {
        text: ['Kopiuj', 'Edytuj', 'Udostępnij', 'Przypnij', 'Wygasanie', 'Usuń'],
        image: ['Kopiuj', 'Pobierz', 'Udostępnij', 'Przypnij', 'Wygasanie', 'Usuń'],
        file: ['Pobierz', 'Udostępnij', 'Przypnij', 'Wygasanie', 'Usuń'],
      },
    },
    {
      name: 'locked',
      board: { id: 'default', name: 'Schowek', createdAt: Date.now(), locked: true },
      expected: {
        text: ['Kopiuj', 'Udostępnij'],
        image: ['Kopiuj', 'Pobierz', 'Udostępnij'],
        file: ['Pobierz', 'Udostępnij'],
      },
    },
  ];

  for (const scenario of scenarios) {
    await t.test(scenario.name, async (t) => {
      const app = await bootApp({ boards: [scenario.board], clips });
      t.after(app.close);
      for (const [id, labels] of Object.entries(scenario.expected)) {
        const clip = app.document.querySelector(`.clip[data-id="${id}"]`);
        assert.ok(clip);
        assert.equal(clip.querySelector('.clip-header button'), null);
        assert.equal(clip.querySelectorAll(':scope > article > .clip-actions').length, 1);
        const buttons = [...clip.querySelectorAll('.clip-actions > button')];
        assert.deepEqual(buttons.map(button => button.textContent), labels);
      }
    });
  }
});

test('iOS Home Screen downloads share the file itself and preserve its name and bytes', async (t) => {
  const app = await bootApp({
    iosStandalone: true,
    clips: [
      { id: 'pdf', type: 'file', originalName: 'Załącznik.pdf', fileUrl: '/api/files/id.pdf', createdAt: 1 },
      { id: 'png', type: 'image', filename: 'id.png', imageUrl: '/api/images/id.png', createdAt: 2 },
    ],
    handleRequest({ url }) {
      if (url.pathname === '/api/files/id.pdf') return new Response('PDF', { headers: { 'Content-Type': 'application/pdf' } });
      if (url.pathname === '/api/images/id.png') return new Response('PNG', { headers: { 'Content-Type': 'image/png' } });
    },
  });
  t.after(app.close);
  const shared = [];
  app.window.navigator.canShare = data => data.files.length === 1;
  app.window.navigator.share = async data => { shared.push(data); };

  for (const [id, name, type, content] of [
    ['pdf', 'Załącznik.pdf', 'application/pdf', 'PDF'],
    ['png', 'id.png', 'image/png', 'PNG'],
  ]) {
    const buttons = app.document.querySelectorAll(`[data-id="${id}"] .clip-actions button`);
    const button = /** @type {HTMLButtonElement} */ ([...buttons].find(b => b.textContent === 'Pobierz'));
    button.click();
    assert.equal(button.disabled, true);
    await waitFor(() => !button.disabled, 'file sharing');
    const data = shared.shift();
    assert.deepEqual(Object.keys(data), ['files']);
    const [file] = data.files;
    assert.equal(file.name, name);
    assert.equal(file.type, type);
    assert.equal(await file.text(), content);
  }
});

test('iOS preserves an in-flight download and its retry across live clip updates', async (t) => {
  const download = createDeferred();
  const app = await bootApp({
    iosStandalone: true,
    clips: [
      { id: 'file', type: 'file', fileUrl: '/api/files/doc.pdf', createdAt: 1 },
      { id: 'first', type: 'text', content: 'First', createdAt: 2 },
      { id: 'second', type: 'text', content: 'Second', createdAt: 3 },
    ],
    async handleRequest({ url }) {
      if (url.pathname !== '/api/files/doc.pdf') return null;
      await download.promise;
      return new Response('PDF');
    },
  });
  t.after(app.close);
  const downloads = t.mock.method(app.window.HTMLAnchorElement.prototype, 'click', () => {});
  const files = [];
  app.window.navigator.canShare = () => true;
  app.window.navigator.share = async data => {
    files.push(data.files[0]);
    throw new DOMException('', files.length === 1 ? 'NotAllowedError' : 'AbortError');
  };
  const button = () => /** @type {HTMLButtonElement} */ (
    app.document.querySelector('[data-id="file"] .clip-actions button')
  );
  button().click();
  app.receiveMessage({ type: 'clip-deleted', boardId: 'default', clipId: 'first' });
  assert.equal(button().disabled, true);
  assert.equal(button().textContent, 'Pobieranie…');
  download.resolve();
  await waitFor(() => button().textContent === 'Zachowaj w Plikach');
  app.receiveMessage({ type: 'clip-deleted', boardId: 'default', clipId: 'second' });
  assert.equal(button().textContent, 'Zachowaj w Plikach');
  button().click();
  await waitFor(() => !button().disabled);
  assert.equal(files.length, 2);
  assert.equal(files[1], files[0]);
  assert.equal(button().textContent, 'Pobierz');
  assert.equal(app.calls.filter(call => call.url.pathname === '/api/files/doc.pdf').length, 1);
  assert.equal(downloads.mock.callCount(), 0);
  assert.equal(app.document.querySelector('.toast'), null);
});

test('iOS shows recovery instructions for missing or unshareable downloads without navigating', async (t) => {
  let status = 404;
  const app = await bootApp({
    iosStandalone: true,
    clips: [{ id: 'file', type: 'file', fileUrl: '/api/files/doc.bin', createdAt: 1 }],
    handleRequest: ({ url }) => url.pathname === '/api/files/doc.bin' ? new Response('body', { status }) : null,
  });
  t.after(app.close);
  const downloads = t.mock.method(app.window.HTMLAnchorElement.prototype, 'click', () => {});
  const share = t.mock.fn(async () => {});
  app.window.navigator.share = share;
  app.window.navigator.canShare = () => false;
  const button = /** @type {HTMLButtonElement} */ (app.document.querySelector('.clip-actions button'));
  button.click();
  await waitFor(() => !button.disabled);
  assert.match(app.document.querySelector('#toast-region').textContent, /Nie udało się pobrać/);
  status = 200;
  button.click();
  await waitFor(() => !button.disabled);
  assert.match(app.document.querySelector('#toast-region').textContent, /Safari/);
  assert.equal(share.mock.callCount(), 0);
  assert.equal(downloads.mock.callCount(), 0);
});

test('ordinary browser downloads still use the original attachment link', async (t) => {
  const app = await bootApp({
    clips: [{ id: 'file', type: 'file', originalName: 'Raport.pdf', fileUrl: '/api/files/doc.pdf', createdAt: 1 }],
  });
  t.after(app.close);
  const downloads = t.mock.method(app.window.HTMLAnchorElement.prototype, 'click', () => {});
  const button = /** @type {HTMLButtonElement} */ (app.document.querySelector('.clip-actions button'));
  button.click();
  assert.equal(downloads.mock.callCount(), 1);
  const link = /** @type {HTMLAnchorElement} */ (downloads.mock.calls[0].this);
  assert.equal(link.download, 'Raport.pdf');
  assert.equal(link.pathname, '/api/files/doc.pdf');
});

test('a locked board still accepts new clips while existing clip actions stay protected', async (t) => {
  const board = { id: 'locked', name: 'Archiwum', createdAt: Date.now(), locked: true };
  const app = await bootApp({ boards: [board] });
  t.after(app.close);

  const input = /** @type {HTMLTextAreaElement} */ (app.document.querySelector('#text-input'));
  const send = /** @type {HTMLButtonElement} */ (app.document.querySelector('#send-btn'));
  const file = /** @type {HTMLButtonElement} */ (app.document.querySelector('#file-btn'));
  assert.ok(input);
  assert.ok(send);
  assert.ok(file);
  assert.equal(input.readOnly, false);
  assert.equal(file.disabled, false);

  input.value = 'Nowy wpis na chronionej karcie';
  input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  assert.equal(send.disabled, false);
  send.click();

  await waitFor(() => input.value === '', 'locked board clip creation');
  const creation = app.calls.find(call => call.method === 'POST'
    && call.url.pathname === '/api/boards/locked/clips');
  assert.deepEqual(creation?.body, {
    type: 'text',
    content: 'Nowy wpis na chronionej karcie',
  });
});

test('resume sync keeps rendered clips visible until refreshed data arrives', async (t) => {
  const refresh = createDeferred();
  let clipRequests = 0;
  const original = {
    id: 'existing',
    type: 'text',
    content: 'Widoczny przed odświeżeniem',
    createdAt: Date.now() - 60_000,
  };
  const app = await bootApp({
    clips: [original],
    async handleRequest(call) {
      if (call.method !== 'GET' || call.url.pathname !== '/api/boards/default/clips') return null;
      clipRequests++;
      if (clipRequests !== 2) return null;
      await refresh.promise;
      return jsonResponse({
        items: [{ ...original, content: 'Odświeżona treść' }],
        total: 1,
        nextCursor: null,
      });
    },
  });
  t.after(app.close);

  const realNow = app.window.Date.now;
  app.window.Date.now = () => realNow() + 2_000;
  app.window.dispatchEvent(new app.window.Event('focus'));
  await waitFor(() => clipRequests === 2, 'pending resume refresh');

  assert.match(app.document.querySelector('#clips')?.textContent || '', /Widoczny przed odświeżeniem/);
  assert.doesNotMatch(app.document.querySelector('#clips')?.textContent || '', /Ładowanie wpisów/);
  assert.equal(app.document.querySelector('#clips')?.getAttribute('aria-busy'), 'true');

  refresh.resolve();
  await waitFor(
    () => /Odświeżona treść/.test(app.document.querySelector('#clips')?.textContent || '')
      && app.document.querySelector('#clips')?.getAttribute('aria-busy') === 'false',
    'completed resume refresh',
  );
});

test('link and file preview controls perform their actions and ignore non-page URLs', async (t) => {
  const app = await bootApp({
    clips: [
      {
        id: 'script',
        type: 'text',
        content: '/bin/bash -c "$(curl -fsSL https://tools.example/install.sh)"',
        createdAt: Date.now() - 3_000,
      },
      {
        id: 'page',
        type: 'text',
        content: 'Read (https://example.com/docs).',
        createdAt: Date.now() - 2_000,
      },
      {
        id: 'file',
        type: 'file',
        originalName: 'example.pdf',
        fileUrl: '/files/example.pdf',
        createdAt: Date.now() - 1_000,
      },
    ],
    handleRequest(call) {
      if (call.method !== 'GET' || call.url.pathname !== '/api/link-preview') return null;
      assert.equal(call.url.searchParams.get('url'), 'https://example.com/docs');
      return jsonResponse({
        title: 'Example documentation',
        description: 'A useful page',
        image: '',
      });
    },
  });
  t.after(app.close);

  const scriptClip = app.document.querySelector('.clip[data-id="script"]');
  assert.ok(scriptClip);
  assert.equal(scriptClip.querySelector('.preview-control'), null);
  assert.equal(
    scriptClip.querySelector('pre a')?.getAttribute('href'),
    'https://tools.example/install.sh',
  );

  const pageButton = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('.clip[data-id="page"] .preview-control')
  );
  assert.ok(pageButton);
  assert.equal(pageButton.parentElement?.className, 'link-preview-request');
  pageButton.click();
  await waitFor(
    () => app.document.querySelector('.clip[data-id="page"] .link-preview'),
    'loaded link preview',
  );
  const linkPreview = app.document.querySelector('.clip[data-id="page"] .link-preview');
  assert.equal(linkPreview?.getAttribute('href'), 'https://example.com/docs');
  assert.match(linkPreview?.textContent || '', /Example documentation/);

  const fileButton = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('.clip[data-id="file"] .media-load-button')
  );
  assert.ok(fileButton);
  assert.equal(fileButton.parentElement?.className, 'file-summary');
  fileButton.click();
  const filePreview = app.document.querySelector('.clip[data-id="file"] .pdf-preview');
  assert.ok(filePreview);
  assert.equal(filePreview.getAttribute('src'), '/files/example.pdf/preview');
  assert.equal(fileButton.isConnected, false);
});

test('pinning restores focus after the reconciled clip render', async (t) => {
  const app = await bootApp({
    clips: [{ id: 'pinnable', type: 'text', content: 'Pin me', createdAt: Date.now() - 1_000 }],
  });
  t.after(app.close);

  const pin = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('.clip-actions button[data-action="pin"]')
  );
  assert.ok(pin);
  pin.focus();
  pin.click();

  await waitFor(
    () => app.calls.filter(call => call.method === 'GET'
      && call.url.pathname === '/api/boards/default/clips').length >= 2
      && app.document.activeElement?.matches('.clip-actions button[data-action="pin"]'),
    'pin reconciliation and focus restoration',
  );
});

test('composer enables submission only for valid, idle text', async (t) => {
  let failNextPost = true;
  const app = await bootApp({
    handleRequest(call) {
      if (call.method !== 'POST' || call.url.pathname !== '/api/boards/default/clips') return null;
      if (failNextPost) {
        failNextPost = false;
        return jsonResponse({ error: 'Temporary failure' }, 503);
      }
      return jsonResponse({
        id: 'created-after-retry',
        type: 'text',
        content: call.body.content,
        createdAt: Date.now(),
      });
    },
  });
  t.after(app.close);

  const input = /** @type {HTMLTextAreaElement} */ (app.document.querySelector('#text-input'));
  const send = /** @type {HTMLButtonElement} */ (app.document.querySelector('#send-btn'));
  assert.ok(input);
  assert.ok(send);
  assert.equal(send.disabled, true);

  input.value = '   ';
  input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  assert.equal(send.disabled, true);

  input.value = 'Keep this draft';
  input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  assert.equal(send.disabled, false);
  send.click();
  await waitFor(() => app.calls.filter(call => call.method === 'POST').length === 1
    && send.disabled === false, 'failed submission state');
  assert.equal(input.value, 'Keep this draft');

  send.click();
  await waitFor(() => input.value === '' && send.disabled, 'successful retry state');
  assert.equal(app.calls.filter(call => call.method === 'POST').length, 2);
});

test('new board creation requires a non-empty name', async (t) => {
  const app = await bootApp();
  t.after(app.close);

  const open = /** @type {HTMLButtonElement} */ (app.document.querySelector('#add-board-btn'));
  const name = /** @type {HTMLInputElement} */ (app.document.querySelector('#modal-name'));
  const create = /** @type {HTMLButtonElement} */ (app.document.querySelector('#modal-create'));
  assert.ok(open);
  assert.ok(name);
  assert.ok(create);
  assert.equal(name.required, true);

  open.click();
  assert.equal(create.disabled, true);
  name.value = '   ';
  name.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  assert.equal(create.disabled, true);
  name.value = 'Projekt';
  name.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  assert.equal(create.disabled, false);
});

test('new board creation keeps failures in the dialog and activates a successful retry', async (t) => {
  let failNextCreation = true;
  const app = await bootApp({
    handleRequest(call) {
      if (call.method !== 'POST' || call.url.pathname !== '/api/boards') return null;
      if (failNextCreation) {
        failNextCreation = false;
        return jsonResponse({ error: 'Temporary board failure' }, 503);
      }
      return jsonResponse({
        id: 'project-board',
        name: call.body.name,
        createdAt: Date.now(),
      });
    },
  });
  t.after(app.close);

  const open = /** @type {HTMLButtonElement} */ (app.document.querySelector('#add-board-btn'));
  const dialog = /** @type {HTMLDialogElement} */ (app.document.querySelector('#new-board-modal'));
  const name = /** @type {HTMLInputElement} */ (app.document.querySelector('#modal-name'));
  const create = /** @type {HTMLButtonElement} */ (app.document.querySelector('#modal-create'));
  assert.ok(open);
  assert.ok(dialog);
  assert.ok(name);
  assert.ok(create);

  open.click();
  name.value = 'Projekt';
  name.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  create.click();
  await waitFor(
    () => app.calls.filter(call => call.method === 'POST' && call.url.pathname === '/api/boards').length === 1
      && create.disabled === false,
    'failed board creation',
  );
  assert.equal(dialog.hasAttribute('open'), true);
  assert.equal(
    app.document.querySelector('[role="tab"][aria-selected="true"]')?.getAttribute('data-board-id'),
    'default',
  );

  create.click();
  await waitFor(
    () => !dialog.hasAttribute('open')
      && app.document.querySelector('[role="tab"][aria-selected="true"]')?.getAttribute('data-board-id') === 'project-board'
      && app.document.querySelector('#board-heading')?.textContent === 'Projekt'
      && app.document.querySelector('#clips')?.getAttribute('aria-busy') === 'false'
      && app.document.activeElement === app.document.querySelector('#text-input'),
    'successful board activation',
  );
  assert.ok(app.calls.some(call => call.method === 'GET'
    && call.url.pathname === '/api/boards/project-board/clips'));
});

test('offline mode keeps the draft editable and pauses network actions', async (t) => {
  const app = await bootApp({ online: false });
  t.after(app.close);

  const input = /** @type {HTMLTextAreaElement} */ (app.document.querySelector('#text-input'));
  const send = /** @type {HTMLButtonElement} */ (app.document.querySelector('#send-btn'));
  const file = /** @type {HTMLButtonElement} */ (app.document.querySelector('#file-btn'));
  const hint = /** @type {HTMLElement} */ (app.document.querySelector('#composer-hint'));
  assert.ok(input);
  assert.ok(send);
  assert.ok(file);
  assert.ok(hint);

  input.value = 'Offline draft';
  input.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  assert.equal(input.readOnly, false);
  assert.equal(send.disabled, true);
  assert.equal(file.disabled, true);
  assert.equal(hint.dataset.mode, 'offline');
  assert.match(hint.textContent, /Szkic zapisany lokalnie/);
  send.click();
  assert.equal(app.calls.filter(call => call.method === 'POST').length, 0);
  assert.equal(app.window.localStorage.getItem('wklejka-drafts-v1'), '{"default":"Offline draft"}');
});

test('mobile utility menu exposes its state and closes with Escape', async (t) => {
  const app = await bootApp();
  t.after(app.close);

  const toggle = /** @type {HTMLButtonElement} */ (app.document.querySelector('#header-menu-toggle'));
  const tools = /** @type {HTMLElement} */ (app.document.querySelector('#header-tools'));
  assert.ok(toggle);
  assert.ok(tools);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(tools.classList.contains('is-open'), true);

  toggle.dispatchEvent(new app.window.KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  }));
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(tools.classList.contains('is-open'), false);
  assert.equal(app.document.activeElement, toggle);
});

test('empty and selection states avoid stale copy and duplicate exit actions', async (t) => {
  const app = await bootApp();
  t.after(app.close);

  assert.match(app.document.querySelector('#clips')?.textContent || '', /tekst, obraz lub plik/);
  assert.equal(app.document.querySelector('#selection-cancel'), null);
  const selectionToggle = /** @type {HTMLButtonElement} */ (
    app.document.querySelector('#selection-toggle')
  );
  assert.ok(selectionToggle);
  assert.equal(selectionToggle.disabled, true);
});

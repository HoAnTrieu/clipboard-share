const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { runInNewContext } = require('node:vm');

const origin = 'https://clipboard.test';
const source = readFileSync(path.join(__dirname, '..', 'public', 'sw.js'), 'utf8');

function offlineRequest(url, mode = 'navigate') {
  let onFetch;
  const shell = new Response('public shell');
  runInNewContext(source, {
    URL,
    Request: class extends Request {
      constructor(input) { super(new URL(input, origin)); }
    },
    self: {
      location: { origin },
      addEventListener(name, callback) {
        if (name === 'fetch') onFetch = callback;
      },
    },
    fetch: async () => { throw new TypeError('offline'); },
    caches: { match: async request => request.url === `${origin}/` ? shell : undefined },
  });
  let response;
  onFetch({
    request: { method: 'GET', mode, url: new URL(url, origin).href },
    respondWith(promise) { response = promise; },
  });
  return response;
}

test('an offline language link reopens the same public shell as the root page', async () => {
  for (const path of ['/', '/?lang=en', '/?lang=pl']) {
    const response = await offlineRequest(path);
    assert.ok(response, path);
    assert.equal(await response.text(), 'public shell');
  }
});

test('the service worker leaves API calls, other origins and credential queries to the network', () => {
  for (const url of ['/api/boards', '/api/auth/me', '/?token=private', '/?lang=pl&token=private',
    '/app.js?token=private', 'https://external.test/']) {
    assert.equal(offlineRequest(url), undefined, url);
  }
  assert.equal(offlineRequest('/?lang=pl', 'cors'), undefined);
});

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
// Load the runtime client without pulling untyped ws internals into checkJs.
const WebSocket = require(require.resolve('ws'));
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const qrcode = require('qrcode-generator');
const test = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const REQUEST_TIMEOUT_MS = 3_000;
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=',
  'base64',
);

async function freePort() {
  const probe = net.createServer();
  await new Promise((resolve, reject) => {
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => resolve(undefined));
  });
  const address = probe.address();
  const port = typeof address === 'object' && address ? address.port : null;
  await new Promise(resolve => probe.close(resolve));
  if (!port) throw new Error('Failed to allocate an integration-test port');
  return port;
}

async function waitFor(predicate, message, timeoutMs = REQUEST_TIMEOUT_MS) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  while (Date.now() < deadline) {
    try {
      const result = await predicate();
      if (result) return result;
    } catch (error) {
      lastError = error;
    }
    await delay(25);
  }
  const error = new Error(message);
  if (lastError) error.cause = lastError;
  throw error;
}

async function stopProcess(child, exitPromise, signal = 'SIGTERM') {
  if (child.exitCode !== null || child.signalCode !== null) return;
  child.kill(signal);
  await Promise.race([exitPromise, delay(2_000)]);
  if (child.exitCode === null && child.signalCode === null) {
    child.kill('SIGKILL');
    await Promise.race([exitPromise, delay(1_000)]);
  }
}

async function startApp(t, env = {}) {
  const sandbox = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'wklejka-integration-'));
  const dataDir = path.join(sandbox, 'data');
  const port = await freePort();
  const output = [];
  const authDisabled = env.AUTH_DISABLED !== undefined
    ? env.AUTH_DISABLED
    : (env.AUTH_TOKEN || env.AUTH_USERNAME ? 'false' : 'true');
  const child = spawn(process.execPath, ['server.js'], {
    cwd: PROJECT_ROOT,
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PORT: String(port),
      DATA_DIR: dataDir,
      AUTH_TOKEN: '',
      AUTH_USERNAME: '',
      AUTH_PASSWORD: '',
      WKLEJKA_TOKEN: '',
      WKLEJKA_USER: '',
      WKLEJKA_PASSWORD: '',
      PUBLIC_ORIGIN: '',
      PUBLIC_ORIGINS: '',
      TRUST_PROXY: '',
      WS_ALLOW_NO_ORIGIN: 'false',
      LOG_REQUESTS: 'false',
      STORE_SAVE_DEBOUNCE_MS: '1',
      STORE_SAVE_MAX_WAIT_MS: '5',
      AUTH_DISABLED: authDisabled,
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', chunk => output.push(chunk.toString()));
  child.stderr.on('data', chunk => output.push(chunk.toString()));
  const exitPromise = new Promise(resolve => {
    child.once('exit', (code, signal) => resolve({ code, signal }));
  });

  const app = {
    child,
    dataDir,
    exitPromise,
    port,
    sandbox,
    url: `http://127.0.0.1:${port}`,
    logs: () => output.join('').slice(-8_000),
  };

  try {
    await waitFor(async () => {
      if (child.exitCode !== null || child.signalCode !== null) {
        throw new Error(`Server exited during startup\n${app.logs()}`);
      }
      const response = await fetch(`${app.url}/healthz`, {
        signal: AbortSignal.timeout(500),
      });
      return response.ok;
    }, `Server did not become healthy\n${app.logs()}`, 8_000);
  } catch (error) {
    await stopProcess(child, exitPromise, 'SIGKILL');
    await fs.promises.rm(sandbox, { recursive: true, force: true });
    throw error;
  }

  t.after(async () => {
    await stopProcess(child, exitPromise);
    await fs.promises.rm(sandbox, { recursive: true, force: true });
  });
  return app;
}

async function request(app, pathname, options = {}) {
  const response = await fetch(`${app.url}${pathname}`, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const text = await response.text();
  let body = null;
  if (text) {
    try { body = JSON.parse(text); } catch { body = text; }
  }
  return { body, headers: response.headers, status: response.status };
}

function rawHttpGet(app, pathname, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: app.port,
      path: pathname,
      method: 'GET',
      headers,
    }, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let body = text;
        try { body = JSON.parse(text); } catch {
          // Keep non-JSON responses as text for assertions.
        }
        resolve({ body, headers: res.headers, status: res.statusCode || 0 });
      });
    });
    req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error('HTTP request timed out')));
    req.once('error', reject);
    req.end();
  });
}

async function jsonRequest(app, pathname, method, body, headers = {}) {
  return request(app, pathname, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

function qrSvg(value) {
  const qr = qrcode(0, 'M');
  qr.addData(value, 'Byte');
  qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
}

async function upload(app, data, {
  boardId = 'default',
  clipType = 'file',
  contentType = 'application/octet-stream',
  originalName = 'fixture.bin',
  headers = {},
} = {}) {
  return request(app, `/api/boards/${boardId}/uploads`, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'X-Clip-Type': clipType,
      'X-Original-Name': encodeURIComponent(originalName),
      ...headers,
    },
    body: data,
  });
}

function chunkedUpload(app, chunks, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: app.port,
      path: '/api/boards/default/uploads',
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Clip-Type': 'file',
        'X-Original-Name': 'chunked.bin',
        ...headers,
      },
    }, (res) => {
      const body = [];
      res.on('data', chunk => body.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(body).toString('utf8');
        let parsed = text;
        try { parsed = JSON.parse(text); } catch {
          // Keep non-JSON responses as text for assertions.
        }
        resolve({ body: parsed, headers: res.headers, status: res.statusCode });
      });
    });
    req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error('Upload request timed out')));
    req.once('error', reject);
    chunks.forEach(chunk => req.write(chunk));
    req.end();
  });
}

/**
 * @param {{ port: number }} app
 * @param {{ authorization?: string, cookie?: string, host?: string, origin?: string, pathname?: string, proto?: string }} options
 */
function rawWebSocketUpgrade(app, {
  authorization,
  cookie,
  host = `127.0.0.1:${app.port}`,
  origin,
  pathname = '/ws',
  proto,
} = {}) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: app.port });
    let response = '';
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error('WebSocket handshake timed out'));
    }, REQUEST_TIMEOUT_MS);

    const finish = (error, result) => {
      clearTimeout(timer);
      socket.destroy();
      if (error) reject(error);
      else resolve(result);
    };

    socket.once('error', error => finish(error));
    socket.on('data', (chunk) => {
      response += chunk.toString('latin1');
      if (!response.includes('\r\n\r\n')) return;
      const match = response.match(/^HTTP\/1\.1 (\d{3})/);
      if (!match) return finish(new Error(`Invalid handshake response: ${response}`));
      finish(null, { response, status: Number(match[1]) });
    });
    socket.once('connect', () => {
      const headers = [
        `GET ${pathname} HTTP/1.1`,
        `Host: ${host}`,
        'Connection: Upgrade',
        'Upgrade: websocket',
        'Sec-WebSocket-Version: 13',
        `Sec-WebSocket-Key: ${Buffer.alloc(16, 7).toString('base64')}`,
      ];
      if (origin !== undefined) headers.push(`Origin: ${origin}`);
      if (proto) headers.push(`X-Forwarded-Proto: ${proto}`);
      if (authorization) headers.push(`Authorization: ${authorization}`);
      if (cookie) headers.push(`Cookie: ${cookie}`);
      socket.write(`${headers.join('\r\n')}\r\n\r\n`);
    });
  });
}

test('streaming uploads persist exact file and image bytes before acknowledging', async (t) => {
  const app = await startApp(t);
  const fileBody = Buffer.from('zażółć gęślą jaźń\n', 'utf8');

  const fileResult = await upload(app, fileBody, {
    contentType: 'text/plain',
    originalName: 'ważny plik.txt',
  });
  assert.equal(fileResult.status, 200);
  assert.equal(fileResult.body.type, 'file');
  assert.equal(fileResult.body.originalName, 'ważny plik.txt');
  assert.equal(fileResult.body.size, fileBody.length);

  const download = await fetch(`${app.url}${fileResult.body.fileUrl}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  assert.equal(download.status, 200);
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), fileBody);
  assert.match(download.headers.get('content-disposition'), /^attachment;/);
  assert.equal(download.headers.get('content-disposition'), "attachment; filename*=UTF-8''wa%C5%BCny%20plik.txt");

  const imageResult = await upload(app, PNG_1X1, {
    clipType: 'image',
    contentType: 'image/png',
    originalName: 'ignored.png',
  });
  assert.equal(imageResult.status, 200);
  assert.equal(imageResult.body.type, 'image');
  assert.equal(imageResult.body.mimeType, 'image/png');
  assert.equal(imageResult.body.size, PNG_1X1.length);

  const metadata = JSON.parse(await fs.promises.readFile(path.join(app.dataDir, 'store.json'), 'utf8'));
  assert.deepEqual(
    metadata.clips.default.slice(0, 2).map(clip => clip.id),
    [imageResult.body.id, fileResult.body.id],
    'the success response must not race ahead of the durable metadata write',
  );
  const uploaded = await fs.promises.stat(path.join(app.dataDir, 'files', fileResult.body.filename));
  assert.ok(uploaded.isFile());
  // Windows uses ACLs, not POSIX group/other permission bits.
  if (process.platform !== 'win32') assert.equal(uploaded.mode & 0o777, 0o600);

  const invalidImage = await upload(app, Buffer.from('not a png'), {
    clipType: 'image',
    contentType: 'image/png',
  });
  assert.equal(invalidImage.status, 400);
  assert.equal(invalidImage.body.code, 'INVALID_IMAGE_DATA');
  assert.deepEqual(
    await fs.promises.readdir(path.join(app.dataDir, 'images')),
    [imageResult.body.filename],
    'a rejected image must not leave a temporary or final file',
  );
});

test('inline file previews can be framed only by the Wklejka origin', async (t) => {
  const app = await startApp(t);
  const uploaded = await upload(app, Buffer.from('%PDF-1.4\n%%EOF\n'), {
    contentType: 'application/pdf',
    originalName: 'preview.pdf',
  });
  assert.equal(uploaded.status, 200);

  const preview = await request(app, uploaded.body.previewUrl);
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.match(
    preview.headers.get('content-security-policy') || '',
    /frame-ancestors 'self'/,
  );

  const shell = await request(app, '/');
  assert.equal(shell.headers.get('x-frame-options'), 'DENY');
  assert.match(shell.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
});

test('legacy data URL uploads require a canonical non-empty payload and valid MIME type', async (t) => {
  const app = await startApp(t);
  const fileBody = Buffer.from('legacy file bytes');
  const file = await jsonRequest(app, '/api/boards/default/clips', 'POST', {
    type: 'file',
    content: `data:application/octet-stream;base64,${fileBody.toString('base64')}`,
    originalName: 'legacy.bin',
  });
  assert.equal(file.status, 200);
  assert.equal(file.body.mimeType, 'application/octet-stream');
  const fileDownload = await fetch(`${app.url}${file.body.fileUrl}`);
  assert.equal(fileDownload.status, 200);
  assert.deepEqual(Buffer.from(await fileDownload.arrayBuffer()), fileBody);

  const image = await jsonRequest(app, '/api/boards/default/clips', 'POST', {
    type: 'image',
    content: `data:image/png;base64,${PNG_1X1.toString('base64')}`,
  });
  assert.equal(image.status, 200);
  assert.equal(image.body.mimeType, 'image/png');
  const imageDownload = await fetch(`${app.url}${image.body.imageUrl}`);
  assert.equal(imageDownload.status, 200);
  assert.deepEqual(Buffer.from(await imageDownload.arrayBuffer()), PNG_1X1);

  const malformed = [
    'data:application;base64,AAAA',
    'data:application/octet-stream;base64,',
    'data:application/octet-stream;base64,A',
    'data:application/octet-stream;base64,Zh==',
    'data:application/octet-stream;base64,AAAA\n',
  ];
  for (const content of malformed) {
    const result = await jsonRequest(app, '/api/boards/default/clips', 'POST', {
      type: 'file',
      content,
    });
    assert.equal(result.status, 400, content);
    assert.equal(result.body.code, 'INVALID_FILE_DATA', content);
  }
});

test('online orphan cleanup preserves a final binary waiting for its durable commit', async (t) => {
  const app = await startApp(t, {
    ORPHAN_GRACE_MS: '0',
    STORE_SAVE_DEBOUNCE_MS: '500',
    STORE_SAVE_MAX_WAIT_MS: '500',
  });
  const fileBody = Buffer.from('pending durable file');
  const uploadPromise = jsonRequest(app, '/api/boards/default/clips', 'POST', {
    type: 'file',
    content: `data:application/octet-stream;base64,${fileBody.toString('base64')}`,
    originalName: 'pending.bin',
  });
  const filesDir = path.join(app.dataDir, 'files');
  await waitFor(
    async () => (await fs.promises.readdir(filesDir)).some(name => !name.startsWith('.upload-')),
    'The final binary did not enter the durable-commit window',
  );

  const cleanup = await jsonRequest(app, '/api/maintenance/cleanup', 'POST', { dryRun: false });
  assert.equal(cleanup.status, 200);
  assert.equal(cleanup.body.matched.orphans, 0);

  const uploaded = await uploadPromise;
  assert.equal(uploaded.status, 200);
  const download = await fetch(`${app.url}${uploaded.body.fileUrl}`);
  assert.equal(download.status, 200);
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), fileBody);
});

test('online orphan cleanup preserves an open streaming temporary file', async (t) => {
  const app = await startApp(t, { ORPHAN_GRACE_MS: '0' });
  let resolveUpload;
  let rejectUpload;
  const uploadResult = new Promise((resolve, reject) => {
    resolveUpload = resolve;
    rejectUpload = reject;
  });
  const req = http.request({
    hostname: '127.0.0.1',
    port: app.port,
    path: '/api/boards/default/uploads',
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Clip-Type': 'file',
      'X-Original-Name': 'pending-stream.bin',
    },
  }, (res) => {
    const chunks = [];
    res.on('data', chunk => chunks.push(chunk));
    res.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      let body = text;
      try { body = JSON.parse(text); } catch {
        // Keep a non-JSON failure response available to the assertion.
      }
      resolveUpload({ body, status: res.statusCode || 0 });
    });
  });
  req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error('Upload request timed out')));
  req.once('error', rejectUpload);

  const firstChunk = Buffer.alloc(1024, 1);
  const secondChunk = Buffer.alloc(1024, 2);
  try {
    req.write(firstChunk);
    const filesDir = path.join(app.dataDir, 'files');
    await waitFor(
      async () => (await fs.promises.readdir(filesDir)).some(name => name.startsWith('.upload-')),
      'The server never opened the streaming temporary file',
    );

    const cleanup = await jsonRequest(app, '/api/maintenance/cleanup', 'POST', { dryRun: false });
    assert.equal(cleanup.status, 200);
    assert.equal(cleanup.body.matched.orphans, 0);
    req.end(secondChunk);

    const uploaded = await uploadResult;
    assert.equal(uploaded.status, 200);
    const download = await fetch(`${app.url}${uploaded.body.fileUrl}`);
    assert.equal(download.status, 200);
    assert.deepEqual(
      Buffer.from(await download.arrayBuffer()),
      Buffer.concat([firstChunk, secondChunk]),
    );
  } finally {
    if (!req.destroyed) req.destroy();
  }
});

test('streaming limits accept the boundary and clean up rejected chunked bodies', async (t) => {
  const app = await startApp(t, {
    MAX_CLIP_BINARY_BYTES: '8',
    MAX_STORAGE_BYTES: '8',
  });

  const tooLarge = await chunkedUpload(app, [Buffer.alloc(6, 2), Buffer.alloc(3, 3)]);
  assert.equal(tooLarge.status, 413);
  assert.match(tooLarge.body.error, /too large/i);

  const boundary = await upload(app, Buffer.alloc(8, 1));
  assert.equal(boundary.status, 200);
  assert.equal(boundary.body.size, 8);

  const overQuota = await upload(app, Buffer.from([4]));
  assert.equal(overQuota.status, 507);
  assert.equal(overQuota.body.code, 'STORAGE_QUOTA_EXCEEDED');

  const clips = await request(app, '/api/boards/default/clips');
  assert.equal(clips.status, 200);
  assert.deepEqual(clips.body.map(clip => clip.id), [boundary.body.id]);
  assert.deepEqual(
    await fs.promises.readdir(path.join(app.dataDir, 'files')),
    [boundary.body.filename],
    'failed streams must not consume quota or leave .upload files',
  );
});

test('an aborted streaming request releases its reservation and removes the partial file', async (t) => {
  const app = await startApp(t, { MAX_CLIP_BINARY_BYTES: String(1024 * 1024) });
  const req = http.request({
    hostname: '127.0.0.1',
    port: app.port,
    path: '/api/boards/default/uploads',
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Clip-Type': 'file',
      'X-Original-Name': 'aborted.bin',
    },
  });
  req.once('error', () => {});
  const requestClosed = new Promise(resolve => req.once('close', resolve));
  req.write(Buffer.alloc(64 * 1024, 5));

  const filesDir = path.join(app.dataDir, 'files');
  await waitFor(
    async () => (await fs.promises.readdir(filesDir)).some(name => name.startsWith('.upload-')),
    'The server never created the streaming temporary file',
  );
  req.destroy();
  await requestClosed;

  await waitFor(
    async () => (await fs.promises.readdir(filesDir)).length === 0,
    'The server did not remove the aborted upload',
  );
  const clips = await request(app, '/api/boards/default/clips');
  assert.deepEqual(clips.body, []);
  const status = await request(app, '/api/status');
  assert.equal(status.status, 200);
  assert.equal(status.body.storage.activeUploadBytes, 0);
  assert.equal((await request(app, '/livez')).status, 200, `server exited after abort\n${app.logs()}`);
});

test('HTTPS proxy preserves the browser host and port without global trust', async (t) => {
  const app = await startApp(t);
  const host = 'clips.example:8443';
  const origin = `https://${host}`;
  const upgrade = (target, from = origin, proto = 'https') =>
    rawWebSocketUpgrade(target, { host, origin: from, proto });
  assert.equal((await upgrade(app)).status, 101);
  assert.equal((await upgrade(app, `http://${host}`)).status, 403);
  assert.equal((await upgrade(app, 'https://clips.example')).status, 403);
  assert.equal((await upgrade(app, 'https://other.example:8443')).status, 403);
  assert.equal((await upgrade(app, origin, 'https, http')).status, 403);
  assert.equal((await rawWebSocketUpgrade(app, {
    host: 'clips.example:80', origin: 'https://clips.example', proto: 'https',
  })).status, 403);
  const restricted = await startApp(t, { PUBLIC_ORIGIN: 'https://other.example' });
  assert.equal((await upgrade(restricted)).status, 403);
});

test('auto cookies use Secure for same-host HTTPS proxy login and support LAN HTTP', async (t) => {
  const app = await startApp(t, { AUTH_DISABLED: 'false', DEFAULT_ADMIN_PASSWORD: 'test-secret' });
  const login = async headers => (await jsonRequest(app, '/api/auth/login', 'POST',
    { username: 'admin', password: 'test-secret' }, headers)).headers.get('set-cookie') || '';
  assert.match(await login({ Origin: `https://127.0.0.1:${app.port}`, 'X-Forwarded-Proto': 'https' }), /; Secure/);
  assert.ok((await login({ Origin: 'null', 'X-Forwarded-Proto': 'https' })).includes('; Secure'));
  assert.doesNotMatch(await login({ Origin: app.url }), /; Secure/);
});

test('WebSocket upgrade validates path, Host, Origin, and authentication without crashing', async (t) => {
  const app = await startApp(t, { AUTH_TOKEN: 'integration-secret' });
  const origin = `http://127.0.0.1:${app.port}`;
  const bearer = 'Bearer integration-secret';

  assert.equal((await rawWebSocketUpgrade(app, { origin, authorization: bearer })).status, 101);
  assert.equal((await rawWebSocketUpgrade(app, { origin })).status, 401);
  assert.equal((await rawWebSocketUpgrade(app, {
    origin: 'https://attacker.invalid',
    authorization: bearer,
  })).status, 403);
  assert.equal((await rawWebSocketUpgrade(app, { authorization: bearer })).status, 403);
  assert.equal((await rawWebSocketUpgrade(app, {
    pathname: '/not-websocket',
    origin,
    authorization: bearer,
  })).status, 404);
  assert.equal((await rawWebSocketUpgrade(app, {
    host: '[',
    origin,
    authorization: bearer,
  })).status, 400);

  const live = await request(app, '/livez');
  assert.equal(live.status, 200, `malformed upgrade terminated the process\n${app.logs()}`);
  assert.deepEqual(live.body, { ok: true });
});

test('readiness reports durable-store failure, failed mutations stay invisible, and recovery is possible', async (t) => {
  const app = await startApp(t);
  const initialReady = await request(app, '/readyz');
  assert.equal(initialReady.status, 200);
  assert.deepEqual(initialReady.body, { ok: true, storage: 'ready', code: null });

  const displacedDataDir = `${app.dataDir}.offline`;
  await fs.promises.rename(app.dataDir, displacedDataDir);
  await fs.promises.writeFile(app.dataDir, 'simulated unavailable mount');
  let restored = false;

  const restoreDataDirectory = async () => {
    if (restored) return;
    await fs.promises.unlink(app.dataDir).catch(() => {});
    await fs.promises.rename(displacedDataDir, app.dataDir);
    restored = true;
  };

  try {
    const failedMutation = await jsonRequest(
      app,
      '/api/boards/default/clips',
      'POST',
      { type: 'text', content: 'must not become visible' },
    );
    assert.equal(failedMutation.status, 503);
    assert.equal(failedMutation.body.code, 'STORAGE_UNAVAILABLE');
    assert.doesNotMatch(JSON.stringify(failedMutation.body), /\/Users\/|node_modules|server\.js/);

    const notCommitted = await request(app, '/api/boards/default/clips');
    assert.deepEqual(notCommitted.body, []);

    const unavailable = await request(app, '/readyz');
    assert.equal(unavailable.status, 503);
    assert.equal(unavailable.body.ok, false);
    assert.equal(unavailable.body.storage, 'unavailable');
    assert.equal(unavailable.body.code, process.platform === 'win32' ? 'ENOENT' : 'ENOTDIR');
    assert.equal((await request(app, '/livez')).status, 200);
  } finally {
    await restoreDataDirectory();
  }

  const recoveredMutation = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'persisted after recovery' },
  );
  assert.equal(recoveredMutation.status, 200);
  const recovered = await request(app, '/readyz');
  assert.equal(recovered.status, 200);
  assert.equal(recovered.body.storage, 'ready');

  const metadata = JSON.parse(await fs.promises.readFile(path.join(app.dataDir, 'store.json'), 'utf8'));
  assert.deepEqual(metadata.clips.default.map(clip => clip.content), ['persisted after recovery']);
});

test('clip pagination keeps pinned order, has no cross-page duplicates, and preserves the legacy array', async (t) => {
  const app = await startApp(t, {
    DEFAULT_CLIPS_PAGE_SIZE: '2',
    MAX_CLIPS_PAGE_SIZE: '3',
  });
  const clips = [];
  for (const content of ['oldest needle', 'second', 'third needle', 'newest']) {
    const result = await jsonRequest(
      app,
      '/api/boards/default/clips',
      'POST',
      { type: 'text', content },
    );
    assert.equal(result.status, 200);
    clips.push(result.body);
    await delay(3);
  }
  const file = await upload(app, Buffer.from('report'), {
    contentType: 'text/plain',
    originalName: 'Needle-report.txt',
  });
  assert.equal(file.status, 200);
  clips.push(file.body);

  for (const clip of [clips[0], clips[2]]) {
    const pinned = await jsonRequest(
      app,
      `/api/boards/default/clips/${clip.id}`,
      'PUT',
      { pinned: true },
    );
    assert.equal(pinned.status, 200);
    clip.pinned = true;
  }

  const expected = [...clips].sort((left, right) => {
    const pinned = Number(Boolean(right.pinned)) - Number(Boolean(left.pinned));
    if (pinned) return pinned;
    const created = right.createdAt - left.createdAt;
    return created || String(right.id).localeCompare(String(left.id));
  });
  const legacy = await request(app, '/api/boards/default/clips');
  assert.equal(legacy.status, 200);
  assert.equal(Array.isArray(legacy.body), true);
  assert.deepEqual(legacy.body.map(clip => clip.id), expected.map(clip => clip.id));
  assert.deepEqual(
    legacy.body.slice(0, 2).map(clip => clip.id),
    [clips[2].id, clips[0].id],
    'pinned clips must precede newer unpinned clips and remain newest-first within the group',
  );

  const collected = [];
  const seen = new Set();
  let cursor = null;
  do {
    const suffix = cursor ? `&cursor=${encodeURIComponent(cursor)}` : '';
    const page = await request(app, `/api/boards/default/clips?limit=2${suffix}`);
    assert.equal(page.status, 200);
    assert.equal(page.body.total, expected.length);
    assert.ok(page.body.items.length > 0);
    for (const clip of page.body.items) {
      assert.equal(seen.has(clip.id), false, `duplicate clip across cursor pages: ${clip.id}`);
      seen.add(clip.id);
      collected.push(clip.id);
    }
    cursor = page.body.nextCursor;
  } while (cursor);
  assert.deepEqual(collected, expected.map(clip => clip.id));

  const search = await request(app, '/api/boards/default/clips?q=NEEDLE&limit=3');
  assert.equal(search.status, 200);
  assert.equal(search.body.total, 3);
  assert.deepEqual(
    new Set(search.body.items.map(clip => clip.id)),
    new Set([clips[0].id, clips[2].id, file.body.id]),
  );
  const typedSearch = await request(app, '/api/boards/default/clips?type=file&q=needle');
  assert.equal(typedSearch.status, 200);
  assert.equal(typedSearch.body.total, 1);
  assert.deepEqual(typedSearch.body.items.map(clip => clip.id), [file.body.id]);

  assert.equal((await request(app, '/api/boards/default/clips?limit=4')).status, 400);
  assert.equal((await request(app, '/api/boards/default/clips?cursor=not-a-cursor')).status, 400);
  assert.equal((await request(app, '/api/boards/default/clips?type=archive')).status, 400);
  assert.equal((await request(app, '/api/boards/default/clips?unexpected=1')).status, 400);
});

test('pin and expiry updates validate bounds and can be cleared', async (t) => {
  const app = await startApp(t, { MAX_CLIP_EXPIRY_MS: '1000' });
  const created = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'expiring note' },
  );
  assert.equal(created.status, 200);

  const beforeUpdate = Date.now();
  const updated = await jsonRequest(
    app,
    `/api/boards/default/clips/${created.body.id}`,
    'PUT',
    { pinned: true, expiresIn: 200 },
  );
  assert.equal(updated.status, 200);
  assert.equal(updated.body.pinned, true);
  assert.ok(updated.body.expiresAt >= beforeUpdate + 200);
  assert.ok(updated.body.expiresAt <= Date.now() + 200);

  const invalidBodies = [
    { pinned: 'true' },
    { expiresAt: Date.now() + 100, expiresIn: 100 },
    { expiresIn: 0 },
    { expiresIn: 1001 },
    { expiresAt: Date.now() - 1 },
  ];
  for (const body of invalidBodies) {
    const invalid = await jsonRequest(
      app,
      `/api/boards/default/clips/${created.body.id}`,
      'PUT',
      body,
    );
    assert.equal(invalid.status, 400, `unexpected status for ${JSON.stringify(body)}`);
  }

  const cleared = await jsonRequest(
    app,
    `/api/boards/default/clips/${created.body.id}`,
    'PUT',
    { pinned: false, expiresAt: null },
  );
  assert.equal(cleared.status, 200);
  assert.equal(Object.hasOwn(cleared.body, 'pinned'), false);
  assert.equal(Object.hasOwn(cleared.body, 'expiresAt'), false);
});

test('locked boards accept new text and file clips but reject updates and deletions', async (t) => {
  const app = await startApp(t);
  const board = await jsonRequest(app, '/api/boards', 'POST', { name: 'Protected inbox' });
  assert.equal(board.status, 200);
  const boardPath = `/api/boards/${board.body.id}`;
  const clipsPath = `${boardPath}/clips`;
  assert.equal((await jsonRequest(app, boardPath, 'PUT', { locked: true })).status, 200);

  const textClip = await jsonRequest(
    app,
    clipsPath,
    'POST',
    { type: 'text', content: 'Added after locking' },
  );
  assert.equal(textClip.status, 200);
  const fileClip = await upload(app, Buffer.from('new file'), {
    boardId: board.body.id,
    originalName: 'new.txt',
  });
  assert.equal(fileClip.status, 200);

  const update = await jsonRequest(
    app,
    `${clipsPath}/${textClip.body.id}`,
    'PUT',
    { content: 'Changed after locking' },
  );
  assert.equal(update.status, 403);
  assert.equal(update.body.code, 'BOARD_LOCKED');
  const deletion = await request(app, `${clipsPath}/${textClip.body.id}`, { method: 'DELETE' });
  assert.equal(deletion.status, 403);
  assert.equal(deletion.body.code, 'BOARD_LOCKED');
  assert.equal((await request(app, boardPath, { method: 'DELETE' })).status, 403);

  const listed = await request(app, clipsPath);
  assert.equal(listed.status, 200);
  assert.deepEqual(
    new Set(listed.body.map(clip => clip.id)),
    new Set([textClip.body.id, fileClip.body.id]),
  );
});

test('bulk delete is atomic, respects locks and limits, and reclaims file bytes', async (t) => {
  const app = await startApp(t, { MAX_BULK_DELETE: '3' });
  const defaultLock = await jsonRequest(app, '/api/boards/default', 'PUT', { locked: true });
  assert.equal(defaultLock.status, 400);
  assert.equal(defaultLock.body.code, 'DEFAULT_BOARD_CANNOT_BE_LOCKED');
  const board = await jsonRequest(app, '/api/boards', 'POST', { name: 'Bulk operations' });
  assert.equal(board.status, 200);
  const clipsPath = `/api/boards/${board.body.id}/clips`;
  const first = await jsonRequest(
    app,
    clipsPath,
    'POST',
    { type: 'text', content: 'delete me' },
  );
  const survivor = await jsonRequest(
    app,
    clipsPath,
    'POST',
    { type: 'text', content: 'keep me' },
  );
  const file = await upload(app, Buffer.from('12345'), {
    boardId: board.body.id,
    originalName: 'delete.bin',
  });
  assert.equal(first.status, 200);
  assert.equal(survivor.status, 200);
  assert.equal(file.status, 200);

  assert.equal((await jsonRequest(app, `/api/boards/${board.body.id}`, 'PUT', { locked: true })).status, 200);
  const blocked = await jsonRequest(
    app,
    `${clipsPath}/bulk-delete`,
    'POST',
    { ids: [first.body.id] },
  );
  assert.equal(blocked.status, 403);
  assert.equal((await jsonRequest(app, `/api/boards/${board.body.id}`, 'PUT', { locked: false })).status, 200);

  const missingId = 'missing-clip';
  const deleted = await jsonRequest(
    app,
    `${clipsPath}/bulk-delete`,
    'POST',
    { ids: [file.body.id, first.body.id, missingId] },
  );
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.deleted, 2);
  assert.deepEqual(new Set(deleted.body.deletedIds), new Set([file.body.id, first.body.id]));
  assert.deepEqual(deleted.body.notFoundIds, [missingId]);
  assert.equal(deleted.body.reclaimedBytes, 5);
  assert.equal((await request(app, file.body.fileUrl)).status, 404);

  const remaining = await request(app, clipsPath);
  assert.deepEqual(remaining.body.map(clip => clip.id), [survivor.body.id]);
  const persisted = JSON.parse(await fs.promises.readFile(path.join(app.dataDir, 'store.json'), 'utf8'));
  assert.deepEqual(persisted.clips[board.body.id].map(clip => clip.id), [survivor.body.id]);

  assert.equal((await jsonRequest(
    app,
    `${clipsPath}/bulk-delete`,
    'POST',
    { ids: [] },
  )).status, 400);
  assert.equal((await jsonRequest(
    app,
    `${clipsPath}/bulk-delete`,
    'POST',
    { ids: [survivor.body.id, survivor.body.id] },
  )).status, 400);
  assert.equal((await jsonRequest(
    app,
    `${clipsPath}/bulk-delete`,
    'POST',
    { ids: ['clip-a', 'clip-b', 'clip-c', 'clip-d'] },
  )).status, 400);
});

test('manual age cleanup leaves locked room contents intact, including in all-room mode', async t => {
  const app = await startApp(t, { CLIP_RETENTION_MS: '0' });
  const room = await jsonRequest(app, '/api/boards', 'POST', { name: 'Locked inbox' });
  const path = `/api/boards/${room.body.id}`;
  assert.equal((await jsonRequest(app, `${path}/clips`, 'POST', { type: 'text', content: 'keep' })).status, 200);
  assert.equal((await jsonRequest(app, path, 'PUT', { locked: true })).status, 200);
  const olderThan = Date.now();
  for (const body of [{ boardId: room.body.id, dryRun: true }, { dryRun: false }]) {
    const result = await jsonRequest(app, '/api/maintenance/cleanup', 'POST', { olderThan, ...body });
    assert.equal(result.status, 200);
    assert.equal(result.body.matched.clips, 0);
  }
  assert.equal((await request(app, `${path}/clips`)).body.length, 1);
});

test('maintenance dry-run previews cleanup and execution preserves pinned clips', async (t) => {
  const app = await startApp(t, {
    CLIP_RETENTION_MS: '0',
    ORPHAN_GRACE_MS: '0',
  });
  const pinned = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'pinned survivor' },
  );
  assert.equal(pinned.status, 200);
  assert.equal((await jsonRequest(
    app,
    `/api/boards/default/clips/${pinned.body.id}`,
    'PUT',
    { pinned: true },
  )).status, 200);
  const file = await upload(app, Buffer.from('cleanup fixture'), { originalName: 'cleanup.bin' });
  assert.equal(file.status, 200);

  const orphanPath = path.join(app.dataDir, 'files', 'orphan.bin');
  await fs.promises.writeFile(orphanPath, 'orphan');
  const oldTime = new Date(Date.now() - 10_000);
  await fs.promises.utimes(orphanPath, oldTime, oldTime);
  await delay(5);
  const olderThan = Date.now();

  const preview = await jsonRequest(
    app,
    '/api/maintenance/cleanup',
    'POST',
    { dryRun: true, boardId: 'default', olderThan },
  );
  assert.equal(preview.status, 200);
  assert.equal(preview.body.dryRun, true);
  assert.deepEqual(preview.body.matched, { boards: 0, clips: 1, orphans: 1 });
  assert.deepEqual(preview.body.deleted, { boards: 0, clips: 0, orphans: 0 });
  assert.equal(preview.body.reclaimedBytes, Buffer.byteLength('cleanup fixture') + Buffer.byteLength('orphan'));
  assert.equal((await request(app, file.body.fileUrl)).status, 200);
  assert.equal((await fs.promises.stat(orphanPath)).isFile(), true);
  assert.equal((await request(app, '/api/files/orphan.bin')).status, 404);

  const cleanup = await jsonRequest(
    app,
    '/api/maintenance/cleanup',
    'POST',
    { dryRun: false, boardId: 'default', olderThan },
  );
  assert.equal(cleanup.status, 200);
  assert.deepEqual(cleanup.body.matched, { boards: 0, clips: 1, orphans: 1 });
  assert.deepEqual(cleanup.body.deleted, { boards: 0, clips: 1, orphans: 1 });
  assert.equal(cleanup.body.reclaimedBytes, preview.body.reclaimedBytes);
  await assert.rejects(fs.promises.stat(orphanPath), error => (
    Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')
  ));
  assert.equal((await request(app, file.body.fileUrl)).status, 404);
  const remaining = await request(app, '/api/boards/default/clips');
  assert.deepEqual(remaining.body.map(clip => clip.id), [pinned.body.id]);
  await fs.promises.writeFile(path.join(app.dataDir, 'images', 'orphan.png'), PNG_1X1);
  await fs.promises.writeFile(path.join(app.dataDir, 'files', 'orphan.pdf'), 'orphan');
  assert.equal((await request(app, '/api/images/orphan.png')).status, 404);
  assert.equal((await request(app, '/api/files/orphan.pdf/preview')).status, 404);

  const invalid = await jsonRequest(
    app,
    '/api/maintenance/cleanup',
    'POST',
    { dryRun: true, olderThan: Date.now() + 60_000 },
  );
  assert.equal(invalid.status, 400);
});

test('metadata export and Prometheus metrics require auth and do not leak clip content', async (t) => {
  const app = await startApp(t, {
    AUTH_TOKEN: 'p2-secret',
    DEFAULT_ADMIN_PASSWORD: 'admin-secret',
  });
  const authorization = { Authorization: 'Bearer p2-secret' };

  assert.equal((await request(app, '/api/export')).status, 401);
  assert.equal((await request(app, '/api/metrics')).status, 401);
  assert.equal((await request(app, '/livez')).status, 200);
  assert.equal((await request(app, '/api/export', { headers: authorization })).status, 403);

  const login = await jsonRequest(app, '/api/auth/login', 'POST', {
    username: 'admin',
    password: 'admin-secret',
  });
  assert.equal(login.status, 200);
  const adminHeaders = {
    ...authorization,
    Cookie: cookieHeader(login),
  };

  const clip = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'private metric sentinel' },
    adminHeaders,
  );
  assert.equal(clip.status, 200);

  const exported = await request(app, '/api/export', { headers: adminHeaders });
  assert.equal(exported.status, 200);
  assert.equal(exported.body.schemaVersion, 1);
  assert.equal(Number.isNaN(Date.parse(exported.body.exportedAt)), false);
  assert.equal(exported.body.boards.some(board => board.id === 'default'), true);
  assert.deepEqual(exported.body.clips.default.map(item => item.id), [clip.body.id]);
  assert.match(exported.headers.get('content-disposition'), /^attachment;/);

  const metrics = await request(app, '/api/metrics', { headers: authorization });
  assert.equal(metrics.status, 200);
  assert.match(metrics.headers.get('content-type'), /^text\/plain/);
  assert.match(metrics.body, /^# HELP wklejka_up/m);
  assert.match(metrics.body, /^wklejka_store_ready 1$/m);
  assert.match(metrics.body, /^wklejka_clips 1$/m);
  assert.match(metrics.body, /^wklejka_http_requests_total\{method="GET",status="401"\} 2$/m);
  assert.doesNotMatch(metrics.body, /private metric sentinel/);
});

test('QR sharing renders only an authenticated, existing clip link without leaking auth', async (t) => {
  const app = await startApp(t, {
    AUTH_TOKEN: 'qr-integration-secret',
    PUBLIC_ORIGIN: 'https://paste.example',
  });
  const authorization = { Authorization: 'Bearer qr-integration-secret' };
  const clip = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'QR payload source' },
    authorization,
  );
  assert.equal(clip.status, 200);

  const endpoint = `/api/share/qr?boardId=default&clipId=${clip.body.id}&lang=pl`;
  assert.equal((await request(app, endpoint)).status, 401);

  const result = await request(app, endpoint, {
    headers: { ...authorization, Host: 'attacker.invalid' },
  });
  const expectedLink = `https://paste.example/?lang=pl#clip=default:${clip.body.id}`;
  assert.equal(result.status, 200);
  assert.match(result.headers.get('content-type'), /^image\/svg\+xml/);
  assert.equal(result.headers.get('cache-control'), 'no-store');
  assert.equal(result.body, qrSvg(expectedLink));
  assert.match(result.body, /^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.doesNotMatch(result.body, /qr-integration-secret|attacker\.invalid/);
});

test('QR sharing rejects missing, invalid, unknown, and nonexistent targets', async (t) => {
  const app = await startApp(t, { AUTH_TOKEN: 'qr-validation-secret' });
  const authorization = { Authorization: 'Bearer qr-validation-secret' };
  const clip = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'QR validation source' },
    authorization,
  );
  assert.equal(clip.status, 200);

  /** @type {Array<[string, number, string]>} */
  const cases = [
    ['/api/share/qr', 400, 'BAD_REQUEST'],
    ['/api/share/qr?boardId=default', 400, 'BAD_REQUEST'],
    ['/api/share/qr?clipId=missing', 400, 'BAD_REQUEST'],
    [`/api/share/qr?boardId=default&clipId=${clip.body.id}&lang=de`, 400, 'INVALID_LANGUAGE'],
    [`/api/share/qr?boardId=../default&clipId=${clip.body.id}`, 400, 'BAD_REQUEST'],
    ['/api/share/qr?boardId=default&clipId=../missing', 400, 'BAD_REQUEST'],
    [`/api/share/qr?boardId=default&clipId=${clip.body.id}&url=https://attacker.invalid`, 400, 'BAD_REQUEST'],
    [`/api/share/qr?boardId=default&clipId=${clip.body.id}&token=qr-validation-secret`, 400, 'BAD_REQUEST'],
    ['/api/share/qr?boardId=missing&clipId=missing', 404, 'BOARD_NOT_FOUND'],
    ['/api/share/qr?boardId=default&clipId=missing', 404, 'CLIP_NOT_FOUND'],
  ];
  for (const [pathname, status, code] of cases) {
    const result = await request(app, pathname, { headers: authorization });
    assert.equal(result.status, status, pathname);
    assert.equal(result.body.code, code, pathname);
  }

  const fallback = await request(
    app,
    `/api/share/qr?boardId=default&clipId=${clip.body.id}&lang=en`,
    { headers: authorization },
  );
  assert.equal(fallback.status, 200);
  assert.equal(
    fallback.body,
    qrSvg(`${app.url}/?lang=en#clip=default:${clip.body.id}`),
  );
  assert.doesNotMatch(fallback.body, /qr-validation-secret/);
  const proxy = await rawHttpGet(app, `/api/share/qr?boardId=default&clipId=${clip.body.id}`, {
    ...authorization, Host: 'clips.example:8443', 'X-Forwarded-Proto': 'https',
    'X-Forwarded-Host': 'ignored.example',
  });
  assert.equal(proxy.status, 200);
  assert.ok(proxy.body === qrSvg(`https://clips.example:8443/#clip=default:${clip.body.id}`),
    'QR should encode the original HTTPS host and port without an Origin header');
});

test('QR sharing enforces an ambiguous public-origin allowlist against the request origin', async (t) => {
  const app = await startApp(t, {
    AUTH_TOKEN: 'qr-origin-secret',
    PUBLIC_ORIGIN: 'https://one.example, https://two.example',
    TRUST_PROXY: 'loopback',
  });
  const authorization = { Authorization: 'Bearer qr-origin-secret' };
  const clip = await jsonRequest(
    app,
    '/api/boards/default/clips',
    'POST',
    { type: 'text', content: 'QR origin source' },
    authorization,
  );
  assert.equal(clip.status, 200);
  const endpoint = `/api/share/qr?boardId=default&clipId=${clip.body.id}`;

  const rejected = await rawHttpGet(app, endpoint, {
    ...authorization,
    Host: 'attacker.invalid',
    'X-Forwarded-Proto': 'https',
  });
  assert.equal(rejected.status, 400);
  assert.equal(rejected.body.code, 'INVALID_REQUEST_ORIGIN');

  const allowed = await rawHttpGet(app, endpoint, {
    ...authorization,
    Host: 'two.example',
    'X-Forwarded-Proto': 'https',
  });
  assert.equal(allowed.status, 200);
  assert.equal(
    allowed.body,
    qrSvg(`https://two.example/#clip=default:${clip.body.id}`),
  );
});

function cookieHeader(response) {
  const raw = response.headers.get('set-cookie') || '';
  const match = raw.match(/myclipboard_session=[^;]+/);
  return match ? match[0] : '';
}

test('public login page preserves secure token bootstrap behind a trusted proxy', async (t) => {
  const app = await startApp(t, { AUTH_TOKEN: 'bootstrap-secret', TRUST_PROXY: '1', AUTH_COOKIE_SECURE: 'auto' });
  const headers = { 'X-Forwarded-Proto': 'https' };
  const anonymous = await request(app, '/', { headers });
  assert.equal(anonymous.status, 200);
  assert.equal(anonymous.headers.get('set-cookie'), null);
  const response = await request(app, '/?token=bootstrap-secret', { headers });
  const cookie = response.headers.get('set-cookie') || '';
  assert.match(cookie, /; Secure/);
  assert.match(cookie, /; HttpOnly/);
  const auth = { headers: { Cookie: cookie.split(';')[0] } };
  assert.equal((await request(app, '/api/boards', auth)).status, 200);
  assert.equal((await request(app, '/api/export', auth)).status, 403);
});

test('family administration permissions and session revocation', async (t) => {
  const app = await startApp(t, {
    AUTH_TOKEN: 'service-token', AUTH_USERNAME: 'service', AUTH_PASSWORD: 'service-password',
    DEFAULT_ADMIN_PASSWORD: 'admin-secret',
  });
  const login = async (username, password) => {
    const response = await jsonRequest(app, '/api/auth/login', 'POST', { username, password });
    assert.equal(response.status, 200);
    return { Cookie: cookieHeader(response) };
  };
  const admin = await login('admin', 'admin-secret');
  const user = await jsonRequest(app, '/api/admin/users', 'POST',
    { username: 'member', password: 'member-pass', role: 'user' }, admin);
  assert.equal(user.status, 200);
  const member = await login('member', 'member-pass');
  const created = await jsonRequest(app, '/api/boards', 'POST', { name: 'Room', password: 'room-pass' }, admin);
  assert.equal(created.status, 200);
  const room = `/api/boards/${created.body.id}`;
  const order = { ids: ['default', created.body.id] };
  const note = { type: 'text', content: 'fixture note' };
  assert.equal((await jsonRequest(app, `${room}/clips`, 'POST', note, admin)).status, 200);
  await t.test('a stale tab cannot read or send under the replacement account', async () => {
    const headers = { ...member, 'X-Clipboard-User': 'admin' };
    assert.equal((await request(app, '/api/boards', { headers })).status, 401);
    assert.equal((await jsonRequest(app, '/api/boards/default/clips', 'POST', note, headers)).status, 401);
    assert.equal((await upload(app, Buffer.from('never sent'), { headers })).status, 401);
    assert.equal((await jsonRequest(app, '/api/auth/logout', 'POST', {}, headers)).status, 401);
    const current = { ...member, 'X-Clipboard-User': user.body.id };
    const clips = await request(app, '/api/boards/default/clips', { headers: current });
    assert.equal(clips.status, 200);
    assert.deepEqual(clips.body, []);
  });
  await t.test('realtime reconnect respects the account selected in the requesting tab', async () => {
    const handshake = userId => rawWebSocketUpgrade(app, {
      origin: app.url, cookie: member.Cookie, pathname: `/ws?userId=${userId}`,
    });
    assert.equal((await handshake('admin')).status, 401);
    assert.equal((await handshake(user.body.id)).status, 101);
  });
  await t.test('admin metadata downloads never include credential material', async () => {
    for (const path of ['/api/admin/backup', '/api/export']) {
      const response = await request(app, path, { headers: admin });
      assert.equal(response.status, 200);
      const { boards, users, clips } = response.body;
      for (const item of [...boards, ...users]) {
        for (const field of ['password', 'passwordHash', 'passwordSalt', 'salt']) {
          assert.equal(Object.hasOwn(item, field), false, field);
        }
      }
      assert.equal(boards.find(board => board.id === created.body.id).hasPassword, true);
      assert.equal(clips[created.body.id][0].content, note.content);
      assert.equal(users.length, 2);
    }
  });
  for (const [kind, headers] of Object.entries({
    member, bearer: { Authorization: 'Bearer service-token' },
    basic: { Authorization: `Basic ${Buffer.from('service:service-password').toString('base64')}` },
  })) {
    await t.test(`${kind} cannot change board settings`, async () => {
      for (const body of [{ name: 'Other' }, { locked: true }]) {
        assert.equal((await jsonRequest(app, room, 'PUT', body, headers)).status, 403);
      }
    });
    await t.test(`${kind} cannot reorder boards or download backups`, async () => {
      assert.equal((await request(app, '/api/admin/backup', { headers })).status, 403);
      assert.equal((await jsonRequest(app, '/api/boards/reorder', 'PUT', order, headers)).status, 403);
    });
  }
  assert.equal((await jsonRequest(app, '/api/boards/reorder', 'PUT', order, admin)).status, 200);
  assert.equal((await jsonRequest(app, room, 'PUT', { name: 'Updated' }, admin)).status, 200);
  await t.test('deleting a user disconnects all their sockets but not the admin', async () => {
    const sockets = await Promise.all([member, await login('member', 'member-pass'), admin].map(async headers => {
      const unlock = await jsonRequest(app, `${room}/unlock`, 'POST', { password: 'room-pass' }, headers);
      assert.equal(unlock.status, 200);
      const socket = new WebSocket(app.url.replace('http:', 'ws:') + '/ws', { origin: app.url, headers });
      t.after(() => socket.terminate());
      await once(socket, 'open');
      return socket;
    }));
    const events = sockets.map(socket => Promise.race([
      once(socket, 'close').then(() => 'closed'),
      once(socket, 'message').then(([data]) => JSON.parse(data.toString()).type),
    ]));
    assert.equal((await request(app, `/api/admin/users/${user.body.id}`, { method: 'DELETE', headers: admin })).status, 200);
    assert.equal((await jsonRequest(app, `${room}/clips`, 'POST', note, admin)).status, 200);
    assert.deepEqual(await Promise.all(events), ['closed', 'closed', 'clip-added']);
    assert.equal((await request(app, `${room}/clips`, { headers: member })).status, 401);
  });
});

test('clearing the shared clipboard notifies clients to discard old clips', async t => {
  const app = await startApp(t, { AUTH_DISABLED: 'false', DEFAULT_ADMIN_PASSWORD: 'test-secret' });
  const headers = { Cookie: cookieHeader(await jsonRequest(app, '/api/auth/login', 'POST',
    { username: 'admin', password: 'test-secret' })) };
  await jsonRequest(app, '/api/boards/default/clips', 'POST', { type: 'text', content: 'old' }, headers);
  const socket = new WebSocket(app.url.replace('http:', 'ws:') + '/ws', { origin: app.url, headers });
  t.after(() => socket.terminate());
  await once(socket, 'open');
  const update = once(socket, 'message');
  const result = await jsonRequest(app, '/api/admin/clear-default-board', 'POST', {}, headers);
  assert.equal(result.status, 200);
  const [data] = await update;
  assert.deepEqual(JSON.parse(data.toString()), { type: 'board-cleared', boardId: 'default' });
});

test('HTTP sync revisions change only for visible events', async (t) => {
  const app = await startApp(t, { AUTH_DISABLED: 'false', DEFAULT_ADMIN_PASSWORD: 'admin-secret' });
  const login = async () => ({ Cookie: cookieHeader(await jsonRequest(app, '/api/auth/login', 'POST',
    { username: 'admin', password: 'admin-secret' })) });
  const owner = await login();
  const guest = await login();
  const revision = async headers => {
    const result = await request(app, '/api/sync', { headers });
    assert.equal(result.status, 200);
    return result.body.revision;
  };
  assert.equal((await request(app, '/api/sync')).status, 401);
  const before = await revision(guest);
  const room = await jsonRequest(app, '/api/boards', 'POST', { name: 'Private', password: 'secret' }, owner);
  const locked = await revision(guest);
  assert.notEqual(locked, before);
  const unlocked = await revision(owner);
  await jsonRequest(app, `/api/boards/${room.body.id}/clips`, 'POST', { type: 'text', content: 'secret' }, owner);
  assert.equal(await revision(guest), locked);
  assert.notEqual(await revision(owner), unlocked);
});

test('family rooms stay private until this session unlocks them', async (t) => {
  const app = await startApp(t, {
    AUTH_DISABLED: 'false',
    DEFAULT_ADMIN_PASSWORD: 'admin-secret',
  });
  const cookieHeaders = (cookie) => ({ Cookie: cookie });

  const denied = await request(app, '/api/boards');
  assert.equal(denied.status, 401);
  assert.equal((await request(app, '/')).status, 200);
  for (const asset of ['/app.js', '/highlight.js', '/style.css']) {
    assert.equal((await request(app, asset)).status, 200);
  }

  const login = await jsonRequest(app, '/api/auth/login', 'POST', {
    username: 'admin',
    password: 'admin-secret',
  });
  assert.equal(login.status, 200);
  const adminCookie = cookieHeader(login);
  assert.match(adminCookie, /myclipboard_session=/);

  const boards = await request(app, '/api/boards', { headers: cookieHeaders(adminCookie) });
  assert.equal(boards.status, 200);
  assert.equal(boards.body[0].id, 'default');
  assert.equal(boards.body[0].hasPassword, false);

  const created = await jsonRequest(
    app,
    '/api/boards',
    'POST',
    { name: 'Dad', password: 'dad-pass' },
    cookieHeaders(adminCookie),
  );
  assert.equal(created.status, 200);
  assert.equal(created.body.hasPassword, true);
  assert.equal(created.body.unlocked, true);
  assert.equal(created.body.passwordHash, undefined);

  const clip = await jsonRequest(
    app,
    `/api/boards/${created.body.id}/clips`,
    'POST',
    { type: 'text', content: 'private note' },
    cookieHeaders(adminCookie),
  );
  assert.equal(clip.status, 200);

  const secondLogin = await jsonRequest(app, '/api/auth/login', 'POST', {
    username: 'admin',
    password: 'admin-secret',
  });
  const otherCookie = cookieHeader(secondLogin);
  const hidden = await request(app, `/api/boards/${created.body.id}/clips`, {
    headers: cookieHeaders(otherCookie),
  });
  assert.equal(hidden.status, 403);
  assert.equal(hidden.body.code, 'BOARD_PASSWORD_REQUIRED');

  const listed = await request(app, '/api/boards', { headers: cookieHeaders(otherCookie) });
  const room = listed.body.find(board => board.id === created.body.id);
  assert.equal(room.unlocked, false);
  assert.equal(room.passwordHash, undefined);

  const unlocked = await jsonRequest(
    app,
    `/api/boards/${created.body.id}/unlock`,
    'POST',
    { password: 'dad-pass' },
    cookieHeaders(otherCookie),
  );
  assert.equal(unlocked.status, 200);
  assert.equal(unlocked.body.unlocked, true);

  const visible = await request(app, `/api/boards/${created.body.id}/clips`, {
    headers: cookieHeaders(otherCookie),
  });
  assert.equal(visible.status, 200);
  assert.equal(visible.body[0].content, 'private note');

  const stillHidden = await request(app, `/api/boards/${created.body.id}/clips`, {
    headers: cookieHeaders(adminCookie),
  });
  assert.equal(stillHidden.status, 200);

  const createdUser = await jsonRequest(
    app,
    '/api/admin/users',
    'POST',
    { username: 'dad', password: 'dad-login', role: 'user' },
    cookieHeaders(adminCookie),
  );
  assert.equal(createdUser.status, 200);

  const memberLogin = await jsonRequest(app, '/api/auth/login', 'POST', {
    username: 'dad',
    password: 'dad-login',
  });
  const memberCookie = cookieHeader(memberLogin);
  assert.equal((await jsonRequest(
    app,
    '/api/boards',
    'POST',
    { name: 'Kids', password: 'kids-pass' },
    cookieHeaders(memberCookie),
  )).status, 403);
  assert.equal((await jsonRequest(
    app,
    `/api/boards/${created.body.id}`,
    'PUT',
    { password: 'new-pass' },
    cookieHeaders(memberCookie),
  )).status, 403);

  const sockets = await Promise.all([adminCookie, otherCookie].map(async cookie => {
    const socket = new WebSocket(app.url.replace('http:', 'ws:') + '/ws', {
      origin: app.url, headers: cookieHeaders(cookie),
    });
    t.after(() => socket.terminate());
    await once(socket, 'open');
    return socket;
  }));
  const updates = sockets.map(socket => once(socket, 'message'));
  const rotated = await jsonRequest(
    app,
    `/api/boards/${created.body.id}`,
    'PUT',
    { password: 'new-pass' },
    cookieHeaders(adminCookie),
  );
  assert.equal(rotated.status, 200);
  assert.equal(rotated.body.unlocked, true);
  const events = (await Promise.all(updates)).map(([data]) => JSON.parse(data.toString()));
  for (const event of events) {
    assert.equal(event.type, 'board-updated');
    assert.equal(event.board.id, created.body.id);
    assert.equal(event.board.passwordHash, undefined);
    assert.equal(event.board.passwordSalt, undefined);
  }
  assert.deepEqual(events.map(event => event.unlocksRevoked), [false, true]);

  const afterRotate = await request(app, `/api/boards/${created.body.id}/clips`, {
    headers: cookieHeaders(otherCookie),
  });
  assert.equal(afterRotate.status, 403);

  const relockedAdmin = await request(app, `/api/boards/${created.body.id}/clips`, {
    headers: cookieHeaders(adminCookie),
  });
  assert.equal(relockedAdmin.status, 200);

  const oldPassword = await jsonRequest(
    app,
    `/api/boards/${created.body.id}/unlock`,
    'POST',
    { password: 'dad-pass' },
    cookieHeaders(otherCookie),
  );
  assert.equal(oldPassword.status, 401);

  const newUnlock = await jsonRequest(
    app,
    `/api/boards/${created.body.id}/unlock`,
    'POST',
    { password: 'new-pass' },
    cookieHeaders(otherCookie),
  );
  assert.equal(newUnlock.status, 200);
});

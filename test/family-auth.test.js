const assert = require('node:assert/strict');
const test = require('node:test');
const {
  canAccessBoard,
  clearSessionCookieHeader,
  createSessionStore,
  hashPassword,
  publicBoard,
  publicUser,
  sessionAuthDisabled,
  sessionCookieHeader,
  verifyPassword,
} = require('../lib/family-auth');
const { normalizeStore } = require('../lib/store');

test('logout, user removal and expiry invalidate only the affected sessions', () => {
  const sessions = createSessionStore();
  const first = sessions.createSession('alice', false);
  const second = sessions.createSession('alice', false);
  const other = sessions.createSession('bob', true);
  sessions.deleteSession(first.token);
  assert.equal(sessions.getSession(first.token), null);
  assert.ok(sessions.getSession(second.token));
  sessions.deleteSessionsForUser('alice');
  assert.equal(sessions.getSession(second.token), null);
  assert.ok(sessions.getSession(other.token));
  const expired = createSessionStore({ ttlMs: -1 });
  const old = expired.createSession('bob', true);
  assert.equal(expired.getSession(old.token), null);
  expired.createSession('alice', false);
  expired.cleanExpiredSessions();
  assert.equal(expired.sessions.size, 0);
});

test('session cookies and public user data exclude credentials', () => {
  const user = { id: '1', username: 'dad', role: 'user' };
  assert.deepEqual(publicUser({ ...user, salt: 'secret', passwordHash: 'secret' }), user);
  assert.equal(publicUser(null), null);
  assert.equal(sessionCookieHeader('token', 60000, { secure: true }),
    'myclipboard_session=token; Path=/; HttpOnly; SameSite=Lax; Max-Age=60; Secure');
  assert.equal(clearSessionCookieHeader({ secure: true }),
    'myclipboard_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure');
  assert.doesNotMatch(sessionCookieHeader('token', 1000), /Secure/);
  assert.doesNotMatch(clearSessionCookieHeader(), /Secure/);
});

test('AUTH_DISABLED is only honored in tests', () => {
  const { NODE_ENV, AUTH_DISABLED } = process.env;
  try {
    process.env.AUTH_DISABLED = 'true';
    process.env.NODE_ENV = 'production';
    assert.equal(sessionAuthDisabled(), false);
    process.env.NODE_ENV = 'test';
    assert.equal(sessionAuthDisabled(), true);
  } finally {
    if (NODE_ENV === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = NODE_ENV;
    if (AUTH_DISABLED === undefined) delete process.env.AUTH_DISABLED;
    else process.env.AUTH_DISABLED = AUTH_DISABLED;
  }
});

test('password hashes verify with a timing-safe compare', () => {
  const { salt, hash } = hashPassword('secret-room');
  assert.equal(verifyPassword('secret-room', salt, hash), true);
  assert.equal(verifyPassword('wrong', salt, hash), false);
});

test('default board is always accessible; other rooms need a session unlock', () => {
  const shared = { id: 'default', name: 'Clipboard' };
  const room = { id: 'dad', passwordHash: 'x', passwordSalt: 'y' };
  assert.equal(canAccessBoard(shared, null), true);
  assert.equal(canAccessBoard(room, null), false);

  const sessions = createSessionStore();
  const { token } = sessions.createSession('u1', false);
  const session = sessions.getSession(token);
  assert.equal(canAccessBoard(room, session), false);
  sessions.unlockBoard(session, 'dad');
  assert.equal(canAccessBoard(room, session), true);
  assert.equal(canAccessBoard(room, null), false);
  sessions.revokeBoardUnlocks('dad');
  assert.equal(canAccessBoard(room, session), false);
});

test('publicBoard never exposes password hashes', () => {
  const board = {
    id: 'mom',
    name: 'Mom',
    passwordHash: 'secret-hash',
    passwordSalt: 'secret-salt',
    unlocked: true,
  };
  const published = publicBoard(board, null);
  assert.equal(published.hasPassword, true);
  assert.equal(published.unlocked, false);
  assert.equal('passwordHash' in published, false);
  assert.equal('passwordSalt' in published, false);
  assert.equal('unlocked' in published && published.unlocked === false, true);
});

test('normalizeStore keeps users and drops persisted board unlocked flags', () => {
  const normalized = normalizeStore({
    boards: [{
      id: 'default',
      name: 'Clipboard',
      unlocked: true,
    }, {
      id: 'kids',
      name: 'Kids',
      passwordHash: 'abc',
      passwordSalt: 'def',
      unlocked: true,
    }],
    clips: { default: [], kids: [] },
    users: [{
      id: 'admin',
      username: 'admin',
      passwordHash: 'h',
      salt: 's',
      role: 'admin',
      createdAt: 1,
    }],
  });

  assert.equal(normalized.boards.find(board => board.id === 'kids').unlocked, undefined);
  assert.equal(normalized.boards.find(board => board.id === 'kids').passwordHash, 'abc');
  assert.equal(normalized.users.length, 1);
  assert.equal(normalized.users[0].username, 'admin');
});

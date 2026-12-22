const crypto = require('node:crypto');

const SESSION_COOKIE_NAME = 'myclipboard_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;
const HASH_BYTES = 64;

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function hashPassword(password, salt) {
  const nextSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(String(password), nextSalt, PBKDF2_ITERATIONS, HASH_BYTES, 'sha512').toString('hex');
  return { salt: nextSalt, hash };
}

function verifyPassword(password, salt, hash) {
  if (!password || !salt || !hash) return false;
  const result = hashPassword(password, salt);
  return safeEqual(result.hash, hash);
}

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

function createSessionStore({ ttlMs = SESSION_TTL_MS, onRevoke = (_session) => {} } = {}) {
  const sessions = new Map();

  function getSession(token) {
    if (!token) return null;
    const session = sessions.get(token);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      deleteSession(token);
      return null;
    }
    return session;
  }

  function createSession(userId, isAdmin) {
    const token = generateSessionToken();
    const expiresAt = Date.now() + ttlMs;
    sessions.set(token, {
      userId,
      isAdmin: Boolean(isAdmin),
      expiresAt,
      unlockedBoards: new Set(),
    });
    return { token, expiresAt };
  }

  function deleteSession(token) {
    const session = sessions.get(token);
    if (!session) return;
    sessions.delete(token);
    session.unlockedBoards.clear();
    onRevoke(session);
  }

  function deleteSessionsForUser(userId) {
    for (const [token, session] of sessions) {
      if (session.userId === userId) deleteSession(token);
    }
  }

  function unlockBoard(session, boardId) {
    session?.unlockedBoards?.add(boardId);
  }

  function revokeBoardUnlocks(boardId) {
    for (const session of sessions.values()) {
      session.unlockedBoards?.delete(boardId);
    }
  }

  function cleanExpiredSessions() {
    const now = Date.now();
    for (const [token, session] of sessions) {
      if (now > session.expiresAt) deleteSession(token);
    }
  }

  return {
    getSession,
    createSession,
    deleteSession,
    deleteSessionsForUser,
    unlockBoard,
    revokeBoardUnlocks,
    cleanExpiredSessions,
    sessions,
  };
}

function sessionAuthDisabled() {
  return process.env.NODE_ENV === 'test' && String(process.env.AUTH_DISABLED || '').trim().toLowerCase() === 'true';
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    role: user.role,
  };
}

function canAccessBoard(board, session, { authDisabled = false } = {}) {
  if (authDisabled) return true;
  if (!board) return false;
  if (board.id === 'default') return true;
  if (!board.passwordHash) return false;
  return Boolean(session?.unlockedBoards?.has(board.id));
}

function publicBoard(board, session, { authDisabled = false } = {}) {
  if (!board) return board;
  const published = { ...board };
  delete published.passwordHash;
  delete published.passwordSalt;
  published.hasPassword = Boolean(board.passwordHash);
  published.unlocked = canAccessBoard(board, session, { authDisabled });
  return published;
}

function sessionCookieHeader(token, maxAgeMs, { secure = false } = {}) {
  const attributes = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.max(0, Math.floor(maxAgeMs / 1000))}`,
  ];
  if (secure) attributes.push('Secure');
  return attributes.join('; ');
}

function clearSessionCookieHeader({ secure = false } = {}) {
  const attributes = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (secure) attributes.push('Secure');
  return attributes.join('; ');
}

module.exports = {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  canAccessBoard,
  clearSessionCookieHeader,
  createSessionStore,
  hashPassword,
  publicBoard,
  publicUser,
  safeEqual,
  sessionAuthDisabled,
  sessionCookieHeader,
  verifyPassword,
};

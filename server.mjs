import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { createReadStream, mkdirSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { applyAction, computeEnding, createProgress, getStats, REGION_IDS } from './engine.js';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const DATABASE = resolve(process.env.ECO_DB || resolve(ROOT, '.greenhaven/ranked.sqlite'));
const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 3000);
const SEASON = 'greenhaven-frontier-2';
const COOKIE = 'greenhaven_session';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const hashPassword = promisify(scrypt);
const dummySalt = randomBytes(16);
const dummyPasswordHash = randomBytes(64);
const authAttempts = new Map();
const projectActions = new Set(['consult', 'promise', 'work', 'test', 'side']);
const runActions = new Set(['roof-plan', 'finale-plan', 'finish']);
const boardOrder = {
  overall: 'r.overall DESC, r.elapsed ASC, r.restoration DESC, r.completed_at ASC, r.id ASC',
  time: 'r.elapsed ASC, r.restoration DESC, r.completed_at ASC, r.id ASC',
  restoration: 'r.restoration DESC, r.elapsed ASC, r.completed_at ASC, r.id ASC',
};
const mediaTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.avif': 'image/avif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
};

mkdirSync(dirname(DATABASE), { recursive: true, mode: 0o700 });
const db = new DatabaseSync(DATABASE);
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY, username TEXT NOT NULL, username_key TEXT NOT NULL UNIQUE,
    salt BLOB NOT NULL, password_hash BLOB NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id),
    expires_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS runs (
    id TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), season TEXT NOT NULL,
    progress TEXT NOT NULL, started_at INTEGER NOT NULL, completed_at INTEGER, abandoned_at INTEGER,
    ending TEXT, elapsed INTEGER, restoration INTEGER, overall REAL
  ) STRICT;
  CREATE UNIQUE INDEX IF NOT EXISTS active_run_per_season ON runs(account_id, season)
    WHERE completed_at IS NULL AND abandoned_at IS NULL;
  CREATE INDEX IF NOT EXISTS completed_runs_by_season ON runs(season, account_id)
    WHERE completed_at IS NOT NULL;
`);

const sql = {
  register: db.prepare('INSERT INTO accounts (username, username_key, salt, password_hash) VALUES (?, ?, ?, ?)'),
  account: db.prepare('SELECT * FROM accounts WHERE username_key = ?'),
  session: db.prepare(`SELECT a.id, a.username FROM sessions s JOIN accounts a ON s.account_id = a.id
    WHERE s.token_hash = ? AND s.expires_at > ?`),
  addSession: db.prepare('INSERT INTO sessions VALUES (?, ?, ?)'),
  endSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
  pruneSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
  activeRun: db.prepare(`SELECT * FROM runs WHERE account_id = ? AND season = ?
    AND completed_at IS NULL AND abandoned_at IS NULL`),
  lastRun: db.prepare(`SELECT * FROM runs WHERE account_id = ? AND season = ?
    AND abandoned_at IS NULL ORDER BY started_at DESC, id DESC LIMIT 1`),
  newRun: db.prepare('INSERT INTO runs (id, account_id, season, progress, started_at) VALUES (?, ?, ?, ?, ?)'),
  abandonRun: db.prepare('UPDATE runs SET abandoned_at = ? WHERE id = ?'),
  run: db.prepare('SELECT * FROM runs WHERE id = ? AND account_id = ? AND season = ?'),
  editRun: db.prepare('UPDATE runs SET progress = ? WHERE id = ?'),
  completeRun: db.prepare(`UPDATE runs SET progress = ?, completed_at = ?, ending = ?, elapsed = ?,
    restoration = ?, overall = ? WHERE id = ?`),
};
const boards = new Map(Object.entries(boardOrder).map(([name, order]) => [name, db.prepare(`
  WITH ranked AS (
    SELECT r.*, ROW_NUMBER() OVER (PARTITION BY r.account_id ORDER BY ${order}) AS position
    FROM runs r WHERE r.season = ? AND r.completed_at IS NOT NULL
  )
  SELECT a.username, r.restoration, r.elapsed AS time, r.overall, r.ending
  FROM ranked r JOIN accounts a ON r.account_id = a.id
  WHERE r.position = 1 ORDER BY ${order} LIMIT 50
`)]));

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function json(response, status, data, headers = {}) {
  response.writeHead(status, { 'Content-Type': mediaTypes['.json'], 'Cache-Control': 'no-store', ...headers });
  response.end(JSON.stringify(data));
}

function requireSameOrigin(request) {
  const site = request.headers['sec-fetch-site'];
  const origin = request.headers.origin;
  if (site === 'same-origin') return;
  if (site && site !== 'none') throw new RequestError(403, 'Ranked requests must come from this game.');
  if (!origin) return;
  const host = request.headers.host;
  const forwarded = request.headers['x-forwarded-host']?.split(',')[0].trim();
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new RequestError(403, 'Ranked requests must come from this game.');
  }
  if (!originHost || (originHost !== host && originHost !== forwarded)) {
    throw new RequestError(403, 'Ranked requests must come from this game.');
  }
}

async function readBody(request) {
  const limit = 8192;
  if (!/^application\/json\b/i.test(request.headers['content-type'] || '')) {
    throw new RequestError(415, 'Use JSON for ranked requests.');
  }
  if (Number(request.headers['content-length']) > limit) {
    throw new RequestError(413, 'This ranked request is too large.');
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length <= limit) chunks.push(chunk);
  }
  if (length > limit) throw new RequestError(413, 'This ranked request is too large.');
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    return data;
  } catch {
    throw new RequestError(400, 'This ranked request could not be read.');
  }
}

function sessionToken(request) {
  const match = request.headers.cookie?.match(/(?:^|;\s*)greenhaven_session=([a-f0-9]{64})(?=;|$)/);
  return match?.[1];
}

function fingerprint(token) {
  return createHash('sha256').update(token).digest('hex');
}

function sessionCookie(request, token, maxAge) {
  const scheme = request.headers['x-forwarded-proto']?.split(',')[0].trim().toLowerCase();
  const secure = request.socket.encrypted || scheme === 'https' || process.env.ECO_SECURE_COOKIE === '1';
  return `${COOKIE}=${token}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
}

function currentAccount(request) {
  const token = sessionToken(request);
  return token ? sql.session.get(fingerprint(token), Date.now()) : null;
}

function requireAccount(request) {
  const account = currentAccount(request);
  if (!account) throw new RequestError(401, 'Sign in to continue your ranked expedition.');
  return account;
}

function beginSession(request, response, account, status) {
  const token = randomBytes(32).toString('hex');
  const priorToken = sessionToken(request);
  transaction(() => {
    sql.pruneSessions.run(Date.now());
    if (priorToken) sql.endSession.run(fingerprint(priorToken));
    sql.addSession.run(fingerprint(token), account.id, Date.now() + SESSION_MS);
  });
  json(response, status, describeAccount(account), {
    'Set-Cookie': sessionCookie(request, token, SESSION_MS / 1000),
  });
}

function validateCredentials(body, register) {
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = body.password;
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    throw new RequestError(400, 'Use 3–20 letters, numbers, or underscores for your username.');
  }
  if (typeof password !== 'string' || password.length > 128 || password.length < (register ? 8 : 1)) {
    throw new RequestError(400, 'Use 8–128 characters for your password.');
  }
  return { username, usernameKey: username.toLowerCase(), password };
}

function allowAuthAttempt(request) {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const remote = request.socket.remoteAddress || 'local';
  for (const [key, entry] of authAttempts) {
    if (entry.expiresAt <= now) authAttempts.delete(key);
  }
  const entry = authAttempts.get(remote) || { count: 0, expiresAt: now + windowMs };
  if (entry.count >= 40) throw new RequestError(429, 'Too many sign-in attempts. Try again in a few minutes.');
  entry.count++;
  authAttempts.set(remote, entry);
}

function describeRun(run) {
  if (!run) return null;
  return {
    id: run.id,
    progress: JSON.parse(run.progress),
    startedAt: run.started_at,
    completedAt: run.completed_at,
    ending: run.ending,
    ...(run.completed_at && {
      submission: { restoration: run.restoration, time: run.elapsed, overall: run.overall, ending: run.ending },
    }),
  };
}

function describeAccount(account, run) {
  return {
    username: account?.username || null,
    run: account ? describeRun(run || sql.activeRun.get(account.id, SEASON) || sql.lastRun.get(account.id, SEASON)) : null,
    season: SEASON,
  };
}

export function rankScore(restoration, seconds) {
  const bonus = 20 * 600 / (600 + Math.max(0, seconds));
  const score = restoration + bonus;
  return Math.round((restoration === 400 ? score : Math.min(405, score)) * 1000) / 1000;
}

function scoreFinishedRun(progress, run, now) {
  const stats = getStats(progress);
  const restoration = stats.biodiversity + stats.water + stats.air + stats.resilience;
  if (!Number.isInteger(restoration) || restoration < 0 || restoration > 400) {
    throw new Error('Invalid ranked restoration total.');
  }
  if (Object.values(stats).some((score) => !Number.isInteger(score) || score < 0 || score > 100)) {
    throw new Error('Invalid ranked restoration metric.');
  }
  const time = Math.max(1, Math.round((now - run.started_at) / 1000));
  return { restoration, time, overall: rankScore(restoration, time), ending: computeEnding(progress) };
}

function requireActionShape(event) {
  if (projectActions.has(event.type) && REGION_IDS.includes(event.region)) return;
  if (runActions.has(event.type)) return;
  throw new RequestError(400, 'Choose an available ranked expedition action.');
}

async function serveApi(request, response, path) {
  const method = request.method;
  const actionRoute = /^\/api\/ranked\/runs\/([a-f0-9-]{36})\/action$/.exec(path);
  if (method === 'GET' && path === '/api/ranked/session') {
    return json(response, 200, describeAccount(currentAccount(request)));
  }
  if (method === 'GET' && path === '/api/ranked/boards') {
    const board = new URL(request.url, 'http://localhost').searchParams.get('board') || 'overall';
    if (!boards.has(board)) throw new RequestError(404, 'That leaderboard does not exist.');
    return json(response, 200, { board, season: SEASON, rows: boards.get(board).all(SEASON) });
  }
  if (method !== 'POST') throw new RequestError(404, 'That ranked endpoint does not exist.');
  requireSameOrigin(request);
  if (path === '/api/ranked/register' || path === '/api/ranked/login') {
    const register = path.endsWith('/register');
    const { username, usernameKey, password } = validateCredentials(await readBody(request), register);
    allowAuthAttempt(request);
    if (register) {
      const salt = randomBytes(16);
      const passwordHash = await hashPassword(password, salt, 64);
      try {
        const next = sql.register.run(username, usernameKey, salt, passwordHash);
        return beginSession(request, response, { id: Number(next.lastInsertRowid), username }, 201);
      } catch (error) {
        if (error.errcode === 2067) throw new RequestError(409, 'That username is already taken.');
        throw error;
      }
    }
    const account = sql.account.get(usernameKey);
    const candidate = await hashPassword(password, account?.salt || dummySalt, 64);
    const matches = timingSafeEqual(candidate, account?.password_hash || dummyPasswordHash);
    if (!account || !matches) throw new RequestError(401, 'The username or password did not match.');
    return beginSession(request, response, account, 200);
  }
  if (path === '/api/ranked/logout') {
    const token = sessionToken(request);
    if (token) sql.endSession.run(fingerprint(token));
    return json(response, 200, describeAccount(null), { 'Set-Cookie': sessionCookie(request, '', 0) });
  }
  if (path === '/api/ranked/runs') {
    const body = await readBody(request);
    const account = requireAccount(request);
    const run = transaction(() => {
      const active = sql.activeRun.get(account.id, SEASON);
      if (active && body.fresh !== true) return active;
      const now = Date.now();
      if (active) sql.abandonRun.run(now, active.id);
      const id = randomUUID();
      sql.newRun.run(id, account.id, SEASON, JSON.stringify(createProgress()), now);
      return sql.run.get(id, account.id, SEASON);
    });
    return json(response, 200, describeAccount(account, run));
  }
  if (actionRoute) {
    const event = await readBody(request);
    const account = requireAccount(request);
    requireActionShape(event);
    const responseData = transaction(() => {
      const run = sql.run.get(actionRoute[1], account.id, SEASON);
      if (!run) throw new RequestError(404, 'This ranked expedition could not be found.');
      if (run.completed_at || run.abandoned_at) throw new RequestError(409, 'This expedition is already closed.');
      const action = applyAction(JSON.parse(run.progress), event);
      if (!action.ok) throw new RequestError(409, action.error || 'That action is unavailable.');
      const encodedProgress = JSON.stringify(action.progress);
      let submission;
      if (event.type === 'finish') {
        const now = Date.now();
        submission = scoreFinishedRun(action.progress, run, now);
        sql.completeRun.run(encodedProgress, now, submission.ending, submission.time,
          submission.restoration, submission.overall, run.id);
      } else {
        sql.editRun.run(encodedProgress, run.id);
      }
      const updatedRun = sql.run.get(run.id, account.id, SEASON);
      return { ...describeAccount(account, updatedRun), progress: action.progress, result: action.result, submission };
    });
    return json(response, 200, responseData);
  }
  throw new RequestError(404, 'That ranked endpoint does not exist.');
}

async function serveStatic(request, response, path) {
  if (!['GET', 'HEAD'].includes(request.method)) throw new RequestError(405, 'Method not allowed.');
  const relative = path === '/' ? 'index.html' : path.slice(1);
  const contentType = mediaTypes[extname(relative).toLowerCase()];
  const publicRootFile = /^[\w-]+\.[\w-]+$/.test(relative);
  const publicAsset = /^(assets|src)\/(?:[\w-]+\/)*[\w.-]+$/.test(relative);
  if (!contentType || (!publicRootFile && !publicAsset)) throw new RequestError(404, 'File not found.');
  let file;
  let info;
  try {
    file = await realpath(resolve(ROOT, relative));
    if (!file.startsWith(resolve(ROOT) + sep)) throw new Error();
    info = await stat(file);
    if (!info.isFile()) throw new Error();
  } catch {
    throw new RequestError(404, 'File not found.');
  }
  response.writeHead(200, { 'Content-Type': contentType, 'Content-Length': info.size, 'Cache-Control': 'no-cache' });
  if (request.method === 'HEAD') return response.end();
  const stream = createReadStream(file);
  stream.on('error', () => response.destroy());
  stream.pipe(response);
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path.startsWith('/api/')) return await serveApi(request, response, path);
    await serveStatic(request, response, path);
  } catch (error) {
    if (response.headersSent) return response.destroy();
    if (error instanceof RequestError) return json(response, error.status, { error: error.message });
    if (error instanceof URIError) return json(response, 400, { error: 'Invalid request path.' });
    console.error('Greenhaven request failed', error);
    return json(response, 500, { error: 'Greenhaven could not process that request.' });
  }
});
server.requestTimeout = 20000;
server.headersTimeout = 10000;
server.listen(PORT, HOST, () => console.log(`Eco Quest running at http://${HOST}:${server.address().port}`));

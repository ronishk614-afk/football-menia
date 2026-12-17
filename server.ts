import 'dotenv/config';
import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  CardTradeItem,
  CardTradeOffer,
  FriendProfile,
  FriendRequestItem,
  GameId,
  HubState,
  LeaderboardEntry,
  Player,
  TttCategory,
  TttCellEntry
} from './src/types.ts';
import {
  PLAYERS_DATABASE,
  VISOR_PLAYERS,
  VERIFIED_PLAYER_CROPS,
  CLUBS,
  COUNTRY_FLAG_CODES,
  createDefaultHubState,
  generateJerseyNumberRounds,
  getPlayerByName,
  getTodayDateStr
} from './src/data/footballData.ts';
import {
  evaluateTttMatchEnd,
  generateValidTttBoard,
  getCellEligiblePlayers,
  matchesTttCat
} from './src/utils/tictactoeLogic.ts';
import { generateCountryDraftRounds } from './src/utils/draftLogic.ts';
import { generateMoreGoalsRounds } from './src/data/goalStats.ts';
import { generateOddOneOutRounds } from './src/utils/oddOneOutLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback secret for dev; production deployments should set SESSION_SECRET in secrets.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'fu_session';

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

interface StoredUser {
  id: string;
  username: string;
  usernameLower: string;
  passwordHash: string;
  createdAt: number;
}

interface StoreFile {
  users: Record<string, StoredUser>;
  saves: Record<string, HubState>;
  leaderboard: Record<string, LeaderboardEntry>;
  friends: Record<string, string[]>;
  friendRequests: FriendRequestItem[];
  trades: CardTradeOffer[];
}

let store: StoreFile = {
  users: {},
  saves: {},
  leaderboard: {},
  friends: {},
  friendRequests: [],
  trades: []
};

function ensureStoreLoaded() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreFile>;
      store = {
        users: parsed.users || {},
        saves: parsed.saves || {},
        leaderboard: parsed.leaderboard || {},
        friends: parsed.friends || {},
        friendRequests: Array.isArray(parsed.friendRequests) ? parsed.friendRequests : [],
        trades: Array.isArray(parsed.trades) ? parsed.trades : []
      };
    } else {
      persistStoreSync();
    }
  } catch (err) {
    console.error('Failed to load store.json, starting fresh:', err);
  }
}

let writeQueue = Promise.resolve();
function persistStore() {
  const snapshot = JSON.stringify(store, null, 2);
  writeQueue = writeQueue
    .then(async () => {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmp = `${STORE_PATH}.tmp`;
      await fs.promises.writeFile(tmp, snapshot, 'utf8');
      await fs.promises.rename(tmp, STORE_PATH);
    })
    .catch((err) => {
      console.error('Store write error:', err);
    });
  return writeQueue;
}

function persistStoreSync() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmp = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, STORE_PATH);
}

ensureStoreLoaded();

// Password hashing via scrypt
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// HMAC-signed session cookie
function signSessionToken(userId: string): string {
  const payloadObj = {
    uid: userId,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): string | null {
  if (!token || typeof token !== 'string') return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!payload || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  try {
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) return null;
    if (!store.users[parsed.uid]) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function setSessionCookie(req: express.Request, res: express.Response, userId: string) {
  const token = signSessionToken(userId);
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${7 * 24 * 60 * 60}`
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: express.Request, res: express.Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'Max-Age=0'
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function getBearerToken(req: express.Request): string | undefined {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token) return token;
  }
  return undefined;
}

function getAuthUserId(req: express.Request): string | null {
  const bearer = getBearerToken(req);
  if (bearer) {
    const uidFromBearer = verifySessionToken(bearer);
    if (uidFromBearer) return uidFromBearer;
  }
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
}

// Sanitize HubState
const VALID_AVATARS = new Set(['⚽', '🏆', '👑', '⚡', '🔥', '🦁', '🦅', '💎']);

function sanitizeHubState(raw: unknown, authoritativeUsername: string): HubState {
  const base = createDefaultHubState(authoritativeUsername);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;

  const safeInv: Record<string, number> = {};
  if (r.inventory && typeof r.inventory === 'object') {
    for (const [k, v] of Object.entries(r.inventory as Record<string, unknown>)) {
      const player = getPlayerByName(k);
      const count = typeof v === 'number' ? Math.floor(v) : 0;
      if (player && count > 0) {
        safeInv[player.name] = Math.min(999, count);
      }
    }
  }

  const safeLineup: string[] = [];
  if (Array.isArray(r.lineup)) {
    const seen = new Set<string>();
    for (const item of r.lineup) {
      if (typeof item !== 'string') continue;
      const p = getPlayerByName(item);
      if (p && safeInv[p.name] && !seen.has(p.name) && safeLineup.length < 11) {
        seen.add(p.name);
        safeLineup.push(p.name);
      }
    }
  }

  const rs = (r.stats && typeof r.stats === 'object' ? r.stats : {}) as Record<string, unknown>;
  const num = (val: unknown, fallback = 0, max = 100_000_000) => {
    const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : fallback;
    return Math.max(0, Math.min(max, n));
  };

  const lineupPower = safeLineup.reduce((sum, name) => sum + (getPlayerByName(name)?.rating || 0), 0);
  const bestPower = Math.max(num(rs.bestTeamPower), lineupPower);

  const safeAch: Record<string, number> = {};
  if (r.achievements && typeof r.achievements === 'object') {
    for (const [k, v] of Object.entries(r.achievements as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        safeAch[k.slice(0, 40)] = Math.floor(v);
      }
    }
  }

  const today = getTodayDateStr();
  const dcRaw = (r.dailyChallenges && typeof r.dailyChallenges === 'object'
    ? r.dailyChallenges
    : {}) as Record<string, unknown>;
  const dcDate = typeof dcRaw.date === 'string' ? dcRaw.date : today;
  const tasksRaw = (dcRaw.tasks && typeof dcRaw.tasks === 'object' ? dcRaw.tasks : {}) as Record<string, unknown>;
  const claimedRaw = (dcRaw.claimed && typeof dcRaw.claimed === 'object' ? dcRaw.claimed : {}) as Record<string, unknown>;

  const safeHistory = Array.isArray(r.matchHistory)
    ? r.matchHistory
        .slice(0, 30)
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .map((m) => ({
          date: typeof m.date === 'string' ? m.date.slice(0, 32) : new Date().toISOString(),
          mode: typeof m.mode === 'string' ? m.mode.slice(0, 40) : 'Match',
          result: typeof m.result === 'string' ? m.result.slice(0, 40) : 'Completed',
          score: num(m.score, 0, 100_000),
          coins: num(m.coins, 0, 10_000),
          won: Boolean(m.won)
        }))
    : [];

  return {
    username: authoritativeUsername,
    avatar: typeof r.avatar === 'string' && VALID_AVATARS.has(r.avatar) ? r.avatar : '⚽',
    coins: num(r.coins, base.coins, 10_000_000),
    inventory: safeInv,
    lineup: safeLineup.length > 0 ? safeLineup : base.lineup,
    stats: {
      bestGuessScore: num(rs.bestGuessScore),
      guessGamesPlayed: num(rs.guessGamesPlayed),
      totalPoints: num(rs.totalPoints),
      gamesPlayed: num(rs.gamesPlayed),
      gamesWon: num(rs.gamesWon),
      auctionWins: num(rs.auctionWins),
      auctionPlayed: num(rs.auctionPlayed),
      tttWins: num(rs.tttWins),
      tttPlayed: num(rs.tttPlayed),
      bestTeamPower: bestPower,
      packsOpened: num(rs.packsOpened),
      bestStreak: num(rs.bestStreak)
    },
    achievements: safeAch,
    dailyRewardLastDate:
      typeof r.dailyRewardLastDate === 'string' ? r.dailyRewardLastDate.slice(0, 16) : '',
    dailyChallenges:
      dcDate === today
        ? {
            date: today,
            tasks: {
              pack: Boolean(tasksRaw.pack),
              guess: Boolean(tasksRaw.guess),
              ttt: Boolean(tasksRaw.ttt)
            },
            claimed: {
              pack: Boolean(claimedRaw.pack),
              guess: Boolean(claimedRaw.guess),
              ttt: Boolean(claimedRaw.ttt)
            }
          }
        : {
            date: today,
            tasks: { pack: false, guess: false, ttt: false },
            claimed: { pack: false, guess: false, ttt: false }
          },
    matchHistory: safeHistory,
    muted: Boolean(r.muted)
  };
}

function buildLeaderboardEntry(userId: string, save: HubState): LeaderboardEntry {
  const gp = save.stats.gamesPlayed || 0;
  const gw = save.stats.gamesWon || 0;
  const winPct = gp > 0 ? Math.min(100, Math.round((gw / gp) * 100)) : 0;
  return {
    userId,
    username: save.username,
    avatar: save.avatar,
    points: save.stats.totalPoints || 0,
    bestGuessScore: save.stats.bestGuessScore || 0,
    tttWins: save.stats.tttWins || 0,
    auctionWins: save.stats.auctionWins || 0,
    bestPower: save.stats.bestTeamPower || 0,
    gamesPlayed: gp,
    winPct,
    updatedAt: Date.now()
  };
}

function getSortedLeaderboard(tab: string): LeaderboardEntry[] {
  const all = Object.values(store.leaderboard);
  if (tab === 'auction') {
    return all.sort((a, b) => b.auctionWins - a.auctionWins || b.points - a.points);
  }
  if (tab === 'guessing') {
    return all.sort((a, b) => b.bestGuessScore - a.bestGuessScore || b.points - a.points);
  }
  if (tab === 'tictactoe') {
    return all.sort((a, b) => b.tttWins - a.tttWins || b.points - a.points);
  }
  return all.sort((a, b) => b.points - a.points || b.bestPower - a.bestPower);
}

// =========================================================================
// EXPRESS APP & ROUTES
// =========================================================================
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

// CSRF protection: enforce JSON content-type and verify same-origin/custom-header on mutating API routes
app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const ct = req.headers['content-type'] || '';
    if (!ct.includes('application/json')) {
      res.status(415).json({ error: 'Content-Type must be application/json' });
      return;
    }
    const hasBearer = Boolean(getBearerToken(req));
    const hasXhr = req.headers['x-requested-with'] === 'XMLHttpRequest';
    const origin = req.headers.origin;
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
    if (!hasBearer && !hasXhr && origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          res.status(403).json({ error: 'Cross-origin request blocked.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid Origin header.' });
        return;
      }
    }
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    playersCount: PLAYERS_DATABASE.length,
    accountsCount: Object.keys(store.users).length
  });
});

app.post('/api/auth/register', async (req, res) => {
  const { username, password, guestState } = req.body as {
    username?: string;
    password?: string;
    guestState?: unknown;
  };

  const cleanUsername = String(username || '').trim();
  if (!/^[a-zA-Z0-9 _.@-]{3,32}$/.test(cleanUsername)) {
    res.status(400).json({
      error: 'Username must be 3–32 characters (letters, numbers, spaces, _, ., @, -).'
    });
    return;
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  const lower = cleanUsername.toLowerCase();
  const exists = Object.values(store.users).some((u) => u.usernameLower === lower);
  if (exists) {
    res.status(409).json({ error: 'That username is already taken. Try logging in instead!' });
    return;
  }

  const userId = `usr_${crypto.randomUUID()}`;
  const user: StoredUser = {
    id: userId,
    username: cleanUsername,
    usernameLower: lower,
    passwordHash: hashPassword(password),
    createdAt: Date.now()
  };

  const initialSave = sanitizeHubState(guestState, cleanUsername);
  store.users[userId] = user;
  store.saves[userId] = initialSave;
  store.leaderboard[userId] = buildLeaderboardEntry(userId, initialSave);

  await persistStore();
  setSessionCookie(req, res, userId);
  broadcastLeaderboardUpdate();

  const wsToken = signSessionToken(userId);
  res.status(201).json({
    user: { id: user.id, username: user.username },
    state: initialSave,
    wsToken
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  const cleanUsername = String(username || '').trim().toLowerCase();
  if (!cleanUsername || typeof password !== 'string') {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const user = Object.values(store.users).find((u) => u.usernameLower === cleanUsername);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  let backfilled = false;
  if (!store.saves[user.id]) {
    store.saves[user.id] = createDefaultHubState(user.username);
    backfilled = true;
  }
  const save = store.saves[user.id];
  if (!store.leaderboard[user.id]) {
    store.leaderboard[user.id] = buildLeaderboardEntry(user.id, save);
    backfilled = true;
  }
  if (backfilled) {
    await persistStore();
  }

  setSessionCookie(req, res, user.id);
  const wsToken = signSessionToken(user.id);
  res.json({
    user: { id: user.id, username: user.username },
    state: save,
    wsToken
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.json({ authenticated: false });
    return;
  }
  const user = store.users[userId];
  const state = store.saves[userId] || createDefaultHubState(user.username);
  res.json({
    authenticated: true,
    user: { id: user.id, username: user.username },
    state,
    wsToken: signSessionToken(user.id)
  });
});

app.put('/api/save', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Please sign in to save your club progress.' });
    return;
  }
  const user = store.users[userId];
  const sanitized = sanitizeHubState(req.body?.state, user.username);
  store.saves[userId] = sanitized;
  const entry = buildLeaderboardEntry(userId, sanitized);
  store.leaderboard[userId] = entry;
  await persistStore();
  broadcastLeaderboardUpdate();
  res.json({ ok: true, state: sanitized, entry });
});

app.post('/api/save/reset', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const user = store.users[userId];
  const reset = createDefaultHubState(user.username);
  store.saves[userId] = reset;
  store.leaderboard[userId] = buildLeaderboardEntry(userId, reset);
  await persistStore();
  broadcastLeaderboardUpdate();
  res.json({ ok: true, state: reset });
});

app.get('/api/leaderboard', (req, res) => {
  const tab = String(req.query.tab || 'overall');
  res.json({
    entries: getSortedLeaderboard(tab),
    totalAccounts: Object.keys(store.users).length
  });
});

// =========================================================================
// FRIENDS & CARD TRADING API ROUTES
// =========================================================================
function isUserOnline(userId: string): boolean {
  for (const c of clients.values()) {
    if (c.userId === userId && c.ws.readyState === WebSocket.OPEN) return true;
  }
  return false;
}

function sendToUser(userId: string, payload: Record<string, unknown>) {
  for (const c of clients.values()) {
    if (c.userId === userId && c.ws.readyState === WebSocket.OPEN) {
      sendWs(c.ws, payload);
    }
  }
}

function areFriends(u1: string, u2: string): boolean {
  return Boolean(store.friends[u1]?.includes(u2));
}

function addFriendship(u1: string, u2: string) {
  store.friends[u1] = Array.from(new Set([...(store.friends[u1] || []), u2]));
  store.friends[u2] = Array.from(new Set([...(store.friends[u2] || []), u1]));
}

function buildFriendProfile(uid: string): FriendProfile | null {
  const u = store.users[uid];
  if (!u) return null;
  const save = store.saves[uid] || createDefaultHubState(u.username);
  const cardsCount = Object.values(save.inventory || {}).reduce((s, n) => s + (n > 0 ? 1 : 0), 0);
  return {
    userId: u.id,
    username: u.username,
    avatar: save.avatar || '⚽',
    online: isUserOnline(uid),
    totalPoints: save.stats?.totalPoints || 0,
    bestPower: save.stats?.bestTeamPower || 0,
    cardsCount
  };
}

function normalizeTradeCards(raw: unknown): CardTradeItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as { playerName?: unknown; count?: unknown };
    const p = getPlayerByName(String(obj.playerName || ''));
    const cnt = Math.floor(Number(obj.count) || 0);
    if (!p || cnt <= 0 || cnt > 99) continue;
    merged.set(p.name, Math.min(99, (merged.get(p.name) || 0) + cnt));
  }
  return Array.from(merged.entries()).map(([playerName, count]) => ({ playerName, count }));
}

app.get('/api/friends', (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in to view friends.' });
    return;
  }
  const friendIds = store.friends[userId] || [];
  const friends = friendIds
    .map((id) => buildFriendProfile(id))
    .filter((f): f is FriendProfile => Boolean(f))
    .sort((a, b) => Number(b.online) - Number(a.online) || a.username.localeCompare(b.username));

  const incoming = store.friendRequests.filter((r) => r.toUserId === userId);
  const outgoing = store.friendRequests.filter((r) => r.fromUserId === userId);
  res.json({ friends, incoming, outgoing });
});

app.get('/api/users/search', (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in to search accounts.' });
    return;
  }
  const q = String(req.query.q || '').trim().toLowerCase();
  const friendSet = new Set(store.friends[userId] || []);
  const sentSet = new Set(
    store.friendRequests.filter((r) => r.fromUserId === userId).map((r) => r.toUserId)
  );
  const recvSet = new Set(
    store.friendRequests.filter((r) => r.toUserId === userId).map((r) => r.fromUserId)
  );

  const results = Object.values(store.users)
    .filter((u) => u.id !== userId && (!q || u.usernameLower.includes(q)))
    .slice(0, 20)
    .map((u) => {
      const profile = buildFriendProfile(u.id)!;
      return {
        ...profile,
        isFriend: friendSet.has(u.id),
        requestSent: sentSet.has(u.id),
        requestReceived: recvSet.has(u.id)
      };
    });

  res.json({ users: results });
});

app.post('/api/friends/request', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in to add friends.' });
    return;
  }
  const { toUserId, username } = req.body as { toUserId?: string; username?: string };
  let target = toUserId ? store.users[String(toUserId)] : undefined;
  if (!target && username) {
    const lower = String(username).trim().toLowerCase();
    target = Object.values(store.users).find((u) => u.usernameLower === lower);
  }
  if (!target) {
    res.status(404).json({ error: 'Club account not found.' });
    return;
  }
  if (target.id === userId) {
    res.status(400).json({ error: 'You cannot add your own account as a friend.' });
    return;
  }
  if (areFriends(userId, target.id)) {
    res.status(409).json({ error: `${target.username} is already in your Friend List.` });
    return;
  }

  // If the target already sent us a request, accept it automatically
  const reverseReqIdx = store.friendRequests.findIndex(
    (r) => r.fromUserId === target!.id && r.toUserId === userId
  );
  if (reverseReqIdx >= 0) {
    store.friendRequests.splice(reverseReqIdx, 1);
    addFriendship(userId, target.id);
    await persistStore();
    sendToUser(userId, { type: 'friends:updated' });
    sendToUser(target.id, { type: 'friends:updated' });
    res.json({ ok: true, status: 'accepted' });
    return;
  }

  const alreadySent = store.friendRequests.some(
    (r) => r.fromUserId === userId && r.toUserId === target!.id
  );
  if (alreadySent) {
    res.status(409).json({ error: 'Friend request already pending.' });
    return;
  }

  const me = store.users[userId];
  const mySave = store.saves[userId] || createDefaultHubState(me.username);
  const targetSave = store.saves[target.id] || createDefaultHubState(target.username);

  const reqItem: FriendRequestItem = {
    id: `fr_${crypto.randomUUID().slice(0, 10)}`,
    fromUserId: userId,
    fromUsername: me.username,
    fromAvatar: mySave.avatar || '⚽',
    toUserId: target.id,
    toUsername: target.username,
    toAvatar: targetSave.avatar || '⚽',
    createdAt: Date.now()
  };

  store.friendRequests.push(reqItem);
  await persistStore();
  sendToUser(userId, { type: 'friends:updated' });
  sendToUser(target.id, { type: 'friends:updated' });
  res.status(201).json({ ok: true, status: 'pending', request: reqItem });
});

app.post('/api/friends/respond', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const { requestId, accept } = req.body as { requestId?: string; accept?: boolean };
  const idx = store.friendRequests.findIndex(
    (r) => r.id === requestId && r.toUserId === userId
  );
  if (idx < 0) {
    res.status(404).json({ error: 'Friend request not found.' });
    return;
  }
  const item = store.friendRequests[idx];
  store.friendRequests.splice(idx, 1);
  if (accept && store.users[item.fromUserId]) {
    addFriendship(userId, item.fromUserId);
  }
  await persistStore();
  sendToUser(userId, { type: 'friends:updated' });
  sendToUser(item.fromUserId, { type: 'friends:updated' });
  res.json({ ok: true, accepted: Boolean(accept) });
});

app.post('/api/friends/remove', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const friendId = String((req.body as { friendId?: string })?.friendId || '');
  if (!friendId) {
    res.status(400).json({ error: 'Friend ID required.' });
    return;
  }
  store.friends[userId] = (store.friends[userId] || []).filter((id) => id !== friendId);
  store.friends[friendId] = (store.friends[friendId] || []).filter((id) => id !== userId);
  await persistStore();
  sendToUser(userId, { type: 'friends:updated' });
  sendToUser(friendId, { type: 'friends:updated' });
  res.json({ ok: true });
});

app.get('/api/friends/:friendId/inventory', (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const friendId = String(req.params.friendId || '');
  if (!store.users[friendId] || (friendId !== userId && !areFriends(userId, friendId))) {
    res.status(403).json({ error: 'You can only inspect clubs on your Friend List.' });
    return;
  }
  const friend = buildFriendProfile(friendId);
  const save = store.saves[friendId] || createDefaultHubState(store.users[friendId].username);
  res.json({
    friend,
    inventory: save.inventory || {},
    lineup: save.lineup || []
  });
});

app.get('/api/trades', (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const mine = store.trades
    .filter((t) => t.fromUserId === userId || t.toUserId === userId)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 40);
  res.json({ trades: mine });
});

app.post('/api/trades/create', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const body = req.body as {
    toUserId?: string;
    offeredCards?: unknown;
    requestedCards?: unknown;
    offeredCoins?: unknown;
    requestedCoins?: unknown;
  };
  const toUserId = String(body.toUserId || '');
  if (!store.users[toUserId] || toUserId === userId || !areFriends(userId, toUserId)) {
    res.status(403).json({ error: 'Select an accepted friend from your Friend List to trade.' });
    return;
  }

  const offeredCards = normalizeTradeCards(body.offeredCards);
  const requestedCards = normalizeTradeCards(body.requestedCards);
  const offeredCoins = Math.max(0, Math.min(100_000, Math.floor(Number(body.offeredCoins) || 0)));
  const requestedCoins = Math.max(0, Math.min(100_000, Math.floor(Number(body.requestedCoins) || 0)));

  if (offeredCards.length === 0 && offeredCoins === 0) {
    res.status(400).json({ error: 'Offer at least one card or some coins.' });
    return;
  }
  if (requestedCards.length === 0 && requestedCoins === 0) {
    res.status(400).json({ error: 'Request at least one card or some coins from your friend.' });
    return;
  }

  const myUser = store.users[userId];
  const targetUser = store.users[toUserId];
  const mySave = store.saves[userId] || createDefaultHubState(myUser.username);
  const targetSave = store.saves[toUserId] || createDefaultHubState(targetUser.username);

  for (const item of offeredCards) {
    if ((mySave.inventory[item.playerName] || 0) < item.count) {
      res.status(400).json({ error: `You don't own enough copies of ${item.playerName}.` });
      return;
    }
  }
  if (mySave.coins < offeredCoins) {
    res.status(400).json({ error: 'Insufficient coins for your trade offer.' });
    return;
  }
  for (const item of requestedCards) {
    if ((targetSave.inventory[item.playerName] || 0) < item.count) {
      res.status(400).json({ error: `${targetUser.username} doesn't own enough copies of ${item.playerName}.` });
      return;
    }
  }
  if (targetSave.coins < requestedCoins) {
    res.status(400).json({ error: `${targetUser.username} doesn't have ${requestedCoins} coins.` });
    return;
  }

  const trade: CardTradeOffer = {
    id: `tr_${crypto.randomUUID().slice(0, 10)}`,
    fromUserId: userId,
    fromUsername: myUser.username,
    fromAvatar: mySave.avatar || '⚽',
    toUserId,
    toUsername: targetUser.username,
    toAvatar: targetSave.avatar || '⚽',
    offeredCards,
    requestedCards,
    offeredCoins,
    requestedCoins,
    status: 'pending',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  store.trades.push(trade);
  await persistStore();
  sendToUser(userId, { type: 'trade:updated', trade });
  sendToUser(toUserId, { type: 'trade:updated', trade });
  res.status(201).json({ ok: true, trade });
});

app.post('/api/trades/:id/accept', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const trade = store.trades.find((t) => t.id === req.params.id);
  if (!trade || trade.status !== 'pending') {
    res.status(404).json({ error: 'Pending trade offer not found.' });
    return;
  }
  if (trade.toUserId !== userId) {
    res.status(403).json({ error: 'Only the recipient can accept this trade.' });
    return;
  }
  const sender = store.users[trade.fromUserId];
  const receiver = store.users[trade.toUserId];
  if (!sender || !receiver) {
    res.status(404).json({ error: 'Account missing.' });
    return;
  }

  const senderSave = store.saves[sender.id] || createDefaultHubState(sender.username);
  const receiverSave = store.saves[receiver.id] || createDefaultHubState(receiver.username);

  // Re-validate exact ownership atomically
  for (const item of trade.offeredCards) {
    if ((senderSave.inventory[item.playerName] || 0) < item.count) {
      res.status(409).json({
        error: `${sender.username} no longer owns enough ${item.playerName}.`
      });
      return;
    }
  }
  if (senderSave.coins < trade.offeredCoins) {
    res.status(409).json({ error: `${sender.username} no longer has enough coins.` });
    return;
  }
  for (const item of trade.requestedCards) {
    if ((receiverSave.inventory[item.playerName] || 0) < item.count) {
      res.status(409).json({
        error: `You no longer own enough ${item.playerName}.`
      });
      return;
    }
  }
  if (receiverSave.coins < trade.requestedCoins) {
    res.status(409).json({ error: 'You do not have enough coins for this trade.' });
    return;
  }

  // Execute atomic swap
  for (const item of trade.offeredCards) {
    senderSave.inventory[item.playerName] -= item.count;
    if (senderSave.inventory[item.playerName] <= 0) delete senderSave.inventory[item.playerName];
    receiverSave.inventory[item.playerName] = (receiverSave.inventory[item.playerName] || 0) + item.count;
  }
  for (const item of trade.requestedCards) {
    receiverSave.inventory[item.playerName] -= item.count;
    if (receiverSave.inventory[item.playerName] <= 0) delete receiverSave.inventory[item.playerName];
    senderSave.inventory[item.playerName] = (senderSave.inventory[item.playerName] || 0) + item.count;
  }

  senderSave.coins = senderSave.coins - trade.offeredCoins + trade.requestedCoins;
  receiverSave.coins = receiverSave.coins - trade.requestedCoins + trade.offeredCoins;

  senderSave.lineup = senderSave.lineup.filter((name) => (senderSave.inventory[name] || 0) > 0);
  receiverSave.lineup = receiverSave.lineup.filter((name) => (receiverSave.inventory[name] || 0) > 0);

  const sPower = senderSave.lineup.reduce((s, n) => s + (getPlayerByName(n)?.rating || 0), 0);
  const rPower = receiverSave.lineup.reduce((s, n) => s + (getPlayerByName(n)?.rating || 0), 0);
  senderSave.stats.bestTeamPower = Math.max(senderSave.stats.bestTeamPower, sPower);
  receiverSave.stats.bestTeamPower = Math.max(receiverSave.stats.bestTeamPower, rPower);

  store.saves[sender.id] = senderSave;
  store.saves[receiver.id] = receiverSave;
  store.leaderboard[sender.id] = buildLeaderboardEntry(sender.id, senderSave);
  store.leaderboard[receiver.id] = buildLeaderboardEntry(receiver.id, receiverSave);

  trade.status = 'accepted';
  trade.updatedAt = Date.now();

  await persistStore();
  broadcastLeaderboardUpdate();
  sendToUser(sender.id, { type: 'save:synced', state: senderSave });
  sendToUser(receiver.id, { type: 'save:synced', state: receiverSave });
  sendToUser(sender.id, { type: 'trade:updated', trade, completed: true });
  sendToUser(receiver.id, { type: 'trade:updated', trade, completed: true });

  res.json({ ok: true, trade, state: receiverSave });
});

app.post('/api/trades/:id/decline', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const trade = store.trades.find((t) => t.id === req.params.id);
  if (!trade || trade.status !== 'pending' || trade.toUserId !== userId) {
    res.status(404).json({ error: 'Pending trade offer not found.' });
    return;
  }
  trade.status = 'declined';
  trade.updatedAt = Date.now();
  await persistStore();
  sendToUser(trade.fromUserId, { type: 'trade:updated', trade });
  sendToUser(trade.toUserId, { type: 'trade:updated', trade });
  res.json({ ok: true, trade });
});

app.post('/api/trades/:id/cancel', async (req, res) => {
  const userId = getAuthUserId(req);
  if (!userId || !store.users[userId]) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  const trade = store.trades.find((t) => t.id === req.params.id);
  if (!trade || trade.status !== 'pending' || trade.fromUserId !== userId) {
    res.status(404).json({ error: 'Pending outgoing trade not found.' });
    return;
  }
  trade.status = 'cancelled';
  trade.updatedAt = Date.now();
  await persistStore();
  sendToUser(trade.fromUserId, { type: 'trade:updated', trade });
  sendToUser(trade.toUserId, { type: 'trade:updated', trade });
  res.json({ ok: true, trade });
});

// =========================================================================
// HTTP + WEBSOCKET SERVER (1v1 WITH FRIENDS + PENALTY + DIRECT INVITES)
// =========================================================================
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const url = request.url || '/';
  if (!url.startsWith('/ws')) {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

interface WsClient {
  id: string;
  ws: WebSocket;
  userId: string | null;
  username: string;
  avatar: string;
  tttRoomCode: string | null;
  aucRoomCode: string | null;
  duelRoomCode: string | null;
  penRoomCode: string | null;
}

const clients = new Map<string, WsClient>();

function sendWs(ws: WebSocket, msg: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function broadcastLeaderboardUpdate() {
  const payload = {
    type: 'leaderboard:updated',
    totalAccounts: Object.keys(store.users).length
  };
  for (const client of clients.values()) {
    sendWs(client.ws, payload);
  }
}

function makeRoomCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// --- A. TIC-TAC-TOE 1v1 ROOMS ---
interface TttRoom {
  code: string;
  createdAt: number;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  rows: TttCategory[];
  cols: TttCategory[];
  cells: (TttCellEntry | null)[];
  turn: 1 | 2;
  scores: { 1: number; 2: number };
  usedPlayers: string[];
  moveLog: { turn: 1 | 2; cellIdx: number; playerName: string }[];
  finished: boolean;
  winner: 0 | 1 | 2 | null;
  winLine: number[] | null;
  reason: string | null;
}

const tttRooms = new Map<string, TttRoom>();

function createTttRoom(host: WsClient): TttRoom {
  const { rows, cols } = generateValidTttBoard(PLAYERS_DATABASE);
  let code = makeRoomCode('TTT');
  while (tttRooms.has(code)) code = makeRoomCode('TTT');
  const room: TttRoom = {
    code,
    createdAt: Date.now(),
    slots: {
      1: { clientId: host.id, name: host.username, avatar: host.avatar },
      2: null
    },
    rows,
    cols,
    cells: Array(9).fill(null),
    turn: 1,
    scores: { 1: 0, 2: 0 },
    usedPlayers: [],
    moveLog: [],
    finished: false,
    winner: null,
    winLine: null,
    reason: null
  };
  tttRooms.set(code, room);
  host.tttRoomCode = code;
  return room;
}

function broadcastTttState(room: TttRoom) {
  const payload = {
    type: 'ttt:state',
    room: {
      code: room.code,
      slots: room.slots,
      rows: room.rows,
      cols: room.cols,
      cells: room.cells,
      turn: room.turn,
      scores: room.scores,
      usedPlayers: room.usedPlayers,
      moveLog: room.moveLog,
      finished: room.finished,
      winner: room.winner,
      winLine: room.winLine,
      reason: room.reason
    }
  };
  for (const s of [room.slots[1], room.slots[2]]) {
    if (s) {
      const c = clients.get(s.clientId);
      if (c) sendWs(c.ws, payload);
    }
  }
}

function leaveTttRoom(client: WsClient) {
  if (!client.tttRoomCode) return;
  const room = tttRooms.get(client.tttRoomCode);
  client.tttRoomCode = null;
  if (!room) return;
  const leavingSlot = room.slots[1]?.clientId === client.id ? 1 : room.slots[2]?.clientId === client.id ? 2 : null;
  if (!leavingSlot) return;

  if (!room.finished && room.slots[1] && room.slots[2]) {
    room.finished = true;
    room.winner = leavingSlot === 1 ? 2 : 1;
    room.reason = 'opponent_left';
  }
  room.slots[leavingSlot] = null;

  if (!room.slots[1] && !room.slots[2]) {
    tttRooms.delete(room.code);
  } else {
    broadcastTttState(room);
  }
}

// --- B. AUCTION 1v1 ROOMS ---
interface AuctionRoom {
  code: string;
  createdAt: number;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  pool: Player[];
  roundIndex: number;
  budgets: { 1: number; 2: number };
  squads: { 1: Player[]; 2: Player[] };
  currentBid: number;
  highestBidder: 1 | 2 | null;
  passed: { 1: boolean; 2: boolean };
  roundFinished: boolean;
  roundMessage: string;
  matchFinished: boolean;
  winner: 0 | 1 | 2 | null;
}

const aucRooms = new Map<string, AuctionRoom>();

function drawAuctionPool(): Player[] {
  const withPhoto = PLAYERS_DATABASE.filter(
    (p) => p.rating >= 85 && p.playerImageUrl.startsWith('https://')
  );
  const highRated = withPhoto.length >= 5 ? withPhoto : PLAYERS_DATABASE.filter((p) => p.rating >= 85);
  return shuffle(highRated).slice(0, 5);
}

function createAuctionRoom(host: WsClient): AuctionRoom {
  let code = makeRoomCode('AUC');
  while (aucRooms.has(code)) code = makeRoomCode('AUC');
  const room: AuctionRoom = {
    code,
    createdAt: Date.now(),
    slots: {
      1: { clientId: host.id, name: host.username, avatar: host.avatar },
      2: null
    },
    pool: drawAuctionPool(),
    roundIndex: 0,
    budgets: { 1: 50, 2: 50 },
    squads: { 1: [], 2: [] },
    currentBid: 0,
    highestBidder: null,
    passed: { 1: false, 2: false },
    roundFinished: false,
    roundMessage: '',
    matchFinished: false,
    winner: null
  };
  aucRooms.set(code, room);
  host.aucRoomCode = code;
  return room;
}

function broadcastAuctionState(room: AuctionRoom) {
  const payload = {
    type: 'auc:state',
    room: {
      code: room.code,
      slots: room.slots,
      pool: room.pool,
      roundIndex: room.roundIndex,
      budgets: room.budgets,
      squads: room.squads,
      currentBid: room.currentBid,
      highestBidder: room.highestBidder,
      passed: room.passed,
      roundFinished: room.roundFinished,
      roundMessage: room.roundMessage,
      matchFinished: room.matchFinished,
      winner: room.winner
    }
  };
  for (const s of [room.slots[1], room.slots[2]]) {
    if (s) {
      const c = clients.get(s.clientId);
      if (c) sendWs(c.ws, payload);
    }
  }
}

function finalizeAuctionRound(room: AuctionRoom) {
  const p = room.pool[room.roundIndex];
  if (room.highestBidder === 1 || room.highestBidder === 2) {
    const w = room.highestBidder;
    room.budgets[w] = Math.max(0, room.budgets[w] - room.currentBid);
    room.squads[w].push(p);
    const wName = room.slots[w]?.name || `Player ${w}`;
    room.roundMessage = `${wName} signed ${p.name} (${p.rating} OVR) for $${room.currentBid}M!`;
  } else {
    room.roundMessage = `Both passed — ${p.name} goes unsold.`;
  }
  room.roundFinished = true;

  if (room.roundIndex >= room.pool.length - 1) {
    const pwr1 = room.squads[1].reduce((s, pl) => s + pl.rating, 0);
    const pwr2 = room.squads[2].reduce((s, pl) => s + pl.rating, 0);
    room.matchFinished = true;
    if (pwr1 > pwr2) room.winner = 1;
    else if (pwr2 > pwr1) room.winner = 2;
    else if (room.budgets[1] > room.budgets[2]) room.winner = 1;
    else if (room.budgets[2] > room.budgets[1]) room.winner = 2;
    else room.winner = 0;
  }
}

function leaveAuctionRoom(client: WsClient) {
  if (!client.aucRoomCode) return;
  const room = aucRooms.get(client.aucRoomCode);
  client.aucRoomCode = null;
  if (!room) return;
  const leavingSlot = room.slots[1]?.clientId === client.id ? 1 : room.slots[2]?.clientId === client.id ? 2 : null;
  if (!leavingSlot) return;

  if (!room.matchFinished && room.slots[1] && room.slots[2]) {
    room.matchFinished = true;
    room.winner = leavingSlot === 1 ? 2 : 1;
    room.roundMessage = 'Opponent left the auction room.';
  }
  room.slots[leavingSlot] = null;

  if (!room.slots[1] && !room.slots[2]) {
    aucRooms.delete(room.code);
  } else {
    broadcastAuctionState(room);
  }
}

// --- C. SYNCHRONIZED 1v1 FRIEND DUEL ROOMS FOR ALL 11 QUIZ/DRAFT GAMES ---
type DuelGameId =
  | 'guess-player'
  | 'eyes'
  | 'guess-hair'
  | 'guess-club'
  | 'guess-country'
  | 'career-quiz'
  | 'country-draft'
  | 'blurred-player'
  | 'more-goals'
  | 'odd-one-out'
  | 'jersey-number';

const DUEL_GAMES = new Set<DuelGameId>([
  'guess-player',
  'eyes',
  'guess-hair',
  'guess-club',
  'guess-country',
  'career-quiz',
  'country-draft',
  'blurred-player',
  'more-goals',
  'odd-one-out',
  'jersey-number'
]);

interface DuelProgress {
  round: number;
  totalRounds: number;
  score: number;
  streak: number;
  finished: boolean;
}

interface DuelRoom {
  code: string;
  gameId: DuelGameId;
  roundCount: number;
  createdAt: number;
  matchSeq: number;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  progress: {
    1: DuelProgress;
    2: DuelProgress;
  };
  questions: unknown[];
  started: boolean;
  finished: boolean;
  winner: 0 | 1 | 2 | null;
}

const duelRooms = new Map<string, DuelRoom>();

function normalizeDuelRoundCount(gameId: DuelGameId, raw?: unknown): number {
  if (gameId === 'country-draft') return 11;
  const maxForGame =
    gameId === 'more-goals' || gameId === 'odd-one-out' || gameId === 'jersey-number' ? 30 : 50;
  const n = Math.floor(Number(raw) || 10);
  const clamped = Math.max(10, Math.min(maxForGame, n));
  return Math.round(clamped / 10) * 10;
}

function generateDuelQuestions(gameId: DuelGameId, requestedCount = 10): unknown[] {
  const count = normalizeDuelRoundCount(gameId, requestedCount);

  if (gameId === 'country-draft') {
    return generateCountryDraftRounds(PLAYERS_DATABASE);
  }
  if (gameId === 'more-goals') {
    return generateMoreGoalsRounds(count);
  }
  if (gameId === 'odd-one-out') {
    return generateOddOneOutRounds(count);
  }
  if (gameId === 'jersey-number') {
    return generateJerseyNumberRounds(count);
  }
  if (gameId === 'eyes') {
    return shuffle(VISOR_PLAYERS)
      .slice(0, count)
      .map((p) => p.name);
  }
  if (gameId === 'guess-hair') {
    const hairPool = VISOR_PLAYERS.filter(
      (p) => VERIFIED_PLAYER_CROPS[p.name]?.hair !== null
    );
    return shuffle(hairPool)
      .slice(0, count)
      .map((p) => p.name);
  }
  const realPhotoStars = PLAYERS_DATABASE.filter((p) => p.playerImageUrl.startsWith('https://'));
  const showcaseBase = realPhotoStars.length >= 20 ? realPhotoStars : PLAYERS_DATABASE;

  if (gameId === 'guess-player' || gameId === 'blurred-player') {
    const stars = showcaseBase.filter((p) => p.rating >= 83);
    return shuffle(stars)
      .slice(0, count)
      .map((p) => p.name);
  }
  if (gameId === 'guess-club') {
    const validClubs = Object.keys(CLUBS);
    const pool = shuffle(showcaseBase.filter((p) => p.rating >= 83 && CLUBS[p.club]));
    return pool.slice(0, count).map((p) => {
      const distractors = shuffle(validClubs.filter((c) => c !== p.club)).slice(0, 3);
      return {
        playerName: p.name,
        answer: p.club,
        choices: shuffle([p.club, ...distractors])
      };
    });
  }
  if (gameId === 'guess-country') {
    const validCountries = Object.keys(COUNTRY_FLAG_CODES);
    const pool = shuffle(showcaseBase.filter((p) => p.rating >= 83 && COUNTRY_FLAG_CODES[p.country]));
    return pool.slice(0, count).map((p) => {
      const distractors = shuffle(validCountries.filter((c) => c !== p.country)).slice(0, 3);
      return {
        playerName: p.name,
        answer: p.country,
        choices: shuffle([p.country, ...distractors])
      };
    });
  }
  // career-quiz
  const pool = shuffle(
    showcaseBase.filter((p) => p.rating >= 84 && p.clubsPlayed && p.clubsPlayed.length >= 2)
  );
  return pool.slice(0, count).map((p) => {
    const distractors = shuffle(
      PLAYERS_DATABASE.filter((x) => x.name !== p.name && x.rating >= 84).map((x) => x.name)
    ).slice(0, 3);
    return {
      playerName: p.name,
      answer: p.name,
      choices: shuffle([p.name, ...distractors])
    };
  });
}

function createDuelRoom(host: WsClient, gameId: DuelGameId, requestedCount?: unknown): DuelRoom {
  const roundCount = normalizeDuelRoundCount(gameId, requestedCount);
  const questions = generateDuelQuestions(gameId, roundCount);
  let code = makeRoomCode('1V1');
  while (duelRooms.has(code)) code = makeRoomCode('1V1');
  const totalRounds = questions.length;
  const room: DuelRoom = {
    code,
    gameId,
    roundCount,
    createdAt: Date.now(),
    matchSeq: 1,
    slots: {
      1: { clientId: host.id, name: host.username, avatar: host.avatar },
      2: null
    },
    progress: {
      1: { round: 0, totalRounds, score: 0, streak: 0, finished: false },
      2: { round: 0, totalRounds, score: 0, streak: 0, finished: false }
    },
    questions,
    started: false,
    finished: false,
    winner: null
  };
  duelRooms.set(code, room);
  host.duelRoomCode = code;
  return room;
}

function broadcastDuelState(room: DuelRoom) {
  const payload = {
    type: 'duel:state',
    room: {
      code: room.code,
      gameId: room.gameId,
      matchSeq: room.matchSeq,
      slots: room.slots,
      progress: room.progress,
      questions: room.questions,
      started: room.started,
      finished: room.finished,
      winner: room.winner
    }
  };
  for (const s of [room.slots[1], room.slots[2]]) {
    if (s) {
      const c = clients.get(s.clientId);
      if (c) sendWs(c.ws, payload);
    }
  }
}

function leaveDuelRoom(client: WsClient) {
  if (!client.duelRoomCode) return;
  const room = duelRooms.get(client.duelRoomCode);
  client.duelRoomCode = null;
  if (!room) return;
  const leavingSlot = room.slots[1]?.clientId === client.id ? 1 : room.slots[2]?.clientId === client.id ? 2 : null;
  if (!leavingSlot) return;

  if (!room.finished && room.slots[1] && room.slots[2]) {
    room.finished = true;
    room.winner = leavingSlot === 1 ? 2 : 1;
  }
  room.slots[leavingSlot] = null;

  if (!room.slots[1] && !room.slots[2]) {
    duelRooms.delete(room.code);
  } else {
    broadcastDuelState(room);
  }
}

// --- D. PENALTY SHOOTOUT 1v1 ROOMS ---
interface PenOutcome {
  kickNumber: number;
  shooterSlot: 1 | 2;
  shooterZone: number;
  keeperZone: number;
  scored: boolean;
  message: string;
}

interface PenRoom {
  code: string;
  createdAt: number;
  matchSeq: number;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  kickNumber: number;
  shooterSlot: 1 | 2;
  keeperSlot: 1 | 2;
  picks: { shooter: number | null; keeper: number | null };
  scores: { 1: number; 2: number };
  kicks: { 1: ('goal' | 'saved')[]; 2: ('goal' | 'saved')[] };
  lastOutcome: PenOutcome | null;
  started: boolean;
  finished: boolean;
  winner: 0 | 1 | 2 | null;
}

const penRooms = new Map<string, PenRoom>();

function createPenRoom(host: WsClient): PenRoom {
  let code = makeRoomCode('PEN');
  while (penRooms.has(code)) code = makeRoomCode('PEN');
  const room: PenRoom = {
    code,
    createdAt: Date.now(),
    matchSeq: 1,
    slots: {
      1: { clientId: host.id, name: host.username, avatar: host.avatar },
      2: null
    },
    kickNumber: 1,
    shooterSlot: 1,
    keeperSlot: 2,
    picks: { shooter: null, keeper: null },
    scores: { 1: 0, 2: 0 },
    kicks: { 1: [], 2: [] },
    lastOutcome: null,
    started: false,
    finished: false,
    winner: null
  };
  penRooms.set(code, room);
  host.penRoomCode = code;
  return room;
}

function broadcastPenState(room: PenRoom) {
  const payload = {
    type: 'pen:state',
    room: {
      code: room.code,
      matchSeq: room.matchSeq,
      slots: room.slots,
      kickNumber: room.kickNumber,
      shooterSlot: room.shooterSlot,
      keeperSlot: room.keeperSlot,
      picksLocked: {
        shooter: room.picks.shooter !== null,
        keeper: room.picks.keeper !== null
      },
      scores: room.scores,
      kicks: room.kicks,
      lastOutcome: room.lastOutcome,
      started: room.started,
      finished: room.finished,
      winner: room.winner
    }
  };
  for (const s of [room.slots[1], room.slots[2]]) {
    if (s) {
      const c = clients.get(s.clientId);
      if (c) sendWs(c.ws, payload);
    }
  }
}

function evaluatePenEnd(room: PenRoom): 1 | 2 | null {
  const k1 = room.kicks[1].length;
  const k2 = room.kicks[2].length;
  const s1 = room.scores[1];
  const s2 = room.scores[2];

  if (k1 <= 5 && k2 <= 5) {
    const rem1 = 5 - k1;
    const rem2 = 5 - k2;
    if (s1 > s2 + rem2) return 1;
    if (s2 > s1 + rem1) return 2;
    if (k1 === 5 && k2 === 5 && s1 !== s2) {
      return s1 > s2 ? 1 : 2;
    }
    return null;
  }
  if (k1 === k2 && s1 !== s2) {
    return s1 > s2 ? 1 : 2;
  }
  return null;
}

function leavePenRoom(client: WsClient) {
  if (!client.penRoomCode) return;
  const room = penRooms.get(client.penRoomCode);
  client.penRoomCode = null;
  if (!room) return;
  const leavingSlot = room.slots[1]?.clientId === client.id ? 1 : room.slots[2]?.clientId === client.id ? 2 : null;
  if (!leavingSlot) return;

  if (!room.finished && room.slots[1] && room.slots[2]) {
    room.finished = true;
    room.winner = leavingSlot === 1 ? 2 : 1;
    room.lastOutcome = {
      kickNumber: room.kickNumber,
      shooterSlot: room.shooterSlot,
      shooterZone: 0,
      keeperZone: 0,
      scored: false,
      message: 'Opponent left the penalty shootout.'
    };
  }
  room.slots[leavingSlot] = null;

  if (!room.slots[1] && !room.slots[2]) {
    penRooms.delete(room.code);
  } else {
    broadcastPenState(room);
  }
}

const GAME_TITLES_MAP: Record<string, string> = {
  'guess-player': 'Guess the Player',
  'more-goals': 'Who Has More Goals?',
  'odd-one-out': 'Spot the Impostor',
  'country-draft': 'Country 4-3-3 Draft',
  'blurred-player': 'Blurred Reveal',
  tictactoe: 'Football Tic-Tac-Toe',
  eyes: 'Guess from the Eyes',
  'guess-hair': 'Guess by Hair',
  'guess-club': 'Guess the Club',
  'guess-country': 'Guess the Country',
  'career-quiz': 'Player Career Quiz',
  'jersey-number': 'Iconic Jersey Number',
  auction: 'Bidding Auction',
  penalty: 'Penalty Shootout'
};

function notifyFriendsPresence(userId: string) {
  const friendIds = store.friends[userId] || [];
  for (const fid of friendIds) {
    sendToUser(fid, { type: 'friends:updated' });
  }
}

// Periodic cleanup of stale empty rooms
setInterval(() => {
  const cutoff = Date.now() - 45 * 60 * 1000;
  for (const [k, r] of tttRooms) {
    if (r.createdAt < cutoff && (!r.slots[1] || !r.slots[2])) tttRooms.delete(k);
  }
  for (const [k, r] of aucRooms) {
    if (r.createdAt < cutoff && (!r.slots[1] || !r.slots[2])) aucRooms.delete(k);
  }
  for (const [k, r] of duelRooms) {
    if (r.createdAt < cutoff && (!r.slots[1] || !r.slots[2])) duelRooms.delete(k);
  }
  for (const [k, r] of penRooms) {
    if (r.createdAt < cutoff && (!r.slots[1] || !r.slots[2])) penRooms.delete(k);
  }
}, 5 * 60 * 1000);

// =========================================================================
// WEBSOCKET CONNECTION HANDLER
// =========================================================================
wss.on('connection', (ws, req) => {
  const cookies = parseCookies(req.headers.cookie);
  const authUid = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  const authUser = authUid ? store.users[authUid] : null;
  const authSave = authUid ? store.saves[authUid] : null;

  const client: WsClient = {
    id: `c_${crypto.randomUUID().slice(0, 8)}`,
    ws,
    userId: authUid,
    username: authUser?.username || `Player-${Math.floor(100 + Math.random() * 899)}`,
    avatar: authSave?.avatar || '⚽',
    tttRoomCode: null,
    aucRoomCode: null,
    duelRoomCode: null,
    penRoomCode: null
  };
  clients.set(client.id, client);
  if (authUid) notifyFriendsPresence(authUid);

  sendWs(ws, {
    type: 'ws:welcome',
    clientId: client.id,
    username: client.username
  });

  ws.on('message', (rawBuf) => {
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(rawBuf.toString('utf8')) as Record<string, unknown>;
    } catch {
      return;
    }
    const type = String(msg.type || '');

    if (type === 'hello') {
      const prevUid = client.userId;
      if (typeof msg.authToken === 'string' && msg.authToken.length > 0) {
        const verifiedUid = verifySessionToken(msg.authToken);
        if (verifiedUid && store.users[verifiedUid]) {
          client.userId = verifiedUid;
          client.username = store.users[verifiedUid].username;
        }
      } else if (msg.authToken === null) {
        client.userId = null;
      }
      if (typeof msg.username === 'string' && msg.username.trim().length >= 2) {
        client.username = msg.username.trim().slice(0, 20);
      }
      if (typeof msg.avatar === 'string' && VALID_AVATARS.has(msg.avatar)) {
        client.avatar = msg.avatar;
      }
      if (client.userId && client.userId !== prevUid) {
        notifyFriendsPresence(client.userId);
      } else if (prevUid && !client.userId) {
        notifyFriendsPresence(prevUid);
      }
      return;
    }

    // ---------- DIRECT FRIEND GAME INVITE ----------
    if (type === 'invite:send') {
      if (!client.userId || !store.users[client.userId]) {
        sendWs(ws, { type: 'ws:error', scope: 'invite', message: 'Sign in to invite friends directly.' });
        return;
      }
      const toUserId = String(msg.toUserId || '');
      const gameId = String(msg.gameId || '') as GameId;
      if (!areFriends(client.userId, toUserId)) {
        sendWs(ws, { type: 'ws:error', scope: 'invite', message: 'Add this player to your Friend List first.' });
        return;
      }
      if (!isUserOnline(toUserId)) {
        sendWs(ws, { type: 'ws:error', scope: 'invite', message: 'Friend is offline right now.' });
        return;
      }

      let roomCode = '';
      if (gameId === 'tictactoe') {
        leaveTttRoom(client);
        const room = createTttRoom(client);
        broadcastTttState(room);
        roomCode = room.code;
      } else if (gameId === 'auction') {
        leaveAuctionRoom(client);
        const room = createAuctionRoom(client);
        broadcastAuctionState(room);
        roomCode = room.code;
      } else if (gameId === 'penalty') {
        leavePenRoom(client);
        const room = createPenRoom(client);
        broadcastPenState(room);
        roomCode = room.code;
      } else if (DUEL_GAMES.has(gameId as DuelGameId)) {
        leaveDuelRoom(client);
        const room = createDuelRoom(client, gameId as DuelGameId, msg.roundCount);
        broadcastDuelState(room);
        roomCode = room.code;
      } else {
        sendWs(ws, { type: 'ws:error', scope: 'invite', message: 'Unsupported game for 1v1 invite.' });
        return;
      }

      const invitePayload = {
        id: `inv_${crypto.randomUUID().slice(0, 8)}`,
        fromUserId: client.userId,
        fromUsername: client.username,
        fromAvatar: client.avatar,
        gameId,
        gameTitle: GAME_TITLES_MAP[gameId] || gameId,
        roomCode,
        createdAt: Date.now()
      };
      sendToUser(toUserId, { type: 'invite:received', invite: invitePayload });
      sendWs(ws, { type: 'invite:sent', invite: invitePayload });
      return;
    }

    // ---------- TIC-TAC-TOE 1v1 ----------
    if (type === 'ttt:create') {
      leaveTttRoom(client);
      const room = createTttRoom(client);
      broadcastTttState(room);
      return;
    }

    if (type === 'ttt:join') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = tttRooms.get(code);
      if (!room) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: 'Room code not found.' });
        return;
      }
      if (room.slots[1] && room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: 'Room is already full.' });
        return;
      }
      leaveTttRoom(client);
      if (!room.slots[1]) {
        room.slots[1] = { clientId: client.id, name: client.username, avatar: client.avatar };
      } else {
        room.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
      }
      client.tttRoomCode = room.code;
      broadcastTttState(room);
      return;
    }

    if (type === 'ttt:quick_match') {
      leaveTttRoom(client);
      const open = Array.from(tttRooms.values()).find(
        (r) => !r.finished && r.slots[1] && !r.slots[2] && r.slots[1].clientId !== client.id
      );
      if (open) {
        open.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
        client.tttRoomCode = open.code;
        broadcastTttState(open);
      } else {
        const room = createTttRoom(client);
        broadcastTttState(room);
      }
      return;
    }

    if (type === 'ttt:list_rooms') {
      const rooms = Array.from(tttRooms.values())
        .filter((r) => !r.finished && r.slots[1] && !r.slots[2])
        .map((r) => ({ code: r.code, host: r.slots[1]?.name || 'Host', avatar: r.slots[1]?.avatar || '⚽' }));
      sendWs(ws, { type: 'ttt:rooms', rooms });
      return;
    }

    if (type === 'ttt:move') {
      const room = client.tttRoomCode ? tttRooms.get(client.tttRoomCode) : undefined;
      if (!room || room.finished) return;
      if (!room.slots[1] || !room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: 'Wait for your friend to join first!' });
        return;
      }
      const mySlot = room.slots[1].clientId === client.id ? 1 : room.slots[2].clientId === client.id ? 2 : null;
      if (!mySlot || mySlot !== room.turn) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: 'Not your turn!' });
        return;
      }

      const cellIdx = Number(msg.cellIdx);
      const playerName = String(msg.playerName || '').trim();
      if (!Number.isInteger(cellIdx) || cellIdx < 0 || cellIdx > 8 || room.cells[cellIdx]) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: 'Invalid or already claimed cell.' });
        return;
      }
      const player = getPlayerByName(playerName);
      if (!player) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: 'Player not found.' });
        return;
      }
      if (room.usedPlayers.includes(player.name.toLowerCase())) {
        sendWs(ws, { type: 'ws:error', scope: 'ttt', message: `${player.name} was already used on this board!` });
        return;
      }
      const r = Math.floor(cellIdx / 3);
      const c = cellIdx % 3;
      if (!matchesTttCat(player, room.rows[r]) || !matchesTttCat(player, room.cols[c])) {
        // Mistake: pass turn cleanly to opponent and tell client
        room.turn = room.turn === 1 ? 2 : 1;
        sendWs(ws, {
          type: 'ws:error',
          scope: 'ttt',
          message: `${player.name} does not match ${room.rows[r].value} × ${room.cols[c].value}! Turn passes.`
        });
        broadcastTttState(room);
        return;
      }

      room.cells[cellIdx] = { owner: mySlot, playerName: player.name };
      room.usedPlayers.push(player.name.toLowerCase());
      const pts = player.rating + (player.isIcon ? 25 : 0);
      room.scores[mySlot] += pts;
      room.moveLog.push({ turn: mySlot, cellIdx, playerName: player.name });

      const evalRes = evaluateTttMatchEnd(room.cells, room.scores, '1v1', false);
      if (evalRes.finished) {
        room.finished = true;
        room.winner = evalRes.winner;
        room.winLine = evalRes.winLine;
        room.reason = evalRes.reason;
      } else {
        room.turn = room.turn === 1 ? 2 : 1;
      }
      broadcastTttState(room);
      return;
    }

    if (type === 'ttt:rematch') {
      const room = client.tttRoomCode ? tttRooms.get(client.tttRoomCode) : undefined;
      if (!room) return;
      const { rows, cols } = generateValidTttBoard(PLAYERS_DATABASE);
      room.rows = rows;
      room.cols = cols;
      room.cells = Array(9).fill(null);
      room.turn = 1;
      room.scores = { 1: 0, 2: 0 };
      room.usedPlayers = [];
      room.moveLog = [];
      room.finished = false;
      room.winner = null;
      room.winLine = null;
      room.reason = null;
      broadcastTttState(room);
      return;
    }

    if (type === 'ttt:leave') {
      leaveTttRoom(client);
      return;
    }

    // ---------- AUCTION 1v1 ----------
    if (type === 'auc:create') {
      leaveAuctionRoom(client);
      const room = createAuctionRoom(client);
      broadcastAuctionState(room);
      return;
    }

    if (type === 'auc:join') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = aucRooms.get(code);
      if (!room) {
        sendWs(ws, { type: 'ws:error', scope: 'auc', message: 'Auction room not found.' });
        return;
      }
      if (room.slots[1] && room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'auc', message: 'Auction room is full.' });
        return;
      }
      leaveAuctionRoom(client);
      if (!room.slots[1]) {
        room.slots[1] = { clientId: client.id, name: client.username, avatar: client.avatar };
      } else {
        room.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
      }
      client.aucRoomCode = room.code;
      broadcastAuctionState(room);
      return;
    }

    if (type === 'auc:quick_match') {
      leaveAuctionRoom(client);
      const open = Array.from(aucRooms.values()).find(
        (r) => !r.matchFinished && r.slots[1] && !r.slots[2] && r.slots[1].clientId !== client.id
      );
      if (open) {
        open.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
        client.aucRoomCode = open.code;
        broadcastAuctionState(open);
      } else {
        const room = createAuctionRoom(client);
        broadcastAuctionState(room);
      }
      return;
    }

    if (type === 'auc:list_rooms') {
      const rooms = Array.from(aucRooms.values())
        .filter((r) => !r.matchFinished && r.slots[1] && !r.slots[2])
        .map((r) => ({ code: r.code, host: r.slots[1]?.name || 'Host', avatar: r.slots[1]?.avatar || '⚽' }));
      sendWs(ws, { type: 'auc:rooms', rooms });
      return;
    }

    if (type === 'auc:open_bid' || type === 'auc:raise') {
      const room = client.aucRoomCode ? aucRooms.get(client.aucRoomCode) : undefined;
      if (!room || room.matchFinished || room.roundFinished) return;
      if (!room.slots[1] || !room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'auc', message: 'Wait for your friend to join first!' });
        return;
      }
      const mySlot = room.slots[1].clientId === client.id ? 1 : room.slots[2].clientId === client.id ? 2 : null;
      if (!mySlot || room.passed[mySlot]) return;

      const amount = Math.floor(Number(msg.amount));
      if (!Number.isFinite(amount) || amount < 1 || amount > room.budgets[mySlot]) {
        sendWs(ws, { type: 'ws:error', scope: 'auc', message: 'Invalid bid amount for your remaining budget.' });
        return;
      }
      if (amount <= room.currentBid) {
        sendWs(ws, { type: 'ws:error', scope: 'auc', message: `Bid must exceed $${room.currentBid}M.` });
        return;
      }
      room.currentBid = amount;
      room.highestBidder = mySlot;

      const otherSlot = mySlot === 1 ? 2 : 1;
      if (room.passed[otherSlot] || room.budgets[otherSlot] <= room.currentBid) {
        finalizeAuctionRound(room);
      }
      broadcastAuctionState(room);
      return;
    }

    if (type === 'auc:pass') {
      const room = client.aucRoomCode ? aucRooms.get(client.aucRoomCode) : undefined;
      if (!room || room.matchFinished || room.roundFinished) return;
      if (!room.slots[1] || !room.slots[2]) return;
      const mySlot = room.slots[1].clientId === client.id ? 1 : room.slots[2].clientId === client.id ? 2 : null;
      if (!mySlot) return;

      room.passed[mySlot] = true;
      const otherSlot = mySlot === 1 ? 2 : 1;
      if (room.highestBidder === otherSlot || (room.passed[1] && room.passed[2])) {
        finalizeAuctionRound(room);
      }
      broadcastAuctionState(room);
      return;
    }

    if (type === 'auc:next_round') {
      const room = client.aucRoomCode ? aucRooms.get(client.aucRoomCode) : undefined;
      if (!room || room.matchFinished || !room.roundFinished) return;
      room.roundIndex += 1;
      room.currentBid = 0;
      room.highestBidder = null;
      room.passed = { 1: false, 2: false };
      room.roundFinished = false;
      room.roundMessage = '';
      broadcastAuctionState(room);
      return;
    }

    if (type === 'auc:rematch') {
      const room = client.aucRoomCode ? aucRooms.get(client.aucRoomCode) : undefined;
      if (!room) return;
      room.pool = drawAuctionPool();
      room.roundIndex = 0;
      room.budgets = { 1: 50, 2: 50 };
      room.squads = { 1: [], 2: [] };
      room.currentBid = 0;
      room.highestBidder = null;
      room.passed = { 1: false, 2: false };
      room.roundFinished = false;
      room.roundMessage = '';
      room.matchFinished = false;
      room.winner = null;
      broadcastAuctionState(room);
      return;
    }

    if (type === 'auc:leave') {
      leaveAuctionRoom(client);
      return;
    }

    // ---------- SYNCHRONIZED 1v1 FRIEND DUELS (6 QUIZ/GUESSING GAMES) ----------
    if (type === 'duel:create') {
      const gameId = String(msg.gameId || '') as DuelGameId;
      if (!DUEL_GAMES.has(gameId)) return;
      leaveDuelRoom(client);
      const room = createDuelRoom(client, gameId, msg.roundCount);
      broadcastDuelState(room);
      return;
    }

    if (type === 'duel:join') {
      const code = String(msg.code || '').trim().toUpperCase();
      const expectedGame = String(msg.gameId || '') as DuelGameId;
      const room = duelRooms.get(code);
      if (!room) {
        sendWs(ws, { type: 'ws:error', scope: 'duel', message: '1v1 room code not found.' });
        return;
      }
      if (expectedGame && room.gameId !== expectedGame) {
        sendWs(ws, {
          type: 'ws:error',
          scope: 'duel',
          message: `That room code is for ${room.gameId}, not ${expectedGame}.`
        });
        return;
      }
      if (room.slots[1] && room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'duel', message: '1v1 room is already full.' });
        return;
      }
      leaveDuelRoom(client);
      if (!room.slots[1]) {
        room.slots[1] = { clientId: client.id, name: client.username, avatar: client.avatar };
      } else {
        room.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
      }
      client.duelRoomCode = room.code;
      room.started = Boolean(room.slots[1] && room.slots[2]);
      broadcastDuelState(room);
      return;
    }

    if (type === 'duel:quick_match') {
      const gameId = String(msg.gameId || '') as DuelGameId;
      if (!DUEL_GAMES.has(gameId)) return;
      leaveDuelRoom(client);
      const open = Array.from(duelRooms.values()).find(
        (r) => r.gameId === gameId && !r.finished && r.slots[1] && !r.slots[2] && r.slots[1].clientId !== client.id
      );
      if (open) {
        open.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
        client.duelRoomCode = open.code;
        open.started = true;
        broadcastDuelState(open);
      } else {
        const room = createDuelRoom(client, gameId, msg.roundCount);
        broadcastDuelState(room);
      }
      return;
    }

    if (type === 'duel:list_rooms') {
      const gameId = String(msg.gameId || '') as DuelGameId;
      const rooms = Array.from(duelRooms.values())
        .filter((r) => (!gameId || r.gameId === gameId) && !r.finished && r.slots[1] && !r.slots[2])
        .map((r) => ({
          code: r.code,
          gameId: r.gameId,
          host: r.slots[1]?.name || 'Host',
          avatar: r.slots[1]?.avatar || '⚽'
        }));
      sendWs(ws, { type: 'duel:rooms', gameId, rooms });
      return;
    }

    if (type === 'duel:progress') {
      const room = client.duelRoomCode ? duelRooms.get(client.duelRoomCode) : undefined;
      if (!room || room.finished) return;
      const mySlot = room.slots[1]?.clientId === client.id ? 1 : room.slots[2]?.clientId === client.id ? 2 : null;
      if (!mySlot) return;

      const total = room.questions.length;
      const round = Math.max(0, Math.min(total, Math.floor(Number(msg.round) || 0)));
      const score = Math.max(0, Math.min(100_000, Math.floor(Number(msg.score) || 0)));
      const streak = Math.max(0, Math.min(100, Math.floor(Number(msg.streak) || 0)));
      const finished = Boolean(msg.finished) || round >= total;

      room.progress[mySlot] = { round, totalRounds: total, score, streak, finished };

      if (room.slots[1] && room.slots[2] && room.progress[1].finished && room.progress[2].finished) {
        room.finished = true;
        if (room.progress[1].score > room.progress[2].score) room.winner = 1;
        else if (room.progress[2].score > room.progress[1].score) room.winner = 2;
        else room.winner = 0;
      }
      broadcastDuelState(room);
      return;
    }

    if (type === 'duel:rematch') {
      const room = client.duelRoomCode ? duelRooms.get(client.duelRoomCode) : undefined;
      if (!room) return;
      const questions = generateDuelQuestions(room.gameId, room.roundCount);
      const totalRounds = questions.length;
      room.matchSeq += 1;
      room.questions = questions;
      room.progress = {
        1: { round: 0, totalRounds, score: 0, streak: 0, finished: false },
        2: { round: 0, totalRounds, score: 0, streak: 0, finished: false }
      };
      room.started = Boolean(room.slots[1] && room.slots[2]);
      room.finished = false;
      room.winner = null;
      broadcastDuelState(room);
      return;
    }

    if (type === 'duel:leave') {
      leaveDuelRoom(client);
      return;
    }

    // ---------- PENALTY SHOOTOUT 1v1 ----------
    if (type === 'pen:create') {
      leavePenRoom(client);
      const room = createPenRoom(client);
      broadcastPenState(room);
      return;
    }

    if (type === 'pen:join') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = penRooms.get(code);
      if (!room) {
        sendWs(ws, { type: 'ws:error', scope: 'pen', message: 'Penalty room code not found.' });
        return;
      }
      if (room.slots[1] && room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'pen', message: 'Penalty room is already full.' });
        return;
      }
      leavePenRoom(client);
      if (!room.slots[1]) {
        room.slots[1] = { clientId: client.id, name: client.username, avatar: client.avatar };
      } else {
        room.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
      }
      client.penRoomCode = room.code;
      room.started = Boolean(room.slots[1] && room.slots[2]);
      broadcastPenState(room);
      return;
    }

    if (type === 'pen:quick_match') {
      leavePenRoom(client);
      const open = Array.from(penRooms.values()).find(
        (r) => !r.finished && r.slots[1] && !r.slots[2] && r.slots[1].clientId !== client.id
      );
      if (open) {
        open.slots[2] = { clientId: client.id, name: client.username, avatar: client.avatar };
        client.penRoomCode = open.code;
        open.started = true;
        broadcastPenState(open);
      } else {
        const room = createPenRoom(client);
        broadcastPenState(room);
      }
      return;
    }

    if (type === 'pen:list_rooms') {
      const rooms = Array.from(penRooms.values())
        .filter((r) => !r.finished && r.slots[1] && !r.slots[2])
        .map((r) => ({ code: r.code, host: r.slots[1]?.name || 'Host', avatar: r.slots[1]?.avatar || '⚽' }));
      sendWs(ws, { type: 'pen:rooms', rooms });
      return;
    }

    if (type === 'pen:pick') {
      const room = client.penRoomCode ? penRooms.get(client.penRoomCode) : undefined;
      if (!room || room.finished) return;
      if (!room.slots[1] || !room.slots[2]) {
        sendWs(ws, { type: 'ws:error', scope: 'pen', message: 'Waiting for opponent to join!' });
        return;
      }
      const mySlot = room.slots[1].clientId === client.id ? 1 : room.slots[2].clientId === client.id ? 2 : null;
      if (!mySlot) return;

      const zone = Math.floor(Number(msg.zone));
      if (!Number.isInteger(zone) || zone < 0 || zone > 5) return;

      if (mySlot === room.shooterSlot && room.picks.shooter === null) {
        room.picks.shooter = zone;
      } else if (mySlot === room.keeperSlot && room.picks.keeper === null) {
        room.picks.keeper = zone;
      } else {
        return;
      }

      if (room.picks.shooter !== null && room.picks.keeper !== null) {
        const sZone = room.picks.shooter;
        const kZone = room.picks.keeper;
        const scored = sZone !== kZone;
        const shooterName = room.slots[room.shooterSlot]?.name || `Player ${room.shooterSlot}`;
        const keeperName = room.slots[room.keeperSlot]?.name || `Player ${room.keeperSlot}`;

        room.kicks[room.shooterSlot].push(scored ? 'goal' : 'saved');
        if (scored) room.scores[room.shooterSlot] += 1;

        room.lastOutcome = {
          kickNumber: room.kickNumber,
          shooterSlot: room.shooterSlot,
          shooterZone: sZone,
          keeperZone: kZone,
          scored,
          message: scored ? `GOAL! ${shooterName} buries it!` : `SAVED! ${keeperName} guessed right!`
        };

        const winner = evaluatePenEnd(room);
        if (winner) {
          room.finished = true;
          room.winner = winner;
        } else {
          room.kickNumber += 1;
          room.shooterSlot = room.kickNumber % 2 === 1 ? 1 : 2;
          room.keeperSlot = room.shooterSlot === 1 ? 2 : 1;
          room.picks = { shooter: null, keeper: null };
        }
      }
      broadcastPenState(room);
      return;
    }

    if (type === 'pen:rematch') {
      const room = client.penRoomCode ? penRooms.get(client.penRoomCode) : undefined;
      if (!room) return;
      room.matchSeq += 1;
      room.kickNumber = 1;
      room.shooterSlot = 1;
      room.keeperSlot = 2;
      room.picks = { shooter: null, keeper: null };
      room.scores = { 1: 0, 2: 0 };
      room.kicks = { 1: [], 2: [] };
      room.lastOutcome = null;
      room.started = Boolean(room.slots[1] && room.slots[2]);
      room.finished = false;
      room.winner = null;
      broadcastPenState(room);
      return;
    }

    if (type === 'pen:leave') {
      leavePenRoom(client);
    }
  });

  ws.on('close', () => {
    const uid = client.userId;
    leaveTttRoom(client);
    leaveAuctionRoom(client);
    leaveDuelRoom(client);
    leavePenRoom(client);
    clients.delete(client.id);
    if (uid) notifyFriendsPresence(uid);
  });
});

// =========================================================================
// VITE DEV MIDDLEWARE OR PRODUCTION STATIC SERVING
// =========================================================================
async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/ws')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Football Ultimate server listening on http://0.0.0.0:${PORT} (${PLAYERS_DATABASE.length} players loaded)`
    );
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});

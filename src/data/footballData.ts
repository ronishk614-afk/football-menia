import type {
  GameId,
  HubState,
  PackConfig,
  Player,
  Rarity
} from '../types.ts';
import {
  CLUBS,
  CLUB_TO_LEAGUE,
  COUNTRY_FLAG_CODES,
  LEAGUES,
  VERIFIED_PLAYERS,
  VERIFIED_PLAYER_CROPS,
  createClubShieldSvg
} from './footballVerified.ts';
import { EXPANDED_PLAYERS } from './footballExpanded.ts';

export { LEAGUES, CLUBS, CLUB_TO_LEAGUE, COUNTRY_FLAG_CODES, VERIFIED_PLAYER_CROPS };

const mergedMap = new Map<string, Player>();
for (const p of VERIFIED_PLAYERS) {
  const key = p.name.trim().toLowerCase();
  if (!mergedMap.has(key)) {
    mergedMap.set(key, p);
  }
}
const sortedExpanded = [...EXPANDED_PLAYERS].sort((a, b) => {
  if (b.rating !== a.rating) return b.rating - a.rating;
  return Number(b.isIcon) - Number(a.isIcon);
});
for (const p of sortedExpanded) {
  const key = p.name.trim().toLowerCase();
  if (!mergedMap.has(key)) {
    mergedMap.set(key, p);
  }
}

// Curated pool of 300 famous stars & football Icons
export const PLAYERS_DATABASE: Player[] = Array.from(mergedMap.values()).slice(0, 300);

export const FLAG_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 42">' +
      '<rect width="64" height="42" rx="4" fill="#1e293b"/>' +
      '<circle cx="32" cy="21" r="9" fill="#38bdf8" opacity="0.45"/>' +
      '<path d="M10 21H54M32 7V35" stroke="#94a3b8" stroke-width="2" opacity="0.5"/>' +
      '</svg>'
  );

export const CREST_FALLBACK_SVG = createClubShieldSvg('FC', '#1e293b', '#0f172a');

export const PLAYER_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/>' +
      '</linearGradient></defs>' +
      '<rect width="200" height="220" fill="url(#g)"/>' +
      '<circle cx="100" cy="76" r="34" fill="#64748b" opacity="0.7"/>' +
      '<path d="M36 212C42 156 70 136 100 136C130 136 158 156 164 212Z" fill="#475569" opacity="0.7"/>' +
      '</svg>'
  );

export const VISOR_PLAYERS: Player[] = PLAYERS_DATABASE.filter(
  (p) => Boolean(VERIFIED_PLAYER_CROPS[p.name])
);

export const PACK_CONFIGS: PackConfig[] = [
  {
    id: 'standard',
    cssClass: 'pack-standard',
    name: 'Standard Pack',
    price: 100,
    count: 3,
    guarantee: null,
    weights: { Common: 86, Rare: 12, Epic: 1.6, Legendary: 0.35, Icon: 0.05 }
  },
  {
    id: 'premium',
    cssClass: 'pack-premium',
    name: 'Premium Pack',
    price: 250,
    count: 4,
    guarantee: ['Rare', 'Epic', 'Legendary', 'Icon'],
    weights: { Common: 58, Rare: 34, Epic: 6.5, Legendary: 1.25, Icon: 0.25 }
  },
  {
    id: 'rare',
    cssClass: 'pack-rare',
    name: 'Rare Pack',
    price: 450,
    count: 4,
    guarantee: ['Epic', 'Legendary', 'Icon'],
    weights: { Common: 35, Rare: 47, Epic: 14, Legendary: 3.2, Icon: 0.8 }
  },
  {
    id: 'legendary',
    cssClass: 'pack-legendary',
    name: 'Legendary Pack',
    price: 850,
    count: 4,
    guarantee: ['Epic', 'Legendary', 'Icon'],
    weights: { Common: 12, Rare: 44, Epic: 32, Legendary: 10, Icon: 2.0 }
  },
  {
    id: 'icon',
    cssClass: 'pack-icon',
    name: 'Special Icon Pack',
    price: 1400,
    count: 3,
    guarantee: ['Legendary', 'Icon'],
    weights: { Common: 0, Rare: 24, Epic: 44, Legendary: 22, Icon: 10 }
  }
];

export const ACHIEVEMENTS_CATALOG = [
  { id: 'first_pack', title: 'Pack Opener', desc: 'Open your very first player pack', icon: '🎁', target: 1, key: 'packsOpened' },
  { id: 'pack_10', title: 'Collector', desc: 'Open 10 player packs', icon: '📦', target: 10, key: 'packsOpened' },
  { id: 'guess_1000', title: 'Trivia Maestro', desc: 'Score 1,000+ pts in Guess the Player', icon: '🧠', target: 1000, key: 'bestGuessScore' },
  { id: 'ttt_5', title: 'Grid Tactician', desc: 'Win 5 Football Tic-Tac-Toe matches', icon: '🎯', target: 5, key: 'tttWins' },
  { id: 'auction_3', title: 'Transfer Mogul', desc: 'Win 3 Auction Battles', icon: '🔨', target: 3, key: 'auctionWins' },
  { id: 'squad_1000', title: 'Galacticos', desc: 'Reach 1,000+ Total Starting 11 Power', icon: '⚡', target: 1000, key: 'bestTeamPower' },
  { id: 'streak_5', title: 'Hot Streak', desc: 'Achieve a 5+ streak in Guess the Player', icon: '🔥', target: 5, key: 'bestStreak' },
  { id: 'collect_25', title: 'Club Builder', desc: 'Collect 25 unique players', icon: '🗂️', target: 25, key: 'uniquePlayers' }
] as const;

export const COMPARE_RIVAL_SQUADS = [
  {
    id: 'galactic',
    name: 'Galacticos XI',
    players: [
      'Thibaut Courtois', 'Achraf Hakimi', 'Virgil van Dijk', 'William Saliba', 'Theo Hernandez',
      'Jude Bellingham', 'Rodri', 'Kevin De Bruyne', 'Lamine Yamal', 'Kylian Mbappe', 'Vinicius Junior'
    ]
  },
  {
    id: 'legends',
    name: 'All-Time Icons XI',
    players: [
      'Gianluigi Buffon', 'Cafu', 'Paolo Maldini', 'Franz Beckenbauer', 'Roberto Carlos',
      'Zinedine Zidane', 'Diego Maradona', 'Ronaldinho', 'Lionel Messi', 'Cristiano Ronaldo', 'Pele'
    ]
  },
  {
    id: 'premier',
    name: 'Premier League Elite',
    players: [
      'Alisson Becker', 'Trent Alexander-Arnold', 'Ruben Dias', 'Gabriel Magalhaes', 'Josko Gvardiol',
      'Declan Rice', 'Martin Odegaard', 'Cole Palmer', 'Bukayo Saka', 'Erling Haaland', 'Phil Foden'
    ]
  }
];

export const AVATAR_OPTIONS = ['⚽', '🏆', '👑', '⚡', '🔥', '🦁', '🦅', '💎'];

export const STARTER_SQUAD_NAMES: string[] = [];

export const DAILY_LOGIN_COINS = 75;
export const DAILY_CHALLENGE_COINS = 30;
export const FRIEND_DUEL_WIN_BONUS = 20;

export function normalizeText(str: string): string {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesTriviaAnswer(guess: string, target: string): boolean {
  const g = normalizeText(guess);
  const t = normalizeText(target);
  if (!g || g.length < 2) return false;
  if (g === t) return true;
  const parts = t.split(' ').filter((w) => w.length >= 3);
  if (parts.some((part) => g === part || (g.length >= 4 && part.includes(g)))) return true;
  if (g.length >= 4 && t.includes(g)) return true;
  return false;
}

export function shortPosition(pos: string): string {
  const p = String(pos || '').toLowerCase();
  if (p.includes('goalkeeper')) return 'GK';
  if (p.includes('defender')) return 'DEF';
  if (p.includes('defensive midfielder')) return 'CDM';
  if (p.includes('attacking midfielder')) return 'CAM';
  if (p.includes('midfielder')) return 'MID';
  if (p.includes('left winger')) return 'LW';
  if (p.includes('right winger')) return 'RW';
  if (p.includes('striker')) return 'ST';
  if (p.includes('forward')) return 'FWD';
  if (p.includes('winger')) return 'WNG';
  return 'PLR';
}

export function getClubInfo(clubName: string): { name: string; logoUrl: string } {
  return {
    name: clubName || 'Club',
    logoUrl: CLUBS[clubName] || CREST_FALLBACK_SVG
  };
}

export function getLeagueLogo(leagueName: string): string {
  return (LEAGUES[leagueName] && LEAGUES[leagueName].logoUrl) || CREST_FALLBACK_SVG;
}

export function getPlayerByName(name: string): Player | undefined {
  const lower = String(name || '').trim().toLowerCase();
  return PLAYERS_DATABASE.find((p) => p.name.toLowerCase() === lower);
}

export function getTodayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function calculateArenaPrize(
  gameId: GameId,
  score: number,
  options?: { won?: boolean; solvedCount?: number; auctionResult?: 'win' | 'draw' | 'loss' }
): { coins: number; trophyLabel: string | null } {
  if (gameId === 'auction') {
    const res = options?.auctionResult || 'loss';
    if (res === 'win') return { coins: 90, trophyLabel: 'Auction Champion' };
    if (res === 'draw') return { coins: 45, trophyLabel: 'Shared Honors' };
    return { coins: 25, trophyLabel: null };
  }

  if (gameId === 'tictactoe') {
    const base = Math.max(10, Math.round(Math.max(0, score) / 15));
    const won = Boolean(options?.won);
    const solved = options?.solvedCount || 0;
    const bonus = won ? 35 : solved === 9 ? 15 : 0;
    return {
      coins: Math.min(95, base + bonus),
      trophyLabel: won ? 'Grid Master' : solved === 9 ? 'Grid Finisher' : null
    };
  }

  if (gameId === 'country-draft') {
    const won = Boolean(options?.won);
    const base = Math.max(15, Math.min(45, Math.round(Math.max(0, score) / 24)));
    return {
      coins: base + (won ? 35 : 0),
      trophyLabel: won ? '4-3-3 Tactician' : score >= 930 ? 'Elite Draft' : null
    };
  }

  if (gameId === 'penalty') {
    const won = Boolean(options?.won);
    const base = Math.max(16, Math.min(42, Math.round(Math.max(0, score) / 16)));
    return {
      coins: base + (won ? 35 : 0),
      trophyLabel: won ? 'Shootout Champion' : score >= 450 ? 'Ice Cold Finisher' : null
    };
  }

  if (gameId === 'guess-player' || gameId === 'blurred-player') {
    const base = Math.max(8, Math.min(70, Math.round(Math.max(0, score) / 25)));
    let bonus = 0;
    let trophyLabel: string | null = null;
    if (score >= 1500) {
      bonus = 45;
      trophyLabel = 'Platinum Scout';
    } else if (score >= 900) {
      bonus = 28;
      trophyLabel = 'Gold Scout';
    } else if (score >= 450) {
      bonus = 14;
      trophyLabel = 'Silver Scout';
    }
    return { coins: base + bonus, trophyLabel };
  }

  if (gameId === 'jersey-number') {
    const base = Math.max(10, Math.min(55, Math.round(Math.max(0, score) / 20)));
    let bonus = 0;
    let trophyLabel: string | null = null;
    if (score >= 1200) {
      bonus = 35;
      trophyLabel = 'Kit Legend';
    } else if (score >= 700) {
      bonus = 20;
      trophyLabel = 'Squad Number Pro';
    } else if (score >= 350) {
      bonus = 10;
      trophyLabel = 'Shirt Collector';
    }
    return { coins: base + bonus, trophyLabel };
  }

  const base = Math.max(8, Math.min(55, Math.round(Math.max(0, score) / 18)));
  let bonus = 0;
  let trophyLabel: string | null = null;
  if (score >= 1000) {
    bonus = 35;
    trophyLabel = 'Gold Trophy';
  } else if (score >= 600) {
    bonus = 20;
    trophyLabel = 'Silver Trophy';
  } else if (score >= 300) {
    bonus = 10;
    trophyLabel = 'Bronze Trophy';
  }
  return { coins: base + bonus, trophyLabel };
}

export interface JerseyNumberRound {
  playerName: string;
  answer: number;
  choices: number[];
}

export function generateJerseyNumberRounds(count = 10): JerseyNumberRound[] {
  const shuffleArr = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const eligible = PLAYERS_DATABASE.filter(
    (p) =>
      p.rating >= 83 &&
      p.playerImageUrl.startsWith('https://') &&
      Number.isInteger(p.jerseyNumber) &&
      p.jerseyNumber >= 1 &&
      p.jerseyNumber <= 99
  );
  const picked = shuffleArr(eligible).slice(0, Math.min(count, eligible.length));

  return picked.map((p) => {
    const pos = p.position.toLowerCase();
    const roleNums = pos.includes('goal')
      ? [1, 12, 13, 21, 22, 23, 25, 31, 99]
      : pos.includes('defend') || pos.includes('back')
      ? [2, 3, 4, 5, 6, 12, 14, 15, 19, 23, 24, 26]
      : pos.includes('mid')
      ? [5, 6, 7, 8, 10, 14, 16, 17, 19, 20, 21, 23]
      : [7, 8, 9, 10, 11, 14, 17, 18, 19, 20, 22, 27, 29];

    const nearby = [
      p.jerseyNumber - 2,
      p.jerseyNumber - 1,
      p.jerseyNumber + 1,
      p.jerseyNumber + 2,
      p.jerseyNumber + 3
    ].filter((n) => n >= 1 && n <= 99);

    const candidates = Array.from(new Set([...roleNums, ...nearby])).filter(
      (n) => n !== p.jerseyNumber
    );
    const distractors = shuffleArr(candidates).slice(0, 3);
    return {
      playerName: p.name,
      answer: p.jerseyNumber,
      choices: shuffleArr([p.jerseyNumber, ...distractors])
    };
  });
}

export function createDefaultHubState(username = 'Guest Manager'): HubState {
  const today = getTodayDateStr();
  return {
    username,
    avatar: '⚽',
    coins: 450,
    inventory: {},
    lineup: [],
    stats: {
      bestGuessScore: 0,
      guessGamesPlayed: 0,
      totalPoints: 0,
      gamesPlayed: 0,
      gamesWon: 0,
      auctionWins: 0,
      auctionPlayed: 0,
      tttWins: 0,
      tttPlayed: 0,
      bestTeamPower: 0,
      packsOpened: 0,
      bestStreak: 0
    },
    achievements: {},
    dailyRewardLastDate: '',
    dailyChallenges: {
      date: today,
      tasks: { pack: false, guess: false, ttt: false },
      claimed: { pack: false, guess: false, ttt: false }
    },
    matchHistory: [],
    muted: false
  };
}

export function drawRandomPackPlayers(pack: PackConfig): Player[] {
  const byRarity: Record<Rarity, Player[]> = {
    Common: [],
    Rare: [],
    Epic: [],
    Legendary: [],
    Icon: []
  };
  for (const p of PLAYERS_DATABASE) {
    byRarity[p.rarity].push(p);
  }

  const pickRarity = (allowed?: Rarity[] | null): Rarity => {
    const entries = (Object.keys(pack.weights) as Rarity[])
      .filter((r) => !allowed || allowed.includes(r))
      .map((r) => ({ r, w: pack.weights[r] || 0 }));
    const total = entries.reduce((s, e) => s + e.w, 0);
    if (total <= 0) return allowed?.[0] || 'Rare';
    let roll = Math.random() * total;
    for (const e of entries) {
      roll -= e.w;
      if (roll <= 0) return e.r;
    }
    return entries[entries.length - 1].r;
  };

  const results: Player[] = [];
  for (let i = 0; i < pack.count; i += 1) {
    const rarity = i === 0 && pack.guarantee ? pickRarity(pack.guarantee) : pickRarity(null);
    const pool = byRarity[rarity].length > 0 ? byRarity[rarity] : PLAYERS_DATABASE;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    results.push(chosen);
  }
  return results;
}

import type { Player, TttCategory, TttCellEntry } from '../types.ts';
import {
  CLUBS,
  CLUB_TO_LEAGUE,
  COUNTRY_FLAG_CODES,
  PLAYERS_DATABASE,
  getLeagueLogo
} from '../data/footballData.ts';

export const TTT_WIN_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

export function matchesTttCat(player: Player, cat: TttCategory): boolean {
  if (cat.type === 'club') {
    return player.club === cat.value || (player.clubsPlayed && player.clubsPlayed.includes(cat.value));
  }
  if (cat.type === 'country') {
    return player.country === cat.value;
  }
  if (cat.type === 'league') {
    return (
      player.league === cat.value ||
      (player.clubsPlayed && player.clubsPlayed.some((c) => CLUB_TO_LEAGUE[c] === cat.value))
    );
  }
  return false;
}

export function buildTttCategoryPool(players: Player[] = PLAYERS_DATABASE): TttCategory[] {
  const clubCounts: Record<string, number> = {};
  const countryCounts: Record<string, number> = {};
  const leagueCounts: Record<string, number> = {};

  for (const p of players) {
    const allClubs = new Set<string>([p.club, ...(p.clubsPlayed || [])]);
    allClubs.forEach((c) => {
      if (CLUB_TO_LEAGUE[c]) {
        clubCounts[c] = (clubCounts[c] || 0) + 1;
      }
    });

    if (p.country && COUNTRY_FLAG_CODES[p.country]) {
      countryCounts[p.country] = (countryCounts[p.country] || 0) + 1;
    }

    const allLeagues = new Set<string>([p.league]);
    allClubs.forEach((c) => {
      if (CLUB_TO_LEAGUE[c]) allLeagues.add(CLUB_TO_LEAGUE[c]);
    });
    allLeagues.forEach((l) => {
      leagueCounts[l] = (leagueCounts[l] || 0) + 1;
    });
  }

  const pool: TttCategory[] = [];

  Object.keys(clubCounts)
    .filter((c) => clubCounts[c] >= 14)
    .forEach((c) => {
      if (CLUBS[c]) {
        pool.push({ type: 'club', value: c, img: CLUBS[c], isFlag: false });
      }
    });

  Object.keys(countryCounts)
    .filter((c) => countryCounts[c] >= 12)
    .forEach((c) => {
      const code = COUNTRY_FLAG_CODES[c];
      pool.push({
        type: 'country',
        value: c,
        img: `https://flagcdn.com/w80/${code}.png`,
        isFlag: true
      });
    });

  Object.keys(leagueCounts)
    .filter((l) => leagueCounts[l] >= 24)
    .forEach((l) => {
      pool.push({
        type: 'league',
        value: l,
        img: getLeagueLogo(l),
        isFlag: false
      });
    });

  return pool;
}

/**
 * Verifies via Kuhn's maximum bipartite matching algorithm that ALL 9 cells
 * can be filled simultaneously by 9 DISTINCT eligible players, and that every
 * cell individually has at least 3 valid famous options so players aren't boxed into
 * an obscure single-answer square.
 */
export function hasBipartiteMatching9(cellPlayers: Player[][]): boolean {
  if (cellPlayers.length !== 9) return false;
  for (let i = 0; i < 9; i += 1) {
    if (cellPlayers[i].length < 3) return false;
  }

  const matchToCell = new Map<string, number>();

  function dfs(cellIdx: number, visitedPlayers: Set<string>): boolean {
    const candidates = cellPlayers[cellIdx];
    for (let i = 0; i < candidates.length; i += 1) {
      const name = candidates[i].name;
      if (visitedPlayers.has(name)) continue;
      visitedPlayers.add(name);
      const currentOwner = matchToCell.get(name);
      if (currentOwner === undefined || dfs(currentOwner, visitedPlayers)) {
        matchToCell.set(name, cellIdx);
        return true;
      }
    }
    return false;
  }

  for (let cellIdx = 0; cellIdx < 9; cellIdx += 1) {
    if (!dfs(cellIdx, new Set<string>())) {
      return false;
    }
  }
  return true;
}

export function getCellEligiblePlayers(
  rowCat: TttCategory,
  colCat: TttCategory,
  players: Player[] = PLAYERS_DATABASE
): Player[] {
  return players.filter((p) => matchesTttCat(p, rowCat) && matchesTttCat(p, colCat));
}

export function generateValidTttBoard(players: Player[] = PLAYERS_DATABASE): {
  rows: TttCategory[];
  cols: TttCategory[];
} {
  const pool = buildTttCategoryPool(players);

  const pickThree = (arr: TttCategory[], excludedValues: Set<string>): TttCategory[] => {
    const filtered = arr.filter((c) => !excludedValues.has(`${c.type}:${c.value}`));
    const shuffled = [...filtered];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 3);
  };

  const clubs = pool.filter((c) => c.type === 'club');
  const countries = pool.filter((c) => c.type === 'country');
  const leagues = pool.filter((c) => c.type === 'league');

  for (let attempt = 0; attempt < 250; attempt += 1) {
    const rowPool = attempt % 2 === 0 ? clubs : [...clubs, ...leagues];
    const colPool = attempt % 3 === 0 ? countries : [...countries, ...leagues, ...clubs];
    const rows = pickThree(rowPool, new Set());
    if (rows.length < 3) continue;
    const used = new Set(rows.map((r) => `${r.type}:${r.value}`));
    const cols = pickThree(colPool, used);
    if (cols.length < 3) continue;

    // Avoid trivial club vs its own league or duplicate category names across rows/cols
    let hasSelfConflict = false;
    for (const r of rows) {
      for (const c of cols) {
        if (r.value === c.value) hasSelfConflict = true;
      }
    }
    if (hasSelfConflict) continue;

    const cellLists: Player[][] = [];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        cellLists.push(getCellEligiblePlayers(rows[r], cols[c], players));
      }
    }

    if (hasBipartiteMatching9(cellLists)) {
      return { rows, cols };
    }
  }

  // Deterministic guaranteed solvable fallback
  return {
    rows: [
      { type: 'club', value: 'Real Madrid', img: CLUBS['Real Madrid'], isFlag: false },
      { type: 'club', value: 'Barcelona', img: CLUBS.Barcelona, isFlag: false },
      { type: 'club', value: 'Manchester City', img: CLUBS['Manchester City'], isFlag: false }
    ],
    cols: [
      { type: 'country', value: 'Spain', img: 'https://flagcdn.com/w80/es.png', isFlag: true },
      { type: 'country', value: 'Brazil', img: 'https://flagcdn.com/w80/br.png', isFlag: true },
      { type: 'country', value: 'France', img: 'https://flagcdn.com/w80/fr.png', isFlag: true }
    ]
  };
}

export function checkTttLineWin(
  cells: (TttCellEntry | null)[]
): { winner: 1 | 2; line: number[] } | null {
  for (const line of TTT_WIN_LINES) {
    const [a, b, c] = line;
    const ca = cells[a];
    const cb = cells[b];
    const cc = cells[c];
    if (ca && cb && cc && ca.owner === cb.owner && ca.owner === cc.owner) {
      return { winner: ca.owner, line };
    }
  }
  return null;
}

export function evaluateTttMatchEnd(
  cells: (TttCellEntry | null)[],
  scores: { 1: number; 2: number },
  mode: 'solo' | 'ai' | '2p' | '1v1',
  timedOut: boolean
): {
  finished: boolean;
  winner: 0 | 1 | 2 | null;
  winLine: number[] | null;
  reason: 'line' | 'full' | 'full_solo' | 'timeout' | 'timeout_solo' | null;
} {
  const lineWin = checkTttLineWin(cells);
  if (lineWin && mode !== 'solo') {
    return { finished: true, winner: lineWin.winner, winLine: lineWin.line, reason: 'line' };
  }

  let p1Cells = 0;
  let p2Cells = 0;
  for (const cell of cells) {
    if (cell?.owner === 1) p1Cells += 1;
    else if (cell?.owner === 2) p2Cells += 1;
  }
  const filled = p1Cells + p2Cells;

  if (mode === 'solo') {
    if (filled === 9) {
      return { finished: true, winner: 1, winLine: null, reason: 'full_solo' };
    }
    if (timedOut) {
      return { finished: true, winner: 0, winLine: null, reason: 'timeout_solo' };
    }
    return { finished: false, winner: null, winLine: null, reason: null };
  }

  if (filled === 9 || timedOut) {
    let winner: 0 | 1 | 2 = 0;
    if (p1Cells > p2Cells) winner = 1;
    else if (p2Cells > p1Cells) winner = 2;
    else if (scores[1] > scores[2]) winner = 1;
    else if (scores[2] > scores[1]) winner = 2;

    return {
      finished: true,
      winner,
      winLine: null,
      reason: filled === 9 ? 'full' : 'timeout'
    };
  }

  return { finished: false, winner: null, winLine: null, reason: null };
}

export function findBestTttAiMove(
  cells: (TttCellEntry | null)[],
  rows: TttCategory[],
  cols: TttCategory[],
  usedPlayers: Set<string>,
  players: Player[] = PLAYERS_DATABASE
): { cellIdx: number; player: Player } | null {
  const available: { cellIdx: number; candidates: Player[] }[] = [];
  for (let i = 0; i < 9; i += 1) {
    if (cells[i]) continue;
    const r = Math.floor(i / 3);
    const c = i % 3;
    const candidates = getCellEligiblePlayers(rows[r], cols[c], players).filter(
      (p) => !usedPlayers.has(p.name.toLowerCase())
    );
    if (candidates.length > 0) {
      available.push({ cellIdx: i, candidates });
    }
  }
  if (available.length === 0) return null;

  const canCompleteLine = (owner: 1 | 2, testIdx: number): boolean => {
    const simulated = cells.map((cell, idx) =>
      idx === testIdx ? { owner, playerName: 'sim' } : cell
    );
    return checkTttLineWin(simulated)?.winner === owner;
  };

  // 1. Win immediately if possible
  for (const item of available) {
    if (canCompleteLine(2, item.cellIdx)) {
      const sorted = [...item.candidates].sort((a, b) => b.rating - a.rating);
      return { cellIdx: item.cellIdx, player: sorted[0] };
    }
  }

  // 2. Block player 1 winning move
  for (const item of available) {
    if (canCompleteLine(1, item.cellIdx)) {
      const sorted = [...item.candidates].sort((a, b) => b.rating - a.rating);
      return { cellIdx: item.cellIdx, player: sorted[0] };
    }
  }

  // 3. Center -> Corners -> Edges
  const priority = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  for (const idx of priority) {
    const found = available.find((a) => a.cellIdx === idx);
    if (found) {
      const pool = found.candidates.slice(0, 6);
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      return { cellIdx: idx, player: chosen };
    }
  }

  const fallback = available[0];
  return { cellIdx: fallback.cellIdx, player: fallback.candidates[0] };
}

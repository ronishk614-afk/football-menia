import type { Player } from '../types.ts';
import { PLAYERS_DATABASE } from '../data/footballData.ts';

export interface OddOneOutPuzzle {
  playerNames: string[];
  impostorName: string;
  ruleTitle: string;
  impostorReason: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function hasClub(p: Player, club: string): boolean {
  return p.club === club || p.clubsPlayed.includes(club);
}

function generalRole(p: Player): 'GK' | 'DEF' | 'MID' | 'FWD' {
  const pos = p.position.toLowerCase();
  if (pos.includes('goalkeeper')) return 'GK';
  if (pos.includes('defender')) return 'DEF';
  if (pos.includes('midfielder')) return 'MID';
  return 'FWD';
}

export function generateOddOneOutRounds(count = 10): OddOneOutPuzzle[] {
  const validPlayers = PLAYERS_DATABASE.filter(
    (p) => p.rating >= 83 && p.playerImageUrl.startsWith('https://')
  );
  const pool = validPlayers.length >= 40 ? validPlayers : PLAYERS_DATABASE;

  const puzzles: OddOneOutPuzzle[] = [];
  const usedSignatures = new Set<string>();

  const tryPush = (trio: Player[], impostor: Player, ruleTitle: string, impostorReason: string) => {
    if (trio.length !== 3) return false;
    const allFour = [trio[0], trio[1], trio[2], impostor];
    if (new Set(allFour.map((x) => x.name)).size !== 4) return false;
    const sig = [...allFour.map((x) => x.name)].sort().join('|');
    if (usedSignatures.has(sig)) return false;
    usedSignatures.add(sig);

    const mixed = shuffle(allFour);
    puzzles.push({
      playerNames: mixed.map((p) => p.name),
      impostorName: impostor.name,
      ruleTitle,
      impostorReason
    });
    return true;
  };

  // Candidate country groups (>= 4 stars so we can mix nationalities cleanly)
  const countriesCount = new Map<string, Player[]>();
  const clubsCount = new Map<string, Player[]>();
  const leaguesCount = new Map<string, Player[]>();
  for (const p of pool) {
    countriesCount.set(p.country, [...(countriesCount.get(p.country) || []), p]);
    leaguesCount.set(p.league, [...(leaguesCount.get(p.league) || []), p]);
    const cSet = new Set([p.club, ...p.clubsPlayed]);
    for (const c of cSet) {
      clubsCount.set(c, [...(clubsCount.get(c) || []), p]);
    }
  }

  const eligibleCountries = Array.from(countriesCount.entries())
    .filter(([, list]) => list.length >= 5)
    .map(([c]) => c);
  const eligibleClubs = Array.from(clubsCount.entries())
    .filter(([c, list]) => list.length >= 5 && c !== 'Retired' && c !== 'Free Agent')
    .map(([c]) => c);
  const eligibleLeagues = Array.from(leaguesCount.entries())
    .filter(([l, list]) => list.length >= 5 && l !== 'Icons')
    .map(([l]) => l);

  let guard = 0;
  while (puzzles.length < count && guard < 1500) {
    guard += 1;
    const pattern = guard % 5;

    if (pattern === 0 && eligibleClubs.length > 0) {
      // 3 played for Club C, 1 never played for Club C (matching status so Icon vs Current doesn't split unintentionally)
      const club = eligibleClubs[Math.floor(Math.random() * eligibleClubs.length)];
      const sameStatus = Math.random() < 0.5 ? 'Current Star' : 'Icon';
      const trioPool = shuffle(
        pool.filter((p) => p.status === sameStatus && hasClub(p, club))
      );
      const outPool = shuffle(
        pool.filter((p) => p.status === sameStatus && !hasClub(p, club))
      );
      if (trioPool.length >= 3 && outPool.length >= 1) {
        // Ensure trio players aren't accidentally 3 players from the exact same country while impostor isn't, or pick distinct countries
        const picked: Player[] = [];
        const seenCountries = new Set<string>();
        for (const cand of trioPool) {
          if (!seenCountries.has(cand.country) || picked.length < 3) {
            if (!seenCountries.has(cand.country)) {
              picked.push(cand);
              seenCountries.add(cand.country);
            }
          }
          if (picked.length === 3) break;
        }
        const impostor = outPool.find((x) => !seenCountries.has(x.country)) || outPool[0];
        if (picked.length === 3 && impostor) {
          tryPush(
            picked,
            impostor,
            `3 played for ${club}`,
            `${impostor.name} has never played for ${club}`
          );
        }
      }
    } else if (pattern === 1 && eligibleCountries.length > 0) {
      // 3 represent Country C, 1 represents another country (same status)
      const country = eligibleCountries[Math.floor(Math.random() * eligibleCountries.length)];
      const sameStatus = Math.random() < 0.5 ? 'Current Star' : 'Icon';
      const trioPool = shuffle(pool.filter((p) => p.status === sameStatus && p.country === country));
      const outPool = shuffle(pool.filter((p) => p.status === sameStatus && p.country !== country));
      if (trioPool.length >= 3 && outPool.length >= 1) {
        const picked = trioPool.slice(0, 3);
        const commonClub = picked[0].club;
        const impostor = outPool.find((x) => x.club !== commonClub) || outPool[0];
        tryPush(
          picked,
          impostor,
          `3 represent ${country}`,
          `${impostor.name} represents ${impostor.country}, not ${country}`
        );
      }
    } else if (pattern === 2) {
      // 3 Football Icons vs 1 Current Star (or vice-versa)
      const trioIsIcon = Math.random() < 0.5;
      const trioPool = shuffle(pool.filter((p) => p.isIcon === trioIsIcon));
      const outPool = shuffle(pool.filter((p) => p.isIcon !== trioIsIcon));
      if (trioPool.length >= 3 && outPool.length >= 1) {
        const picked: Player[] = [];
        const seenCountries = new Set<string>();
        for (const cand of trioPool) {
          if (!seenCountries.has(cand.country)) {
            picked.push(cand);
            seenCountries.add(cand.country);
          }
          if (picked.length === 3) break;
        }
        const impostor = outPool.find((x) => !seenCountries.has(x.country)) || outPool[0];
        if (picked.length === 3 && impostor) {
          tryPush(
            picked,
            impostor,
            trioIsIcon ? '3 are Football Icons' : '3 are Current Stars',
            trioIsIcon
              ? `${impostor.name} is an active Current Star, not a retired Icon`
              : `${impostor.name} is a retired Football Icon`
          );
        }
      }
    } else if (pattern === 3) {
      // 3 Goalkeepers vs 1 Outfield player (or 3 Defenders vs 1 Striker)
      const isGk = Math.random() < 0.5;
      const trioPool = shuffle(pool.filter((p) => generalRole(p) === (isGk ? 'GK' : 'DEF')));
      const outPool = shuffle(pool.filter((p) => generalRole(p) === 'FWD'));
      if (trioPool.length >= 3 && outPool.length >= 1) {
        const picked = trioPool.slice(0, 3);
        const impostor = outPool.find((x) => !picked.some((t) => t.country === x.country)) || outPool[0];
        tryPush(
          picked,
          impostor,
          isGk ? '3 are Goalkeepers' : '3 are Defenders',
          `${impostor.name} plays as a ${impostor.position}`
        );
      }
    } else if (eligibleLeagues.length > 0) {
      // 3 play in League L vs 1 outside League L
      const league = eligibleLeagues[Math.floor(Math.random() * eligibleLeagues.length)];
      const trioPool = shuffle(pool.filter((p) => p.status === 'Current Star' && p.league === league));
      const outPool = shuffle(
        pool.filter((p) => p.status === 'Current Star' && p.league !== league && p.league !== 'Icons')
      );
      if (trioPool.length >= 3 && outPool.length >= 1) {
        const picked: Player[] = [];
        const seenCountries = new Set<string>();
        for (const cand of trioPool) {
          if (!seenCountries.has(cand.country)) {
            picked.push(cand);
            seenCountries.add(cand.country);
          }
          if (picked.length === 3) break;
        }
        const impostor = outPool.find((x) => !seenCountries.has(x.country)) || outPool[0];
        if (picked.length === 3 && impostor) {
          tryPush(
            picked,
            impostor,
            `3 play in ${league}`,
            `${impostor.name} plays in ${impostor.league}, not ${league}`
          );
        }
      }
    }
  }

  return puzzles;
}

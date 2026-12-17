import type { Player } from '../types.ts';

export type DraftSlotId =
  | 'LW'
  | 'ST'
  | 'RW'
  | 'LCM'
  | 'CAM'
  | 'RCM'
  | 'LB'
  | 'LCB'
  | 'RCB'
  | 'RB'
  | 'GK';

export interface FormationSlot {
  id: DraftSlotId;
  label: string;
  row: 'attack' | 'midfield' | 'defense' | 'gk';
}

export const FORMATION_433_SLOTS: FormationSlot[] = [
  { id: 'LW', label: 'LW', row: 'attack' },
  { id: 'ST', label: 'ST', row: 'attack' },
  { id: 'RW', label: 'RW', row: 'attack' },
  { id: 'LCM', label: 'CM', row: 'midfield' },
  { id: 'CAM', label: 'CM', row: 'midfield' },
  { id: 'RCM', label: 'CM', row: 'midfield' },
  { id: 'LB', label: 'LB', row: 'defense' },
  { id: 'LCB', label: 'CB', row: 'defense' },
  { id: 'RCB', label: 'CB', row: 'defense' },
  { id: 'RB', label: 'RB', row: 'defense' },
  { id: 'GK', label: 'GK', row: 'gk' }
];

export interface CountryDraftRound {
  country: string;
  flagUrl: string;
  options: string[];
}

const NATURAL_RB_PLAYERS = new Set([
  'Achraf Hakimi',
  'Trent Alexander-Arnold',
  'Dani Carvajal',
  'Cafu',
  'Philipp Lahm',
  'Dani Alves',
  'Kyle Walker',
  'Reece James',
  'Pedro Porro',
  'Kieran Trippier',
  'Ben White',
  'Jurrien Timber',
  'Jeremie Frimpong',
  'Denzel Dumfries',
  'Gary Neville',
  'Javier Zanetti',
  'Lilian Thuram',
  'Maicon',
  'Carlos Alberto',
  'Giuseppe Bergomi',
  'Gianluca Zambrotta',
  'Branislav Ivanovic',
  'Bacary Sagna',
  'Stephan Lichtsteiner'
]);

const NATURAL_LB_PLAYERS = new Set([
  'Roberto Carlos',
  'Marcelo',
  'Paolo Maldini',
  'Theo Hernandez',
  'Alphonso Davies',
  'Andrew Robertson',
  'Jordi Alba',
  'Ashley Cole',
  'Patrice Evra',
  'Marc Cucurella',
  'Alejandro Grimaldo',
  'Nuno Mendes',
  'Federico Dimarco',
  'Milos Kerkez',
  'Destiny Udogie',
  'Antonee Robinson',
  'Alvaro Carreras',
  'Giacinto Facchetti',
  'Andreas Brehme',
  'Bixente Lizarazu',
  'Denis Irwin',
  'Eric Abidal',
  'John Arne Riise',
  'Aleksandar Kolarov',
  'Joan Capdevila',
  'Fabio Grosso',
  'Nilton Santos'
]);

export function getSpecificDraftRole(player: Player): string {
  const p = player.position.toLowerCase();
  if (p.includes('goalkeeper')) return 'GK';
  if (p === 'defender') {
    if (NATURAL_RB_PLAYERS.has(player.name)) return 'RB';
    if (NATURAL_LB_PLAYERS.has(player.name)) return 'LB';
    return 'CB';
  }
  if (p.includes('defensive midfielder')) return 'CDM';
  if (p.includes('attacking midfielder')) return 'CAM';
  if (p.includes('midfielder')) return 'CM';
  if (p.includes('left winger')) return 'LW';
  if (p.includes('right winger')) return 'RW';
  if (p.includes('winger')) return 'WNG';
  if (p.includes('striker')) return 'ST';
  if (p.includes('forward')) return 'FWD';
  return 'CM';
}

export function getDraftPenalty(
  player: Player,
  slotId: DraftSlotId
): { penalty: number; tier: 'exact' | 'close' | 'warn' | 'bad' } {
  const role = getSpecificDraftRole(player);

  // Goalkeeper
  if (role === 'GK') {
    return slotId === 'GK' ? { penalty: 0, tier: 'exact' } : { penalty: 15, tier: 'bad' };
  }
  if (slotId === 'GK') {
    return { penalty: 15, tier: 'bad' };
  }

  const isDefenseSlot = slotId === 'LB' || slotId === 'LCB' || slotId === 'RCB' || slotId === 'RB';
  const isCbSlot = slotId === 'LCB' || slotId === 'RCB';
  const isMidSlot = slotId === 'LCM' || slotId === 'CAM' || slotId === 'RCM';
  const isWingSlot = slotId === 'LW' || slotId === 'RW';
  const isStrikerSlot = slotId === 'ST';

  if (role === 'CB') {
    if (isCbSlot) return { penalty: 0, tier: 'exact' };
    if (slotId === 'LB' || slotId === 'RB') return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 5, tier: 'warn' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'RB') {
    if (slotId === 'RB') return { penalty: 0, tier: 'exact' };
    if (slotId === 'LB' || isCbSlot) return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 4, tier: 'warn' };
    if (slotId === 'RW') return { penalty: 3, tier: 'warn' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'LB') {
    if (slotId === 'LB') return { penalty: 0, tier: 'exact' };
    if (slotId === 'RB' || isCbSlot) return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 4, tier: 'warn' };
    if (slotId === 'LW') return { penalty: 3, tier: 'warn' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'CDM') {
    if (isMidSlot) return { penalty: 0, tier: 'exact' };
    if (isCbSlot) return { penalty: 2, tier: 'close' };
    if (slotId === 'LB' || slotId === 'RB') return { penalty: 3, tier: 'warn' };
    return { penalty: 8, tier: 'bad' };
  }

  if (role === 'CAM') {
    if (slotId === 'CAM') return { penalty: 0, tier: 'exact' };
    if (slotId === 'LCM' || slotId === 'RCM') return { penalty: 1, tier: 'close' };
    if (isWingSlot || isStrikerSlot) return { penalty: 2, tier: 'close' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'CM') {
    if (isMidSlot) return { penalty: 0, tier: 'exact' };
    if (isWingSlot) return { penalty: 3, tier: 'warn' };
    if (isStrikerSlot) return { penalty: 5, tier: 'warn' };
    return { penalty: 9, tier: 'bad' };
  }

  if (role === 'LW') {
    if (slotId === 'LW') return { penalty: 0, tier: 'exact' };
    if (slotId === 'RW' || isStrikerSlot) return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 4, tier: 'warn' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'RW') {
    if (slotId === 'RW') return { penalty: 0, tier: 'exact' };
    if (slotId === 'LW' || isStrikerSlot) return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 4, tier: 'warn' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'WNG') {
    if (isWingSlot) return { penalty: 0, tier: 'exact' };
    if (isStrikerSlot) return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 4, tier: 'warn' };
    return { penalty: 10, tier: 'bad' };
  }

  if (role === 'FWD') {
    if (isStrikerSlot) return { penalty: 0, tier: 'exact' };
    if (isWingSlot) return { penalty: 1, tier: 'close' };
    if (isMidSlot) return { penalty: 4, tier: 'warn' };
    if (isDefenseSlot) return { penalty: 10, tier: 'bad' };
  }

  if (role === 'ST') {
    if (isStrikerSlot) return { penalty: 0, tier: 'exact' };
    if (isWingSlot) return { penalty: 2, tier: 'close' };
    if (isMidSlot) return { penalty: 6, tier: 'warn' };
    return { penalty: 11, tier: 'bad' };
  }

  return { penalty: 5, tier: 'warn' };
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateCountryDraftRounds(players: Player[]): CountryDraftRound[] {
  const byCountry = new Map<string, Player[]>();
  for (const p of players) {
    const list = byCountry.get(p.country) || [];
    list.push(p);
    byCountry.set(p.country, list);
  }

  const usedPlayers = new Set<string>();
  const rounds: CountryDraftRound[] = [];
  let hasGkOption = false;
  let lastCountry = '';

  for (let pick = 0; pick < 11; pick += 1) {
    const availableCountries = Array.from(byCountry.entries())
      .map(([country, list]) => ({
        country,
        flagUrl: list[0]?.flagUrl || '',
        pool: list.filter((p) => !usedPlayers.has(p.name))
      }))
      .filter((entry) => entry.pool.length >= 3);

    if (availableCountries.length === 0) break;

    let candidates = availableCountries.filter((c) => c.country !== lastCountry);
    if (candidates.length === 0) candidates = availableCountries;

    if (pick >= 9 && !hasGkOption) {
      const gkCountries = candidates.filter((c) =>
        c.pool.some((p) => p.position.toLowerCase().includes('goalkeeper'))
      );
      if (gkCountries.length > 0) {
        candidates = gkCountries;
      }
    }

    const chosenCountry = candidates[Math.floor(Math.random() * candidates.length)];
    lastCountry = chosenCountry.country;

    let options: Player[];
    if (pick >= 9 && !hasGkOption) {
      const gks = shuffleArr(
        chosenCountry.pool.filter((p) => p.position.toLowerCase().includes('goalkeeper'))
      );
      const others = shuffleArr(
        chosenCountry.pool.filter((p) => !p.position.toLowerCase().includes('goalkeeper'))
      );
      options =
        gks.length > 0 ? [gks[0], ...others.slice(0, 2)] : shuffleArr(chosenCountry.pool).slice(0, 3);
    } else {
      options = shuffleArr(chosenCountry.pool).slice(0, 3);
    }

    if (options.some((p) => p.position.toLowerCase().includes('goalkeeper'))) {
      hasGkOption = true;
    }

    options.forEach((p) => usedPlayers.add(p.name));
    rounds.push({
      country: chosenCountry.country,
      flagUrl: chosenCountry.flagUrl,
      options: options.map((p) => p.name)
    });
  }

  return rounds;
}

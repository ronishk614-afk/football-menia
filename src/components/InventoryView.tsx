import React, { useMemo, useState } from 'react';
import { GitCompare, Package, Search, Shield, Sparkles } from 'lucide-react';
import type { Player, Rarity } from '../types.ts';
import { PLAYERS_DATABASE, getPlayerByName } from '../data/footballData.ts';
import { PlayerCard } from './PlayerCard.tsx';
import { CompareSquadModal } from './Modals.tsx';

interface InventoryViewProps {
  inventory: Record<string, number>;
  lineup: string[];
  onToggleLineup: (name: string) => void;
  onAutoPickBest11: () => void;
  onSelectPlayer: (p: Player) => void;
  onOpenPacks?: () => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  lineup,
  onToggleLineup,
  onAutoPickBest11,
  onSelectPlayer,
  onOpenPacks
}) => {
  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<'ALL' | Rarity>('ALL');
  const [compareOpen, setCompareOpen] = useState(false);

  const lineupPlayers = useMemo(
    () => lineup.map((n) => getPlayerByName(n)).filter((p): p is Player => Boolean(p)),
    [lineup]
  );

  const teamPower = lineupPlayers.reduce((s, p) => s + p.rating, 0);
  const totalOwnedCount = useMemo(
    () => Object.values(inventory).filter((c) => c > 0).length,
    [inventory]
  );

  const ownedPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PLAYERS_DATABASE.filter((p) => {
      if ((inventory[p.name] || 0) <= 0) return false;
      if (rarityFilter !== 'ALL' && p.rarity !== rarityFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.club.toLowerCase().includes(q) &&
        !p.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => b.rating - a.rating);
  }, [inventory, search, rarityFilter]);

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              Starting 11 ({lineupPlayers.length}/11)
            </h1>
            <p className="text-xs text-slate-400">
              Total Power: <strong className="text-emerald-400 tabular-nums">{teamPower}</strong> · Tap any card to inspect
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAutoPickBest11}
              className="min-h-[40px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Best 11
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="min-h-[40px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-white/15 flex items-center gap-1.5"
            >
              <GitCompare className="w-3.5 h-3.5" /> Compare
            </button>
          </div>
        </div>

        {lineupPlayers.length > 0 ? (
          <div className="cards-grid-compact">
            {lineupPlayers.map((p) => (
              <PlayerCard
                key={p.name}
                player={p}
                compact
                inLineup
                count={inventory[p.name]}
                onSelect={onSelectPlayer}
                onToggleLineup={onToggleLineup}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-950/60 border border-dashed border-white/15 p-4 text-center text-xs text-slate-400">
            No players in your Starting 11 yet. Open packs to pull cards and tap <strong className="text-white">+</strong> on any card to add them.
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-white">
            Club Inventory ({ownedPlayers.length})
          </h2>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(['ALL', 'Icon', 'Legendary', 'Epic', 'Rare', 'Common'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRarityFilter(r)}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold border whitespace-nowrap ${
                  rarityFilter === r
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-900 text-slate-300 border-white/10'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your players by name, club, or country..."
            className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-900 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

        {ownedPlayers.length > 0 ? (
          <div className="cards-grid-compact">
            {ownedPlayers.map((p) => (
              <PlayerCard
                key={p.name}
                player={p}
                inLineup={lineup.includes(p.name)}
                count={inventory[p.name]}
                onSelect={onSelectPlayer}
                onToggleLineup={onToggleLineup}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-900/75 border border-dashed border-white/15 p-6 text-center space-y-3">
            <div className="text-sm font-bold text-white">
              {totalOwnedCount === 0 ? 'No cards in your club inventory yet' : 'No players match your filter'}
            </div>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {totalOwnedCount === 0
                ? 'Play games to earn coins and open packs to start collecting real stars and Icons.'
                : 'Try clearing your search text or selecting ALL rarities.'}
            </p>
            {totalOwnedCount === 0 && onOpenPacks && (
              <button
                type="button"
                onClick={onOpenPacks}
                className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Package className="w-4 h-4" /> Go to Packs
              </button>
            )}
          </div>
        )}
      </div>

      <CompareSquadModal
        open={compareOpen}
        lineup={lineup}
        onClose={() => setCompareOpen(false)}
      />
    </div>
  );
};

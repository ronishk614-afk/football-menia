import React, { useState } from 'react';
import { ChevronRight, Layers, Package, Sparkles } from 'lucide-react';
import type { PackConfig, Player } from '../types.ts';
import { PACK_CONFIGS } from '../data/footballData.ts';
import { sfx } from '../utils/sound.ts';
import { PlayerCard } from './PlayerCard.tsx';

interface PacksViewProps {
  coins: number;
  inventory: Record<string, number>;
  lineup: string[];
  onOpenPack: (pack: PackConfig) => Player[] | null;
  onSelectPlayer: (p: Player) => void;
  onToggleLineup: (name: string) => void;
}

export const PacksView: React.FC<PacksViewProps> = ({
  coins,
  inventory,
  lineup,
  onOpenPack,
  onSelectPlayer,
  onToggleLineup
}) => {
  const [revealCards, setRevealCards] = useState<Player[] | null>(null);
  const [openedPackName, setOpenedPackName] = useState('');
  const [revealStep, setRevealStep] = useState(0);
  const [slidingOut, setSlidingOut] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const playRarityAudio = (player: Player) => {
    if (player.rarity === 'Legendary' || player.rarity === 'Icon') {
      sfx.win();
    } else if (player.rarity === 'Epic' || player.rarity === 'Rare') {
      sfx.correct();
    } else {
      sfx.click();
    }
  };

  const handleOpen = (pack: PackConfig) => {
    const pulled = onOpenPack(pack);
    if (pulled && pulled.length > 0) {
      setOpenedPackName(pack.name);
      setRevealCards(pulled);
      setRevealStep(0);
      setSlidingOut(false);
      setShowSummary(false);
      playRarityAudio(pulled[0]);
    }
  };

  const handleNextCard = () => {
    if (!revealCards || slidingOut) return;
    if (revealStep >= revealCards.length - 1) {
      setShowSummary(true);
      return;
    }
    setSlidingOut(true);
    window.setTimeout(() => {
      setRevealStep((prev) => {
        const next = prev + 1;
        if (revealCards[next]) {
          playRarityAudio(revealCards[next]);
        }
        return next;
      });
      setSlidingOut(false);
    }, 180);
  };

  const currentStackCard = revealCards && !showSummary ? revealCards[revealStep] : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" /> Pack Store
          </h1>
          <p className="text-xs text-slate-400">
            Tap through stacked cards one by one — watch for Legendary & Icon glows!
          </p>
        </div>
        <div className="bg-slate-900 border border-amber-400/35 rounded-xl px-3 py-1.5 text-xs font-bold text-amber-300 tabular-nums">
          {coins.toLocaleString()} Coins
        </div>
      </div>

      {/* Pokémon TCG-Style Stacked Pack Opening */}
      {revealCards && !showSummary && currentStackCard && (
        <div className="bg-slate-900/95 border border-amber-400/45 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> {openedPackName}
            </h2>
            <span className="text-xs font-mono-num font-bold text-slate-300">
              Card {revealStep + 1} / {revealCards.length}
            </span>
          </div>

          {/* Interactive Stacked Cards Area */}
          <div
            onClick={handleNextCard}
            role="button"
            tabIndex={0}
            aria-label={
              revealStep < revealCards.length - 1
                ? 'Tap to reveal next card in pack'
                : 'Tap to finish pack reveal'
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleNextCard();
              }
            }}
            className="relative mx-auto w-[205px] sm:w-[225px] h-[320px] sm:h-[336px] cursor-pointer select-none my-2"
          >
            {revealCards.slice(revealStep).map((card, offset) => {
              const isFront = offset === 0;
              const zIndex = 40 - offset * 5;
              const scale = 1 - offset * 0.045;
              const tx = offset * 7;
              const ty = offset * 9;

              return (
                <div
                  key={`${card.name}-${revealStep + offset}`}
                  className={`pack-stack-card ${isFront && slidingOut ? 'pack-stack-exit' : ''}`}
                  style={{
                    zIndex,
                    transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
                    filter: isFront ? 'none' : `brightness(${Math.max(0.55, 0.84 - offset * 0.12)})`,
                    pointerEvents: isFront ? 'auto' : 'none'
                  }}
                >
                  <PlayerCard
                    player={card}
                    featured
                    inLineup={lineup.includes(card.name)}
                    count={inventory[card.name]}
                  />
                </div>
              );
            })}
          </div>

          <p className="text-center text-[11px] text-slate-300">
            {revealStep < revealCards.length - 1
              ? 'Tap the card stack or click Reveal Next to uncover the next card behind it!'
              : 'Final card uncovered! Tap card or Finish to view your full pack.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleNextCard}
              className="min-h-[44px] flex-1 max-w-[220px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              {revealStep < revealCards.length - 1 ? (
                <>
                  Reveal Next Card <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Finish & View All <Layers className="w-4 h-4" />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSummary(true)}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-white/10"
            >
              Reveal All
            </button>
          </div>
        </div>
      )}

      {/* Full Pack Summary Grid Once All Cards Are Uncovered */}
      {revealCards && showSummary && (
        <div className="bg-slate-900/95 border border-amber-400/45 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> {openedPackName} Pulls!
            </h2>
            <button
              type="button"
              onClick={() => setRevealCards(null)}
              className="min-h-[34px] px-3 rounded-lg bg-slate-800 text-xs text-slate-200 hover:text-white font-semibold"
            >
              Close
            </button>
          </div>
          <div className="cards-grid-compact">
            {revealCards.map((p, idx) => (
              <PlayerCard
                key={`${p.name}-${idx}`}
                player={p}
                compact
                inLineup={lineup.includes(p.name)}
                count={inventory[p.name]}
                onSelect={onSelectPlayer}
                onToggleLineup={onToggleLineup}
              />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {PACK_CONFIGS.map((pack) => {
          const canAfford = coins >= pack.price;
          return (
            <div key={pack.id} className={`pack-card ${pack.cssClass}`}>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold text-white">{pack.name}</span>
                  <span className="text-xs font-mono-num text-amber-300 font-bold">
                    {pack.count} Cards
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {pack.guarantee
                    ? `Guaranteed: ${pack.guarantee[0]}+ Star`
                    : 'Starter odds for club building'}
                </p>
                <div className="text-[11px] text-slate-300/90 tabular-nums">
                  Icon {pack.weights.Icon}% · Leg {pack.weights.Legendary}% · Epic {pack.weights.Epic}% · Rare {pack.weights.Rare}%
                </div>
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => handleOpen(pack)}
                className={`min-h-[44px] w-full rounded-xl font-bold text-xs transition-colors tabular-nums ${
                  canAfford
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                }`}
              >
                {canAfford ? `Open for ${pack.price} Coins` : `Need ${pack.price} Coins`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

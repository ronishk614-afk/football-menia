import React from 'react';
import type { Player } from '../types.ts';
import {
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  shortPosition
} from '../data/footballData.ts';

interface PlayerCardProps {
  player: Player;
  count?: number;
  inLineup?: boolean;
  compact?: boolean;
  featured?: boolean;
  onSelect?: (player: Player) => void;
  onToggleLineup?: (playerName: string) => void;
}

// Deterministic pro-style sub-ratings derived from OVR & role so every card shows authentic stats
function deriveCardStats(player: Player): { label1: string; val1: number; label2: string; val2: number; label3: string; val3: number } {
  const pos = shortPosition(player.position);
  const seed = player.name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const modA = (seed % 7) - 3;
  const modB = ((seed >> 2) % 7) - 3;
  const modC = ((seed >> 3) % 5) - 2;
  const clamp = (n: number) => Math.max(58, Math.min(99, n));

  if (pos === 'GK') {
    return {
      label1: 'REF',
      val1: clamp(player.rating + 1 + modA),
      label2: 'DIV',
      val2: clamp(player.rating + modB),
      label3: 'POS',
      val3: clamp(player.rating - 1 + modC)
    };
  }
  if (pos === 'DEF') {
    return {
      label1: 'DEF',
      val1: clamp(player.rating + 1 + modA),
      label2: 'PHY',
      val2: clamp(player.rating + modB),
      label3: 'PAC',
      val3: clamp(player.rating - 2 + modC)
    };
  }
  if (pos === 'MID' || pos === 'CDM' || pos === 'CAM') {
    return {
      label1: 'PAS',
      val1: clamp(player.rating + 1 + modA),
      label2: 'DRI',
      val2: clamp(player.rating + modB),
      label3: 'VIS',
      val3: clamp(player.rating - 1 + modC)
    };
  }
  return {
    label1: 'PAC',
    val1: clamp(player.rating + 1 + modA),
    label2: 'SHO',
    val2: clamp(player.rating + modB),
    label3: 'DRI',
    val3: clamp(player.rating + modC)
  };
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  count,
  inLineup = false,
  compact = false,
  featured = false,
  onSelect,
  onToggleLineup
}) => {
  const stats = deriveCardStats(player);
  const portraitH = featured ? '164px' : compact ? '90px' : undefined;

  return (
    <div
      className={`fut-card rarity-${player.rarity} ${inLineup ? 'in-lineup' : ''}`}
      onClick={() => onSelect?.(player)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(player);
        }
      }}
    >
      <div className={`fut-card-shell ${featured ? 'p-3 pb-5 gap-2' : ''}`}>
        <div className="fut-card-fx" aria-hidden="true" />

        {/* Floating top-right controls (count & XI toggle) */}
        <div className="flex items-center justify-between gap-1 text-[9px] font-bold tracking-wider uppercase text-slate-300/90">
          <span className="truncate">{player.isIcon ? 'ICON' : player.rarity}</span>
          <div className="flex items-center gap-1 shrink-0">
            {count && count > 1 && (
              <span className="font-mono-num text-amber-300">×{count}</span>
            )}
            {onToggleLineup && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLineup(player.name);
                }}
                aria-label={inLineup ? 'Remove from Starting 11' : 'Add to Starting 11'}
                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${
                  inLineup
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900/80 text-slate-200 border border-white/20 hover:border-emerald-400'
                }`}
              >
                {inLineup ? '✓' : '+'}
              </button>
            )}
          </div>
        </div>

        {/* Asymmetric Telemetry Rail + Hero Portrait */}
        <div className="fut-card-hero">
          <div className="fut-telemetry-rail">
            <div className={`fut-ovr ${featured ? 'text-[1.75rem]' : ''}`}>{player.rating}</div>
            <div className={`fut-pos ${featured ? 'text-[11px]' : ''}`}>
              {shortPosition(player.position)}
            </div>
            <div className="fut-rail-divider" />
            <img
              src={player.flagUrl}
              alt={player.country}
              title={player.country}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = FLAG_FALLBACK_SVG;
              }}
              className="w-5 h-3.5 rounded-[2px] object-cover border border-white/20 shadow-sm"
            />
            <img
              src={player.clubLogoUrl}
              alt={player.club}
              title={player.club}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = CREST_FALLBACK_SVG;
              }}
              className="w-5 h-5 object-contain drop-shadow"
            />
          </div>

          <div
            className="fut-portrait-wrap"
            style={portraitH ? { height: portraitH } : undefined}
          >
            <img
              src={player.playerImageUrl}
              alt={player.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="fut-portrait-img"
              onError={(e) => {
                e.currentTarget.src = PLAYER_FALLBACK_SVG;
              }}
            />
          </div>
        </div>

        {/* Engraved Metallic Nameplate */}
        <div className="fut-nameplate">
          <div className={`fut-name ${featured ? 'text-lg' : ''}`} title={player.name}>
            {player.name}
          </div>
        </div>

        {/* Pro 3-Stat Line */}
        <div className="fut-stat-strip">
          <div className="fut-stat-cell">
            <span className="fut-stat-lbl">{stats.label1}</span>
            <span className="fut-stat-val">{stats.val1}</span>
          </div>
          <div className="fut-stat-cell border-x border-white/10">
            <span className="fut-stat-lbl">{stats.label2}</span>
            <span className="fut-stat-val">{stats.val2}</span>
          </div>
          <div className="fut-stat-cell">
            <span className="fut-stat-lbl">{stats.label3}</span>
            <span className="fut-stat-val">{stats.val3}</span>
          </div>
        </div>

        {/* Footer League & Squad Number */}
        <div className="fut-footer-crest">
          <img
            src={player.leagueLogoUrl}
            alt={player.league}
            title={player.league}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = CREST_FALLBACK_SVG;
            }}
            className="w-3.5 h-3.5 object-contain"
          />
          <span className="truncate">{player.club}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">#{player.jerseyNumber}</span>
        </div>
      </div>
    </div>
  );
};

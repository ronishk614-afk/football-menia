import React from 'react';
import {
  CheckCircle2,
  Coins,
  Flame,
  Gift,
  Package,
  Play,
  Shield,
  Swords,
  Users
} from 'lucide-react';
import type { GameId, HubState, NavTab } from '../types.ts';
import {
  DAILY_CHALLENGE_COINS,
  DAILY_LOGIN_COINS,
  PLAYERS_DATABASE,
  getTodayDateStr
} from '../data/footballData.ts';

interface HomeViewProps {
  hub: HubState;
  isSignedIn: boolean;
  totalAccounts: number;
  onClaimDailyLogin: () => void;
  onClaimChallenge: (key: 'pack' | 'guess' | 'ttt') => void;
  onNavigate: (tab: NavTab) => void;
  onLaunchGame: (gameId: GameId) => void;
  onOpenAuth: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  hub,
  isSignedIn,
  totalAccounts,
  onClaimDailyLogin,
  onClaimChallenge,
  onNavigate,
  onLaunchGame,
  onOpenAuth
}) => {
  const today = getTodayDateStr();
  const dailyClaimed = hub.dailyRewardLastDate === today;
  const dc = hub.dailyChallenges;
  const uniqueOwned = Object.keys(hub.inventory).filter((k) => hub.inventory[k] > 0).length;

  return (
    <div className="space-y-4">
      {/* Compact Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/25 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              {PLAYERS_DATABASE.length} Real Stars & Icons · 1v1 Live Rooms
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              Welcome back, {hub.avatar} {hub.username}
            </h1>
          </div>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[42px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              Sign In / Save Club
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="bg-slate-950/70 border border-white/10 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Starting 11 Power</div>
            <div className="font-display text-xl font-bold text-emerald-400 tabular-nums">
              {hub.stats.bestTeamPower}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-white/10 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Club Cards</div>
            <div className="font-display text-xl font-bold text-white tabular-nums">
              {uniqueOwned} / {PLAYERS_DATABASE.length}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-white/10 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Total Points</div>
            <div className="font-display text-xl font-bold text-amber-300 tabular-nums">
              {hub.stats.totalPoints.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-white/10 rounded-xl p-2.5">
            <div className="text-[11px] text-slate-400">Live Accounts</div>
            <div className="font-display text-xl font-bold text-sky-300 tabular-nums">
              {totalAccounts}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Play className="w-4 h-4" /> All 14 Games
          </button>
          <button
            type="button"
            onClick={() => onLaunchGame('penalty')}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-white/15 flex items-center justify-center gap-1.5"
          >
            <Swords className="w-4 h-4 text-emerald-400" /> Penalties
          </button>
          <button
            type="button"
            onClick={() => onNavigate('packs')}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-white/15 flex items-center justify-center gap-1.5"
          >
            <Package className="w-4 h-4 text-amber-300" /> Open Packs
          </button>
          <button
            type="button"
            onClick={() => onNavigate('friends')}
            className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-white/15 flex items-center justify-center gap-1.5"
          >
            <Users className="w-4 h-4 text-sky-400" /> Friends & Trade
          </button>
        </div>
      </section>

      {/* Daily Bonus & Daily Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Gift className="w-4 h-4" /> Daily Club Reward
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Claim <strong className="text-white">+{DAILY_LOGIN_COINS} Coins</strong> every day.
            </p>
          </div>
          <button
            type="button"
            disabled={dailyClaimed}
            onClick={onClaimDailyLogin}
            className={`min-h-[44px] px-4 rounded-xl font-bold text-xs shrink-0 ${
              dailyClaimed
                ? 'bg-slate-800 text-slate-400 border border-white/10'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            {dailyClaimed ? 'Claimed' : `+${DAILY_LOGIN_COINS} Coins`}
          </button>
        </div>

        <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> Daily Challenges (+{DAILY_CHALLENGE_COINS}c each)
            </span>
          </div>
          <div className="space-y-1.5">
            {(
              [
                { key: 'pack', label: 'Open 1 Player Pack' },
                { key: 'guess', label: 'Complete Guess the Player' },
                { key: 'ttt', label: 'Play Football Tic-Tac-Toe' }
              ] as const
            ).map((item) => {
              const done = dc.tasks[item.key];
              const claimed = dc.claimed[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between bg-slate-950/65 border border-white/10 rounded-xl px-3 py-2"
                >
                  <span className="text-xs text-slate-200 flex items-center gap-1.5">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${done ? 'text-emerald-400' : 'text-slate-600'}`}
                    />
                    {item.label}
                  </span>
                  <button
                    type="button"
                    disabled={!done || claimed}
                    onClick={() => onClaimChallenge(item.key)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold ${
                      claimed
                        ? 'text-slate-500 bg-slate-800'
                        : done
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-500 bg-slate-900'
                    }`}
                  >
                    {claimed ? 'Claimed' : done ? `Claim +${DAILY_CHALLENGE_COINS}` : 'Pending'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Featured Quick Launch */}
      <section className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" /> Quick Modes · Solo & 1v1 with Friends
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="text-xs text-emerald-400 font-semibold hover:text-emerald-300"
          >
            View All 14
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {(
            [
              { id: 'penalty', title: 'Penalty Shootout', desc: 'Shoot & Dive · 1v1' },
              { id: 'jersey-number', title: 'Iconic Jersey #', desc: 'Match Kit Numbers · 1v1' },
              { id: 'more-goals', title: 'Who Has More Goals?', desc: 'Career Totals · 1v1' },
              { id: 'odd-one-out', title: 'Spot the Impostor', desc: '3 vs 1 Link · 1v1' },
              { id: 'eyes', title: 'Guess from the Eyes', desc: '195+ Eye Crops · 1v1' },
              { id: 'tictactoe', title: 'Tic-Tac-Toe', desc: 'Fixed 3×3 Grid · 1v1' }
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onLaunchGame(g.id)}
              className="min-h-[60px] text-left rounded-xl bg-slate-950/75 border border-white/10 hover:border-emerald-400/60 p-3 transition-colors"
            >
              <div className="text-xs font-bold text-white flex items-center justify-between">
                {g.title}
                <Coins className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{g.desc}</div>
            </button>
          ))}
        </div>
      </section>

      {!isSignedIn && (
        <section className="bg-slate-900/75 border border-amber-500/30 rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-xs text-slate-300">
              Playing as Guest. Sign in or create a username & password account to appear on the real leaderboard!
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="min-h-[38px] px-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shrink-0"
          >
            Account
          </button>
        </section>
      )}
    </div>
  );
};

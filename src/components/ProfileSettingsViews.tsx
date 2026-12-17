import React, { useState } from 'react';
import { Award, History, LogOut, RotateCcw, Settings, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import type { HubState } from '../types.ts';
import { ACHIEVEMENTS_CATALOG, AVATAR_OPTIONS } from '../data/footballData.ts';

interface ProfileViewProps {
  hub: HubState;
  isSignedIn: boolean;
  onChangeAvatar: (avatar: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  hub,
  isSignedIn,
  onChangeAvatar,
  onOpenAuth,
  onLogout
}) => {
  const uniquePlayers = Object.keys(hub.inventory).filter((k) => hub.inventory[k] > 0).length;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-emerald-400/40 flex items-center justify-center text-2xl">
              {hub.avatar}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">{hub.username}</h1>
              <p className="text-xs text-slate-400">
                {isSignedIn ? 'Account synced & saved to server' : 'Guest Mode (Local only)'}
              </p>
            </div>
          </div>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10 flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[40px] px-3.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Sign In / Register
            </button>
          )}
        </div>

        <div>
          <div className="text-xs text-slate-400 mb-1.5">Choose Club Emblem</div>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map((av) => (
              <button
                key={av}
                type="button"
                onClick={() => onChangeAvatar(av)}
                className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border ${
                  hub.avatar === av
                    ? 'bg-emerald-500/20 border-emerald-400'
                    : 'bg-slate-950 border-white/10'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Total Points', value: hub.stats.totalPoints.toLocaleString() },
          { label: 'Best Guess', value: hub.stats.bestGuessScore },
          { label: 'TTT Wins', value: hub.stats.tttWins },
          { label: 'Auction Wins', value: hub.stats.auctionWins }
        ].map((s) => (
          <div key={s.label} className="bg-slate-900/85 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">{s.label}</div>
            <div className="font-display text-xl font-bold text-white tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 space-y-2.5">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" /> Achievements
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const current =
              ach.key === 'uniquePlayers'
                ? uniquePlayers
                : (hub.stats[ach.key as keyof typeof hub.stats] as number) || 0;
            const unlocked = current >= ach.target || Boolean(hub.achievements[ach.id]);
            return (
              <div
                key={ach.id}
                className={`rounded-xl p-3 border ${
                  unlocked
                    ? 'bg-emerald-950/35 border-emerald-500/40'
                    : 'bg-slate-950/60 border-white/10 opacity-75'
                }`}
              >
                <div className="text-xs font-bold text-white flex items-center justify-between">
                  <span>
                    {ach.icon} {ach.title}
                  </span>
                  <span className="font-mono-num text-[11px] text-emerald-400">
                    {Math.min(current, ach.target)}/{ach.target}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{ach.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 space-y-2">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <History className="w-4 h-4 text-sky-400" /> Recent Matches
        </h2>
        {hub.matchHistory.length === 0 ? (
          <p className="text-xs text-slate-400">No matches recorded yet.</p>
        ) : (
          <div className="divide-y divide-white/10">
            {hub.matchHistory.slice(0, 12).map((m, idx) => (
              <div key={idx} className="py-2 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white">{m.mode}</span> ·{' '}
                  <span className={m.won ? 'text-emerald-400' : 'text-slate-400'}>{m.result}</span>
                </div>
                <div className="font-mono-num text-amber-300">
                  {m.score} pts · +{m.coins}c
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SettingsViewProps {
  hub: HubState;
  isSignedIn: boolean;
  onToggleMute: () => void;
  onResetClub: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  hub,
  isSignedIn,
  onToggleMute,
  onResetClub,
  onOpenAuth,
  onLogout
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
        <Settings className="w-5 h-5 text-emerald-400" /> Club Settings
      </h1>

      <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-white">Username & Password Account</div>
            <p className="text-xs text-slate-400">
              {isSignedIn
                ? `Signed in as ${hub.username}. Everything saves automatically.`
                : 'Sign in or create an account to save your club and join the global leaderboard.'}
            </p>
          </div>
          {isSignedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[42px] px-4 rounded-xl bg-slate-800 text-white text-xs font-bold border border-white/15"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[42px] px-4 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <div className="text-sm font-bold text-white">Sound Effects</div>
          <p className="text-xs text-slate-400">Synth audio for cards, wins, and buzzers</p>
        </div>
        <button
          type="button"
          onClick={onToggleMute}
          className="min-h-[42px] px-4 rounded-xl bg-slate-800 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5"
        >
          {hub.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          {hub.muted ? 'Muted' : 'Active'}
        </button>
      </div>

      <div className="bg-rose-950/25 border border-rose-500/30 rounded-2xl p-4 space-y-2">
        <div className="text-sm font-bold text-rose-300 flex items-center gap-1.5">
          <RotateCcw className="w-4 h-4" /> Reset Club Progress
        </div>
        <p className="text-xs text-slate-400">
          Restores coins, empty club inventory, and stats back to fresh club defaults.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[42px] px-4 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold"
          >
            Reset My Club
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                onResetClub();
                setConfirmReset(false);
              }}
              className="min-h-[42px] px-4 rounded-xl bg-rose-600 text-white text-xs font-bold"
            >
              Yes, Reset Everything
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[42px] px-4 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

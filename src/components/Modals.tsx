import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import type { Player } from '../types.ts';
import {
  COMPARE_RIVAL_SQUADS,
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  getPlayerByName
} from '../data/footballData.ts';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: { id: string; username: string }, state: unknown, wsToken?: string) => void;
  guestState: unknown;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onSuccess,
  guestState
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError(null);
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setLoading(false);
    }
  }, [open, initialMode]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanUser = username.trim();
    if (cleanUser.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (mode === 'register' && !/^[a-zA-Z0-9 _.@-]{3,32}$/.test(cleanUser)) {
      setError('Username must be 3–32 characters (letters, numbers, spaces, _, ., @, -).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register'
          ? { username: cleanUser, password, guestState }
          : { username: cleanUser, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin',
        body: JSON.stringify(body)
      });

      const rawText = await res.text();
      let data: {
        error?: string;
        user?: { id: string; username: string };
        state?: unknown;
        wsToken?: string;
      } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!res.ok || !data.user) {
        setError(data.error || `Sign in failed (${res.status}). Please try again.`);
        return;
      }
      onSuccess(data.user, data.state, data.wsToken);
      setPassword('');
      setConfirmPassword('');
      onClose();
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Club Account
            </h2>
            <p className="text-xs text-slate-400">
              Save your squad, coins & connect to the live multi-account leaderboard
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-10 h-10 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`min-h-[40px] rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
              mode === 'login' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`min-h-[40px] rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
              mode === 'register'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Create Account
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 px-3 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
            <input
              type="text"
              required
              maxLength={32}
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. StrikerAce99"
              className="w-full min-h-[46px] rounded-xl bg-slate-950 border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full min-h-[46px] rounded-xl bg-slate-950 border border-white/15 pl-3.5 pr-11 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-slate-400 hover:text-white flex items-center justify-center"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full min-h-[46px] rounded-xl bg-slate-950 border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Lock className="w-4 h-4" />
            {loading
              ? 'Please wait...'
              : mode === 'register'
              ? 'Create Account & Save Club'
              : 'Sign In to Club'}
          </button>
        </form>

        <p className="text-[11px] text-slate-400 text-center">
          {mode === 'register'
            ? 'Your current coins, cards & stats will transfer directly into your new saved account.'
            : 'All your coins, Starting 11, match history & leaderboard rank restore automatically.'}
        </p>
      </div>
    </div>
  );
};

interface PlayerDetailModalProps {
  player: Player | null;
  ownedCount: number;
  inLineup: boolean;
  onClose: () => void;
  onToggleLineup?: (name: string) => void;
}

export const PlayerDetailModal: React.FC<PlayerDetailModalProps> = ({
  player,
  ownedCount,
  inLineup,
  onClose,
  onToggleLineup
}) => {
  if (!player) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={player.playerImageUrl}
              alt={player.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = PLAYER_FALLBACK_SVG;
              }}
              className="w-16 h-16 rounded-xl object-cover object-top bg-slate-950 border border-white/15"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-extrabold text-amber-300 tabular-nums">
                  {player.rating}
                </span>
                <span className="font-display text-xl font-bold text-white">{player.name}</span>
              </div>
              <p className="text-xs text-slate-300">
                {player.rarity} · {player.position} · #{player.jerseyNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player modal"
            className="w-9 h-9 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-950/75 border border-white/10 rounded-xl p-2">
            <img
              src={player.flagUrl}
              alt={player.country}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = FLAG_FALLBACK_SVG;
              }}
              className="w-7 h-5 object-cover mx-auto rounded mb-1"
            />
            <div className="text-[11px] font-semibold text-white truncate">{player.country}</div>
          </div>
          <div className="bg-slate-950/75 border border-white/10 rounded-xl p-2">
            <img
              src={player.clubLogoUrl}
              alt={player.club}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = CREST_FALLBACK_SVG;
              }}
              className="w-6 h-6 object-contain mx-auto mb-1"
            />
            <div className="text-[11px] font-semibold text-white truncate">{player.club}</div>
          </div>
          <div className="bg-slate-950/75 border border-white/10 rounded-xl p-2">
            <img
              src={player.leagueLogoUrl}
              alt={player.league}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = CREST_FALLBACK_SVG;
              }}
              className="w-6 h-6 object-contain mx-auto mb-1"
            />
            <div className="text-[11px] font-semibold text-white truncate">{player.league}</div>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{player.info}</p>

        <div className="bg-slate-950/70 border border-white/10 rounded-xl p-3">
          <div className="text-[11px] text-slate-400 font-semibold mb-1">Career Clubs</div>
          <p className="text-xs text-slate-200">{player.clubsPlayed.join(' · ')}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-slate-400">
            Owned in Club: <strong className="text-white tabular-nums">{ownedCount}</strong>
          </span>
          {ownedCount > 0 && onToggleLineup && (
            <button
              type="button"
              onClick={() => onToggleLineup(player.name)}
              className={`min-h-[42px] px-4 rounded-xl font-bold text-xs ${
                inLineup
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-emerald-500 text-slate-950'
              }`}
            >
              {inLineup ? 'Remove from Starting 11' : 'Add to Starting 11'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface CompareModalProps {
  open: boolean;
  lineup: string[];
  onClose: () => void;
}

export const CompareSquadModal: React.FC<CompareModalProps> = ({ open, lineup, onClose }) => {
  const [rivalIdx, setRivalIdx] = useState(0);
  if (!open) return null;

  const rival = COMPARE_RIVAL_SQUADS[rivalIdx];
  const myPlayers = lineup.map((n) => getPlayerByName(n)).filter((p): p is Player => Boolean(p));
  const rivalPlayers = rival.players
    .map((n) => getPlayerByName(n))
    .filter((p): p is Player => Boolean(p));

  const myPower = myPlayers.reduce((s, p) => s + p.rating, 0);
  const rivalPower = rivalPlayers.reduce((s, p) => s + p.rating, 0);
  const diff = myPower - rivalPower;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold text-white">Compare Lineups</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {COMPARE_RIVAL_SQUADS.map((sq, idx) => (
            <button
              key={sq.id}
              type="button"
              onClick={() => setRivalIdx(idx)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap border ${
                idx === rivalIdx
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-slate-950 text-slate-300 border-white/10'
              }`}
            >
              {sq.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-emerald-950/40 border border-emerald-500/35 rounded-xl p-3">
            <div className="text-xs text-slate-300">Your Starting 11 ({myPlayers.length}/11)</div>
            <div className="font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
              {myPower}
            </div>
          </div>
          <div className="bg-rose-950/40 border border-rose-500/35 rounded-xl p-3">
            <div className="text-xs text-slate-300">{rival.name}</div>
            <div className="font-display text-3xl font-extrabold text-rose-400 tabular-nums">
              {rivalPower}
            </div>
          </div>
        </div>

        <div className="text-center text-xs font-semibold text-amber-300">
          {diff > 0
            ? `Your squad leads by +${diff} OVR points!`
            : diff === 0
            ? 'Dead even match-up!'
            : `${rival.name} leads by ${Math.abs(diff)} OVR points — open more packs to upgrade!`}
        </div>
      </div>
    </div>
  );
};

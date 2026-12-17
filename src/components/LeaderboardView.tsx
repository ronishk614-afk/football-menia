import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trophy, UserCheck, UserPlus, Users } from 'lucide-react';
import type { LeaderboardEntry } from '../types.ts';

interface LeaderboardViewProps {
  currentUsername: string;
  isSignedIn: boolean;
  leaderboardTick: number;
  friendIds?: string[];
  onAddFriend?: (userId: string) => void;
  onOpenAuth: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  currentUsername,
  isSignedIn,
  leaderboardTick,
  friendIds = [],
  onAddFriend,
  onOpenAuth
}) => {
  const [tab, setTab] = useState<'overall' | 'auction' | 'guessing' | 'tictactoe'>('overall');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [totalAccounts, setTotalAccounts] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?tab=${tab}`, { credentials: 'same-origin' });
      const data = (await res.json()) as {
        entries?: LeaderboardEntry[];
        totalAccounts?: number;
      };
      setEntries(data.entries || []);
      setTotalAccounts(data.totalAccounts || 0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load, leaderboardTick]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> Global Multi-Account Rankings
          </h1>
          <p className="text-xs text-slate-400">
            Real live leaderboard across{' '}
            <strong className="text-emerald-400 tabular-nums">{totalAccounts}</strong> registered
            club accounts
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="min-h-[40px] px-3 rounded-xl bg-slate-900 border border-white/15 text-xs font-semibold text-emerald-400 flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {!isSignedIn && (
        <div className="bg-amber-950/35 border border-amber-500/35 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-amber-100">
            Create an account or sign in with your Username & Password to sync your score onto this shared leaderboard!
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="min-h-[38px] px-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
          >
            Sign In / Register
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            { id: 'overall', label: 'Overall Pts' },
            { id: 'auction', label: 'Auction Wins' },
            { id: 'guessing', label: 'Guess Best' },
            { id: 'tictactoe', label: 'Tic-Tac-Toe' }
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[42px] rounded-xl text-xs font-bold border transition-colors ${
              tab === t.id
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-900 text-slate-300 border-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-slate-900/85 border border-white/10 rounded-2xl overflow-hidden">
        {loading && entries.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">Loading live leaderboard...</div>
        ) : entries.length === 0 ? (
          <div className="p-6 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-white">No Registered Accounts Yet</p>
            <p className="text-xs text-slate-400">
              Be the first manager to register a Username & Password account and claim #1!
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
            >
              Create Account Now
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {entries.map((entry, idx) => {
              const isMe =
                isSignedIn && entry.username.toLowerCase() === currentUsername.toLowerCase();
              const metric =
                tab === 'auction'
                  ? `${entry.auctionWins} Wins`
                  : tab === 'guessing'
                  ? `${entry.bestGuessScore} pts`
                  : tab === 'tictactoe'
                  ? `${entry.tttWins} Wins`
                  : `${entry.points.toLocaleString()} pts`;

              return (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between gap-2 px-3.5 py-3 ${
                    isMe ? 'bg-emerald-950/40' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg font-display font-bold text-sm flex items-center justify-center shrink-0 tabular-nums ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-950'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                        <span>{entry.avatar}</span>
                        <span className="truncate">{entry.username}</span>
                        {isMe && <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        XI {entry.bestPower} · {entry.gamesPlayed} Games · {entry.winPct}% Win
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {isSignedIn && !isMe && onAddFriend && (
                      friendIds.includes(entry.userId) ? (
                        <span className="text-[11px] font-bold text-emerald-400">Friend</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddFriend(entry.userId)}
                          title="Send Friend Request"
                          className="min-h-[30px] px-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/35 text-sky-300 text-[11px] font-bold flex items-center gap-1"
                        >
                          <UserPlus className="w-3 h-3" /> Add
                        </button>
                      )
                    )}
                    <div className="font-display text-lg font-bold text-amber-300 tabular-nums">
                      {metric}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

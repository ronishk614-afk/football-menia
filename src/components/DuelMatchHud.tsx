import React from 'react';
import { Swords, Trophy } from 'lucide-react';
import type { DuelRoomState } from '../hooks/useSocket.ts';

interface DuelMatchHudProps {
  duelRoom: DuelRoomState;
  clientId: string;
  onRematch: () => void;
  onLeave: () => void;
}

export const DuelMatchHud: React.FC<DuelMatchHudProps> = ({
  duelRoom,
  clientId,
  onRematch,
  onLeave
}) => {
  const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
  const oppSlot: 1 | 2 = mySlot === 1 ? 2 : 1;
  const me = duelRoom.slots[mySlot];
  const opp = duelRoom.slots[oppSlot];
  const myProg = duelRoom.progress[mySlot];
  const oppProg = duelRoom.progress[oppSlot];

  const myWon = duelRoom.finished && duelRoom.winner === mySlot;
  const isDraw = duelRoom.finished && duelRoom.winner === 0;

  return (
    <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-3 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-emerald-400 flex items-center gap-1.5">
          <Swords className="w-3.5 h-3.5" /> 1v1 Live · {duelRoom.code}
        </span>
        <button
          type="button"
          onClick={onLeave}
          className="text-slate-400 hover:text-rose-300 font-semibold"
        >
          Leave Duel
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-slate-950/75 border border-emerald-500/30 rounded-xl px-2.5 py-2">
          <div className="text-[11px] text-slate-400 truncate">
            {me?.avatar || '⚽'} {me?.name || 'You'} (You)
          </div>
          <div className="flex items-baseline justify-between mt-0.5">
            <span className="font-display text-lg font-bold text-emerald-400 tabular-nums">
              {myProg.score} pts
            </span>
            <span className="text-[11px] font-mono-num text-slate-300">
              {myProg.finished ? 'Done' : `${myProg.round}/${myProg.totalRounds}`}
            </span>
          </div>
        </div>

        <div className="bg-slate-950/75 border border-rose-500/30 rounded-xl px-2.5 py-2">
          <div className="text-[11px] text-slate-400 truncate">
            {opp?.avatar || '⚡'} {opp?.name || 'Friend'}
          </div>
          <div className="flex items-baseline justify-between mt-0.5">
            <span className="font-display text-lg font-bold text-rose-400 tabular-nums">
              {oppProg.score} pts
            </span>
            <span className="text-[11px] font-mono-num text-slate-300">
              {oppProg.finished ? 'Done' : `${oppProg.round}/${oppProg.totalRounds}`}
            </span>
          </div>
        </div>
      </div>

      {myProg.finished && !duelRoom.finished && (
        <div className="text-center text-xs text-amber-300 font-semibold py-1">
          You finished! Waiting for {opp?.name || 'your friend'} to finish their remaining rounds...
        </div>
      )}

      {duelRoom.finished && (
        <div
          className={`rounded-xl p-3 text-center space-y-2 border ${
            myWon
              ? 'bg-emerald-950/50 border-emerald-400/50'
              : isDraw
              ? 'bg-amber-950/40 border-amber-400/40'
              : 'bg-rose-950/45 border-rose-400/40'
          }`}
        >
          <div className="font-display text-xl font-bold text-white flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            {myWon
              ? '1v1 Victory! (+20 Bonus Coins)'
              : isDraw
              ? '1v1 Draw!'
              : `${opp?.name || 'Friend'} Wins This 1v1!`}
          </div>
          <p className="text-xs text-slate-300 tabular-nums">
            Final Score: {myProg.score} pts vs {oppProg.score} pts
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={onRematch}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
            >
              Play Rematch
            </button>
            <button
              type="button"
              onClick={onLeave}
              className="min-h-[40px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-white/15"
            >
              Exit 1v1
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

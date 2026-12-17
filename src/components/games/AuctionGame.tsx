import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Gavel, RefreshCw, Swords, Users, Zap } from 'lucide-react';
import type { AuctionRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId, Player } from '../../types.ts';
import {
  CREST_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  calculateArenaPrize
} from '../../data/footballData.ts';
import { sfx } from '../../utils/sound.ts';

interface AuctionGameProps {
  connected: boolean;
  clientId: string;
  aucRoom: AuctionRoomState | null;
  openRooms: OpenRoomListing[];
  wsError: string | null;
  send: (msg: Record<string, unknown>) => void;
  clearAucRoom: () => void;
  onFinishGame: (
    gameId: GameId,
    score: number,
    meta?: { won?: boolean; auctionResult?: 'win' | 'draw' | 'loss'; isFriendDuel?: boolean; label?: string }
  ) => number;
}

function drawLocalPool(): Player[] {
  const realPhotoStars = PLAYERS_DATABASE.filter(
    (p) => p.rating >= 85 && p.playerImageUrl.startsWith('https://')
  );
  const stars = [...(realPhotoStars.length >= 5 ? realPhotoStars : PLAYERS_DATABASE.filter((p) => p.rating >= 85))];
  for (let i = stars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [stars[i], stars[j]] = [stars[j], stars[i]];
  }
  return stars.slice(0, 5);
}

export const AuctionGame: React.FC<AuctionGameProps> = ({
  connected,
  clientId,
  aucRoom,
  openRooms,
  wsError,
  send,
  clearAucRoom,
  onFinishGame
}) => {
  const [mode, setMode] = useState<'ai' | '2p' | '1v1'>('ai');
  const [pool, setPool] = useState<Player[]>(() => drawLocalPool());
  const [roundIdx, setRoundIdx] = useState(0);
  const [budgets, setBudgets] = useState<{ 1: number; 2: number }>({ 1: 50, 2: 50 });
  const [squads, setSquads] = useState<{ 1: Player[]; 2: Player[] }>({ 1: [], 2: [] });
  const [currentBid, setCurrentBid] = useState(0);
  const [highestBidder, setHighestBidder] = useState<1 | 2 | null>(null);
  const [passed, setPassed] = useState<{ 1: boolean; 2: boolean }>({ 1: false, 2: false });
  const [roundDone, setRoundDone] = useState(false);
  const [roundMsg, setRoundMsg] = useState('');
  const [matchDone, setMatchDone] = useState(false);
  const [winner, setWinner] = useState<0 | 1 | 2 | null>(null);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [activeLocalTurn, setActiveLocalTurn] = useState<1 | 2>(1);

  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const recorded1v1Ref = useRef('');

  const isOnline = mode === '1v1' && Boolean(aucRoom);

  useEffect(() => {
    if (aucRoom) {
      setMode('1v1');
    }
  }, [aucRoom?.code]);

  const resetLocal = () => {
    setPool(drawLocalPool());
    setRoundIdx(0);
    setBudgets({ 1: 50, 2: 50 });
    setSquads({ 1: [], 2: [] });
    setCurrentBid(0);
    setHighestBidder(null);
    setPassed({ 1: false, 2: false });
    setRoundDone(false);
    setRoundMsg('');
    setMatchDone(false);
    setWinner(null);
    setCoinsEarned(0);
    setActiveLocalTurn(1);
  };

  const switchMode = (next: 'ai' | '2p' | '1v1') => {
    setMode(next);
    if (next !== '1v1') {
      clearAucRoom();
      resetLocal();
    } else {
      send({ type: 'auc:list_rooms' });
    }
  };

  const settleLocalRound = (
    finalBidder: 1 | 2 | null,
    finalBid: number,
    currBudgets: { 1: number; 2: number },
    currSquads: { 1: Player[]; 2: Player[] }
  ) => {
    const p = pool[roundIdx];
    const nextBudgets = { ...currBudgets };
    const nextSquads: { 1: Player[]; 2: Player[] } = { 1: [...currSquads[1]], 2: [...currSquads[2]] };
    let msg = `Both passed — ${p.name} goes unsold.`;

    if (finalBidder === 1 || finalBidder === 2) {
      nextBudgets[finalBidder] = Math.max(0, nextBudgets[finalBidder] - finalBid);
      nextSquads[finalBidder].push(p);
      const label = finalBidder === 1 ? 'You' : mode === 'ai' ? 'AI Rival' : 'Player 2';
      msg = `${label} signed ${p.name} (${p.rating} OVR) for $${finalBid}M!`;
    }

    setBudgets(nextBudgets);
    setSquads(nextSquads);
    setRoundMsg(msg);
    setRoundDone(true);

    if (roundIdx >= pool.length - 1) {
      const p1 = nextSquads[1].reduce((s, x) => s + x.rating, 0);
      const p2 = nextSquads[2].reduce((s, x) => s + x.rating, 0);
      let w: 0 | 1 | 2 = 0;
      if (p1 > p2) w = 1;
      else if (p2 > p1) w = 2;
      else if (nextBudgets[1] > nextBudgets[2]) w = 1;
      else if (nextBudgets[2] > nextBudgets[1]) w = 2;

      setMatchDone(true);
      setWinner(w);
      const res: 'win' | 'draw' | 'loss' = w === 1 ? 'win' : w === 0 ? 'draw' : 'loss';
      if (w === 1) sfx.win();
      const c = onFinishGame('auction', p1, {
        won: w === 1,
        auctionResult: res,
        label: `Auction (${mode.toUpperCase()})`
      });
      setCoinsEarned(c);
    }
  };

  const handleLocalBid = (slot: 1 | 2, delta: number) => {
    if (roundDone || matchDone) return;
    const nextAmount = currentBid + delta;
    if (nextAmount > budgets[slot]) return;
    sfx.click();

    setCurrentBid(nextAmount);
    setHighestBidder(slot);

    if (mode === '2p') {
      const other: 1 | 2 = slot === 1 ? 2 : 1;
      if (passed[other] || budgets[other] <= nextAmount) {
        settleLocalRound(slot, nextAmount, budgets, squads);
      } else {
        setActiveLocalTurn(other);
      }
      return;
    }

    // Vs AI evaluation
    const player = pool[roundIdx];
    const remainingRounds = Math.max(1, pool.length - roundIdx);
    const fairMax = Math.min(
      budgets[2],
      Math.max(4, Math.floor((budgets[2] / remainingRounds) * (player.rating >= 90 ? 1.55 : 1.15)))
    );

    if (nextAmount < fairMax && nextAmount + 2 <= budgets[2]) {
      const aiBid = nextAmount + (player.rating >= 91 ? 2 : 1);
      window.setTimeout(() => {
        setCurrentBid(aiBid);
        setHighestBidder(2);
        if (budgets[1] <= aiBid) {
          settleLocalRound(2, aiBid, budgets, squads);
        }
      }, 320);
    } else {
      settleLocalRound(slot, nextAmount, budgets, squads);
    }
  };

  const handleLocalPass = (slot: 1 | 2) => {
    if (roundDone || matchDone) return;
    sfx.wrong();
    const nextPassed = { ...passed, [slot]: true };
    setPassed(nextPassed);

    if (mode === 'ai') {
      if (highestBidder === 2) {
        settleLocalRound(2, currentBid, budgets, squads);
      } else {
        // AI takes player for $1M if it can afford
        const bidder = budgets[2] >= 1 ? 2 : null;
        settleLocalRound(bidder, bidder ? Math.max(1, currentBid) : 0, budgets, squads);
      }
      return;
    }

    const other: 1 | 2 = slot === 1 ? 2 : 1;
    if (highestBidder === other || (nextPassed[1] && nextPassed[2])) {
      settleLocalRound(highestBidder, currentBid, budgets, squads);
    } else {
      setActiveLocalTurn(other);
    }
  };

  // Online 1v1 reward handler
  useEffect(() => {
    if (aucRoom && aucRoom.matchFinished) {
      const mySlot: 1 | 2 = aucRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${aucRoom.code}-${aucRoom.roundIndex}-${aucRoom.winner}`;
      if (recorded1v1Ref.current !== key) {
        recorded1v1Ref.current = key;
        const res: 'win' | 'draw' | 'loss' =
          aucRoom.winner === mySlot ? 'win' : aucRoom.winner === 0 ? 'draw' : 'loss';
        const myPwr = aucRoom.squads[mySlot].reduce((s, x) => s + x.rating, 0);
        if (res === 'win') sfx.win();
        const c = onFinishGame('auction', myPwr, {
          won: res === 'win',
          auctionResult: res,
          isFriendDuel: true,
          label: 'Auction 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [aucRoom?.matchFinished, aucRoom?.winner, aucRoom?.code, aucRoom?.roundIndex, clientId, onFinishGame, aucRoom]);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const activePool = isOnline && aucRoom ? aucRoom.pool : pool;
  const activeRoundIdx = isOnline && aucRoom ? aucRoom.roundIndex : roundIdx;
  const activeBudgets = isOnline && aucRoom ? aucRoom.budgets : budgets;
  const activeSquads = isOnline && aucRoom ? aucRoom.squads : squads;
  const activeBid = isOnline && aucRoom ? aucRoom.currentBid : currentBid;
  const activeHigh = isOnline && aucRoom ? aucRoom.highestBidder : highestBidder;
  const activePassed = isOnline && aucRoom ? aucRoom.passed : passed;
  const activeRoundDone = isOnline && aucRoom ? aucRoom.roundFinished : roundDone;
  const activeMsg = isOnline && aucRoom ? aucRoom.roundMessage : roundMsg;
  const activeMatchDone = isOnline && aucRoom ? aucRoom.matchFinished : matchDone;
  const activeWinner = isOnline && aucRoom ? aucRoom.winner : winner;

  const mySlot: 1 | 2 =
    isOnline && aucRoom ? (aucRoom.slots[1]?.clientId === clientId ? 1 : 2) : activeLocalTurn;
  const currentPlayer = activePool[activeRoundIdx];

  const p1Power = activeSquads[1].reduce((s, p) => s + p.rating, 0);
  const p2Power = activeSquads[2].reduce((s, p) => s + p.rating, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-1 rounded-xl border border-white/10">
        {(
          [
            { id: 'ai', label: 'Vs AI' },
            { id: '2p', label: '2P Local' },
            { id: '1v1', label: '1v1 Friends' }
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className={`min-h-[38px] rounded-lg text-xs font-bold ${
              mode === m.id ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === '1v1' && !aucRoom ? (
        <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Gavel className="w-4 h-4 text-amber-400" /> Live 1v1 Auction Room
              </h3>
              <p className="text-xs text-slate-400">
                5 stars · $50M budget · Winner earns 90 Coins + 20 Friend Bonus
              </p>
            </div>
            <span className={`text-[11px] font-bold ${connected ? 'text-emerald-400' : 'text-amber-400'}`}>
              {connected ? 'Live' : 'Connecting...'}
            </span>
          </div>

          {wsError && (
            <div className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl px-3 py-2">
              {wsError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => send({ type: 'auc:create' })}
              className="min-h-[44px] rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Users className="w-4 h-4" /> Create Auction Room
            </button>
            <button
              type="button"
              onClick={() => send({ type: 'auc:quick_match' })}
              className="min-h-[44px] rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Zap className="w-4 h-4" /> Quick Match
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (joinCode.trim()) send({ type: 'auc:join', code: joinCode.trim().toUpperCase() });
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter room code (e.g. AUC-AB12)"
              className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white font-mono-num uppercase"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-slate-800 text-white font-bold text-xs border border-white/15"
            >
              Join
            </button>
          </form>

          <div className="border-t border-white/10 pt-2">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>Open Auction Rooms ({openRooms.length})</span>
              <button
                type="button"
                onClick={() => send({ type: 'auc:list_rooms' })}
                className="text-emerald-400 font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
            </div>
            {openRooms.length === 0 ? (
              <p className="text-xs text-slate-500">No open auction rooms — create one above!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {openRooms.map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    onClick={() => send({ type: 'auc:join', code: r.code })}
                    className="min-h-[40px] px-3 rounded-xl bg-slate-950 border border-white/10 hover:border-emerald-400 flex items-center justify-between text-xs"
                  >
                    <span className="text-white font-semibold">{r.avatar} {r.host}</span>
                    <span className="font-mono-num text-emerald-400 font-bold">{r.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {isOnline && aucRoom && (
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-emerald-400" />
                <span className="font-mono-num font-bold text-amber-300">{aucRoom.code}</span>
                <button
                  type="button"
                  onClick={() => copyCode(aucRoom.code)}
                  className="px-2 py-1 rounded bg-slate-800 text-white flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <button type="button" onClick={clearAucRoom} className="text-rose-300 font-semibold">
                Leave
              </button>
            </div>
          )}

          {isOnline && aucRoom && (!aucRoom.slots[1] || !aucRoom.slots[2]) && (
            <div className="bg-amber-950/40 border border-amber-400/35 rounded-xl p-3 text-center text-xs text-amber-200">
              Waiting for your friend to join room{' '}
              <strong className="font-mono-num text-amber-300">{aucRoom.code}</strong>...
            </div>
          )}

          {/* Budget & Squad Power Bar */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3">
              <div className="text-[11px] text-slate-400 truncate">
                {isOnline && aucRoom ? aucRoom.slots[1]?.name || 'Player 1' : 'You (P1)'}
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="font-display text-xl font-bold text-emerald-400 tabular-nums">
                  ${activeBudgets[1]}M
                </span>
                <span className="text-xs text-slate-300 tabular-nums">OVR {p1Power}</span>
              </div>
            </div>
            <div className="bg-slate-900/90 border border-rose-500/30 rounded-xl p-3">
              <div className="text-[11px] text-slate-400 truncate">
                {isOnline && aucRoom
                  ? aucRoom.slots[2]?.name || 'Waiting...'
                  : mode === 'ai'
                  ? 'AI Rival'
                  : 'Player 2'}
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="font-display text-xl font-bold text-rose-400 tabular-nums">
                  ${activeBudgets[2]}M
                </span>
                <span className="text-xs text-slate-300 tabular-nums">OVR {p2Power}</span>
              </div>
            </div>
          </div>

          {!activeMatchDone && currentPlayer ? (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tabular-nums">
                  Lot {activeRoundIdx + 1} / {activePool.length}
                </span>
                <span className="font-mono-num font-bold text-amber-300">
                  Current Bid: ${activeBid}M{' '}
                  {activeHigh ? `(P${activeHigh})` : ''}
                </span>
              </div>

              <div className="flex items-center gap-2.5 bg-slate-950/75 border border-white/10 rounded-xl p-2.5 sm:p-3">
                <img
                  src={currentPlayer.playerImageUrl}
                  alt={currentPlayer.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = PLAYER_FALLBACK_SVG;
                  }}
                  className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl object-cover object-top border border-white/15 shadow-lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xl sm:text-2xl font-bold text-white truncate">
                    {currentPlayer.name}
                  </div>
                  <div className="text-xs text-slate-300 flex items-center gap-1.5">
                    <img
                      src={currentPlayer.clubLogoUrl}
                      alt={currentPlayer.club}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = CREST_FALLBACK_SVG;
                      }}
                      className="w-4 h-4 object-contain"
                    />
                    {currentPlayer.club} · {currentPlayer.position} ·{' '}
                    <strong className="text-amber-300">{currentPlayer.rating} OVR</strong>
                  </div>
                </div>
              </div>

              {mode === '2p' && !activeRoundDone && (
                <div className="text-center text-xs font-bold text-emerald-300">
                  Active Bidder: Player {activeLocalTurn}
                </div>
              )}

              {activeMsg && (
                <div className="bg-emerald-950/45 border border-emerald-500/35 rounded-xl px-3 py-2 text-center text-xs font-semibold text-emerald-200">
                  {activeMsg}
                </div>
              )}

              {!activeRoundDone ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 5, 10].map((inc) => {
                      const target = activeBid + inc;
                      const disabled =
                        activeBudgets[mySlot] < target ||
                        activePassed[mySlot] ||
                        (isOnline && (!aucRoom?.slots[1] || !aucRoom?.slots[2]));
                      return (
                        <button
                          key={inc}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            isOnline
                              ? send({ type: 'auc:raise', amount: target })
                              : handleLocalBid(mySlot, inc)
                          }
                          className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs tabular-nums"
                        >
                          +${inc}M
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={activePassed[mySlot] || (isOnline && (!aucRoom?.slots[1] || !aucRoom?.slots[2]))}
                    onClick={() => (isOnline ? send({ type: 'auc:pass' }) : handleLocalPass(mySlot))}
                    className="w-full min-h-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-rose-300 font-bold text-xs border border-white/10"
                  >
                    Pass Round
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isOnline) {
                      send({ type: 'auc:next_round' });
                    } else {
                      setRoundIdx((r) => r + 1);
                      setCurrentBid(0);
                      setHighestBidder(null);
                      setPassed({ 1: false, 2: false });
                      setRoundDone(false);
                      setRoundMsg('');
                      setActiveLocalTurn(1);
                    }
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
                >
                  Next Auction Lot
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/95 border border-amber-400/45 rounded-2xl p-5 text-center space-y-3">
              <Gavel className="w-8 h-8 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                {activeWinner === 0
                  ? 'Auction Drawn!'
                  : activeWinner === mySlot
                  ? 'You Won the Auction!'
                  : 'Rival Won the Auction!'}
              </h2>
              <p className="text-xs text-slate-300 tabular-nums">
                Final Squad Power: {p1Power} vs {p2Power} · Earned{' '}
                <strong className="text-amber-300">
                  +
                  {coinsEarned ||
                    calculateArenaPrize('auction', p1Power, {
                      auctionResult: activeWinner === mySlot ? 'win' : activeWinner === 0 ? 'draw' : 'loss'
                    }).coins}{' '}
                  Coins
                </strong>
              </p>
              <button
                type="button"
                onClick={() => (isOnline ? send({ type: 'auc:rematch' }) : resetLocal())}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm"
              >
                New Auction
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

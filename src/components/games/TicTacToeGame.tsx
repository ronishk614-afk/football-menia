import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Check, Copy, RefreshCw, Search, Swords, Timer, Users, X, Zap } from 'lucide-react';
import type { OpenRoomListing, TttRoomState } from '../../hooks/useSocket.ts';
import type { GameId, Player, TttCategory, TttCellEntry } from '../../types.ts';
import {
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  calculateArenaPrize,
  getPlayerByName
} from '../../data/footballData.ts';
import {
  evaluateTttMatchEnd,
  findBestTttAiMove,
  generateValidTttBoard,
  matchesTttCat
} from '../../utils/tictactoeLogic.ts';
import { sfx } from '../../utils/sound.ts';

interface TicTacToeGameProps {
  connected: boolean;
  clientId: string;
  tttRoom: TttRoomState | null;
  openRooms: OpenRoomListing[];
  wsError: string | null;
  send: (msg: Record<string, unknown>) => void;
  clearTttRoom: () => void;
  onFinishGame: (
    gameId: GameId,
    score: number,
    meta?: { won?: boolean; solvedCount?: number; isFriendDuel?: boolean; label?: string }
  ) => number;
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({
  connected,
  clientId,
  tttRoom,
  openRooms,
  wsError,
  send,
  clearTttRoom,
  onFinishGame
}) => {
  const [mode, setMode] = useState<'solo' | 'ai' | '2p' | '1v1'>('ai');
  const [board, setBoard] = useState<{ rows: TttCategory[]; cols: TttCategory[] }>(() =>
    generateValidTttBoard(PLAYERS_DATABASE)
  );
  const [cells, setCells] = useState<(TttCellEntry | null)[]>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<1 | 2>(1);
  const [scores, setScores] = useState<{ 1: number; 2: number }>({ 1: 0, 2: 0 });
  const [usedPlayers, setUsedPlayers] = useState<Set<string>>(() => new Set());
  const [timeLeft, setTimeLeft] = useState(120);
  const [finished, setFinished] = useState(false);
  const [winner, setWinner] = useState<0 | 1 | 2 | null>(null);
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Cell picker modal state
  const [activeCellIdx, setActiveCellIdx] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 1v1 Lobby controls
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const recorded1v1Ref = useRef<string>('');

  const isOnline1v1 = mode === '1v1' && Boolean(tttRoom);

  useEffect(() => {
    if (tttRoom) {
      setMode('1v1');
    }
  }, [tttRoom?.code]);

  const resetLocalMatch = useCallback((nextMode: 'solo' | 'ai' | '2p') => {
    const fresh = generateValidTttBoard(PLAYERS_DATABASE);
    setBoard(fresh);
    setCells(Array(9).fill(null));
    setTurn(1);
    setScores({ 1: 0, 2: 0 });
    setUsedPlayers(new Set());
    setTimeLeft(nextMode === 'solo' ? 150 : 120);
    setFinished(false);
    setWinner(null);
    setWinLine(null);
    setReason(null);
    setCoinsEarned(0);
    setStatusMsg(null);
    setActiveCellIdx(null);
    setSearchQuery('');
  }, []);

  const switchMode = (nextMode: 'solo' | 'ai' | '2p' | '1v1') => {
    setMode(nextMode);
    if (nextMode !== '1v1') {
      clearTttRoom();
      resetLocalMatch(nextMode);
    } else {
      send({ type: 'ttt:list_rooms' });
    }
  };

  // Finish handler for local modes
  const finalizeLocal = useCallback(
    (
      nextCells: (TttCellEntry | null)[],
      nextScores: { 1: number; 2: number },
      timedOut: boolean
    ) => {
      if (mode === '1v1') return false;
      const evalRes = evaluateTttMatchEnd(nextCells, nextScores, mode, timedOut);
      if (!evalRes.finished) return false;

      setFinished(true);
      setWinner(evalRes.winner);
      setWinLine(evalRes.winLine);
      setReason(evalRes.reason);

      const solvedCount = nextCells.filter(Boolean).length;
      const p1Won = evalRes.winner === 1;
      if (p1Won) sfx.win();
      const coins = onFinishGame('tictactoe', nextScores[1], {
        won: p1Won,
        solvedCount,
        label: `Tic-Tac-Toe (${mode.toUpperCase()})`
      });
      setCoinsEarned(coins);
      return true;
    },
    [mode, onFinishGame]
  );

  // Countdown timer for local modes
  useEffect(() => {
    if (mode === '1v1' || finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, finished]);

  useEffect(() => {
    if (mode !== '1v1' && timeLeft === 0 && !finished) {
      finalizeLocal(cells, scores, true);
    }
  }, [timeLeft, mode, finished, cells, scores, finalizeLocal]);

  // AI move trigger when turn === 2 in AI mode
  useEffect(() => {
    if (mode !== 'ai' || turn !== 2 || finished) return;
    const t = window.setTimeout(() => {
      const move = findBestTttAiMove(cells, board.rows, board.cols, usedPlayers, PLAYERS_DATABASE);
      if (!move) {
        finalizeLocal(cells, scores, true);
        return;
      }
      const nextCells = [...cells];
      nextCells[move.cellIdx] = { owner: 2, playerName: move.player.name };
      const nextUsed = new Set(usedPlayers);
      nextUsed.add(move.player.name.toLowerCase());
      const pts = move.player.rating + (move.player.isIcon ? 25 : 0);
      const nextScores = { ...scores, 2: scores[2] + pts };

      setCells(nextCells);
      setUsedPlayers(nextUsed);
      setScores(nextScores);
      setStatusMsg(`AI placed ${move.player.name}!`);
      sfx.click();

      const ended = finalizeLocal(nextCells, nextScores, false);
      if (!ended) {
        setTurn(1);
      }
    }, 600);
    return () => window.clearTimeout(t);
  }, [mode, turn, finished, cells, board, usedPlayers, scores, finalizeLocal]);

  // Record 1v1 online match result once
  useEffect(() => {
    if (tttRoom && tttRoom.finished) {
      const mySlot: 1 | 2 = tttRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${tttRoom.code}-${tttRoom.moveLog.length}-${tttRoom.winner}`;
      if (recorded1v1Ref.current !== key) {
        recorded1v1Ref.current = key;
        const won = tttRoom.winner === mySlot;
        if (won) sfx.win();
        const c = onFinishGame('tictactoe', tttRoom.scores[mySlot], {
          won,
          solvedCount: tttRoom.cells.filter(Boolean).length,
          isFriendDuel: true,
          label: 'Tic-Tac-Toe 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [tttRoom?.finished, tttRoom?.winner, tttRoom?.code, tttRoom?.moveLog.length, clientId, onFinishGame, tttRoom]);

  // Unified display values (Local vs Online 1v1)
  const activeRows = isOnline1v1 && tttRoom ? tttRoom.rows : board.rows;
  const activeCols = isOnline1v1 && tttRoom ? tttRoom.cols : board.cols;
  const activeCells = isOnline1v1 && tttRoom ? tttRoom.cells : cells;
  const activeTurn = isOnline1v1 && tttRoom ? tttRoom.turn : turn;
  const activeScores = isOnline1v1 && tttRoom ? tttRoom.scores : scores;
  const activeFinished = isOnline1v1 && tttRoom ? tttRoom.finished : finished;
  const activeWinner = isOnline1v1 && tttRoom ? tttRoom.winner : winner;
  const activeWinLine = isOnline1v1 && tttRoom ? tttRoom.winLine : winLine;
  const activeUsed = useMemo(() => {
    if (isOnline1v1 && tttRoom) return new Set(tttRoom.usedPlayers);
    return usedPlayers;
  }, [isOnline1v1, tttRoom, usedPlayers]);

  const mySlot: 1 | 2 =
    isOnline1v1 && tttRoom ? (tttRoom.slots[1]?.clientId === clientId ? 1 : 2) : 1;

  const pickerResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const available = PLAYERS_DATABASE.filter((p) => !activeUsed.has(p.name.toLowerCase())).sort(
      (a, b) => b.rating - a.rating
    );
    if (!q) return available.slice(0, 24);
    const prefix: Player[] = [];
    const word: Player[] = [];
    const sub: Player[] = [];
    for (const p of available) {
      const lower = p.name.toLowerCase();
      if (lower.startsWith(q)) prefix.push(p);
      else if (lower.split(' ').some((w) => w.startsWith(q))) word.push(p);
      else if (lower.includes(q) || p.club.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)) {
        sub.push(p);
      }
    }
    return [...prefix, ...word, ...sub].slice(0, 24);
  }, [searchQuery, activeUsed]);

  const handlePickPlayer = (player: Player) => {
    if (activeCellIdx === null || activeFinished) return;

    if (isOnline1v1) {
      send({ type: 'ttt:move', cellIdx: activeCellIdx, playerName: player.name });
      setActiveCellIdx(null);
      setSearchQuery('');
      return;
    }

    const r = Math.floor(activeCellIdx / 3);
    const c = activeCellIdx % 3;
    const rowCat = board.rows[r];
    const colCat = board.cols[c];

    if (usedPlayers.has(player.name.toLowerCase())) {
      sfx.wrong();
      setStatusMsg(`${player.name} was already placed on this grid!`);
      return;
    }

    if (!matchesTttCat(player, rowCat) || !matchesTttCat(player, colCat)) {
      sfx.wrong();
      setActiveCellIdx(null);
      setSearchQuery('');
      const clubsSummary = player.clubsPlayed.join(', ');
      if (mode === 'solo') {
        setStatusMsg(
          `${player.name} (${player.country} · ${clubsSummary}) does not match ${rowCat.value} × ${colCat.value}. Try again!`
        );
      } else {
        setStatusMsg(
          `Miss! ${player.name} (${player.country} · ${clubsSummary}) does not match ${rowCat.value} × ${colCat.value}. Turn passes!`
        );
        setTurn(turn === 1 ? 2 : 1);
      }
      return;
    }

    sfx.correct();
    const owner: 1 | 2 = mode === '2p' ? turn : 1;
    const nextCells = [...cells];
    nextCells[activeCellIdx] = { owner, playerName: player.name };
    const nextUsed = new Set(usedPlayers);
    nextUsed.add(player.name.toLowerCase());
    const pts = player.rating + (player.isIcon ? 25 : 0);
    const nextScores = { ...scores, [owner]: scores[owner] + pts };

    setCells(nextCells);
    setUsedPlayers(nextUsed);
    setScores(nextScores);
    setStatusMsg(`${player.name} placed (+${pts} pts)!`);
    setActiveCellIdx(null);
    setSearchQuery('');

    const ended = finalizeLocal(nextCells, nextScores, false);
    if (!ended && mode !== 'solo') {
      setTurn(turn === 1 ? 2 : 1);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const p1Name =
    isOnline1v1 && tttRoom
      ? tttRoom.slots[1]?.name || 'Host'
      : 'You';
  const p2Name =
    isOnline1v1 && tttRoom
      ? tttRoom.slots[2]?.name || 'Waiting...'
      : mode === 'ai'
      ? 'CPU Bot'
      : mode === '2p'
      ? 'Player 2'
      : 'Grid';

  const resultHeadline = (() => {
    if (!activeFinished) return '';
    if (mode === 'solo') {
      return activeWinner === 1
        ? 'Perfect 9/9 Solo Grid!'
        : 'Time Up — Grid Incomplete!';
    }
    if (activeWinner === 0) return 'Match Drawn!';
    if (isOnline1v1) {
      return activeWinner === mySlot ? 'You Won the 1v1 Grid!' : `${activeWinner === 1 ? p1Name : p2Name} Wins!`;
    }
    if (activeWinner === 1) return 'You Win!';
    return `${p2Name} Wins!`;
  })();

  return (
    <div className="space-y-3">
      {/* Mode Switcher */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-900 p-1 rounded-xl border border-white/10">
        {(
          [
            { id: 'ai', label: 'Vs AI' },
            { id: 'solo', label: 'Solo 9/9' },
            { id: '2p', label: '2P Local' },
            { id: '1v1', label: '1v1 Friends' }
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
              mode === m.id
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* 1v1 Lobby when not yet in a room */}
      {mode === '1v1' && !tttRoom && (
        <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Swords className="w-4 h-4 text-emerald-400" /> Football Tic-Tac-Toe 1v1
              </h3>
              <p className="text-xs text-slate-400">
                Guaranteed solvable 9-player board · Winner gets +20 Bonus Coins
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
              onClick={() => send({ type: 'ttt:create' })}
              className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Users className="w-4 h-4" /> Create Friend Room
            </button>
            <button
              type="button"
              onClick={() => send({ type: 'ttt:quick_match' })}
              className="min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Zap className="w-4 h-4" /> Quick Match
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (joinCode.trim()) send({ type: 'ttt:join', code: joinCode.trim().toUpperCase() });
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter room code (e.g. TTT-AB12)"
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
              <span>Open Grid Rooms ({openRooms.length})</span>
              <button
                type="button"
                onClick={() => send({ type: 'ttt:list_rooms' })}
                className="text-emerald-400 font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
            </div>
            {openRooms.length === 0 ? (
              <p className="text-xs text-slate-500">No open rooms yet — create one to invite a friend!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {openRooms.map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    onClick={() => send({ type: 'ttt:join', code: r.code })}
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
      )}

      {/* Room Wait / Scoreboard Bar */}
      {(mode !== '1v1' || tttRoom) && (
        <>
          {isOnline1v1 && tttRoom && (
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-emerald-400">Room:</span>
                <span className="font-mono-num font-bold text-amber-300">{tttRoom.code}</span>
                <button
                  type="button"
                  onClick={() => copyCode(tttRoom.code)}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-200 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <button
                type="button"
                onClick={clearTttRoom}
                className="text-xs text-rose-300 font-semibold"
              >
                Leave Room
              </button>
            </div>
          )}

          {isOnline1v1 && tttRoom && (!tttRoom.slots[1] || !tttRoom.slots[2]) && (
            <div className="bg-amber-950/35 border border-amber-400/35 rounded-xl p-3 text-center text-xs text-amber-200">
              Share code <strong className="font-mono-num text-amber-300">{tttRoom.code}</strong> with your friend to start the live 1v1 match!
            </div>
          )}

          {/* Scoreboard */}
          <div className="grid grid-cols-3 gap-2 items-center bg-slate-900/85 border border-white/10 rounded-xl p-2.5 text-center">
            <div className={`rounded-lg p-1.5 ${activeTurn === 1 && !activeFinished ? 'bg-emerald-500/20 border border-emerald-400/50' : ''}`}>
              <div className="text-[11px] text-slate-400 truncate">{p1Name} (X)</div>
              <div className="font-display text-lg font-bold text-emerald-400 tabular-nums">
                {activeScores[1]}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              {mode !== '1v1' ? (
                <div className="font-mono-num text-sm font-bold text-amber-300 flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5" /> {timeLeft}s
                </div>
              ) : (
                <div className="text-xs font-bold text-amber-300">
                  {activeFinished ? 'Final' : activeTurn === mySlot ? 'Your Turn' : 'Friend Turn'}
                </div>
              )}
              {mode === 'ai' && activeTurn === 2 && !activeFinished && (
                <span className="text-[10px] text-rose-300 flex items-center gap-1">
                  <Bot className="w-3 h-3" /> Thinking...
                </span>
              )}
            </div>

            {mode !== 'solo' ? (
              <div className={`rounded-lg p-1.5 ${activeTurn === 2 && !activeFinished ? 'bg-rose-500/20 border border-rose-400/50' : ''}`}>
                <div className="text-[11px] text-slate-400 truncate">{p2Name} (O)</div>
                <div className="font-display text-lg font-bold text-rose-400 tabular-nums">
                  {activeScores[2]}
                </div>
              </div>
            ) : (
              <div className="rounded-lg p-1.5">
                <div className="text-[11px] text-slate-400">Solved</div>
                <div className="font-display text-lg font-bold text-white tabular-nums">
                  {activeCells.filter(Boolean).length}/9
                </div>
              </div>
            )}
          </div>

          {(statusMsg || wsError) && (
            <div className="text-center text-xs font-semibold text-amber-200 bg-slate-900/90 border border-white/10 rounded-xl px-3 py-2">
              {wsError || statusMsg}
            </div>
          )}

          {/* 4x4 Grid Shell (Corner + 3 Cols + 3 Rows) */}
          <div className="ttt-grid-shell">
            <div className="ttt-header-cell bg-slate-950/90">
              <span className="font-display text-xs font-bold text-emerald-400">3×3 GRID</span>
              {mode !== '1v1' && (
                <button
                  type="button"
                  onClick={() => resetLocalMatch(mode)}
                  className="text-[10px] text-slate-400 hover:text-white underline"
                >
                  New Grid
                </button>
              )}
            </div>

            {activeCols.map((col, cIdx) => (
              <div key={`col-${cIdx}`} className="ttt-header-cell">
                <img
                  src={col.img}
                  alt={col.value}
                  onError={(e) => {
                    e.currentTarget.src = CREST_FALLBACK_SVG;
                  }}
                  className={`${col.isFlag ? 'w-6 h-4 sm:w-7 sm:h-5 rounded object-cover' : 'w-5 h-5 sm:w-6 sm:h-6 object-contain'}`}
                />
                <span className="text-[9px] sm:text-[10px] font-bold text-slate-200 leading-tight line-clamp-2">
                  {col.value}
                </span>
              </div>
            ))}

            {activeRows.map((row, rIdx) => (
              <React.Fragment key={`row-${rIdx}`}>
                <div className="ttt-header-cell">
                  <img
                    src={row.img}
                    alt={row.value}
                    onError={(e) => {
                      e.currentTarget.src = CREST_FALLBACK_SVG;
                    }}
                    className={`${row.isFlag ? 'w-6 h-4 sm:w-7 sm:h-5 rounded object-cover' : 'w-5 h-5 sm:w-6 sm:h-6 object-contain'}`}
                  />
                  <span className="text-[9px] sm:text-[10px] font-bold text-slate-200 leading-tight line-clamp-2">
                    {row.value}
                  </span>
                </div>

                {[0, 1, 2].map((cIdx) => {
                  const idx = rIdx * 3 + cIdx;
                  const entry = activeCells[idx];
                  const player = entry ? getPlayerByName(entry.playerName) : undefined;
                  const isWin = activeWinLine?.includes(idx);
                  const canClick =
                    !entry &&
                    !activeFinished &&
                    (mode !== 'ai' || activeTurn === 1) &&
                    (!isOnline1v1 ||
                      (Boolean(tttRoom?.slots[1] && tttRoom?.slots[2]) && activeTurn === mySlot));

                  return (
                    <button
                      key={`cell-${idx}`}
                      type="button"
                      disabled={!canClick}
                      onClick={() => {
                        setActiveCellIdx(idx);
                        setSearchQuery('');
                      }}
                      className={`ttt-cell-btn ${
                        entry
                          ? entry.owner === 1
                            ? 'ttt-cell-p1'
                            : 'ttt-cell-p2'
                          : ''
                      } ${isWin ? 'ttt-cell-win' : ''}`}
                    >
                      {entry && player ? (
                        <>
                          <img
                            src={player.playerImageUrl}
                            alt={player.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = PLAYER_FALLBACK_SVG;
                            }}
                            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover object-top border border-white/30"
                          />
                          <span className="text-[9px] sm:text-[10px] font-bold text-white leading-tight line-clamp-1 mt-0.5">
                            {player.name.split(' ').slice(-1)[0]}
                          </span>
                          <span
                            className={`absolute top-1 right-1 text-[9px] font-extrabold ${
                              entry.owner === 1 ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {entry.owner === 1 ? 'X' : 'O'}
                          </span>
                        </>
                      ) : (
                        <span className="text-lg font-bold text-slate-600">+</span>
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>

          {activeFinished && (
            <div className="bg-slate-900/95 border border-amber-400/45 rounded-2xl p-4 text-center space-y-2.5">
              <h3 className="font-display text-2xl font-bold text-white">{resultHeadline}</h3>
              <p className="text-xs text-slate-300">
                {reason === 'line'
                  ? '3 in a row achieved!'
                  : reason === 'opponent_left'
                  ? 'Opponent disconnected.'
                  : 'Final board score tallied.'}{' '}
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize('tictactoe', activeScores[mySlot], { won: activeWinner === mySlot }).coins} Coins
                </strong>
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    isOnline1v1
                      ? send({ type: 'ttt:rematch' })
                      : resetLocalMatch(mode === '1v1' ? 'ai' : mode)
                  }
                  className="min-h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Player Search Modal for Cell */}
      {activeCellIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveCellIdx(null)}
        >
          <div
            className="w-full sm:max-w-md bg-slate-900 border border-white/15 rounded-t-3xl sm:rounded-2xl p-4 space-y-3 max-h-[82dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {activeRows[Math.floor(activeCellIdx / 3)]?.value} ×{' '}
                  {activeCols[activeCellIdx % 3]?.value}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Search any of {PLAYERS_DATABASE.length} players matching both categories
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCellIdx(null)}
                className="w-9 h-9 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type player name..."
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-950 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="overflow-y-auto divide-y divide-white/10 rounded-xl border border-white/10 bg-slate-950/70">
              {pickerResults.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handlePickPlayer(p)}
                  className="w-full min-h-[46px] px-3 py-2 flex items-center justify-between gap-2 hover:bg-emerald-500/15 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={p.playerImageUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = PLAYER_FALLBACK_SVG;
                      }}
                      className="w-9 h-10 rounded-lg object-cover object-top shrink-0 border border-white/15 bg-slate-900"
                    />
                    <img
                      src={p.flagUrl}
                      alt={p.country}
                      title={p.country}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = FLAG_FALLBACK_SVG;
                      }}
                      className="w-6 h-4 rounded-sm object-cover shrink-0 border border-white/15"
                    />
                    <img
                      src={p.clubLogoUrl}
                      alt={p.club}
                      title={p.club}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = CREST_FALLBACK_SVG;
                      }}
                      className="w-4 h-4 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {p.club} · {p.country}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                    {p.rating}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

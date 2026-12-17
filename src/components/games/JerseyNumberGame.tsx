import React, { useEffect, useRef, useState } from 'react';
import { Shirt, Sparkles, Swords } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId, Player } from '../../types.ts';
import {
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  calculateArenaPrize,
  generateJerseyNumberRounds,
  getPlayerByName,
  shortPosition
} from '../../data/footballData.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface JerseyNumberGameProps {
  connected: boolean;
  clientId: string;
  duelRoom: DuelRoomState | null;
  openRooms: OpenRoomListing[];
  wsError: string | null;
  send: (msg: Record<string, unknown>) => void;
  clearDuelRoom: () => void;
  onFinishGame: (
    gameId: GameId,
    score: number,
    meta?: { won?: boolean; isFriendDuel?: boolean; label?: string }
  ) => number;
}

interface ResolvedRound {
  player: Player;
  answer: number;
  choices: number[];
}

const COUNT_OPTIONS = [10, 20, 30] as const;

const KIT_PALETTES = [
  { fill: '#059669', trim: '#a7f3d0' },
  { fill: '#2563eb', trim: '#bfdbfe' },
  { fill: '#e11d48', trim: '#fecdd3' },
  { fill: '#d97706', trim: '#fde68a' }
];

function buildSoloQuestions(count = 10): ResolvedRound[] {
  return generateJerseyNumberRounds(count)
    .map((r) => {
      const p = getPlayerByName(r.playerName);
      return p ? { player: p, answer: r.answer, choices: r.choices } : null;
    })
    .filter((x): x is ResolvedRound => Boolean(x));
}

export const JerseyNumberGame: React.FC<JerseyNumberGameProps> = ({
  connected,
  clientId,
  duelRoom,
  openRooms,
  wsError,
  send,
  clearDuelRoom,
  onFinishGame
}) => {
  const title = 'Iconic Jersey Number';
  const [mode, setMode] = useState<'solo' | '1v1'>('solo');
  const [roundCount, setRoundCount] = useState<number>(10);
  const [questions, setQuestions] = useState<ResolvedRound[]>(() => buildSoloQuestions(10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === 'jersey-number' && duelRoom.started);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'jersey-number') {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== 'jersey-number' || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}-jersey-number`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = (
      duelRoom.questions as { playerName: string; answer: number; choices: number[] }[]
    )
      .map((q) => {
        const p = getPlayerByName(q.playerName);
        return p ? { player: p, answer: q.answer, choices: q.choices } : null;
      })
      .filter((x): x is ResolvedRound => Boolean(x));

    if (qs.length > 0) {
      setMode('1v1');
      setQuestions(qs);
      setRoundIdx(0);
      setScore(0);
      setStreak(0);
      setSelectedChoice(null);
      setRevealed(false);
      setFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'jersey-number' && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.winner}-${duelRoom.progress[mySlot].score}`;
      if (recordedDuelRef.current !== key) {
        recordedDuelRef.current = key;
        const c = onFinishGame('jersey-number', duelRoom.progress[mySlot].score, {
          won: duelRoom.winner === mySlot,
          isFriendDuel: true,
          label: `${title} 1v1`
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, onFinishGame, duelRoom]);

  const currentQ = questions[roundIdx];

  const handleSelect = (choice: number) => {
    if (!currentQ || revealed || finished) return;
    const ok = choice === currentQ.answer;
    const nextStreak = ok ? streak + 1 : 0;
    const pts = ok ? 180 + nextStreak * 25 : 0;
    const nextScore = score + pts;

    if (ok) {
      sfx.correct();
      setFeedback({ ok: true, text: `Correct! ${currentQ.player.name} wears #${currentQ.answer} (+${pts} pts)` });
    } else {
      sfx.wrong();
      setFeedback({ ok: false, text: `Not quite — ${currentQ.player.name} wears #${currentQ.answer}!` });
    }

    setSelectedChoice(choice);
    setScore(nextScore);
    setStreak(nextStreak);
    setRevealed(true);

    if (inActiveDuel) {
      send({
        type: 'duel:progress',
        round: roundIdx + 1,
        score: nextScore,
        streak: nextStreak,
        finished: roundIdx + 1 >= questions.length
      });
    }
  };

  const nextRound = () => {
    if (roundIdx + 1 >= questions.length) {
      setFinished(true);
      if (!inActiveDuel) {
        const c = onFinishGame('jersey-number', score, {
          won: score >= 600,
          label: title
        });
        setCoinsEarned(c);
      }
    } else {
      setRoundIdx((r) => r + 1);
      setSelectedChoice(null);
      setRevealed(false);
      setFeedback(null);
    }
  };

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setQuestions(buildSoloQuestions(count));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setSelectedChoice(null);
    setRevealed(false);
    setFeedback(null);
    setFinished(false);
    setCoinsEarned(0);
  };

  const changeRoundCount = (nextCount: number) => {
    setRoundCount(nextCount);
    if (mode === 'solo' && !inActiveDuel) {
      startNewSolo(nextCount);
    }
  };

  const soloPrize = calculateArenaPrize('jersey-number', score);

  return (
    <div className="space-y-3">
      {!inActiveDuel && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-white/10">
            <span className="text-[10px] font-bold text-slate-400 px-1.5">Rounds</span>
            {COUNT_OPTIONS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => changeRoundCount(cnt)}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold tabular-nums ${
                  roundCount === cnt ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('solo');
                clearDuelRoom();
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold ${
                mode === 'solo' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
              }`}
            >
              Solo
            </button>
            <button
              type="button"
              onClick={() => setMode('1v1')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1 ${
                mode === '1v1' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Swords className="w-3.5 h-3.5" /> 1v1 Friends
            </button>
          </div>
        </div>
      )}

      {mode === '1v1' && !inActiveDuel ? (
        <FriendDuelLobby
          gameId="jersey-number"
          gameTitle={title}
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === 'jersey-number')}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId: 'jersey-number', roundCount })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId: 'jersey-number', code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId: 'jersey-number', roundCount })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId: 'jersey-number' })}
          onLeaveRoom={clearDuelRoom}
        />
      ) : (
        <div className="space-y-3">
          {inActiveDuel && duelRoom && (
            <DuelMatchHud
              duelRoom={duelRoom}
              clientId={clientId}
              onRematch={() => send({ type: 'duel:rematch' })}
              onLeave={() => {
                clearDuelRoom();
                setMode('solo');
                startNewSolo();
              }}
            />
          )}

          {!finished && currentQ ? (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-3 sm:p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tabular-nums">
                  Round {roundIdx + 1} / {questions.length}
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {score} pts · {streak}🔥
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/70 border border-white/10 rounded-2xl p-3.5 sm:p-4">
                <img
                  key={currentQ.player.name}
                  src={currentQ.player.playerImageUrl}
                  alt={currentQ.player.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = PLAYER_FALLBACK_SVG;
                  }}
                  className="w-28 h-32 sm:w-36 sm:h-40 rounded-2xl object-cover object-top bg-slate-900 border border-white/15 shadow-lg shrink-0"
                />
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400 flex items-center justify-center sm:justify-start gap-1.5">
                    <Shirt className="w-3.5 h-3.5" /> Which Iconic Squad Number?
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {currentQ.player.name}
                  </div>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-white/10 rounded-lg px-2 py-1 font-semibold">
                      <img
                        src={currentQ.player.clubLogoUrl}
                        alt={currentQ.player.club}
                        className="w-4 h-4 object-contain"
                        onError={(e) => {
                          e.currentTarget.src = CREST_FALLBACK_SVG;
                        }}
                      />
                      {currentQ.player.club}
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-slate-900 border border-white/10 rounded-lg px-2 py-1 font-semibold">
                      <img
                        src={currentQ.player.flagUrl}
                        alt={currentQ.player.country}
                        className="w-4 h-3 object-cover rounded-xs"
                        onError={(e) => {
                          e.currentTarget.src = FLAG_FALLBACK_SVG;
                        }}
                      />
                      {currentQ.player.country}
                    </span>
                    <span className="inline-flex items-center bg-slate-900 border border-white/10 rounded-lg px-2 py-1 font-bold text-amber-300">
                      {shortPosition(currentQ.player.position)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {currentQ.choices.map((num, idx) => {
                  const isCorrect = num === currentQ.answer;
                  const isChosen = selectedChoice === num;
                  const palette = KIT_PALETTES[idx % KIT_PALETTES.length];
                  let borderCls = 'bg-slate-950/80 border-white/12 hover:border-emerald-400/70';
                  if (revealed) {
                    if (isCorrect) {
                      borderCls = 'bg-emerald-950/75 border-emerald-400 ring-1 ring-emerald-400/40';
                    } else if (isChosen) {
                      borderCls = 'bg-rose-950/75 border-rose-400';
                    } else {
                      borderCls = 'bg-slate-950/50 border-white/5 opacity-55';
                    }
                  }

                  return (
                    <button
                      key={num}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelect(num)}
                      className={`rounded-2xl border p-3 flex flex-col items-center justify-center gap-1 transition-all ${borderCls}`}
                    >
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow">
                          <path
                            d="M18 10 L8 20 L14 29 L19 25 L19 54 L45 54 L45 25 L50 29 L56 20 L46 10 L38 10 C37 14 34 16 32 16 C30 16 27 14 26 10 Z"
                            fill={palette.fill}
                            stroke={palette.trim}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center font-display text-2xl font-black text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)] pt-1">
                          {num}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-300">Kit #{num}</span>
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-semibold text-center ${
                    feedback.ok
                      ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/35'
                      : 'bg-rose-950/60 text-rose-300 border border-rose-500/35'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {revealed && (
                <button
                  type="button"
                  onClick={nextRound}
                  className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
                >
                  {roundIdx + 1 >= questions.length ? 'Finish Match' : 'Next Player →'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-5 text-center space-y-3">
              <div className="text-3xl">{soloPrize.trophyLabel ? '🏆' : '👕'}</div>
              <h3 className="font-display text-2xl font-bold text-white">
                {inActiveDuel ? 'Waiting for Final Duel Results' : `${title} Complete!`}
              </h3>
              <p className="text-sm text-slate-300">
                Final Score:{' '}
                <strong className="text-amber-300 font-mono-num">{score} pts</strong> ·{' '}
                <strong className="text-emerald-400">
                  +{coinsEarned || soloPrize.coins} Coins
                </strong>
              </p>
              {!inActiveDuel && soloPrize.trophyLabel && (
                <div className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> {soloPrize.trophyLabel}
                </div>
              )}
              {!inActiveDuel && (
                <button
                  type="button"
                  onClick={() => startNewSolo(roundCount)}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                >
                  Play Again
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

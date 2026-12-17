import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Swords, Trophy } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId } from '../../types.ts';
import {
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  calculateArenaPrize,
  getPlayerByName
} from '../../data/footballData.ts';
import { generateMoreGoalsRounds, type MoreGoalsQuestion } from '../../data/goalStats.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface MoreGoalsGameProps {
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
    meta?: { won?: boolean; streak?: number; isFriendDuel?: boolean; label?: string }
  ) => number;
}

const ROUND_OPTIONS = [10, 20, 30] as const;

export const MoreGoalsGame: React.FC<MoreGoalsGameProps> = ({
  connected,
  clientId,
  duelRoom,
  openRooms,
  wsError,
  send,
  clearDuelRoom,
  onFinishGame
}) => {
  const [mode, setMode] = useState<'solo' | '1v1'>('solo');
  const [roundCount, setRoundCount] = useState<number>(10);
  const [questions, setQuestions] = useState<MoreGoalsQuestion[]>(() =>
    generateMoreGoalsRounds(10)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pickedSide, setPickedSide] = useState<'left' | 'right' | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === 'more-goals' && duelRoom.started);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'more-goals') {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== 'more-goals' || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = duelRoom.questions as MoreGoalsQuestion[];
    if (Array.isArray(qs) && qs.length > 0) {
      setMode('1v1');
      setQuestions(qs);
      setRoundIdx(0);
      setScore(0);
      setStreak(0);
      setPickedSide(null);
      setFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'more-goals' && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.winner}-${duelRoom.progress[mySlot].score}`;
      if (recordedDuelRef.current !== key) {
        recordedDuelRef.current = key;
        const c = onFinishGame('more-goals', duelRoom.progress[mySlot].score, {
          won: duelRoom.winner === mySlot,
          streak,
          isFriendDuel: true,
          label: 'Who Has More Goals? 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, onFinishGame, streak, duelRoom]);

  const currentQ = questions[roundIdx];
  const leftPlayer = currentQ ? getPlayerByName(currentQ.leftName) : undefined;
  const rightPlayer = currentQ ? getPlayerByName(currentQ.rightName) : undefined;
  const revealed = pickedSide !== null;

  const handleChoose = (side: 'left' | 'right') => {
    if (!currentQ || revealed || finished) return;
    const winnerSide: 'left' | 'right' =
      currentQ.leftGoals > currentQ.rightGoals ? 'left' : 'right';
    const isOk = side === winnerSide;
    const nextStreak = isOk ? streak + 1 : 0;
    const pts = isOk ? 180 + nextStreak * 25 : 0;
    const nextScore = score + pts;

    if (isOk) {
      sfx.correct();
      const topName = winnerSide === 'left' ? currentQ.leftName : currentQ.rightName;
      const topGoals = Math.max(currentQ.leftGoals, currentQ.rightGoals);
      setFeedback({ ok: true, text: `Correct! ${topName} leads with ${topGoals} career goals (+${pts} pts)` });
    } else {
      sfx.wrong();
      const topName = winnerSide === 'left' ? currentQ.leftName : currentQ.rightName;
      const topGoals = Math.max(currentQ.leftGoals, currentQ.rightGoals);
      setFeedback({ ok: false, text: `${topName} has more (${topGoals} career goals)` });
    }

    setPickedSide(side);
    setScore(nextScore);
    setStreak(nextStreak);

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
        const c = onFinishGame('more-goals', score, {
          won: score >= 700,
          streak,
          label: 'Who Has More Goals?'
        });
        setCoinsEarned(c);
      }
    } else {
      setRoundIdx((r) => r + 1);
      setPickedSide(null);
      setFeedback(null);
    }
  };

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setQuestions(generateMoreGoalsRounds(count));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setPickedSide(null);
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

  const renderCard = (side: 'left' | 'right') => {
    if (!currentQ) return null;
    const name = side === 'left' ? currentQ.leftName : currentQ.rightName;
    const goals = side === 'left' ? currentQ.leftGoals : currentQ.rightGoals;
    const note = side === 'left' ? currentQ.leftNote : currentQ.rightNote;
    const player = side === 'left' ? leftPlayer : rightPlayer;
    const winnerSide = currentQ.leftGoals > currentQ.rightGoals ? 'left' : 'right';
    const isWinner = winnerSide === side;
    const isChosen = pickedSide === side;

    let borderCls = 'border-white/15 hover:border-emerald-400/70 bg-slate-950/85';
    if (revealed) {
      if (isWinner) borderCls = 'border-emerald-400 bg-emerald-950/45';
      else if (isChosen) borderCls = 'border-rose-500 bg-rose-950/45';
      else borderCls = 'border-white/10 bg-slate-950/60 opacity-75';
    }

    return (
      <button
        type="button"
        disabled={revealed || finished}
        onClick={() => handleChoose(side)}
        className={`rounded-2xl border p-3 sm:p-4 text-center flex flex-col items-center gap-2 transition-all min-h-[220px] justify-between ${borderCls}`}
      >
        <div className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-300">
          <span className="inline-flex items-center gap-1 truncate">
            {player && (
              <img
                src={player.flagUrl}
                alt={player.country}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = FLAG_FALLBACK_SVG;
                }}
                className="w-5 h-3.5 rounded-sm object-cover shrink-0"
              />
            )}
            <span className="truncate">{player?.country || ''}</span>
          </span>
          {player && (
            <img
              src={player.clubLogoUrl}
              alt={player.club}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = CREST_FALLBACK_SVG;
              }}
              className="w-4 h-4 object-contain shrink-0"
            />
          )}
        </div>

        <img
          src={player?.playerImageUrl || PLAYER_FALLBACK_SVG}
          alt={name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.src = PLAYER_FALLBACK_SVG;
          }}
          className="w-28 h-32 sm:w-36 sm:h-40 rounded-2xl object-cover object-top border border-white/20 shadow-lg"
        />

        <div className="space-y-0.5 w-full">
          <div className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
            {name}
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {player ? `${player.club} · ${player.position}` : 'Forward'}
          </div>
        </div>

        {revealed ? (
          <div className="w-full pt-1 border-t border-white/10">
            <div
              className={`font-display text-2xl sm:text-3xl font-black tabular-nums ${
                isWinner ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {goals} Goals
            </div>
            <div className="text-[10px] text-slate-400 line-clamp-1">{note}</div>
          </div>
        ) : (
          <div className="w-full pt-1.5 border-t border-white/10 text-xs font-bold text-emerald-400">
            Pick More Goals
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      {!inActiveDuel && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-white/10">
            <span className="text-[10px] font-bold text-slate-400 px-1.5">Rounds</span>
            {ROUND_OPTIONS.map((cnt) => (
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
          gameId="more-goals"
          gameTitle="Who Has More Goals?"
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === 'more-goals')}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId: 'more-goals', roundCount })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId: 'more-goals', code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId: 'more-goals', roundCount })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId: 'more-goals' })}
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
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-3 sm:p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tabular-nums">
                  Duel {roundIdx + 1} / {questions.length}
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {score} pts · {streak}🔥
                </span>
              </div>

              <div className="text-center">
                <h3 className="font-display text-lg sm:text-xl font-bold text-white flex items-center justify-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Who scored more senior career goals?
                </h3>
                <p className="text-[11px] text-slate-400">
                  Official club + senior international goals combined
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {renderCard('left')}
                {renderCard('right')}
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
                  className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                >
                  {roundIdx + 1 >= questions.length ? 'Finish Match' : 'Next Matchup'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                Who Has More Goals? · {score} pts
              </h2>
              <p className="text-xs text-slate-300">
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize('more-goals', score).coins} Coins
                </strong>
              </p>
              {!inActiveDuel && (
                <button
                  type="button"
                  onClick={() => startNewSolo()}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm"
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

import React, { useEffect, useRef, useState } from 'react';
import { Eye, Sparkles, Swords } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId } from '../../types.ts';
import {
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  calculateArenaPrize,
  getPlayerByName,
  shortPosition
} from '../../data/footballData.ts';
import { generateOddOneOutRounds, type OddOneOutPuzzle } from '../../utils/oddOneOutLogic.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface OddOneOutGameProps {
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

export const OddOneOutGame: React.FC<OddOneOutGameProps> = ({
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
  const [questions, setQuestions] = useState<OddOneOutPuzzle[]>(() =>
    generateOddOneOutRounds(10)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === 'odd-one-out' && duelRoom.started);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'odd-one-out') {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== 'odd-one-out' || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = duelRoom.questions as OddOneOutPuzzle[];
    if (Array.isArray(qs) && qs.length > 0) {
      setMode('1v1');
      setQuestions(qs);
      setRoundIdx(0);
      setScore(0);
      setStreak(0);
      setPickedName(null);
      setFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'odd-one-out' && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.winner}-${duelRoom.progress[mySlot].score}`;
      if (recordedDuelRef.current !== key) {
        recordedDuelRef.current = key;
        const c = onFinishGame('odd-one-out', duelRoom.progress[mySlot].score, {
          won: duelRoom.winner === mySlot,
          streak,
          isFriendDuel: true,
          label: 'Spot the Impostor 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, onFinishGame, streak, duelRoom]);

  const currentQ = questions[roundIdx];
  const revealed = pickedName !== null;

  const handlePick = (playerName: string) => {
    if (!currentQ || revealed || finished) return;
    const isOk = playerName === currentQ.impostorName;
    const nextStreak = isOk ? streak + 1 : 0;
    const pts = isOk ? 200 + nextStreak * 30 : 0;
    const nextScore = score + pts;

    if (isOk) {
      sfx.correct();
      setFeedback({
        ok: true,
        text: `Impostor spotted! ${currentQ.ruleTitle} — ${currentQ.impostorReason} (+${pts} pts)`
      });
    } else {
      sfx.wrong();
      setFeedback({
        ok: false,
        text: `${currentQ.ruleTitle} — ${currentQ.impostorReason}`
      });
    }

    setPickedName(playerName);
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
        const c = onFinishGame('odd-one-out', score, {
          won: score >= 700,
          streak,
          label: 'Spot the Impostor'
        });
        setCoinsEarned(c);
      }
    } else {
      setRoundIdx((r) => r + 1);
      setPickedName(null);
      setFeedback(null);
    }
  };

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setQuestions(generateOddOneOutRounds(count));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setPickedName(null);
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
          gameId="odd-one-out"
          gameTitle="Spot the Impostor"
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === 'odd-one-out')}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId: 'odd-one-out', roundCount })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId: 'odd-one-out', code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId: 'odd-one-out', roundCount })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId: 'odd-one-out' })}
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
                  Puzzle {roundIdx + 1} / {questions.length}
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {score} pts · {streak}🔥
                </span>
              </div>

              <div className="text-center">
                <h3 className="font-display text-lg sm:text-xl font-bold text-white flex items-center justify-center gap-1.5">
                  <Eye className="w-4 h-4 text-emerald-400" />
                  3 share a football link — tap the 1 impostor
                </h3>
                <p className="text-[11px] text-slate-400">
                  Think clubs played, nation, league, Icon status, or role
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {currentQ.playerNames.map((pName) => {
                  const p = getPlayerByName(pName);
                  const isImpostor = pName === currentQ.impostorName;
                  const isChosen = pickedName === pName;

                  let cardCls = 'border-white/15 hover:border-emerald-400/70 bg-slate-950/85';
                  if (revealed) {
                    if (isImpostor) cardCls = 'border-emerald-400 bg-emerald-950/45';
                    else if (isChosen) cardCls = 'border-rose-500 bg-rose-950/45';
                    else cardCls = 'border-white/10 bg-slate-950/60 opacity-80';
                  }

                  return (
                    <button
                      key={pName}
                      type="button"
                      disabled={revealed || finished}
                      onClick={() => handlePick(pName)}
                      className={`rounded-2xl border p-3 text-center flex flex-col items-center gap-1.5 transition-all min-h-[168px] justify-center ${cardCls}`}
                    >
                      <img
                        src={p?.playerImageUrl || PLAYER_FALLBACK_SVG}
                        alt={pName}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = PLAYER_FALLBACK_SVG;
                        }}
                        className="w-24 h-28 sm:w-32 sm:h-36 rounded-2xl object-cover object-top border border-white/20 shadow-md"
                      />
                      <div className="font-display text-base sm:text-lg font-extrabold text-white leading-tight truncate max-w-full">
                        {pName}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {p ? shortPosition(p.position) : 'PLR'} · {p?.rating || 85} OVR
                      </div>

                      {revealed && p && (
                        <div className="pt-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-200">
                          <img
                            src={p.flagUrl}
                            alt={p.country}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = FLAG_FALLBACK_SVG;
                            }}
                            className="w-4 h-3 rounded-sm object-cover"
                          />
                          <img
                            src={p.clubLogoUrl}
                            alt={p.club}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = CREST_FALLBACK_SVG;
                            }}
                            className="w-3.5 h-3.5 object-contain"
                          />
                          <span className="truncate">{isImpostor ? 'IMPOSTOR' : p.club}</span>
                        </div>
                      )}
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
                  className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                >
                  {roundIdx + 1 >= questions.length ? 'Finish Match' : 'Next Puzzle'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                Spot the Impostor · {score} pts
              </h2>
              <p className="text-xs text-slate-300">
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize('odd-one-out', score).coins} Coins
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

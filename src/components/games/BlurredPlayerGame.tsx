import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, SkipForward, Sparkles, Swords } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId, Player } from '../../types.ts';
import {
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  calculateArenaPrize,
  getPlayerByName,
  matchesTriviaAnswer,
  normalizeText,
  shortPosition
} from '../../data/footballData.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface BlurredPlayerGameProps {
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

const GUESS_COUNT_OPTIONS = [10, 20, 30, 40, 50] as const;

function pickBlurredRounds(count = 10): Player[] {
  const realStars = PLAYERS_DATABASE.filter(
    (p) => p.rating >= 83 && p.playerImageUrl.startsWith('https://')
  );
  const pool = [...(realStars.length >= count ? realStars : PLAYERS_DATABASE)];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export const BlurredPlayerGame: React.FC<BlurredPlayerGameProps> = ({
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
  const [questions, setQuestions] = useState<Player[]>(() => pickBlurredRounds(10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [blurStep, setBlurStep] = useState(1); // 1 = max blur .. 4 = light blur
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [guess, setGuess] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(
    duelRoom && duelRoom.gameId === 'blurred-player' && duelRoom.started
  );

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'blurred-player') {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== 'blurred-player' || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = (duelRoom.questions as string[])
      .map((n) => getPlayerByName(n))
      .filter((p): p is Player => Boolean(p));
    if (qs.length > 0) {
      setMode('1v1');
      setQuestions(qs);
      setRoundIdx(0);
      setBlurStep(1);
      setScore(0);
      setStreak(0);
      setGuess('');
      setHighlightIdx(-1);
      setRevealed(false);
      setFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'blurred-player' && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.winner}-${duelRoom.progress[mySlot].score}`;
      if (recordedDuelRef.current !== key) {
        recordedDuelRef.current = key;
        const c = onFinishGame('blurred-player', duelRoom.progress[mySlot].score, {
          won: duelRoom.winner === mySlot,
          isFriendDuel: true,
          label: 'Blurred Reveal 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, onFinishGame, duelRoom]);

  const currentPlayer = questions[roundIdx];

  const suggestions = useMemo(() => {
    const q = normalizeText(guess);
    if (!q) return [];
    const prefix: Player[] = [];
    const word: Player[] = [];
    const sub: Player[] = [];
    for (const p of PLAYERS_DATABASE) {
      const norm = normalizeText(p.name);
      const parts = norm.split(' ');
      if (norm.startsWith(q)) prefix.push(p);
      else if (parts.some((w) => w.startsWith(q))) word.push(p);
      else if (norm.includes(q)) sub.push(p);
    }
    return [...prefix, ...word, ...sub].slice(0, 8);
  }, [guess]);

  useEffect(() => {
    setHighlightIdx(-1);
  }, [guess]);

  const highlightName = (name: string, rawQuery: string) => {
    const qNorm = normalizeText(rawQuery);
    const normName = normalizeText(name);
    const idx = normName.indexOf(qNorm);
    if (idx < 0 || !qNorm) return <span>{name}</span>;
    const len = rawQuery.trim().length;
    return (
      <span>
        {name.slice(0, idx)}
        <mark className="bg-emerald-500/30 text-emerald-200 rounded px-0.5">{name.slice(idx, idx + len)}</mark>
        {name.slice(idx + len)}
      </span>
    );
  };

  const pushDuel = (nextRound: number, nextScore: number, nextStreak: number, done: boolean) => {
    if (inActiveDuel) {
      send({
        type: 'duel:progress',
        round: nextRound,
        score: nextScore,
        streak: nextStreak,
        finished: done
      });
    }
  };

  const handleSubmit = (chosenName?: string) => {
    if (!currentPlayer || revealed || finished) return;
    const raw = (chosenName || guess).trim();
    if (!raw) return;

    if (matchesTriviaAnswer(raw, currentPlayer.name)) {
      sfx.correct();
      const basePts = blurStep === 1 ? 400 : blurStep === 2 ? 280 : blurStep === 3 ? 180 : 110;
      const nextStreak = streak + 1;
      const pts = basePts + nextStreak * 35;
      const nextScore = score + pts;
      setScore(nextScore);
      setStreak(nextStreak);
      setRevealed(true);
      setGuess('');
      setHighlightIdx(-1);
      setFeedback({ ok: true, text: `Spot on! ${currentPlayer.name} (+${pts} pts)` });
      pushDuel(roundIdx + 1, nextScore, nextStreak, roundIdx + 1 >= questions.length);
    } else {
      sfx.wrong();
      setStreak(0);
      if (blurStep < 4) {
        const nextBlur = blurStep + 1;
        setBlurStep(nextBlur);
        setFeedback({
          ok: false,
          text:
            nextBlur === 2
              ? 'Miss — Photo sharpened + Position unlocked!'
              : nextBlur === 3
              ? 'Miss — Sharpened further + Country unlocked!'
              : 'Final blur level + League unlocked!'
        });
      } else {
        setRevealed(true);
        setFeedback({ ok: false, text: `Out of sharpens! It was ${currentPlayer.name}.` });
        pushDuel(roundIdx + 1, score, 0, roundIdx + 1 >= questions.length);
      }
      setGuess('');
      setHighlightIdx(-1);
    }
  };

  const handleSkip = () => {
    if (!currentPlayer || revealed || finished) return;
    sfx.wrong();
    setStreak(0);
    setRevealed(true);
    setGuess('');
    setHighlightIdx(-1);
    setFeedback({ ok: false, text: `Skipped — Answer: ${currentPlayer.name}` });
    pushDuel(roundIdx + 1, score, 0, roundIdx + 1 >= questions.length);
  };

  const nextRound = () => {
    if (roundIdx + 1 >= questions.length) {
      setFinished(true);
      if (!inActiveDuel) {
        const c = onFinishGame('blurred-player', score, {
          won: score >= 600,
          streak,
          label: 'Blurred Reveal'
        });
        setCoinsEarned(c);
      }
    } else {
      setRoundIdx((r) => r + 1);
      setBlurStep(1);
      setGuess('');
      setHighlightIdx(-1);
      setRevealed(false);
      setFeedback(null);
    }
  };

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setQuestions(pickBlurredRounds(count));
    setRoundIdx(0);
    setBlurStep(1);
    setScore(0);
    setStreak(0);
    setGuess('');
    setHighlightIdx(-1);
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

  const blurPx = revealed ? 0 : blurStep === 1 ? 22 : blurStep === 2 ? 12 : blurStep === 3 ? 6 : 2.5;

  return (
    <div className="space-y-3">
      {!inActiveDuel && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-white/10">
            <span className="text-[10px] font-bold text-slate-400 px-1.5">Guesses</span>
            {GUESS_COUNT_OPTIONS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => changeRoundCount(cnt)}
                className={`min-h-[34px] px-2 rounded-lg text-xs font-bold tabular-nums ${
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
          gameId="blurred-player"
          gameTitle="Blurred Photo Reveal"
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === 'blurred-player')}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId: 'blurred-player', roundCount })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId: 'blurred-player', code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId: 'blurred-player', roundCount })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId: 'blurred-player' })}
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

          {!finished && currentPlayer ? (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-3 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tabular-nums">
                  Round {roundIdx + 1} / {questions.length}
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {score} pts · {streak}🔥
                </span>
              </div>

              <div className="relative mx-auto w-[240px] sm:w-[280px] h-[285px] sm:h-[330px] rounded-2xl overflow-hidden border border-emerald-400/35 bg-slate-950 shadow-xl">
                <img
                  key={`blur-${roundIdx}-${currentPlayer.name}`}
                  src={currentPlayer.playerImageUrl}
                  alt={revealed ? currentPlayer.name : 'Blurred mystery star'}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = PLAYER_FALLBACK_SVG;
                  }}
                  className="w-full h-full object-cover object-top transition-[filter,transform] duration-200"
                  style={{
                    filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                    transform: blurPx > 0 ? 'scale(1.12)' : 'scale(1)'
                  }}
                />
                {!revealed && (
                  <div className="absolute bottom-2 inset-x-2 flex flex-wrap items-center justify-center gap-1.5">
                    {blurStep >= 2 && (
                      <span className="bg-slate-950/85 border border-white/15 rounded-lg px-2 py-0.5 text-[10px] font-bold text-white">
                        {shortPosition(currentPlayer.position)}
                      </span>
                    )}
                    {blurStep >= 3 && (
                      <span className="bg-slate-950/85 border border-white/15 rounded-lg px-2 py-0.5 text-[10px] font-bold text-white inline-flex items-center gap-1">
                        <img
                          src={currentPlayer.flagUrl}
                          alt={currentPlayer.country}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = FLAG_FALLBACK_SVG;
                          }}
                          className="w-4 h-3 rounded-sm object-cover"
                        />
                        {currentPlayer.country}
                      </span>
                    )}
                    {blurStep >= 4 && (
                      <span className="bg-slate-950/85 border border-white/15 rounded-lg px-2 py-0.5 text-[10px] font-bold text-emerald-300 inline-flex items-center gap-1">
                        <img
                          src={currentPlayer.leagueLogoUrl}
                          alt={currentPlayer.league}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = CREST_FALLBACK_SVG;
                          }}
                          className="w-3.5 h-3.5 object-contain"
                        />
                        {currentPlayer.league}
                      </span>
                    )}
                  </div>
                )}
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

              {!revealed ? (
                <div className="space-y-2 relative">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (highlightIdx >= 0 && suggestions[highlightIdx]) {
                        handleSubmit(suggestions[highlightIdx].name);
                      } else if (guess.trim()) {
                        handleSubmit();
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value)}
                      onKeyDown={(e) => {
                        if (suggestions.length === 0) return;
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setHighlightIdx((i) => (i + 1) % suggestions.length);
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setHighlightIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
                        } else if (e.key === 'Escape') {
                          setHighlightIdx(-1);
                        }
                      }}
                      placeholder="Type player name..."
                      className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                    >
                      Guess
                    </button>
                  </form>

                  {suggestions.length > 0 && (
                    <div className="bg-slate-950 border border-white/15 rounded-xl divide-y divide-white/10 overflow-hidden shadow-2xl">
                      {suggestions.map((s, idx) => (
                        <button
                          key={s.name}
                          type="button"
                          onClick={() => handleSubmit(s.name)}
                          className={`w-full min-h-[42px] px-3 py-1.5 text-left text-xs text-white flex items-center gap-2.5 transition-colors ${
                            idx === highlightIdx ? 'bg-emerald-500/20' : 'hover:bg-emerald-500/15'
                          }`}
                        >
                          <img
                            src={s.flagUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = FLAG_FALLBACK_SVG;
                            }}
                            className="w-6 h-4 rounded-sm object-cover shrink-0 border border-white/15"
                          />
                          <span className="font-semibold truncate">{highlightName(s.name, guess)}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    {blurStep < 4 && (
                      <button
                        type="button"
                        onClick={() => setBlurStep((b) => b + 1)}
                        className="flex-1 min-h-[40px] rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold border border-white/10 flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-300" /> Sharpen Photo ({blurStep}/4)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold border border-white/10 flex items-center gap-1.5"
                    >
                      <SkipForward className="w-3.5 h-3.5" /> Skip
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={nextRound}
                  className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                >
                  {roundIdx + 1 >= questions.length ? 'Finish Match' : 'Next Photo'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                Blurred Reveal · {score} pts
              </h2>
              <p className="text-xs text-slate-300">
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize('blurred-player', score).coins} Coins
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

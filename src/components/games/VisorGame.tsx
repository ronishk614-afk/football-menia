import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SkipForward, Sparkles, Swords } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId, Player } from '../../types.ts';
import {
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  VERIFIED_PLAYER_CROPS,
  VISOR_PLAYERS,
  calculateArenaPrize,
  getPlayerByName,
  matchesTriviaAnswer,
  normalizeText
} from '../../data/footballData.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface VisorGameProps {
  gameId: 'eyes' | 'guess-hair';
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

function getPool(gameId: 'eyes' | 'guess-hair'): Player[] {
  if (gameId === 'guess-hair') {
    return VISOR_PLAYERS.filter((p) => VERIFIED_PLAYER_CROPS[p.name]?.hair !== null);
  }
  return VISOR_PLAYERS;
}

function pickVisorRounds(gameId: 'eyes' | 'guess-hair', count = 10): Player[] {
  const pool = [...getPool(gameId)];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export const VisorGame: React.FC<VisorGameProps> = ({
  gameId,
  connected,
  clientId,
  duelRoom,
  openRooms,
  wsError,
  send,
  clearDuelRoom,
  onFinishGame
}) => {
  const isHair = gameId === 'guess-hair';
  const title = isHair ? 'Guess by Hair' : 'Guess from the Eyes';
  const countOptions = [10, 20, 30, 40, 50] as const;

  const [mode, setMode] = useState<'solo' | '1v1'>('solo');
  const [roundCount, setRoundCount] = useState<number>(10);
  const [questions, setQuestions] = useState<Player[]>(() => pickVisorRounds(gameId, 10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [typedGuess, setTypedGuess] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [transformCss, setTransformCss] = useState<string>('none');
  const [imgLoaded, setImgLoaded] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === gameId && duelRoom.started);
  const currentPlayer = questions[roundIdx];

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === gameId) {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId, gameId]);

  const applyVisorTransform = useCallback(() => {
    const stage = stageRef.current;
    const player = questions[roundIdx];
    if (!stage || !player) return;

    if (revealed) {
      setTransformCss('none');
      return;
    }

    const crop = VERIFIED_PLAYER_CROPS[player.name];
    if (!crop) return;
    const coords = isHair ? crop.hair || crop.eye : crop.eye;
    const [fx, rawFy, rawZoom] = coords;

    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;

    // All VERIFIED_PLAYER_CROPS are calibrated on a 3:4 (object-cover object-top) canvas
    const iw = sw;
    const ih = sw * (4 / 3);

    // Frame both eyes cleanly without clipping, and show a tight hair-only swatch strictly above the eyebrows
    const effectiveZoom = isHair
      ? Math.min(2.5, Math.max(2.05, rawZoom * 1.28))
      : Math.min(2.35, Math.max(1.75, rawZoom * 1.05));

    const scaledW = iw * effectiveZoom;
    const scaledH = ih * effectiveZoom;
    const halfSpan = (sh * 0.5) / scaledH;

    let fy = rawFy;
    if (isHair) {
      const eyeY = crop.eye[1];
      const maxFy = eyeY - 0.052 - halfSpan;
      const minFy = halfSpan + 0.015;
      fy =
        maxFy < minFy
          ? Math.min(maxFy, Math.max(halfSpan + 0.005, (minFy + maxFy) / 2))
          : Math.min(maxFy, Math.max(minFy, rawFy));
    } else {
      fy = Math.min(1 - halfSpan - 0.005, Math.max(halfSpan + 0.005, rawFy));
    }

    let tx = sw * 0.5 - scaledW * fx;
    let ty = sh * 0.5 - scaledH * fy;

    if (scaledW >= sw) {
      tx = Math.min(0, Math.max(sw - scaledW, tx));
    }
    if (scaledH >= sh) {
      ty = Math.min(0, Math.max(sh - scaledH, ty));
    }

    setTransformCss(`translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${effectiveZoom.toFixed(3)})`);
  }, [questions, roundIdx, revealed, isHair]);

  useEffect(() => {
    applyVisorTransform();
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', applyVisorTransform);
      return () => window.removeEventListener('resize', applyVisorTransform);
    }
    const ro = new ResizeObserver(() => applyVisorTransform());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [applyVisorTransform]);

  // Reset if gameId switches between Eyes and Hair
  useEffect(() => {
    setMode('solo');
    setRoundCount(10);
    setQuestions(pickVisorRounds(gameId, 10));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setTypedGuess('');
    setHighlightIdx(-1);
    setRevealed(false);
    setFeedback(null);
    setFinished(false);
    setCoinsEarned(0);
    setImgLoaded(false);
  }, [gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== gameId || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}-${gameId}`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = (duelRoom.questions as string[])
      .map((n) => getPlayerByName(n))
      .filter((p): p is Player => Boolean(p));
    if (qs.length > 0) {
      setMode('1v1');
      setQuestions(qs);
      setRoundIdx(0);
      setScore(0);
      setStreak(0);
      setTypedGuess('');
      setHighlightIdx(-1);
      setRevealed(false);
      setFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
      setImgLoaded(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq, gameId]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === gameId && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.winner}-${duelRoom.progress[mySlot].score}`;
      if (recordedDuelRef.current !== key) {
        recordedDuelRef.current = key;
        const c = onFinishGame(gameId, duelRoom.progress[mySlot].score, {
          won: duelRoom.winner === mySlot,
          isFriendDuel: true,
          label: `${title} 1v1`
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, gameId, onFinishGame, title, duelRoom]);

  // Ranked player autocomplete dropdown activated on the 1st letter pressed
  const suggestions = useMemo(() => {
    const q = normalizeText(typedGuess);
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
  }, [typedGuess]);

  useEffect(() => {
    setHighlightIdx(-1);
  }, [typedGuess]);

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

  const submitAnswer = (answer: string) => {
    if (!currentPlayer || revealed || finished) return;
    const raw = answer.trim();
    if (!raw) return;

    const isOk = matchesTriviaAnswer(raw, currentPlayer.name);
    const nextStreak = isOk ? streak + 1 : 0;
    const pts = isOk ? 240 + nextStreak * 30 : 0;
    const nextScore = score + pts;

    if (isOk) {
      sfx.correct();
      setFeedback({ ok: true, text: `Correct! ${currentPlayer.name} (+${pts} pts)` });
    } else {
      sfx.wrong();
      setFeedback({ ok: false, text: `It was ${currentPlayer.name}!` });
    }

    setScore(nextScore);
    setStreak(nextStreak);
    setRevealed(true);
    setTypedGuess('');
    setHighlightIdx(-1);

    pushDuel(roundIdx + 1, nextScore, nextStreak, roundIdx + 1 >= questions.length);
  };

  const skipRound = () => {
    if (!currentPlayer || revealed || finished) return;
    sfx.wrong();
    setStreak(0);
    setRevealed(true);
    setTypedGuess('');
    setHighlightIdx(-1);
    setFeedback({ ok: false, text: `Skipped — It was ${currentPlayer.name}!` });
    pushDuel(roundIdx + 1, score, 0, roundIdx + 1 >= questions.length);
  };

  const nextRound = () => {
    if (roundIdx + 1 >= questions.length) {
      setFinished(true);
      if (!inActiveDuel) {
        const c = onFinishGame(gameId, score, { won: score >= 600, label: title });
        setCoinsEarned(c);
      }
    } else {
      setImgLoaded(false);
      setRoundIdx((r) => r + 1);
      setRevealed(false);
      setFeedback(null);
      setTypedGuess('');
      setHighlightIdx(-1);
    }
  };

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setImgLoaded(false);
    setQuestions(pickVisorRounds(gameId, count));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setRevealed(false);
    setFeedback(null);
    setTypedGuess('');
    setHighlightIdx(-1);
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
            <span className="text-[10px] font-bold text-slate-400 px-1.5">Guesses</span>
            {countOptions.map((cnt) => (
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
          gameId={gameId}
          gameTitle={title}
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === gameId)}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId, roundCount })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId, code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId, roundCount })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId })}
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

              <div
                ref={stageRef}
                className={`visor-stage ${isHair ? 'visor-stage-hair' : 'visor-stage-eye'} ${
                  revealed ? 'visor-stage-revealed' : ''
                }`}
              >
                <div
                  className={revealed ? 'w-full h-full' : 'visor-canvas'}
                  style={revealed ? undefined : { transform: transformCss }}
                >
                  <img
                    key={`${gameId}-${roundIdx}-${currentPlayer.name}`}
                    ref={imgRef}
                    src={currentPlayer.playerImageUrl}
                    alt={revealed ? currentPlayer.name : 'Player mystery crop'}
                    referrerPolicy="no-referrer"
                    onLoad={() => {
                      applyVisorTransform();
                      setImgLoaded(true);
                    }}
                    onError={(e) => {
                      e.currentTarget.src = PLAYER_FALLBACK_SVG;
                      setImgLoaded(true);
                    }}
                    className={`${
                      revealed ? 'w-full h-full object-contain' : 'visor-eye-img'
                    } transition-opacity duration-150 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                  />
                </div>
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
                        submitAnswer(suggestions[highlightIdx].name);
                      } else if (typedGuess.trim()) {
                        submitAnswer(typedGuess);
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={typedGuess}
                      onChange={(e) => setTypedGuess(e.target.value)}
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
                      placeholder="Type player name (starts on 1st letter)..."
                      className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                    >
                      Guess
                    </button>
                  </form>

                  {/* Autocomplete list opens on first letter pressed: Flag + Player Name */}
                  {suggestions.length > 0 && (
                    <div className="bg-slate-950 border border-white/15 rounded-xl divide-y divide-white/10 overflow-hidden shadow-2xl">
                      {suggestions.map((s, idx) => (
                        <button
                          key={s.name}
                          type="button"
                          onClick={() => submitAnswer(s.name)}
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
                          <span className="font-semibold truncate">{highlightName(s.name, typedGuess)}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={skipRound}
                      className="min-h-[38px] px-3.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold border border-white/10 flex items-center gap-1.5"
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
                  {roundIdx + 1 >= questions.length ? 'Finish Match' : 'Next Round'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                {title} · {score} pts
              </h2>
              <p className="text-xs text-slate-300">
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize(gameId, score).coins} Coins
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

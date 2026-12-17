import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Swords } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId, Player } from '../../types.ts';
import {
  CLUBS,
  COUNTRY_FLAG_CODES,
  CREST_FALLBACK_SVG,
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  calculateArenaPrize,
  getPlayerByName,
  matchesTriviaAnswer
} from '../../data/footballData.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface TriviaGameProps {
  gameId: 'guess-club' | 'guess-country' | 'career-quiz';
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

interface TriviaQuestion {
  player: Player;
  answer: string;
  choices: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const GUESS_COUNT_OPTIONS = [10, 20, 30, 40, 50] as const;

function buildSoloQuestions(
  gameId: 'guess-club' | 'guess-country' | 'career-quiz',
  count = 10
): TriviaQuestion[] {
  const withPhoto = PLAYERS_DATABASE.filter((p) => p.playerImageUrl.startsWith('https://'));

  if (gameId === 'guess-club') {
    const allClubs = Object.keys(CLUBS);
    const pool = shuffle(
      (withPhoto.length >= count ? withPhoto : PLAYERS_DATABASE).filter((p) => p.rating >= 83 && CLUBS[p.club])
    ).slice(0, count);
    return pool.map((p) => ({
      player: p,
      answer: p.club,
      choices: shuffle([p.club, ...shuffle(allClubs.filter((c) => c !== p.club)).slice(0, 3)])
    }));
  }

  if (gameId === 'guess-country') {
    const allCountries = Object.keys(COUNTRY_FLAG_CODES);
    const pool = shuffle(
      (withPhoto.length >= count ? withPhoto : PLAYERS_DATABASE).filter(
        (p) => p.rating >= 83 && COUNTRY_FLAG_CODES[p.country]
      )
    ).slice(0, count);
    return pool.map((p) => ({
      player: p,
      answer: p.country,
      choices: shuffle([
        p.country,
        ...shuffle(allCountries.filter((c) => c !== p.country)).slice(0, 3)
      ])
    }));
  }

  const pool = shuffle(
    (withPhoto.length >= count ? withPhoto : PLAYERS_DATABASE).filter(
      (p) => p.rating >= 84 && p.clubsPlayed && p.clubsPlayed.length >= 2
    )
  ).slice(0, count);
  return pool.map((p) => ({
    player: p,
    answer: p.name,
    choices: shuffle([
      p.name,
      ...shuffle(
        PLAYERS_DATABASE.filter((x) => x.name !== p.name && x.rating >= 84).map((x) => x.name)
      ).slice(0, 3)
    ])
  }));
}

export const TriviaGame: React.FC<TriviaGameProps> = ({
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
  const title =
    gameId === 'guess-club'
      ? 'Guess the Club'
      : gameId === 'guess-country'
      ? 'Guess the Country'
      : 'Player Career Quiz';

  const [mode, setMode] = useState<'solo' | '1v1'>('solo');
  const [inputMode, setInputMode] = useState<'choice' | 'type'>('choice');
  const [roundCount, setRoundCount] = useState<number>(10);
  const [questions, setQuestions] = useState<TriviaQuestion[]>(() => buildSoloQuestions(gameId, 10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [typedGuess, setTypedGuess] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === gameId && duelRoom.started);

  useEffect(() => {
    setMode('solo');
    setRoundCount(10);
    setQuestions(buildSoloQuestions(gameId, 10));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setTypedGuess('');
    setRevealed(false);
    setFeedback(null);
    setFinished(false);
    setCoinsEarned(0);
  }, [gameId]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === gameId) {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId, gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== gameId || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}-${gameId}`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = (
      duelRoom.questions as { playerName: string; answer: string; choices: string[] }[]
    )
      .map((q) => {
        const p = getPlayerByName(q.playerName);
        return p ? { player: p, answer: q.answer, choices: q.choices } : null;
      })
      .filter((x): x is TriviaQuestion => Boolean(x));

    if (qs.length > 0) {
      setMode('1v1');
      setQuestions(qs);
      setRoundIdx(0);
      setScore(0);
      setStreak(0);
      setTypedGuess('');
      setRevealed(false);
      setFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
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

  const currentQ = questions[roundIdx];

  const handleAnswer = (ans: string) => {
    if (!currentQ || revealed || finished) return;
    const ok = matchesTriviaAnswer(ans, currentQ.answer);
    const nextStreak = ok ? streak + 1 : 0;
    const pts = ok ? (inputMode === 'type' ? 240 : 170) + nextStreak * 25 : 0;
    const nextScore = score + pts;

    if (ok) {
      sfx.correct();
      setFeedback({ ok: true, text: `Correct! ${currentQ.answer} (+${pts} pts)` });
    } else {
      sfx.wrong();
      setFeedback({ ok: false, text: `Answer: ${currentQ.answer}` });
    }

    setScore(nextScore);
    setStreak(nextStreak);
    setRevealed(true);
    setTypedGuess('');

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
        const c = onFinishGame(gameId, score, { won: score >= 600, label: title });
        setCoinsEarned(c);
      }
    } else {
      setRoundIdx((r) => r + 1);
      setRevealed(false);
      setFeedback(null);
      setTypedGuess('');
    }
  };

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setQuestions(buildSoloQuestions(gameId, count));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setTypedGuess('');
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setInputMode('choice')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold ${
              inputMode === 'choice' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            4-Choice
          </button>
          <button
            type="button"
            onClick={() => setInputMode('type')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold ${
              inputMode === 'type' ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            Pro Type
          </button>
        </div>

        {!inActiveDuel && (
          <div className="flex flex-wrap items-center gap-2">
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
      </div>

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

          {!finished && currentQ ? (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tabular-nums">
                  Question {roundIdx + 1} / {questions.length}
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {score} pts · {streak}🔥
                </span>
              </div>

              {gameId === 'career-quiz' ? (
                <div className="bg-slate-950/80 border border-white/10 rounded-xl p-4 space-y-2 text-center">
                  <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider">
                    Which star has this club path?
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 py-2">
                    {currentQ.player.clubsPlayed.map((club, idx) => (
                      <React.Fragment key={club}>
                        <div className="flex items-center gap-1.5 bg-slate-900 border border-white/10 px-2.5 py-1.5 rounded-lg">
                          <img
                            src={CLUBS[club] || CREST_FALLBACK_SVG}
                            alt={club}
                            onError={(e) => {
                              e.currentTarget.src = CREST_FALLBACK_SVG;
                            }}
                            className="w-5 h-5 object-contain"
                          />
                          <span className="text-xs font-bold text-white">{club}</span>
                        </div>
                        {idx < currentQ.player.clubsPlayed.length - 1 && (
                          <span className="text-slate-500 font-bold">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="text-xs text-slate-400">
                    Nationality: {currentQ.player.country} · Position: {currentQ.player.position}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/80 border border-white/10 rounded-xl p-4 flex flex-col items-center gap-2 text-center">
                  <img
                    src={currentQ.player.playerImageUrl}
                    alt={currentQ.player.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = PLAYER_FALLBACK_SVG;
                    }}
                    className="w-28 h-32 sm:w-36 sm:h-40 rounded-2xl object-cover object-top border border-white/20 shadow-lg"
                  />
                  <div className="font-display text-xl sm:text-2xl font-bold text-white">
                    {currentQ.player.name}
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    {gameId === 'guess-club' ? (
                      <>
                        <img
                          src={currentQ.player.flagUrl}
                          alt={currentQ.player.country}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = FLAG_FALLBACK_SVG;
                          }}
                          className="w-5 h-3.5 rounded object-cover"
                        />
                        <span>
                          {currentQ.player.country} · {currentQ.player.position}
                        </span>
                      </>
                    ) : (
                      <>
                        <img
                          src={currentQ.player.clubLogoUrl}
                          alt={currentQ.player.club}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = CREST_FALLBACK_SVG;
                          }}
                          className="w-4 h-4 object-contain"
                        />
                        <span>
                          {currentQ.player.club} · {currentQ.player.position}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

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
                inputMode === 'choice' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentQ.choices.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => handleAnswer(ch)}
                        className="min-h-[46px] rounded-xl bg-slate-950/80 hover:bg-emerald-500/20 border border-white/15 hover:border-emerald-400 text-xs font-bold text-white px-3 flex items-center justify-center gap-2"
                      >
                        {gameId === 'guess-club' && (
                          <img
                            src={CLUBS[ch] || CREST_FALLBACK_SVG}
                            alt={ch}
                            onError={(e) => {
                              e.currentTarget.src = CREST_FALLBACK_SVG;
                            }}
                            className="w-4 h-4 object-contain"
                          />
                        )}
                        {gameId === 'guess-country' && COUNTRY_FLAG_CODES[ch] && (
                          <img
                            src={`https://flagcdn.com/w80/${COUNTRY_FLAG_CODES[ch]}.png`}
                            alt={ch}
                            onError={(e) => {
                              e.currentTarget.src = FLAG_FALLBACK_SVG;
                            }}
                            className="w-5 h-3.5 rounded object-cover"
                          />
                        )}
                        <span>{ch}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (typedGuess.trim()) handleAnswer(typedGuess);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={typedGuess}
                      onChange={(e) => setTypedGuess(e.target.value)}
                      placeholder="Type your answer..."
                      className="flex-1 min-h-[46px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white"
                    />
                    <button
                      type="submit"
                      className="min-h-[46px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm"
                    >
                      Submit
                    </button>
                  </form>
                )
              ) : (
                <button
                  type="button"
                  onClick={nextRound}
                  className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                >
                  {roundIdx + 1 >= questions.length ? 'Finish Quiz' : 'Next Question'}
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

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle, Search, SkipForward, Sparkles, Swords, Users } from 'lucide-react';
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
import { PlayerCard } from '../PlayerCard.tsx';

interface GuessPlayerGameProps {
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
  onSelectPlayer: (p: Player) => void;
}

const GUESS_COUNT_OPTIONS = [10, 20, 30, 40, 50] as const;

function pickSoloQuestions(count = 10): Player[] {
  const realPhotoStars = PLAYERS_DATABASE.filter(
    (p) => p.rating >= 83 && p.playerImageUrl.startsWith('https://')
  );
  const pool = [...(realPhotoStars.length >= count ? realPhotoStars : PLAYERS_DATABASE)];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export const GuessPlayerGame: React.FC<GuessPlayerGameProps> = ({
  connected,
  clientId,
  duelRoom,
  openRooms,
  wsError,
  send,
  clearDuelRoom,
  onFinishGame,
  onSelectPlayer
}) => {
  const [subTab, setSubTab] = useState<'play' | 'directory'>('play');
  const [mode, setMode] = useState<'solo' | '1v1'>('solo');
  const [roundCount, setRoundCount] = useState<number>(10);
  const [questions, setQuestions] = useState<Player[]>(() => pickSoloQuestions(10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [clueStep, setClueStep] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [guess, setGuess] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const recordedDuelRef = useRef<string>('');
  const recordedDuelBonusRef = recordedDuelRef;
  const startedMatchKeyRef = useRef<string>('');

  // Directory filters
  const [dirSearch, setDirSearch] = useState('');
  const [dirLeague, setDirLeague] = useState('ALL');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === 'guess-player' && duelRoom.started);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'guess-player') {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== 'guess-player' || !duelRoom.started) {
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
      setClueStep(1);
      setScore(0);
      setStreak(0);
      setGuess('');
      setHighlightIdx(-1);
      setFeedback(null);
      setRevealed(false);
      setFinished(false);
      setCoinsEarned(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'guess-player' && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.progress[mySlot].score}-${duelRoom.winner}`;
      if (recordedDuelBonusRef.current !== key) {
        recordedDuelBonusRef.current = key;
        const won = duelRoom.winner === mySlot;
        const c = onFinishGame('guess-player', duelRoom.progress[mySlot].score, {
          won,
          streak,
          isFriendDuel: true,
          label: 'Guess Player 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, onFinishGame, streak, duelRoom]);

  const currentPlayer = questions[roundIdx];

  // Ranked autocomplete (prefix -> word-start -> substring)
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

  const startNewSolo = (count = roundCount) => {
    clearDuelRoom();
    setQuestions(pickSoloQuestions(count));
    setRoundIdx(0);
    setClueStep(1);
    setScore(0);
    setStreak(0);
    setGuess('');
    setHighlightIdx(-1);
    setFeedback(null);
    setRevealed(false);
    setFinished(false);
    setCoinsEarned(0);
  };

  const changeRoundCount = (nextCount: number) => {
    setRoundCount(nextCount);
    if (mode === 'solo' && !inActiveDuel) {
      startNewSolo(nextCount);
    }
  };

  const pushDuelProgress = (nextRound: number, nextScore: number, nextStreak: number, isDone: boolean) => {
    if (inActiveDuel) {
      send({
        type: 'duel:progress',
        round: nextRound,
        score: nextScore,
        streak: nextStreak,
        finished: isDone
      });
    }
  };

  const handleSubmitGuess = (chosenName?: string) => {
    if (!currentPlayer || revealed || finished) return;
    const raw = (chosenName || guess).trim();
    if (!raw) return;

    if (matchesTriviaAnswer(raw, currentPlayer.name)) {
      sfx.correct();
      const basePts = clueStep === 1 ? 400 : clueStep === 2 ? 280 : 180;
      const nextStreak = streak + 1;
      const pts = basePts + nextStreak * 40;
      const nextScore = score + pts;
      setScore(nextScore);
      setStreak(nextStreak);
      setRevealed(true);
      setGuess('');
      setHighlightIdx(-1);
      setFeedback({ ok: true, text: `Spot on! ${currentPlayer.name} (+${pts} pts)` });
      pushDuelProgress(roundIdx + 1, nextScore, nextStreak, roundIdx + 1 >= questions.length);
    } else {
      sfx.wrong();
      setStreak(0);
      if (clueStep < 3) {
        const nextHint = clueStep + 1;
        setClueStep(nextHint);
        const hintLabel =
          nextHint === 2
            ? 'Hint 1 unlocked: League!'
            : 'Hint 2 unlocked: Club & Jersey #!';
        setFeedback({ ok: false, text: `Not quite — ${hintLabel}` });
      } else {
        setRevealed(true);
        setFeedback({ ok: false, text: `Out of hints! It was ${currentPlayer.name}.` });
        pushDuelProgress(roundIdx + 1, score, 0, roundIdx + 1 >= questions.length);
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
    setFeedback({ ok: false, text: `Skipped — Answer: ${currentPlayer.name}` });
    pushDuelProgress(roundIdx + 1, score, 0, roundIdx + 1 >= questions.length);
  };

  const nextRound = () => {
    if (roundIdx + 1 >= questions.length) {
      setFinished(true);
      if (!inActiveDuel) {
        const won = score >= 600;
        const coins = onFinishGame('guess-player', score, { won, streak, label: 'Guess the Player' });
        setCoinsEarned(coins);
      }
    } else {
      setRoundIdx((r) => r + 1);
      setClueStep(1);
      setGuess('');
      setHighlightIdx(-1);
      setFeedback(null);
      setRevealed(false);
    }
  };

  const leagues = useMemo(() => {
    return ['ALL', ...Array.from(new Set(PLAYERS_DATABASE.map((p) => p.league)))];
  }, []);

  const filteredDirectory = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return PLAYERS_DATABASE.filter((p) => {
      if (dirLeague !== 'ALL' && p.league !== dirLeague) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.club.toLowerCase().includes(q) &&
        !p.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => b.rating - a.rating);
  }, [dirSearch, dirLeague]);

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

  const leagueUnlocked = revealed || clueStep >= 2;
  const clubJerseyUnlocked = revealed || clueStep >= 3;

  const nextHintLabel =
    clueStep === 1 ? 'Reveal Hint 1: League' : 'Reveal Hint 2: Club & Jersey #';

  return (
    <div className="space-y-3">
      {/* Sub-navigation: Play vs 300-Player Directory */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setSubTab('play')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold ${
              subTab === 'play' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
            }`}
          >
            Play Arena
          </button>
          <button
            type="button"
            onClick={() => setSubTab('directory')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold flex items-center gap-1 ${
              subTab === 'directory' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Directory ({PLAYERS_DATABASE.length})
          </button>
        </div>

        {subTab === 'play' && !inActiveDuel && (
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

      {subTab === 'directory' ? (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder={`Search ${PLAYERS_DATABASE.length} players, clubs, countries...`}
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-900 border border-white/15 text-sm text-white placeholder:text-slate-500"
              />
            </div>
            <select
              value={dirLeague}
              onChange={(e) => setDirLeague(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-white"
            >
              {leagues.map((l) => (
                <option key={l} value={l}>
                  {l === 'ALL' ? 'All Leagues' : l}
                </option>
              ))}
            </select>
          </div>
          <div className="text-xs text-slate-400">
            Showing <strong className="text-white tabular-nums">{filteredDirectory.length}</strong> players
          </div>
          <div className="cards-grid-compact">
            {filteredDirectory.slice(0, 96).map((p) => (
              <PlayerCard key={p.name} player={p} onSelect={onSelectPlayer} />
            ))}
          </div>
          {filteredDirectory.length > 96 && (
            <p className="text-center text-xs text-slate-400">
              Showing top 96 matches — use search or league filter to narrow down all {PLAYERS_DATABASE.length} players.
            </p>
          )}
        </div>
      ) : mode === '1v1' && !inActiveDuel ? (
        <FriendDuelLobby
          gameId="guess-player"
          gameTitle="Guess the Player"
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === 'guess-player')}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId: 'guess-player', roundCount })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId: 'guess-player', code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId: 'guess-player', roundCount })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId: 'guess-player' })}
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
            <div className="bg-slate-900/95 border border-white/10 rounded-2xl p-2.5 sm:p-4 space-y-2.5">
              {/* Top Round & Score Bar */}
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 tabular-nums">
                  Round {roundIdx + 1} / {questions.length}
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  {score} pts · {streak}🔥
                </span>
              </div>

              {/* Compact Mobile-First Quiz Graphic Banner */}
              <div
                className="relative max-w-[460px] mx-auto rounded-2xl p-2 sm:p-3 overflow-hidden border border-amber-400/35 shadow-xl"
                style={{
                  background:
                    'radial-gradient(circle at 82% 45%, rgba(250, 204, 21, 0.85) 0%, rgba(234, 88, 12, 0.92) 38%, rgba(220, 38, 38, 0.96) 72%, #991b1b 100%)'
                }}
              >
                <div className="grid grid-cols-12 gap-2 items-stretch">
                  {/* 2x2 Crisp Compact White Clue Tiles */}
                  <div className="col-span-7 grid grid-cols-2 gap-1.5 sm:gap-2">
                    {/* Tile 1: Country (Always Visible) */}
                    <div className="bg-white rounded-xl p-1.5 shadow h-[72px] sm:h-[88px] flex flex-col items-center justify-center gap-0.5 border border-white/80">
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-slate-300 shadow-inner bg-slate-100 shrink-0">
                        <img
                          src={currentPlayer.flagUrl}
                          alt={currentPlayer.country}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = FLAG_FALLBACK_SVG;
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] font-extrabold text-slate-900 truncate max-w-full leading-tight">
                        {currentPlayer.country}
                      </span>
                    </div>

                    {/* Tile 2: Position (Always Visible) */}
                    <div className="bg-white rounded-xl p-1.5 shadow h-[72px] sm:h-[88px] flex flex-col items-center justify-center border border-white/80">
                      <span className="font-display font-black text-3xl sm:text-4xl tracking-tight text-slate-950 leading-none">
                        {shortPosition(currentPlayer.position)}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600 mt-0.5 text-center leading-tight line-clamp-1">
                        {currentPlayer.position}
                      </span>
                    </div>

                    {/* Tile 3: Club Logo (Locked until Hint 2) */}
                    <div className="bg-white rounded-xl p-1.5 shadow h-[72px] sm:h-[88px] flex flex-col items-center justify-center gap-0.5 border border-white/80">
                      {clubJerseyUnlocked ? (
                        <>
                          <img
                            src={currentPlayer.clubLogoUrl}
                            alt={currentPlayer.club}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = CREST_FALLBACK_SVG;
                            }}
                            className="w-9 h-9 sm:w-11 sm:h-11 object-contain drop-shadow"
                          />
                          <span className="text-[10px] font-extrabold text-slate-900 truncate max-w-full leading-tight">
                            {currentPlayer.club}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-display text-2xl font-black text-slate-400">🔒</span>
                          <span className="text-[9px] font-bold uppercase text-slate-500 leading-tight text-center">
                            Club · Hint 2
                          </span>
                        </>
                      )}
                    </div>

                    {/* Tile 4: Jersey # (Locked until Hint 2) */}
                    <div className="bg-white rounded-xl p-1.5 shadow h-[72px] sm:h-[88px] flex flex-col items-center justify-center border border-white/80">
                      {clubJerseyUnlocked ? (
                        <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                          <svg viewBox="0 0 100 92" className="w-full h-full drop-shadow-sm">
                            <path
                              d="M28 8 L40 8 Q50 18 60 8 L72 8 L94 24 L84 42 L74 36 L74 86 L26 86 L26 36 L16 42 L6 24 Z"
                              fill="#090d16"
                            />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center pt-1 font-display font-black text-lg sm:text-xl text-white tabular-nums">
                            {currentPlayer.jerseyNumber}
                          </span>
                        </div>
                      ) : (
                        <>
                          <span className="font-display text-2xl font-black text-slate-400">#?</span>
                          <span className="text-[9px] font-bold uppercase text-slate-500 leading-tight text-center">
                            Jersey · Hint 2
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right Side: Compact Mystery Silhouette / League Hint / Revealed Star */}
                  <div className="col-span-5 flex flex-col items-center justify-center text-center bg-slate-950/40 backdrop-blur-sm rounded-xl p-2 border border-white/20">
                    {!revealed ? (
                      <>
                        <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-slate-950/75 border-2 border-amber-300/80 flex items-center justify-center shadow-lg">
                          <span className="font-display text-3xl sm:text-4xl font-black text-amber-300">?</span>
                        </div>
                        <div className="font-display text-sm sm:text-base font-extrabold text-white mt-1.5 leading-tight">
                          {currentPlayer.isIcon ? 'ICON' : 'MYSTERY'}
                        </div>
                        <div className="mt-1.5 w-full rounded-lg bg-slate-950/60 border border-white/15 px-1.5 py-1 flex items-center justify-center gap-1">
                          {leagueUnlocked ? (
                            <>
                              <img
                                src={currentPlayer.leagueLogoUrl}
                                alt={currentPlayer.league}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = CREST_FALLBACK_SVG;
                                }}
                                className="w-3.5 h-3.5 object-contain shrink-0"
                              />
                              <span className="text-[10px] font-bold text-emerald-300 truncate">
                                {currentPlayer.league}
                              </span>
                            </>
                          ) : (
                            <span className="text-[9px] font-semibold text-amber-100/80 truncate">
                              🔒 League (Hint 1)
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <img
                          src={currentPlayer.playerImageUrl}
                          alt={currentPlayer.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = PLAYER_FALLBACK_SVG;
                          }}
                          className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl object-cover object-top border-2 border-white shadow-xl bg-slate-900"
                        />
                        <div className="font-display text-base sm:text-lg font-extrabold text-white mt-1.5 leading-tight line-clamp-1">
                          {currentPlayer.name}
                        </div>
                        <div className="text-[10px] font-semibold text-amber-200 line-clamp-1">
                          {currentPlayer.club} · #{currentPlayer.jerseyNumber}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {feedback && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-semibold ${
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
                        handleSubmitGuess(suggestions[highlightIdx].name);
                      } else {
                        handleSubmitGuess();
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
                      placeholder="Type player name (e.g. Messi)..."
                      className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                    >
                      Guess
                    </button>
                  </form>

                  {/* Suggestions: ONLY Country Flag + Player Name (no club, country text, position, or jersey spoiler) */}
                  {suggestions.length > 0 && (
                    <div className="bg-slate-950 border border-white/15 rounded-xl divide-y divide-white/10 overflow-hidden shadow-2xl">
                      {suggestions.map((s, idx) => (
                        <button
                          key={s.name}
                          type="button"
                          onClick={() => handleSubmitGuess(s.name)}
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
                          <span className="font-semibold truncate">
                            {highlightName(s.name, guess)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    {clueStep < 3 && (
                      <button
                        type="button"
                        onClick={() => setClueStep((c) => c + 1)}
                        className="flex-1 min-h-[40px] rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold border border-white/10 flex items-center justify-center gap-1.5"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-amber-300" /> {nextHintLabel}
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
                  {roundIdx + 1 >= questions.length ? 'Finish Match' : 'Next Player'}
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-white">
                Match Complete · {score} pts
              </h2>
              <p className="text-xs text-slate-300">
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize('guess-player', score).coins} Coins
                </strong>
              </p>
              {!inActiveDuel && (
                <button
                  type="button"
                  onClick={() => startNewSolo()}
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

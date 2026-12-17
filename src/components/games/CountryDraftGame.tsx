import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Sparkles, Swords, Trophy } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../../hooks/useSocket.ts';
import type { GameId, Player } from '../../types.ts';
import {
  FLAG_FALLBACK_SVG,
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  calculateArenaPrize,
  getPlayerByName
} from '../../data/footballData.ts';
import {
  FORMATION_433_SLOTS,
  generateCountryDraftRounds,
  getDraftPenalty,
  getSpecificDraftRole,
  type CountryDraftRound,
  type DraftSlotId
} from '../../utils/draftLogic.ts';
import { sfx } from '../../utils/sound.ts';
import { FriendDuelLobby } from '../FriendDuelLobby.tsx';
import { DuelMatchHud } from '../DuelMatchHud.tsx';

interface CountryDraftGameProps {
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

interface PlacedSlot {
  player: Player;
  penalty: number;
  effectiveOvr: number;
}

export const CountryDraftGame: React.FC<CountryDraftGameProps> = ({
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
  const [rounds, setRounds] = useState<CountryDraftRound[]>(() =>
    generateCountryDraftRounds(PLAYERS_DATABASE)
  );
  const [pickIdx, setPickIdx] = useState(0);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [lineup, setLineup] = useState<Partial<Record<DraftSlotId, PlacedSlot>>>({});
  const [lastFeedback, setLastFeedback] = useState<{ text: string; tone: 'ok' | 'warn' | 'bad' } | null>(
    null
  );
  const [finished, setFinished] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [rivalTarget, setRivalTarget] = useState(() => 905 + Math.floor(Math.random() * 40));
  const recordedDuelRef = useRef('');
  const startedMatchKeyRef = useRef('');

  const inActiveDuel = Boolean(duelRoom && duelRoom.gameId === 'country-draft' && duelRoom.started);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'country-draft') {
      setMode('1v1');
    }
  }, [duelRoom?.code, duelRoom?.gameId]);

  useEffect(() => {
    if (!duelRoom || duelRoom.gameId !== 'country-draft' || !duelRoom.started) {
      startedMatchKeyRef.current = '';
      return;
    }
    const matchKey = `${duelRoom.code}-${duelRoom.matchSeq ?? 0}`;
    if (startedMatchKeyRef.current === matchKey) return;
    startedMatchKeyRef.current = matchKey;

    const qs = duelRoom.questions as CountryDraftRound[];
    if (Array.isArray(qs) && qs.length > 0) {
      setMode('1v1');
      setRounds(qs);
      setPickIdx(0);
      setSelectedName(null);
      setLineup({});
      setLastFeedback(null);
      setFinished(false);
      setCoinsEarned(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duelRoom?.code, duelRoom?.started, duelRoom?.matchSeq]);

  const totalEffectivePower = useMemo(() => {
    return Object.values(lineup).reduce((s, slot) => s + (slot?.effectiveOvr || 0), 0);
  }, [lineup]);

  const totalPenalty = useMemo(() => {
    return Object.values(lineup).reduce((s, slot) => s + (slot?.penalty || 0), 0);
  }, [lineup]);

  useEffect(() => {
    if (duelRoom && duelRoom.gameId === 'country-draft' && duelRoom.finished) {
      const mySlot: 1 | 2 = duelRoom.slots[1]?.clientId === clientId ? 1 : 2;
      const key = `${duelRoom.code}-${duelRoom.winner}-${duelRoom.progress[mySlot].score}`;
      if (recordedDuelRef.current !== key) {
        recordedDuelRef.current = key;
        const c = onFinishGame('country-draft', duelRoom.progress[mySlot].score, {
          won: duelRoom.winner === mySlot,
          isFriendDuel: true,
          label: 'Country 4-3-3 Draft 1v1'
        });
        setCoinsEarned(c);
      }
    }
  }, [duelRoom?.finished, duelRoom?.winner, duelRoom?.code, clientId, onFinishGame, duelRoom]);

  const currentRound = rounds[pickIdx];
  const roundPlayers = useMemo(() => {
    if (!currentRound) return [];
    return currentRound.options
      .map((n) => getPlayerByName(n))
      .filter((p): p is Player => Boolean(p));
  }, [currentRound]);

  const selectedPlayer = useMemo(() => {
    if (!selectedName) return null;
    return roundPlayers.find((p) => p.name === selectedName) || null;
  }, [selectedName, roundPlayers]);

  const handlePlaceInSlot = (slotId: DraftSlotId) => {
    if (finished || !selectedPlayer || lineup[slotId]) return;

    const { penalty, tier } = getDraftPenalty(selectedPlayer, slotId);
    const effectiveOvr = Math.max(40, selectedPlayer.rating - penalty);

    const nextLineup: Partial<Record<DraftSlotId, PlacedSlot>> = {
      ...lineup,
      [slotId]: { player: selectedPlayer, penalty, effectiveOvr }
    };
    const nextPower = Object.values(nextLineup).reduce((s, x) => s + (x?.effectiveOvr || 0), 0);

    if (penalty === 0) {
      sfx.correct();
      setLastFeedback({
        text: `Perfect fit! ${selectedPlayer.name} at ${slotId} (${effectiveOvr} OVR)`,
        tone: 'ok'
      });
    } else if (tier === 'close') {
      sfx.click();
      setLastFeedback({
        text: `${selectedPlayer.name} placed at ${slotId}: -${penalty} OVR (${effectiveOvr})`,
        tone: 'warn'
      });
    } else {
      sfx.wrong();
      setLastFeedback({
        text: `Out of position! ${selectedPlayer.name} (${getSpecificDraftRole(selectedPlayer)}) at ${slotId}: -${penalty} OVR`,
        tone: 'bad'
      });
    }

    setLineup(nextLineup);
    setSelectedName(null);

    const nextPick = pickIdx + 1;
    const isDone = nextPick >= rounds.length;

    if (inActiveDuel) {
      send({
        type: 'duel:progress',
        round: nextPick,
        score: nextPower,
        streak: penalty === 0 ? 1 : 0,
        finished: isDone
      });
    }

    if (isDone) {
      setFinished(true);
      if (!inActiveDuel) {
        const won = nextPower >= rivalTarget;
        const c = onFinishGame('country-draft', nextPower, {
          won,
          label: 'Country 4-3-3 Draft'
        });
        setCoinsEarned(c);
      }
    } else {
      setPickIdx(nextPick);
    }
  };

  const startNewSolo = () => {
    clearDuelRoom();
    setRounds(generateCountryDraftRounds(PLAYERS_DATABASE));
    setPickIdx(0);
    setSelectedName(null);
    setLineup({});
    setLastFeedback(null);
    setFinished(false);
    setCoinsEarned(0);
    setRivalTarget(905 + Math.floor(Math.random() * 40));
  };

  const renderPitchRow = (row: 'attack' | 'midfield' | 'defense' | 'gk') => {
    const slots = FORMATION_433_SLOTS.filter((s) => s.row === row);
    return (
      <div
        className={`grid gap-1.5 sm:gap-2.5 ${
          row === 'defense'
            ? 'grid-cols-4'
            : row === 'gk'
            ? 'grid-cols-1 max-w-[104px] mx-auto'
            : 'grid-cols-3'
        }`}
      >
        {slots.map((slot) => {
          const placed = lineup[slot.id];
          const preview = !placed && selectedPlayer ? getDraftPenalty(selectedPlayer, slot.id) : null;

          return (
            <button
              key={slot.id}
              type="button"
              disabled={Boolean(placed) || !selectedPlayer || finished}
              onClick={() => handlePlaceInSlot(slot.id)}
              className={`min-h-[68px] sm:min-h-[76px] rounded-xl p-1 flex flex-col items-center justify-center border text-center transition-all ${
                placed
                  ? placed.penalty === 0
                    ? 'bg-slate-950/90 border-emerald-400/75'
                    : placed.penalty <= 2
                    ? 'bg-slate-950/90 border-amber-400/75'
                    : 'bg-slate-950/90 border-rose-500/80'
                  : selectedPlayer
                  ? preview?.penalty === 0
                    ? 'bg-emerald-950/80 border-emerald-400 animate-pulse cursor-pointer'
                    : preview && preview.penalty <= 2
                    ? 'bg-amber-950/70 border-amber-400 cursor-pointer'
                    : 'bg-rose-950/60 border-rose-400/70 cursor-pointer'
                  : 'bg-slate-950/55 border-white/15'
              }`}
            >
              {placed ? (
                <>
                  <img
                    src={placed.player.playerImageUrl}
                    alt={placed.player.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = PLAYER_FALLBACK_SVG;
                    }}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover object-top border border-white/30"
                  />
                  <div className="text-[10px] font-bold text-white truncate max-w-full leading-tight mt-0.5">
                    {placed.player.name.split(' ').slice(-1)[0]}
                  </div>
                  <div className="text-[9px] font-mono-num font-bold leading-none mt-0.5">
                    <span className="text-amber-300">{placed.effectiveOvr}</span>
                    {placed.penalty > 0 && (
                      <span className="text-rose-400 ml-0.5">(-{placed.penalty})</span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <span className="text-[11px] font-display font-extrabold text-slate-200">
                    {slot.label}
                  </span>
                  {preview ? (
                    <span
                      className={`text-[10px] font-mono-num font-extrabold mt-0.5 ${
                        preview.penalty === 0
                          ? 'text-emerald-300'
                          : preview.penalty <= 2
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {preview.penalty === 0 ? '+0 FIT' : `-${preview.penalty} OVR`}
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-400 mt-0.5">Open</span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {!inActiveDuel && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-300 font-semibold">
            4-3-3 Country Draft · {pickIdx}/{rounds.length} Placed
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
          gameId="country-draft"
          gameTitle="Country 4-3-3 Draft"
          connected={connected}
          clientId={clientId}
          duelRoom={duelRoom}
          openRooms={openRooms.filter((r) => !r.gameId || r.gameId === 'country-draft')}
          wsError={wsError}
          onCreateRoom={() => send({ type: 'duel:create', gameId: 'country-draft' })}
          onJoinRoom={(code) => send({ type: 'duel:join', gameId: 'country-draft', code })}
          onQuickMatch={() => send({ type: 'duel:quick_match', gameId: 'country-draft' })}
          onRefreshRooms={() => send({ type: 'duel:list_rooms', gameId: 'country-draft' })}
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

          {/* Top Score & Penalty Summary Bar */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-900/90 border border-white/10 rounded-xl p-2">
              <div className="text-[10px] text-slate-400">Squad OVR</div>
              <div className="font-display text-xl font-extrabold text-emerald-400 tabular-nums">
                {totalEffectivePower}
              </div>
            </div>
            <div className="bg-slate-900/90 border border-white/10 rounded-xl p-2">
              <div className="text-[10px] text-slate-400">Pos Penalty</div>
              <div className="font-display text-xl font-extrabold text-rose-400 tabular-nums">
                -{totalPenalty}
              </div>
            </div>
            <div className="bg-slate-900/90 border border-white/10 rounded-xl p-2">
              <div className="text-[10px] text-slate-400">
                {inActiveDuel ? 'Pick' : 'Rival XI'}
              </div>
              <div className="font-display text-xl font-extrabold text-amber-300 tabular-nums">
                {inActiveDuel ? `${Math.min(pickIdx + 1, 11)}/11` : rivalTarget}
              </div>
            </div>
          </div>

          {!finished && currentRound && (
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <img
                    src={currentRound.flagUrl}
                    alt={currentRound.country}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = FLAG_FALLBACK_SVG;
                    }}
                    className="w-7 h-5 rounded object-cover border border-white/20"
                  />
                  <div>
                    <div className="text-xs font-bold text-white">
                      Pick {pickIdx + 1} / 11 · {currentRound.country}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {selectedPlayer
                        ? `Now tap an open 4-3-3 slot to place ${selectedPlayer.name}`
                        : 'Select 1 of the 3 players below'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {roundPlayers.map((p) => {
                  const isSelected = selectedName === p.name;
                  const role = getSpecificDraftRole(p);
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setSelectedName(isSelected ? null : p.name);
                      }}
                      className={`rounded-xl p-2 border text-center transition-all ${
                        isSelected
                          ? 'bg-emerald-500/20 border-emerald-400 ring-2 ring-emerald-400/50'
                          : 'bg-slate-950/85 border-white/15 hover:border-white/35'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                        <span className="text-amber-300 font-mono-num">{p.rating}</span>
                        <span className="text-emerald-300">{role}</span>
                      </div>
                      <img
                        src={p.playerImageUrl}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = PLAYER_FALLBACK_SVG;
                        }}
                        className="w-20 h-22 sm:w-24 sm:h-28 mx-auto rounded-xl object-cover object-top border border-white/20"
                      />
                      <div className="font-display text-xs font-bold text-white truncate mt-1">
                        {p.name}
                      </div>
                      <div className="text-[9px] text-slate-400 truncate">{p.club}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {lastFeedback && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-semibold text-center ${
                lastFeedback.tone === 'ok'
                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/35'
                  : lastFeedback.tone === 'warn'
                  ? 'bg-amber-950/60 text-amber-200 border border-amber-500/35'
                  : 'bg-rose-950/60 text-rose-300 border border-rose-500/35'
              }`}
            >
              {lastFeedback.text}
            </div>
          )}

          {/* 4-3-3 Tactical Pitch */}
          <div
            className="rounded-2xl border border-emerald-500/35 p-2.5 sm:p-3.5 space-y-2.5"
            style={{
              background:
                'linear-gradient(180deg, #0b3b24 0%, #0f4c2f 50%, #092e1c 100%)'
            }}
          >
            {renderPitchRow('attack')}
            {renderPitchRow('midfield')}
            {renderPitchRow('defense')}
            {renderPitchRow('gk')}
          </div>

          {finished && (
            <div className="bg-slate-900/95 border border-amber-400/40 rounded-2xl p-4 text-center space-y-2.5">
              {totalEffectivePower >= rivalTarget ? (
                <Trophy className="w-8 h-8 text-amber-400 mx-auto" />
              ) : (
                <Sparkles className="w-8 h-8 text-emerald-400 mx-auto" />
              )}
              <h2 className="font-display text-2xl font-bold text-white">
                {inActiveDuel
                  ? `Final 4-3-3 Power: ${totalEffectivePower}`
                  : totalEffectivePower >= rivalTarget
                  ? `Victory! ${totalEffectivePower} vs ${rivalTarget}`
                  : `Draft Complete: ${totalEffectivePower} vs ${rivalTarget}`}
              </h2>
              <p className="text-xs text-slate-300">
                Position penalties lost: <strong className="text-rose-300">-{totalPenalty} OVR</strong> ·
                Earned{' '}
                <strong className="text-amber-300 tabular-nums">
                  +{coinsEarned || calculateArenaPrize('country-draft', totalEffectivePower, { won: totalEffectivePower >= rivalTarget }).coins} Coins
                </strong>
              </p>
              {!inActiveDuel && (
                <button
                  type="button"
                  onClick={startNewSolo}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" /> New 4-3-3 Draft
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

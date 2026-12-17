import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  RefreshCw,
  RotateCcw,
  Shield,
  Swords,
  Target,
  Trophy,
  Users,
  Zap
} from 'lucide-react';
import type { OpenRoomListing, PenRoomState } from '../../hooks/useSocket.ts';
import type { FriendProfile, GameId } from '../../types.ts';
import { PLAYER_FALLBACK_SVG, PLAYERS_DATABASE } from '../../data/footballData.ts';
import { sfx } from '../../utils/sound.ts';

interface PenaltyShootoutGameProps {
  connected: boolean;
  clientId: string;
  penRoom: PenRoomState | null;
  openRooms: OpenRoomListing[];
  wsError: string | null;
  friends?: FriendProfile[];
  onInviteFriend?: (friendId: string, gameId: GameId) => void;
  send: (msg: Record<string, unknown>) => void;
  clearPenRoom: () => void;
  onFinishGame: (
    gameId: GameId,
    score: number,
    meta?: { won?: boolean; isFriendDuel?: boolean; label?: string }
  ) => number;
}

const ZONES = [
  { id: 0, label: 'Top Left', short: 'TL', cx: 74, cy: 52 },
  { id: 1, label: 'Top Center', short: 'TC', cx: 180, cy: 46 },
  { id: 2, label: 'Top Right', short: 'TR', cx: 286, cy: 52 },
  { id: 3, label: 'Bottom Left', short: 'BL', cx: 74, cy: 122 },
  { id: 4, label: 'Bottom Center', short: 'BC', cx: 180, cy: 124 },
  { id: 5, label: 'Bottom Right', short: 'BR', cx: 286, cy: 122 }
] as const;

type KickResult = 'goal' | 'saved';

function pickAiZone(biasZones?: number[]): number {
  if (biasZones && biasZones.length > 0 && Math.random() < 0.4) {
    return biasZones[Math.floor(Math.random() * biasZones.length)];
  }
  return Math.floor(Math.random() * 6);
}

function checkSoloWinner(k1: KickResult[], k2: KickResult[], s1: number, s2: number): 1 | 2 | null {
  if (k1.length <= 5 && k2.length <= 5) {
    const rem1 = 5 - k1.length;
    const rem2 = 5 - k2.length;
    if (s1 > s2 + rem2) return 1;
    if (s2 > s1 + rem1) return 2;
    if (k1.length === 5 && k2.length === 5 && s1 !== s2) {
      return s1 > s2 ? 1 : 2;
    }
    return null;
  }
  if (k1.length === k2.length && s1 !== s2) {
    return s1 > s2 ? 1 : 2;
  }
  return null;
}

export const PenaltyShootoutGame: React.FC<PenaltyShootoutGameProps> = ({
  connected,
  clientId,
  penRoom,
  openRooms,
  wsError,
  friends = [],
  onInviteFriend,
  send,
  clearPenRoom,
  onFinishGame
}) => {
  const [mode, setMode] = useState<'solo' | '1v1'>('solo');

  // Solo state
  const [phase, setPhase] = useState<'shoot' | 'dive'>('shoot');
  const [kicks1, setKicks1] = useState<KickResult[]>([]);
  const [kicks2, setKicks2] = useState<KickResult[]>([]);
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [savesMade, setSavesMade] = useState(0);
  const [resolving, setResolving] = useState(false);
  const [animShot, setAnimShot] = useState<{ sZone: number; kZone: number; scored: boolean; who: 1 | 2 } | null>(null);
  const [bannerMsg, setBannerMsg] = useState('Step up to the spot — pick a corner to shoot!');
  const [soloWinner, setSoloWinner] = useState<1 | 2 | null>(null);
  const [coinsEarned, setCoinsEarned] = useState(0);

  // Lobby state
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const recorded1v1Ref = useRef('');

  const featuredStriker =
    PLAYERS_DATABASE.find((p) => p.name === 'Kylian Mbappe') || PLAYERS_DATABASE[0];
  const featuredKeeper =
    PLAYERS_DATABASE.find((p) => p.name === 'Thibaut Courtois') || PLAYERS_DATABASE[1];

  const isOnline = mode === '1v1' && Boolean(penRoom);

  const resetSolo = () => {
    setPhase('shoot');
    setKicks1([]);
    setKicks2([]);
    setScore1(0);
    setScore2(0);
    setSavesMade(0);
    setResolving(false);
    setAnimShot(null);
    setBannerMsg('Step up to the spot — pick a corner to shoot!');
    setSoloWinner(null);
    setCoinsEarned(0);
  };

  const switchMode = (next: 'solo' | '1v1') => {
    setMode(next);
    if (next === 'solo') {
      clearPenRoom();
      resetSolo();
    } else {
      send({ type: 'pen:list_rooms' });
    }
  };

  useEffect(() => {
    if (penRoom) {
      setMode('1v1');
    }
  }, [penRoom]);

  // Trigger audio + finish reward for 1v1
  const prevOutcomeKickRef = useRef<number>(0);
  useEffect(() => {
    if (!penRoom?.lastOutcome) return;
    if (penRoom.lastOutcome.kickNumber !== prevOutcomeKickRef.current) {
      prevOutcomeKickRef.current = penRoom.lastOutcome.kickNumber;
      if (penRoom.lastOutcome.scored) sfx.win();
      else sfx.click();
    }
  }, [penRoom?.lastOutcome]);

  useEffect(() => {
    if (!penRoom || !penRoom.finished) return;
    const key = `${penRoom.code}-${penRoom.matchSeq}-${penRoom.kicks[1].length}-${penRoom.kicks[2].length}`;
    if (recorded1v1Ref.current === key) return;
    recorded1v1Ref.current = key;

    const mySlot =
      penRoom.slots[1]?.clientId === clientId ? 1 : penRoom.slots[2]?.clientId === clientId ? 2 : 1;
    const myGoals = penRoom.scores[mySlot];
    const mySaves = penRoom.kicks[mySlot === 1 ? 2 : 1].filter((k) => k === 'saved').length;
    const pts = myGoals * 100 + mySaves * 60;
    const won = penRoom.winner === mySlot;
    if (won) sfx.win();
    const earned = onFinishGame('penalty', pts, {
      won,
      isFriendDuel: true,
      label: 'Penalty Shootout (1v1)'
    });
    setCoinsEarned(earned);
  }, [penRoom, clientId, onFinishGame]);

  const handleSoloZoneClick = (zoneId: number) => {
    if (resolving || soloWinner) return;
    setResolving(true);

    if (phase === 'shoot') {
      const keeperZone = pickAiZone([0, 2, 3, 5]);
      const scored = zoneId !== keeperZone;
      setAnimShot({ sZone: zoneId, kZone: keeperZone, scored, who: 1 });
      if (scored) sfx.win();
      else sfx.wrong();

      window.setTimeout(() => {
        const nextK1: KickResult[] = [...kicks1, scored ? 'goal' : 'saved'];
        const nextS1 = score1 + (scored ? 1 : 0);
        setKicks1(nextK1);
        setScore1(nextS1);

        const win = checkSoloWinner(nextK1, kicks2, nextS1, score2);
        if (win) {
          finishSoloMatch(win, nextS1, savesMade);
        } else {
          setPhase('dive');
          setBannerMsg(
            scored
              ? 'GOAL! Now put on the gloves — pick where to dive!'
              : 'SAVED! AI keeper read it. Now dive to deny the AI!'
          );
          setAnimShot(null);
        }
        setResolving(false);
      }, 750);
    } else {
      const aiShotZone = pickAiZone([0, 2, 3, 5]);
      const saved = zoneId === aiShotZone;
      setAnimShot({ sZone: aiShotZone, kZone: zoneId, scored: !saved, who: 2 });
      if (saved) sfx.correct();
      else sfx.wrong();

      window.setTimeout(() => {
        const nextK2: KickResult[] = [...kicks2, saved ? 'saved' : 'goal'];
        const nextS2 = score2 + (saved ? 0 : 1);
        const nextSaves = savesMade + (saved ? 1 : 0);
        setKicks2(nextK2);
        setScore2(nextS2);
        setSavesMade(nextSaves);

        const win = checkSoloWinner(kicks1, nextK2, score1, nextS2);
        if (win) {
          finishSoloMatch(win, score1, nextSaves);
        } else {
          setPhase('shoot');
          setBannerMsg(
            saved
              ? 'WHAT A SAVE! Back to the penalty spot — pick your corner!'
              : 'AI tucked it away. Your turn to strike!'
          );
          setAnimShot(null);
        }
        setResolving(false);
      }, 750);
    }
  };

  const finishSoloMatch = (winSlot: 1 | 2, myGoals: number, mySaves: number) => {
    setSoloWinner(winSlot);
    const won = winSlot === 1;
    const pts = myGoals * 100 + mySaves * 60;
    if (won) sfx.win();
    const c = onFinishGame('penalty', pts, {
      won,
      label: 'Penalty Shootout (Solo)'
    });
    setCoinsEarned(c);
    setBannerMsg(
      won
        ? `Shootout Victory! ${score1 + (phase === 'shoot' && animShot?.scored ? 1 : 0)}–${score2}`
        : 'AI takes the shootout this time!'
    );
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

  const renderKickDots = (kicks: KickResult[]) => {
    const slots = Math.max(5, kicks.length);
    return (
      <div className="flex items-center gap-1 flex-wrap">
        {Array.from({ length: slots }).map((_, idx) => {
          const k = kicks[idx];
          return (
            <span
              key={idx}
              className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center border ${
                k === 'goal'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : k === 'saved'
                  ? 'bg-rose-500/80 text-white border-rose-300'
                  : 'bg-slate-900 border-white/20 text-slate-500'
              }`}
            >
              {k === 'goal' ? '✓' : k === 'saved' ? '✕' : ''}
            </span>
          );
        })}
      </div>
    );
  };

  // Active zone preview for SVG goal (1v1 uses lastOutcome, solo uses animShot)
  const activeVisual = isOnline
    ? penRoom?.lastOutcome
      ? {
          sZone: penRoom.lastOutcome.shooterZone,
          kZone: penRoom.lastOutcome.keeperZone,
          scored: penRoom.lastOutcome.scored
        }
      : null
    : animShot;

  const mySlot1v1: 1 | 2 =
    penRoom?.slots[1]?.clientId === clientId ? 1 : penRoom?.slots[2]?.clientId === clientId ? 2 : 1;
  const isMyTurnShoot1v1 = Boolean(penRoom && penRoom.shooterSlot === mySlot1v1);
  const myPickAlreadyLocked = Boolean(
    penRoom &&
      (isMyTurnShoot1v1 ? penRoom.picksLocked.shooter : penRoom.picksLocked.keeper)
  );

  const canInteract1v1 = Boolean(
    isOnline &&
      penRoom &&
      penRoom.slots[1] &&
      penRoom.slots[2] &&
      !penRoom.finished &&
      !myPickAlreadyLocked
  );

  const p1Name = isOnline ? penRoom?.slots[1]?.name || 'Player 1' : 'You';
  const p2Name = isOnline ? penRoom?.slots[2]?.name || 'Waiting...' : 'AI Keeper & Striker';
  const p1Score = isOnline ? penRoom?.scores[1] || 0 : score1;
  const p2Score = isOnline ? penRoom?.scores[2] || 0 : score2;
  const p1Kicks = isOnline ? penRoom?.kicks[1] || [] : kicks1;
  const p2Kicks = isOnline ? penRoom?.kicks[2] || [] : kicks2;

  return (
    <div className="space-y-3">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-white/10 rounded-2xl p-2.5">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => switchMode('solo')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              mode === 'solo' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-950 text-slate-300 border border-white/10'
            }`}
          >
            <Target className="w-3.5 h-3.5" /> Solo vs AI
          </button>
          <button
            type="button"
            onClick={() => switchMode('1v1')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              mode === '1v1' ? 'bg-amber-500 text-slate-950' : 'bg-slate-950 text-slate-300 border border-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 1v1 with Friends
          </button>
        </div>
        {mode === 'solo' && (
          <button
            type="button"
            onClick={resetSolo}
            className="min-h-[36px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </button>
        )}
      </div>

      {/* 1v1 Room Lobby when not yet in a started room */}
      {mode === '1v1' && (!penRoom || !penRoom.slots[1] || !penRoom.slots[2]) && (
        <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
          {!penRoom ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <Swords className="w-4 h-4 text-amber-400" /> 1v1 Penalty Shootout
                  </h3>
                  <p className="text-xs text-slate-400">
                    Alternate striker kicks & goalkeeper dives over 5 rounds (+ sudden death)!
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
                  onClick={() => send({ type: 'pen:create' })}
                  className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Swords className="w-4 h-4" /> Create Shootout Room
                </button>
                <button
                  type="button"
                  onClick={() => send({ type: 'pen:quick_match' })}
                  className="min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" /> Quick 1v1 Match
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (joinCode.trim()) send({ type: 'pen:join', code: joinCode.trim().toUpperCase() });
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Enter room code (e.g. PEN-AB12)"
                  className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white font-mono-num uppercase focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-white/15"
                >
                  Join
                </button>
              </form>

              <div className="pt-1 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Open Shootout Rooms ({openRooms.length})</span>
                  <button
                    type="button"
                    onClick={() => send({ type: 'pen:list_rooms' })}
                    className="text-emerald-400 font-semibold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
                {openRooms.length === 0 ? (
                  <p className="text-xs text-slate-500">No open penalty rooms — create one above!</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {openRooms.map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        onClick={() => send({ type: 'pen:join', code: r.code })}
                        className="min-h-[42px] flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 hover:border-emerald-400 text-left"
                      >
                        <span className="text-xs font-semibold text-white">
                          {r.avatar} {r.host}
                        </span>
                        <span className="text-xs font-mono-num text-emerald-400 font-bold">{r.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {onInviteFriend && friends.some((f) => f.online) && (
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <div className="text-xs text-emerald-400 font-bold">
                    Online Friends — 1-Click Direct Invite
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {friends
                      .filter((f) => f.online)
                      .map((f) => (
                        <button
                          key={f.userId}
                          type="button"
                          onClick={() => onInviteFriend(f.userId, 'penalty')}
                          className="min-h-[36px] px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-xs font-bold text-emerald-200 flex items-center gap-1.5"
                        >
                          <span>{f.avatar}</span>
                          <span>{f.username}</span>
                          <span className="text-emerald-400">· Invite</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-3 py-2">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                1v1 Shootout Room Ready
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono-num text-2xl font-extrabold tracking-widest text-amber-300 bg-slate-950 border border-white/15 px-4 py-2 rounded-xl">
                  {penRoom.code}
                </span>
                <button
                  type="button"
                  onClick={() => copyCode(penRoom.code)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-xs text-slate-300">
                Waiting for your friend to join with code {penRoom.code}...
              </p>
              <button
                type="button"
                onClick={clearPenRoom}
                className="min-h-[38px] px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold border border-white/10"
              >
                Cancel Room
              </button>
            </div>
          )}
        </div>
      )}

      {/* Active Shootout Arena (Solo or Active 1v1) */}
      {(mode === 'solo' || (isOnline && penRoom && penRoom.slots[1] && penRoom.slots[2])) && (
        <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-4">
          {/* Scoreboard + Stars Strip */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-slate-950/80 border border-emerald-500/35 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={featuredStriker.playerImageUrl}
                    alt={featuredStriker.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = PLAYER_FALLBACK_SVG;
                    }}
                    className="w-9 h-9 rounded-lg object-cover object-top border border-white/15 shrink-0"
                  />
                  <span className="text-xs font-bold text-white truncate">{p1Name}</span>
                </div>
                <span className="font-display text-2xl font-extrabold text-emerald-400 tabular-nums">
                  {p1Score}
                </span>
              </div>
              {renderKickDots(p1Kicks)}
            </div>

            <div className="bg-slate-950/80 border border-amber-500/35 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={featuredKeeper.playerImageUrl}
                    alt={featuredKeeper.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = PLAYER_FALLBACK_SVG;
                    }}
                    className="w-9 h-9 rounded-lg object-cover object-top border border-white/15 shrink-0"
                  />
                  <span className="text-xs font-bold text-white truncate">{p2Name}</span>
                </div>
                <span className="font-display text-2xl font-extrabold text-amber-300 tabular-nums">
                  {p2Score}
                </span>
              </div>
              {renderKickDots(p2Kicks)}
            </div>
          </div>

          {/* Role / Prompt Banner */}
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center justify-between gap-2 border ${
              (isOnline ? isMyTurnShoot1v1 : phase === 'shoot')
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                : 'bg-sky-950/50 border-sky-500/40 text-sky-200'
            }`}
          >
            <span className="flex items-center gap-2">
              {(isOnline ? isMyTurnShoot1v1 : phase === 'shoot') ? (
                <Target className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Shield className="w-4 h-4 text-sky-400 shrink-0" />
              )}
              {isOnline && penRoom
                ? penRoom.finished
                  ? penRoom.winner === mySlot1v1
                    ? 'You Won the Shootout!'
                    : 'Opponent Won the Shootout!'
                  : myPickAlreadyLocked
                  ? 'Choice locked in — waiting for opponent...'
                  : isMyTurnShoot1v1
                  ? `Kick #${penRoom.kickNumber} · YOUR SHOT — Tap a corner to shoot!`
                  : `Kick #${penRoom.kickNumber} · YOUR SAVE — Tap a zone to dive!`
                : bannerMsg}
            </span>
            {isOnline && penRoom?.lastOutcome && (
              <span
                className={`text-[11px] font-extrabold shrink-0 ${
                  penRoom.lastOutcome.scored ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {penRoom.lastOutcome.scored ? 'LAST: GOAL!' : 'LAST: SAVED!'}
              </span>
            )}
          </div>

          {/* Interactive Stadium Goal Pitch */}
          <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-b from-slate-950 via-slate-900 to-emerald-950 p-3 sm:p-4">
            <svg viewBox="0 0 360 190" className="w-full max-w-lg mx-auto block select-none">
              {/* Stadium Turf & Penalty Box */}
              <rect x="0" y="140" width="360" height="50" fill="#064e3b" opacity="0.55" />
              <line x1="0" y1="142" x2="360" y2="142" stroke="#34d399" strokeWidth="2" opacity="0.45" />
              <circle cx="180" cy="172" r="4" fill="#f8fafc" opacity="0.85" />

              {/* Goal Frame & Net Mesh */}
              <rect x="36" y="20" width="288" height="122" fill="rgba(15,23,42,0.75)" />
              {[72, 108, 144, 180, 216, 252, 288].map((x) => (
                <line key={x} x1={x} y1="20" x2={x} y2="142" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              ))}
              {[44, 68, 92, 116].map((y) => (
                <line key={y} x1="36" y1={y} x2="324" y2={y} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              ))}
              <path
                d="M36 142 V20 H324 V142"
                fill="none"
                stroke="#f8fafc"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Animated Keeper Marker from Previous/Current Outcome */}
              {activeVisual && (
                <>
                  <g
                    transform={`translate(${ZONES[activeVisual.kZone].cx}, ${ZONES[activeVisual.kZone].cy})`}
                  >
                    <circle
                      r="20"
                      fill={activeVisual.scored ? 'rgba(244,63,94,0.22)' : 'rgba(56,189,248,0.34)'}
                      stroke={activeVisual.scored ? '#fb7185' : '#38bdf8'}
                      strokeWidth="2.5"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fontSize="16"
                    >
                      🧤
                    </text>
                  </g>
                  <g
                    transform={`translate(${ZONES[activeVisual.sZone].cx}, ${ZONES[activeVisual.sZone].cy})`}
                  >
                    <circle
                      r="14"
                      fill={activeVisual.scored ? 'rgba(16,185,129,0.38)' : 'rgba(251,191,36,0.28)'}
                      stroke={activeVisual.scored ? '#34d399' : '#fbbf24'}
                      strokeWidth="2.5"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fontSize="15"
                    >
                      ⚽
                    </text>
                  </g>
                </>
              )}

              {/* Clickable 6 Goal Zones */}
              {ZONES.map((z) => {
                const disabled = isOnline ? !canInteract1v1 : resolving || Boolean(soloWinner);
                return (
                  <g
                    key={z.id}
                    transform={`translate(${z.cx}, ${z.cy})`}
                    onClick={() => {
                      if (disabled) return;
                      if (isOnline) {
                        sfx.click();
                        send({ type: 'pen:pick', zone: z.id });
                      } else {
                        handleSoloZoneClick(z.id);
                      }
                    }}
                    style={{ cursor: disabled ? 'default' : 'pointer' }}
                  >
                    <rect
                      x="-34"
                      y="-24"
                      width="68"
                      height="48"
                      rx="10"
                      fill={disabled ? 'rgba(15,23,42,0.18)' : 'rgba(16,185,129,0.12)'}
                      stroke={disabled ? 'rgba(255,255,255,0.12)' : 'rgba(52,211,153,0.55)'}
                      strokeDasharray="4 3"
                      strokeWidth="1.5"
                    />
                    <text
                      x="0"
                      y="19"
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="9"
                      fontWeight="700"
                    >
                      {z.short}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick Accessible Corner Buttons below Goal */}
            <div className="grid grid-cols-3 gap-2 mt-3 max-w-lg mx-auto">
              {ZONES.map((z) => {
                const disabled = isOnline ? !canInteract1v1 : resolving || Boolean(soloWinner);
                return (
                  <button
                    key={z.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (isOnline) {
                        sfx.click();
                        send({ type: 'pen:pick', zone: z.id });
                      } else {
                        handleSoloZoneClick(z.id);
                      }
                    }}
                    className={`min-h-[42px] rounded-xl text-xs font-bold border transition-colors ${
                      disabled
                        ? 'bg-slate-950/60 border-white/10 text-slate-500 cursor-not-allowed'
                        : (isOnline ? isMyTurnShoot1v1 : phase === 'shoot')
                        ? 'bg-emerald-500/15 hover:bg-emerald-500 hover:text-slate-950 border-emerald-400/40 text-emerald-200'
                        : 'bg-sky-500/15 hover:bg-sky-400 hover:text-slate-950 border-sky-400/40 text-sky-200'
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Match Summary */}
          {(soloWinner || penRoom?.finished) && (
            <div className="bg-slate-950/90 border border-amber-400/40 rounded-2xl p-4 text-center space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Trophy className="w-4 h-4" /> Shootout Complete
              </div>
              <div className="font-display text-2xl font-extrabold text-white">
                {isOnline
                  ? penRoom?.winner === mySlot1v1
                    ? 'You Won the Penalty Shootout!'
                    : 'Opponent Won the Shootout!'
                  : soloWinner === 1
                  ? 'You Won the Penalty Shootout!'
                  : 'AI Keeper Took the Win!'}
              </div>
              <div className="text-xs text-slate-300 tabular-nums">
                Final Score: <strong className="text-emerald-400">{p1Score}</strong> –{' '}
                <strong className="text-amber-300">{p2Score}</strong> · Earned{' '}
                <strong className="text-amber-300">+{coinsEarned} Coins</strong>
              </div>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (isOnline) {
                      recorded1v1Ref.current = '';
                      send({ type: 'pen:rematch' });
                    } else {
                      resetSolo();
                    }
                  }}
                  className="min-h-[42px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  Play Rematch
                </button>
                {isOnline && (
                  <button
                    type="button"
                    onClick={clearPenRoom}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs border border-white/10"
                  >
                    Leave Room
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

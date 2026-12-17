import React, { useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, Swords, Users, Zap } from 'lucide-react';
import type { DuelRoomState, OpenRoomListing } from '../hooks/useSocket.ts';

import type { FriendProfile } from '../types.ts';

interface FriendDuelLobbyProps {
  gameId: string;
  gameTitle: string;
  connected: boolean;
  clientId: string;
  duelRoom: DuelRoomState | null;
  openRooms: OpenRoomListing[];
  wsError: string | null;
  friends?: FriendProfile[];
  onInviteFriend?: (friendId: string, gameId: string) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onQuickMatch: () => void;
  onRefreshRooms: () => void;
  onLeaveRoom: () => void;
}

export const FriendDuelLobby: React.FC<FriendDuelLobbyProps> = ({
  gameId,
  gameTitle,
  connected,
  clientId,
  duelRoom,
  openRooms,
  wsError,
  friends = [],
  onInviteFriend,
  onCreateRoom,
  onJoinRoom,
  onQuickMatch,
  onRefreshRooms,
  onLeaveRoom
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!duelRoom && connected) {
      onRefreshRooms();
    }
  }, [duelRoom, connected, onRefreshRooms]);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  if (duelRoom && duelRoom.gameId === gameId && !duelRoom.started) {
    const isHost = duelRoom.slots[1]?.clientId === clientId;
    return (
      <div className="bg-slate-900/90 border border-emerald-500/35 rounded-2xl p-4 space-y-3 text-center">
        <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <Swords className="w-4 h-4" /> 1v1 Friend Room Ready
        </div>
        <h3 className="font-display text-xl font-bold text-white">
          Share Code with Your Friend
        </h3>
        <div className="flex items-center justify-center gap-2">
          <div className="font-mono-num text-2xl font-extrabold tracking-widest text-amber-300 bg-slate-950 border border-white/15 px-4 py-2 rounded-xl">
            {duelRoom.code}
          </div>
          <button
            type="button"
            onClick={() => copyCode(duelRoom.code)}
            className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm flex items-center gap-1.5 hover:bg-emerald-400"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="text-xs text-slate-300">
          {isHost
            ? `Waiting for your friend to join ${gameTitle} with code ${duelRoom.code}...`
            : 'Joining room...'}
        </p>
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onLeaveRoom}
            className="min-h-[40px] px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold border border-white/10 hover:text-white"
          >
            Cancel Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/85 border border-white/10 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            1v1 with Friends · {gameTitle}
          </h3>
          <p className="text-xs text-slate-400">
            Play the exact same rounds head-to-head. Winner earns +20 Bonus Coins!
          </p>
        </div>
        <span
          className={`text-[11px] font-semibold ${connected ? 'text-emerald-400' : 'text-amber-400'}`}
        >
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
          onClick={onCreateRoom}
          className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm px-4 flex items-center justify-center gap-2 transition-colors"
        >
          <Swords className="w-4 h-4" /> Create Friend Room
        </button>
        <button
          type="button"
          onClick={onQuickMatch}
          className="min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-4 flex items-center justify-center gap-2 transition-colors"
        >
          <Zap className="w-4 h-4" /> Quick 1v1 Match
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (joinCode.trim()) onJoinRoom(joinCode.trim().toUpperCase());
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          placeholder="Enter room code (e.g. 1V1-AB12)"
          className="flex-1 min-h-[44px] rounded-xl bg-slate-950 border border-white/15 px-3 text-sm text-white placeholder:text-slate-500 font-mono-num uppercase focus:outline-none focus:border-emerald-400"
        />
        <button
          type="submit"
          className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-white/15"
        >
          Join
        </button>
      </form>

      <div className="pt-1 border-t border-white/10">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Open 1v1 Rooms ({openRooms.length})</span>
          <button
            type="button"
            onClick={onRefreshRooms}
            className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
          >
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>
        {openRooms.length === 0 ? (
          <p className="text-xs text-slate-500">No open rooms right now — create one above!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {openRooms.map((r) => (
              <button
                key={r.code}
                type="button"
                onClick={() => onJoinRoom(r.code)}
                className="min-h-[42px] flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 hover:border-emerald-400 text-left"
              >
                <span className="text-xs font-semibold text-white truncate">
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
                  onClick={() => onInviteFriend(f.userId, gameId)}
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
    </div>
  );
};

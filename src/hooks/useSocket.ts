import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  HubState,
  PendingMatchInvite,
  Player,
  TttCategory,
  TttCellEntry
} from '../types.ts';

export interface TttRoomState {
  code: string;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  rows: TttCategory[];
  cols: TttCategory[];
  cells: (TttCellEntry | null)[];
  turn: 1 | 2;
  scores: { 1: number; 2: number };
  usedPlayers: string[];
  moveLog: { turn: 1 | 2; cellIdx: number; playerName: string }[];
  finished: boolean;
  winner: 0 | 1 | 2 | null;
  winLine: number[] | null;
  reason: string | null;
}

export interface AuctionRoomState {
  code: string;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  pool: Player[];
  roundIndex: number;
  budgets: { 1: number; 2: number };
  squads: { 1: Player[]; 2: Player[] };
  currentBid: number;
  highestBidder: 1 | 2 | null;
  passed: { 1: boolean; 2: boolean };
  roundFinished: boolean;
  roundMessage: string;
  matchFinished: boolean;
  winner: 0 | 1 | 2 | null;
}

export interface DuelRoomState {
  code: string;
  gameId: string;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  progress: {
    1: { round: number; totalRounds: number; score: number; streak: number; finished: boolean };
    2: { round: number; totalRounds: number; score: number; streak: number; finished: boolean };
  };
  questions: unknown[];
  started: boolean;
  finished: boolean;
  winner: 0 | 1 | 2 | null;
  matchSeq?: number;
}

export interface PenRoomState {
  code: string;
  matchSeq: number;
  slots: {
    1: { clientId: string; name: string; avatar: string } | null;
    2: { clientId: string; name: string; avatar: string } | null;
  };
  kickNumber: number;
  shooterSlot: 1 | 2;
  keeperSlot: 1 | 2;
  picksLocked: { shooter: boolean; keeper: boolean };
  scores: { 1: number; 2: number };
  kicks: { 1: ('goal' | 'saved')[]; 2: ('goal' | 'saved')[] };
  lastOutcome: {
    kickNumber: number;
    shooterSlot: 1 | 2;
    shooterZone: number;
    keeperZone: number;
    scored: boolean;
    message: string;
  } | null;
  started: boolean;
  finished: boolean;
  winner: 0 | 1 | 2 | null;
}

export interface OpenRoomListing {
  code: string;
  host: string;
  avatar: string;
  gameId?: string;
}

export function useSocket(
  username: string,
  avatar: string,
  wsToken: string | null = null,
  onSaveSynced?: (state: HubState) => void
) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [clientId, setClientId] = useState<string>('');
  const [wsError, setWsError] = useState<string | null>(null);
  const [leaderboardTick, setLeaderboardTick] = useState(0);
  const [friendsTick, setFriendsTick] = useState(0);
  const [tradesTick, setTradesTick] = useState(0);
  const [pendingInvites, setPendingInvites] = useState<PendingMatchInvite[]>([]);

  const [tttRoom, setTttRoom] = useState<TttRoomState | null>(null);
  const [tttOpenRooms, setTttOpenRooms] = useState<OpenRoomListing[]>([]);

  const [aucRoom, setAucRoom] = useState<AuctionRoomState | null>(null);
  const [aucOpenRooms, setAucOpenRooms] = useState<OpenRoomListing[]>([]);

  const [duelRoom, setDuelRoom] = useState<DuelRoomState | null>(null);
  const [duelOpenRooms, setDuelOpenRooms] = useState<OpenRoomListing[]>([]);

  const [penRoom, setPenRoom] = useState<PenRoomState | null>(null);
  const [penOpenRooms, setPenOpenRooms] = useState<OpenRoomListing[]>([]);

  const usernameRef = useRef(username);
  const avatarRef = useRef(avatar);
  const tokenRef = useRef(wsToken);
  const onSaveSyncedRef = useRef(onSaveSynced);
  usernameRef.current = username;
  avatarRef.current = avatar;
  tokenRef.current = wsToken;
  onSaveSyncedRef.current = onSaveSynced;

  const connect = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      setWsError(null);
      ws.send(
        JSON.stringify({
          type: 'hello',
          username: usernameRef.current,
          avatar: avatarRef.current,
          authToken: tokenRef.current
        })
      );
    };

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as Record<string, unknown>;
        const type = String(msg.type || '');

        if (type === 'ws:welcome') {
          setClientId(String(msg.clientId || ''));
        } else if (type === 'ws:error') {
          setWsError(String(msg.message || 'Connection error'));
        } else if (type === 'leaderboard:updated') {
          setLeaderboardTick((t) => t + 1);
        } else if (type === 'friends:updated') {
          setFriendsTick((t) => t + 1);
        } else if (type === 'trade:updated') {
          setTradesTick((t) => t + 1);
        } else if (type === 'save:synced' && msg.state && typeof msg.state === 'object') {
          onSaveSyncedRef.current?.(msg.state as HubState);
        } else if (type === 'invite:received' && msg.invite) {
          const inv = msg.invite as PendingMatchInvite;
          setPendingInvites((prev) => [inv, ...prev.filter((i) => i.id !== inv.id)].slice(0, 5));
        } else if (type === 'ttt:state') {
          setTttRoom(msg.room as TttRoomState);
          setWsError(null);
        } else if (type === 'ttt:rooms') {
          setTttOpenRooms((msg.rooms as OpenRoomListing[]) || []);
        } else if (type === 'auc:state') {
          setAucRoom(msg.room as AuctionRoomState);
          setWsError(null);
        } else if (type === 'auc:rooms') {
          setAucOpenRooms((msg.rooms as OpenRoomListing[]) || []);
        } else if (type === 'duel:state') {
          setDuelRoom(msg.room as DuelRoomState);
          setWsError(null);
        } else if (type === 'duel:rooms') {
          setDuelOpenRooms((msg.rooms as OpenRoomListing[]) || []);
        } else if (type === 'pen:state') {
          setPenRoom(msg.room as PenRoomState);
          setWsError(null);
        } else if (type === 'pen:rooms') {
          setPenOpenRooms((msg.rooms as OpenRoomListing[]) || []);
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onclose = () => {
      setConnected(false);
    };
  }, []);

  useEffect(() => {
    connect();
    const interval = window.setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
        connect();
      }
    }, 3500);
    return () => {
      window.clearInterval(interval);
      wsRef.current?.close();
    };
  }, [connect]);

  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'hello',
          username,
          avatar,
          authToken: wsToken
        })
      );
    }
  }, [username, avatar, wsToken]);

  const send = useCallback(
    (payload: Record<string, unknown>) => {
      setWsError(null);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
      } else {
        connect();
        setWsError('Reconnecting to multiplayer server... Try again in a moment.');
      }
    },
    [connect]
  );

  const dismissInvite = useCallback((id: string) => {
    setPendingInvites((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearTttRoom = useCallback(() => {
    send({ type: 'ttt:leave' });
    setTttRoom(null);
  }, [send]);

  const clearAucRoom = useCallback(() => {
    send({ type: 'auc:leave' });
    setAucRoom(null);
  }, [send]);

  const clearDuelRoom = useCallback(() => {
    send({ type: 'duel:leave' });
    setDuelRoom(null);
  }, [send]);

  const clearPenRoom = useCallback(() => {
    send({ type: 'pen:leave' });
    setPenRoom(null);
  }, [send]);

  return {
    connected,
    clientId,
    wsError,
    clearWsError: () => setWsError(null),
    leaderboardTick,
    friendsTick,
    tradesTick,
    pendingInvites,
    dismissInvite,
    send,
    tttRoom,
    tttOpenRooms,
    clearTttRoom,
    aucRoom,
    aucOpenRooms,
    clearAucRoom,
    duelRoom,
    duelOpenRooms,
    clearDuelRoom,
    penRoom,
    penOpenRooms,
    clearPenRoom
  };
}

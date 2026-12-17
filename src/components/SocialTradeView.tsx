import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Coins,
  Plus,
  Search,
  Send,
  Shield,
  Swords,
  Trash2,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import type {
  CardTradeItem,
  CardTradeOffer,
  FriendProfile,
  FriendRequestItem,
  GameId,
  Player
} from '../types.ts';
import {
  PLAYER_FALLBACK_SVG,
  PLAYERS_DATABASE,
  getPlayerByName,
  shortPosition
} from '../data/footballData.ts';

interface SocialTradeViewProps {
  isSignedIn: boolean;
  currentUserId: string | null;
  authToken: string | null;
  myCoins: number;
  myInventory: Record<string, number>;
  friendsTick: number;
  tradesTick: number;
  onOpenAuth: () => void;
  onInviteFriend: (friendId: string, gameId: GameId) => void;
  onRefreshState: () => void;
  onToast: (msg: string) => void;
}

interface SearchAccountResult extends FriendProfile {
  isFriend: boolean;
  requestSent: boolean;
  requestReceived: boolean;
}

const INVITE_GAMES: { id: GameId; title: string }[] = [
  { id: 'penalty', title: 'Penalty Shootout' },
  { id: 'tictactoe', title: 'Football Tic-Tac-Toe' },
  { id: 'auction', title: 'Bidding Auction' },
  { id: 'more-goals', title: 'Who Has More Goals?' },
  { id: 'odd-one-out', title: 'Spot the Impostor' },
  { id: 'guess-player', title: 'Guess the Player' },
  { id: 'eyes', title: 'Guess from the Eyes' },
  { id: 'guess-hair', title: 'Guess by Hair' },
  { id: 'blurred-player', title: 'Blurred Reveal' },
  { id: 'country-draft', title: 'Country 4-3-3 Draft' },
  { id: 'guess-club', title: 'Guess the Club' },
  { id: 'guess-country', title: 'Guess the Country' },
  { id: 'career-quiz', title: 'Player Career Quiz' },
  { id: 'jersey-number', title: 'Iconic Jersey Number' }
];

export const SocialTradeView: React.FC<SocialTradeViewProps> = ({
  isSignedIn,
  currentUserId,
  authToken,
  myCoins,
  myInventory,
  friendsTick,
  tradesTick,
  onOpenAuth,
  onInviteFriend,
  onRefreshState,
  onToast
}) => {
  const [subtab, setSubtab] = useState<'friends' | 'trade'>('friends');
  const [friends, setFriends] = useState<FriendProfile[]>([]);
  const [incomingReqs, setIncomingReqs] = useState<FriendRequestItem[]>([]);
  const [outgoingReqs, setOutgoingReqs] = useState<FriendRequestItem[]>([]);

  // Search accounts
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchAccountResult[]>([]);
  const [searching, setSearching] = useState(false);

  // Per-friend selected game for direct invite
  const [inviteGameMap, setInviteGameMap] = useState<Record<string, GameId>>({});

  // Trade state
  const [trades, setTrades] = useState<CardTradeOffer[]>([]);
  const [tradeFriendId, setTradeFriendId] = useState<string>('');
  const [friendInventory, setFriendInventory] = useState<Record<string, number>>({});
  const [loadingFriendInv, setLoadingFriendInv] = useState(false);
  const [offeredMap, setOfferedMap] = useState<Record<string, number>>({});
  const [requestedMap, setRequestedMap] = useState<Record<string, number>>({});
  const [offeredCoins, setOfferedCoins] = useState(0);
  const [requestedCoins, setRequestedCoins] = useState(0);
  const [myCardFilter, setMyCardFilter] = useState('');
  const [friendCardFilter, setFriendCardFilter] = useState('');
  const [submittingTrade, setSubmittingTrade] = useState(false);

  const authHeaders = useCallback(
    (json = false): Record<string, string> => {
      const h: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
      if (json) h['Content-Type'] = 'application/json';
      if (authToken) h['Authorization'] = `Bearer ${authToken}`;
      return h;
    },
    [authToken]
  );

  useEffect(() => {
    if (!isSignedIn) {
      setFriends([]);
      setIncomingReqs([]);
      setOutgoingReqs([]);
      setSearchResults([]);
      setTrades([]);
      setTradeFriendId('');
      setFriendInventory({});
    }
  }, [isSignedIn]);

  const loadFriends = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const res = await fetch('/api/friends', {
        headers: authHeaders(false),
        credentials: 'same-origin'
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        friends?: FriendProfile[];
        incoming?: FriendRequestItem[];
        outgoing?: FriendRequestItem[];
      };
      setFriends(data.friends || []);
      setIncomingReqs(data.incoming || []);
      setOutgoingReqs(data.outgoing || []);
    } catch {
      // ignore
    }
  }, [isSignedIn, authHeaders]);

  const loadTrades = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const res = await fetch('/api/trades', {
        headers: authHeaders(false),
        credentials: 'same-origin'
      });
      if (!res.ok) return;
      const data = (await res.json()) as { trades?: CardTradeOffer[] };
      setTrades(data.trades || []);
    } catch {
      // ignore
    }
  }, [isSignedIn, authHeaders]);

  const runSearch = useCallback(
    async (query: string) => {
      if (!isSignedIn) return;
      setSearching(true);
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`, {
          headers: authHeaders(false),
          credentials: 'same-origin'
        });
        if (!res.ok) return;
        const data = (await res.json()) as { users?: SearchAccountResult[] };
        setSearchResults(data.users || []);
      } catch {
        // ignore
      } finally {
        setSearching(false);
      }
    },
    [isSignedIn, authHeaders]
  );

  useEffect(() => {
    loadFriends();
    runSearch(searchQuery);
  }, [loadFriends, runSearch, friendsTick, searchQuery]);

  useEffect(() => {
    loadTrades();
  }, [loadTrades, tradesTick]);

  // Select first friend automatically when entering trade tab
  useEffect(() => {
    if (!tradeFriendId && friends.length > 0) {
      setTradeFriendId(friends[0].userId);
    }
  }, [friends, tradeFriendId]);

  const loadFriendClub = useCallback(
    async (fid: string) => {
      if (!isSignedIn || !fid) {
        setFriendInventory({});
        return;
      }
      setLoadingFriendInv(true);
      try {
        const res = await fetch(`/api/friends/${encodeURIComponent(fid)}/inventory`, {
          headers: authHeaders(false),
          credentials: 'same-origin'
        });
        if (!res.ok) {
          setFriendInventory({});
          return;
        }
        const data = (await res.json()) as { inventory?: Record<string, number> };
        setFriendInventory(data.inventory || {});
      } catch {
        setFriendInventory({});
      } finally {
        setLoadingFriendInv(false);
      }
    },
    [isSignedIn, authHeaders]
  );

  useEffect(() => {
    setRequestedMap({});
    loadFriendClub(tradeFriendId);
  }, [tradeFriendId, loadFriendClub, tradesTick]);

  const sendFriendRequest = async (toUserId: string) => {
    try {
      const res = await fetch('/api/friends/request', {
        method: 'POST',
        headers: authHeaders(true),
        credentials: 'same-origin',
        body: JSON.stringify({ toUserId })
      });
      const data = (await res.json()) as { error?: string; status?: string };
      if (!res.ok) {
        onToast(data.error || 'Could not send friend request.');
        return;
      }
      onToast(data.status === 'accepted' ? 'Friend request accepted!' : 'Friend request sent!');
      loadFriends();
      runSearch(searchQuery);
    } catch {
      onToast('Network error.');
    }
  };

  const respondRequest = async (requestId: string, accept: boolean) => {
    try {
      const res = await fetch('/api/friends/respond', {
        method: 'POST',
        headers: authHeaders(true),
        credentials: 'same-origin',
        body: JSON.stringify({ requestId, accept })
      });
      if (res.ok) {
        onToast(accept ? 'Friend added!' : 'Request declined.');
        loadFriends();
        runSearch(searchQuery);
      }
    } catch {
      // ignore
    }
  };

  const removeFriend = async (friendId: string) => {
    try {
      const res = await fetch('/api/friends/remove', {
        method: 'POST',
        headers: authHeaders(true),
        credentials: 'same-origin',
        body: JSON.stringify({ friendId })
      });
      if (res.ok) {
        onToast('Removed from Friend List.');
        if (tradeFriendId === friendId) setTradeFriendId('');
        loadFriends();
        runSearch(searchQuery);
      }
    } catch {
      // ignore
    }
  };

  const myOwnedList = useMemo(() => {
    const q = myCardFilter.trim().toLowerCase();
    return PLAYERS_DATABASE.filter(
      (p) =>
        (myInventory[p.name] || 0) > 0 &&
        (!q || p.name.toLowerCase().includes(q) || p.club.toLowerCase().includes(q))
    ).sort((a, b) => b.rating - a.rating);
  }, [myInventory, myCardFilter]);

  const friendOwnedList = useMemo(() => {
    const q = friendCardFilter.trim().toLowerCase();
    return PLAYERS_DATABASE.filter(
      (p) =>
        (friendInventory[p.name] || 0) > 0 &&
        (!q || p.name.toLowerCase().includes(q) || p.club.toLowerCase().includes(q))
    ).sort((a, b) => b.rating - a.rating);
  }, [friendInventory, friendCardFilter]);

  const adjustCardPick = (
    setter: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    name: string,
    delta: number,
    maxOwned: number
  ) => {
    setter((prev) => {
      const curr = prev[name] || 0;
      const next = Math.max(0, Math.min(maxOwned, curr + delta));
      const copy = { ...prev };
      if (next === 0) delete copy[name];
      else copy[name] = next;
      return copy;
    });
  };

  const submitTradeOffer = async () => {
    if (!tradeFriendId) {
      onToast('Pick a friend to trade with.');
      return;
    }
    const offeredCards: CardTradeItem[] = Object.entries(offeredMap)
      .filter(([, count]) => count > 0)
      .map(([playerName, count]) => ({ playerName, count }));
    const requestedCards: CardTradeItem[] = Object.entries(requestedMap)
      .filter(([, count]) => count > 0)
      .map(([playerName, count]) => ({ playerName, count }));

    setSubmittingTrade(true);
    try {
      const res = await fetch('/api/trades/create', {
        method: 'POST',
        headers: authHeaders(true),
        credentials: 'same-origin',
        body: JSON.stringify({
          toUserId: tradeFriendId,
          offeredCards,
          requestedCards,
          offeredCoins,
          requestedCoins
        })
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast(data.error || 'Could not send trade offer.');
        return;
      }
      onToast('Card trade offer sent!');
      setOfferedMap({});
      setRequestedMap({});
      setOfferedCoins(0);
      setRequestedCoins(0);
      loadTrades();
    } catch {
      onToast('Network error.');
    } finally {
      setSubmittingTrade(false);
    }
  };

  const handleTradeAction = async (tradeId: string, action: 'accept' | 'decline' | 'cancel') => {
    try {
      const res = await fetch(`/api/trades/${encodeURIComponent(tradeId)}/${action}`, {
        method: 'POST',
        headers: authHeaders(true),
        credentials: 'same-origin',
        body: '{}'
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast(data.error || `Failed to ${action} trade.`);
        return;
      }
      onToast(
        action === 'accept'
          ? 'Trade completed! Cards & coins swapped!'
          : action === 'decline'
          ? 'Trade offer declined.'
          : 'Trade offer cancelled.'
      );
      loadTrades();
      onRefreshState();
      if (tradeFriendId) loadFriendClub(tradeFriendId);
    } catch {
      onToast('Network error.');
    }
  };

  if (!isSignedIn) {
    return (
      <div className="bg-slate-900/90 border border-amber-400/35 rounded-2xl p-6 text-center space-y-3">
        <Users className="w-10 h-10 text-emerald-400 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-white">Friends & Card Trading</h1>
        <p className="text-xs text-slate-300 max-w-md mx-auto">
          Sign in or register a Club Account to add friends, send 1-click live game invites, and swap player cards & coins!
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="min-h-[44px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
        >
          Sign In / Create Club Account
        </button>
      </div>
    );
  }

  const pendingTradeCount = trades.filter(
    (t) => t.status === 'pending' && t.toUserId === currentUserId
  ).length;

  return (
    <div className="space-y-4">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" /> Friends & Card Trade
          </h1>
          <p className="text-xs text-slate-400">
            {friends.length} Friends · {friends.filter((f) => f.online).length} Online ·{' '}
            {incomingReqs.length} Requests
          </p>
        </div>

        <div className="flex gap-1.5 bg-slate-900 border border-white/10 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubtab('friends')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
              subtab === 'friends' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Friend List
            {incomingReqs.length > 0 && (
              <span className="font-mono-num text-[11px]">({incomingReqs.length})</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSubtab('trade')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
              subtab === 'trade' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Card Trade
            {pendingTradeCount > 0 && (
              <span className="font-mono-num text-[11px]">({pendingTradeCount})</span>
            )}
          </button>
        </div>
      </div>

      {subtab === 'friends' && (
        <div className="space-y-4">
          {/* Incoming Friend Requests */}
          {incomingReqs.length > 0 && (
            <section className="bg-emerald-950/35 border border-emerald-500/35 rounded-2xl p-4 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Incoming Friend Requests ({incomingReqs.length})
              </h2>
              <div className="space-y-2">
                {incomingReqs.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 bg-slate-950/75 border border-white/10 rounded-xl px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg">{r.fromAvatar}</span>
                      <span className="text-sm font-bold text-white truncate">{r.fromUsername}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => respondRequest(r.id, true)}
                        className="min-h-[34px] px-3 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => respondRequest(r.id, false)}
                        className="min-h-[34px] px-2.5 rounded-lg bg-slate-800 text-slate-300 font-semibold text-xs border border-white/10"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Your Friend List with Direct Game Invite & Card Trade */}
          <section className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" /> Your Friend List
            </h2>
            {friends.length === 0 ? (
              <p className="text-xs text-slate-400">
                No friends added yet — search for other club managers below to add them!
              </p>
            ) : (
              <div className="space-y-2.5">
                {friends.map((f) => {
                  const chosenGame = inviteGameMap[f.userId] || 'penalty';
                  return (
                    <div
                      key={f.userId}
                      className="bg-slate-950/75 border border-white/10 rounded-xl p-3 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xl">{f.avatar}</span>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white flex items-center gap-2">
                              <span className="truncate">{f.username}</span>
                              <span
                                className={`text-[11px] font-bold flex items-center gap-1 ${
                                  f.online ? 'text-emerald-400' : 'text-slate-500'
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    f.online ? 'bg-emerald-400' : 'bg-slate-600'
                                  }`}
                                />
                                {f.online ? 'Online' : 'Offline'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              XI {f.bestPower} · {f.cardsCount} Cards · {f.totalPoints.toLocaleString()} pts
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTradeFriendId(f.userId);
                              setSubtab('trade');
                            }}
                            className="min-h-[36px] px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-bold text-xs flex items-center gap-1.5"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" /> Trade
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFriend(f.userId)}
                            aria-label={`Remove ${f.username}`}
                            className="min-h-[36px] w-9 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-white/10 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Direct Invite Controls */}
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1.5 border-t border-white/10">
                        <select
                          value={chosenGame}
                          onChange={(e) =>
                            setInviteGameMap((prev) => ({
                              ...prev,
                              [f.userId]: e.target.value as GameId
                            }))
                          }
                          aria-label={`Choose game to invite ${f.username}`}
                          className="flex-1 min-h-[38px] rounded-lg bg-slate-900 border border-white/15 px-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                        >
                          {INVITE_GAMES.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={!f.online}
                          onClick={() => onInviteFriend(f.userId, chosenGame)}
                          className={`min-h-[38px] px-3.5 rounded-lg font-bold text-xs flex items-center gap-1.5 shrink-0 ${
                            f.online
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Swords className="w-3.5 h-3.5" />
                          {f.online ? 'Direct Invite' : 'Offline'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Find Managers & Add Friends */}
          <section className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-sky-400" /> Find Club Managers
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search manager username..."
                className="w-full min-h-[42px] rounded-xl bg-slate-950 border border-white/15 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {searching && searchResults.length === 0 ? (
              <p className="text-xs text-slate-400">Searching managers...</p>
            ) : searchResults.length === 0 ? (
              <p className="text-xs text-slate-500">No matching club managers found yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {searchResults.map((u) => (
                  <div
                    key={u.userId}
                    className="flex items-center justify-between gap-2 bg-slate-950/75 border border-white/10 rounded-xl px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{u.avatar}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                          {u.username}
                          {u.online && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                        </div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          XI {u.bestPower} · {u.cardsCount} Cards
                        </div>
                      </div>
                    </div>
                    {u.isFriend ? (
                      <span className="text-[11px] font-bold text-emerald-400 shrink-0">Friend</span>
                    ) : u.requestSent ? (
                      <span className="text-[11px] font-semibold text-amber-300 shrink-0">Sent</span>
                    ) : u.requestReceived ? (
                      <button
                        type="button"
                        onClick={() => sendFriendRequest(u.userId)}
                        className="min-h-[32px] px-2.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs shrink-0"
                      >
                        Accept
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendFriendRequest(u.userId)}
                        className="min-h-[32px] px-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {outgoingReqs.length > 0 && (
              <div className="text-[11px] text-slate-400 pt-1">
                Pending Sent Requests: {outgoingReqs.map((r) => r.toUsername).join(' · ')}
              </div>
            )}
          </section>
        </div>
      )}

      {subtab === 'trade' && (
        <div className="space-y-4">
          {/* Incoming / Outgoing Trade Offers */}
          {trades.length > 0 && (
            <section className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-2.5">
              <h2 className="font-display text-lg font-bold text-white">
                Trade Inbox & History ({trades.length})
              </h2>
              <div className="space-y-2">
                {trades.map((t) => {
                  const isIncoming = t.toUserId === currentUserId;
                  const partnerName = isIncoming ? t.fromUsername : t.toUsername;
                  const partnerAvatar = isIncoming ? t.fromAvatar : t.toAvatar;
                  const theyGive = isIncoming ? t.offeredCards : t.requestedCards;
                  const theyCoins = isIncoming ? t.offeredCoins : t.requestedCoins;
                  const youGive = isIncoming ? t.requestedCards : t.offeredCards;
                  const youCoins = isIncoming ? t.requestedCoins : t.offeredCoins;

                  return (
                    <div
                      key={t.id}
                      className="bg-slate-950/75 border border-white/10 rounded-xl p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{isIncoming ? 'From' : 'To'}</span>
                          <span>{partnerAvatar}</span>
                          <span>{partnerName}</span>
                        </div>
                        <span
                          className={`text-[11px] font-bold uppercase ${
                            t.status === 'pending'
                              ? 'text-amber-300'
                              : t.status === 'accepted'
                              ? 'text-emerald-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-900/80 border border-emerald-500/25 rounded-lg p-2 space-y-1">
                          <div className="text-[11px] font-bold text-emerald-400">You Receive</div>
                          {theyGive.map((c) => {
                            const pl = getPlayerByName(c.playerName);
                            return (
                              <div key={c.playerName} className="text-white flex justify-between gap-1">
                                <span className="truncate">
                                  {pl?.rating || ''} {c.playerName}
                                </span>
                                <span className="font-mono-num text-amber-300">×{c.count}</span>
                              </div>
                            );
                          })}
                          {theyCoins > 0 && (
                            <div className="text-amber-300 font-bold tabular-nums">
                              +{theyCoins} Coins
                            </div>
                          )}
                        </div>

                        <div className="bg-slate-900/80 border border-rose-500/25 rounded-lg p-2 space-y-1">
                          <div className="text-[11px] font-bold text-rose-300">You Send</div>
                          {youGive.map((c) => {
                            const pl = getPlayerByName(c.playerName);
                            return (
                              <div key={c.playerName} className="text-white flex justify-between gap-1">
                                <span className="truncate">
                                  {pl?.rating || ''} {c.playerName}
                                </span>
                                <span className="font-mono-num text-amber-300">×{c.count}</span>
                              </div>
                            );
                          })}
                          {youCoins > 0 && (
                            <div className="text-amber-300 font-bold tabular-nums">
                              -{youCoins} Coins
                            </div>
                          )}
                        </div>
                      </div>

                      {t.status === 'pending' && (
                        <div className="flex justify-end gap-2 pt-1">
                          {isIncoming ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleTradeAction(t.id, 'decline')}
                                className="min-h-[34px] px-3 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold border border-white/10"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleTradeAction(t.id, 'accept')}
                                className="min-h-[34px] px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
                              >
                                Accept Trade
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleTradeAction(t.id, 'cancel')}
                              className="min-h-[34px] px-3 rounded-lg bg-slate-800 text-rose-300 text-xs font-bold border border-white/10"
                            >
                              Cancel Offer
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Create Trade Offer Builder */}
          <section className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-amber-400" /> Propose Card Swap
              </h2>
              <select
                value={tradeFriendId}
                onChange={(e) => setTradeFriendId(e.target.value)}
                aria-label="Select friend to trade with"
                className="min-h-[38px] rounded-xl bg-slate-950 border border-white/15 px-3 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {friends.length === 0 && <option value="">Add a friend first</option>}
                {friends.map((f) => (
                  <option key={f.userId} value={f.userId}>
                    {f.avatar} {f.username} ({f.cardsCount} cards)
                  </option>
                ))}
              </select>
            </div>

            {friends.length === 0 ? (
              <p className="text-xs text-slate-400">
                Add at least one friend on the Friend List tab to inspect their cards and propose a swap.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Left: Your Club */}
                  <div className="bg-slate-950/75 border border-white/10 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-400">
                        Your Cards to Offer ({myOwnedList.length})
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        Coins: {myCoins.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={myCardFilter}
                      onChange={(e) => setMyCardFilter(e.target.value)}
                      placeholder="Filter your cards..."
                      className="w-full min-h-[36px] rounded-lg bg-slate-900 border border-white/10 px-2.5 text-xs text-white"
                    />
                    <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                      {myOwnedList.length === 0 ? (
                        <p className="text-xs text-slate-500 py-3 text-center">
                          No cards in your club yet — open packs first!
                        </p>
                      ) : (
                        myOwnedList.map((p: Player) => {
                          const owned = myInventory[p.name] || 0;
                          const picked = offeredMap[p.name] || 0;
                          return (
                            <div
                              key={p.name}
                              className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                                picked > 0
                                  ? 'bg-emerald-950/40 border-emerald-400/50'
                                  : 'bg-slate-900/70 border-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={p.playerImageUrl}
                                  alt={p.name}
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.src = PLAYER_FALLBACK_SVG;
                                  }}
                                  className="w-8 h-9 rounded object-cover object-top shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {p.rating} {p.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {shortPosition(p.position)} · Own {owned}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => adjustCardPick(setOfferedMap, p.name, -1, owned)}
                                  className="w-7 h-7 rounded bg-slate-800 text-white text-xs font-bold"
                                >
                                  −
                                </button>
                                <span className="w-5 text-center text-xs font-mono-num text-amber-300 font-bold">
                                  {picked}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => adjustCardPick(setOfferedMap, p.name, 1, owned)}
                                  className="w-7 h-7 rounded bg-emerald-500 text-slate-950 text-xs font-bold"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <span className="text-[11px] text-slate-300 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-400" /> + Coins Offered
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={myCoins}
                        value={offeredCoins}
                        onChange={(e) =>
                          setOfferedCoins(Math.max(0, Math.min(myCoins, Math.floor(Number(e.target.value) || 0))))
                        }
                        className="w-24 min-h-[34px] rounded-lg bg-slate-900 border border-white/15 px-2 text-xs text-amber-300 font-mono-num text-right"
                      />
                    </div>
                  </div>

                  {/* Right: Friend's Club */}
                  <div className="bg-slate-950/75 border border-white/10 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300">
                        Friend&apos;s Cards to Request ({friendOwnedList.length})
                      </span>
                    </div>
                    <input
                      type="text"
                      value={friendCardFilter}
                      onChange={(e) => setFriendCardFilter(e.target.value)}
                      placeholder="Filter friend's cards..."
                      className="w-full min-h-[36px] rounded-lg bg-slate-900 border border-white/10 px-2.5 text-xs text-white"
                    />
                    <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                      {loadingFriendInv ? (
                        <p className="text-xs text-slate-400 py-3 text-center">Loading friend&apos;s club...</p>
                      ) : friendOwnedList.length === 0 ? (
                        <p className="text-xs text-slate-500 py-3 text-center">
                          Your friend has no cards in their club yet.
                        </p>
                      ) : (
                        friendOwnedList.map((p: Player) => {
                          const owned = friendInventory[p.name] || 0;
                          const picked = requestedMap[p.name] || 0;
                          return (
                            <div
                              key={p.name}
                              className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                                picked > 0
                                  ? 'bg-amber-950/40 border-amber-400/50'
                                  : 'bg-slate-900/70 border-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={p.playerImageUrl}
                                  alt={p.name}
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.src = PLAYER_FALLBACK_SVG;
                                  }}
                                  className="w-8 h-9 rounded object-cover object-top shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {p.rating} {p.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {shortPosition(p.position)} · Has {owned}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => adjustCardPick(setRequestedMap, p.name, -1, owned)}
                                  className="w-7 h-7 rounded bg-slate-800 text-white text-xs font-bold"
                                >
                                  −
                                </button>
                                <span className="w-5 text-center text-xs font-mono-num text-amber-300 font-bold">
                                  {picked}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => adjustCardPick(setRequestedMap, p.name, 1, owned)}
                                  className="w-7 h-7 rounded bg-amber-500 text-slate-950 text-xs font-bold"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <span className="text-[11px] text-slate-300 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-400" /> + Coins Requested
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100000}
                        value={requestedCoins}
                        onChange={(e) =>
                          setRequestedCoins(Math.max(0, Math.min(100000, Math.floor(Number(e.target.value) || 0))))
                        }
                        className="w-24 min-h-[34px] rounded-lg bg-slate-900 border border-white/15 px-2 text-xs text-amber-300 font-mono-num text-right"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submittingTrade}
                  onClick={submitTradeOffer}
                  className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {submittingTrade ? 'Sending Trade Offer...' : 'Send Card Trade Offer'}
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coins,
  Gamepad2,
  Gavel,
  Home,
  Package,
  Settings,
  Shield,
  Swords,
  Target,
  Trophy,
  Users,
  X
} from 'lucide-react';
import type {
  FriendProfile,
  GameId,
  HubState,
  NavTab,
  PackConfig,
  PendingMatchInvite,
  Player
} from './types.ts';
import {
  DAILY_CHALLENGE_COINS,
  DAILY_LOGIN_COINS,
  FRIEND_DUEL_WIN_BONUS,
  PLAYERS_DATABASE,
  calculateArenaPrize,
  createDefaultHubState,
  drawRandomPackPlayers,
  getPlayerByName,
  getTodayDateStr
} from './data/footballData.ts';
import { sfx } from './utils/sound.ts';
import { useSocket } from './hooks/useSocket.ts';
import { AuthModal, PlayerDetailModal } from './components/Modals.tsx';
import { HomeView } from './components/HomeView.tsx';
import { PacksView } from './components/PacksView.tsx';
import { InventoryView } from './components/InventoryView.tsx';
import { LeaderboardView } from './components/LeaderboardView.tsx';
import { SocialTradeView } from './components/SocialTradeView.tsx';
import { ProfileView, SettingsView } from './components/ProfileSettingsViews.tsx';
import { GuessPlayerGame } from './components/games/GuessPlayerGame.tsx';
import { TicTacToeGame } from './components/games/TicTacToeGame.tsx';
import { VisorGame } from './components/games/VisorGame.tsx';
import { TriviaGame } from './components/games/TriviaGame.tsx';
import { AuctionGame } from './components/games/AuctionGame.tsx';
import { CountryDraftGame } from './components/games/CountryDraftGame.tsx';
import { BlurredPlayerGame } from './components/games/BlurredPlayerGame.tsx';
import { MoreGoalsGame } from './components/games/MoreGoalsGame.tsx';
import { OddOneOutGame } from './components/games/OddOneOutGame.tsx';
import { PenaltyShootoutGame } from './components/games/PenaltyShootoutGame.tsx';
import { JerseyNumberGame } from './components/games/JerseyNumberGame.tsx';

const GUEST_STORAGE_KEY = 'football_ultimate_guest_v2';

const GAMES_CATALOG: { id: GameId; title: string; badge: string; desc: string }[] = [
  { id: 'penalty', title: 'Penalty Shootout', badge: 'Solo AI · 1v1', desc: 'Aim top bins & dive to save across 5 rounds + sudden death' },
  { id: 'jersey-number', title: 'Iconic Jersey Number', badge: 'Solo · 1v1', desc: 'Pick the famous shirt number worn by world football icons' },
  { id: 'guess-player', title: 'Guess the Player', badge: 'Solo · 1v1', desc: 'Progressive clues across 300 stars & Icons' },
  { id: 'more-goals', title: 'Who Has More Goals?', badge: 'Solo · 1v1', desc: 'Head-to-head career goal battles across legends & stars' },
  { id: 'odd-one-out', title: 'Spot the Impostor', badge: 'Solo · 1v1', desc: 'Find the 1 player who breaks the hidden football link' },
  { id: 'country-draft', title: 'Country 4-3-3 Draft', badge: 'Solo · 1v1', desc: 'Draft 1 of 3 stars per country into a 4-3-3 formation' },
  { id: 'blurred-player', title: 'Blurred Reveal', badge: 'Solo · 1v1', desc: 'Spot stars from blurred photos before full sharpness' },
  { id: 'tictactoe', title: 'Football Tic-Tac-Toe', badge: 'Solo · AI · 1v1', desc: 'Guaranteed solvable 3×3 club & nation grid' },
  { id: 'eyes', title: 'Guess from the Eyes', badge: 'Solo · 1v1', desc: 'Tight eye-only strip across 195+ verified star photos' },
  { id: 'guess-hair', title: 'Guess by Hair', badge: 'Solo · 1v1', desc: 'Compact hair-only swatch across 165+ verified star photos' },
  { id: 'guess-club', title: 'Guess the Club', badge: 'Solo · 1v1', desc: 'Identify current club crests from player cards' },
  { id: 'guess-country', title: 'Guess the Country', badge: 'Solo · 1v1', desc: 'Match stars to their national team flags' },
  { id: 'career-quiz', title: 'Player Career Quiz', badge: 'Solo · 1v1', desc: 'Decode club-by-club transfer trails' },
  { id: 'auction', title: 'Bidding Auction', badge: 'AI · 2P · 1v1', desc: '$50M budget transfer showdown over 5 rounds' }
];

function loadInitialGuestState(): HubState {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HubState;
      if (parsed && parsed.stats && parsed.stats.packsOpened === 0 && Object.keys(parsed.inventory || {}).length > 0) {
        parsed.inventory = {};
        parsed.lineup = [];
        parsed.stats.bestTeamPower = 0;
      }
      return parsed;
    }
  } catch {
    // ignore storage failures
  }
  return createDefaultHubState('Guest Manager');
}

export default function App() {
  const [hub, setHub] = useState<HubState>(() => loadInitialGuestState());
  const [authUser, setAuthUser] = useState<{ id: string; username: string } | null>(null);
  const [wsToken, setWsToken] = useState<string | null>(null);
  const [friendsList, setFriendsList] = useState<FriendProfile[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [totalAccounts, setTotalAccounts] = useState(0);

  const saveTimerRef = useRef<number | null>(null);
  const wsTokenRef = useRef<string | null>(wsToken);
  wsTokenRef.current = wsToken;

  const authHeaders = useCallback((json = false): Record<string, string> => {
    const h: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
    if (json) h['Content-Type'] = 'application/json';
    if (wsTokenRef.current) h['Authorization'] = `Bearer ${wsTokenRef.current}`;
    return h;
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Sync mute state
  useEffect(() => {
    sfx.muted = hub.muted;
  }, [hub.muted]);

  const refreshFromServer = useCallback(() => {
    fetch('/api/auth/me', {
      headers: authHeaders(false),
      credentials: 'same-origin'
    })
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          user?: { id: string; username: string };
          state?: HubState;
          wsToken?: string;
        }) => {
          if (data.authenticated && data.user && data.state) {
            setAuthUser(data.user);
            setHub(data.state);
            if (data.wsToken) {
              wsTokenRef.current = data.wsToken;
              setWsToken(data.wsToken);
            }
          }
        }
      )
      .catch(() => {});
  }, [authHeaders]);

  // Restore authenticated session & fetch initial account count on mount
  useEffect(() => {
    refreshFromServer();

    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { accountsCount?: number }) => {
        if (typeof d.accountsCount === 'number') setTotalAccounts(d.accountsCount);
      })
      .catch(() => {});
  }, [refreshFromServer]);

  const handleSaveSynced = useCallback(
    (synced: HubState) => {
      setHub(synced);
      showToast('Club inventory updated from completed trade!');
    },
    [showToast]
  );

  const socket = useSocket(hub.username, hub.avatar, wsToken, handleSaveSynced);

  // Keep friends list synced for invites & leaderboard add buttons
  useEffect(() => {
    if (!authUser) {
      setFriendsList([]);
      return;
    }
    fetch('/api/friends', {
      headers: authHeaders(false),
      credentials: 'same-origin'
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { friends?: FriendProfile[] } | null) => {
        if (data?.friends) setFriendsList(data.friends);
      })
      .catch(() => {});
  }, [authUser, socket.friendsTick, authHeaders]);

  // Refresh account count whenever leaderboard updates
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { accountsCount?: number }) => {
        if (typeof d.accountsCount === 'number') setTotalAccounts(d.accountsCount);
      })
      .catch(() => {});
  }, [socket.leaderboardTick]);

  // Persist HubState automatically (server for signed-in users, localStorage for guests)
  const persistState = useCallback(
    (next: HubState) => {
      if (authUser) {
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = window.setTimeout(() => {
          fetch('/api/save', {
            method: 'PUT',
            headers: authHeaders(true),
            credentials: 'same-origin',
            body: JSON.stringify({ state: next })
          })
            .then((r) => {
              if (r.status === 401) {
                wsTokenRef.current = null;
                setAuthUser(null);
                setWsToken(null);
                setFriendsList([]);
                showToast('Session expired — please sign in again.');
                setAuthModalOpen(true);
              }
            })
            .catch(() => {});
        }, 250);
      } else {
        try {
          localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
    },
    [authUser, authHeaders, showToast]
  );

  const updateHub = useCallback(
    (updater: (prev: HubState) => HubState) => {
      setHub((prev) => {
        const next = updater(prev);
        persistState(next);
        return next;
      });
    },
    [persistState]
  );

  const handleAuthSuccess = (
    user: { id: string; username: string },
    state: unknown,
    token?: string
  ) => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (token) {
      wsTokenRef.current = token;
      setWsToken(token);
    }
    setAuthUser(user);
    if (state && typeof state === 'object') {
      setHub(state as HubState);
    }
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { accountsCount?: number }) => {
        if (typeof d.accountsCount === 'number') setTotalAccounts(d.accountsCount);
      })
      .catch(() => {});
    showToast(`Signed in as ${user.username}!`);
  };

  const handleLogout = async () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: authHeaders(true),
      credentials: 'same-origin',
      body: '{}'
    }).catch(() => {});
    wsTokenRef.current = null;
    setAuthUser(null);
    setWsToken(null);
    setFriendsList([]);
    setHub(loadInitialGuestState());
    showToast('Signed out.');
  };

  const handleClaimDailyLogin = () => {
    const today = getTodayDateStr();
    if (hub.dailyRewardLastDate === today) return;
    sfx.win();
    updateHub((prev) => ({
      ...prev,
      coins: prev.coins + DAILY_LOGIN_COINS,
      dailyRewardLastDate: today
    }));
    showToast(`+${DAILY_LOGIN_COINS} Daily Coins claimed!`);
  };

  const handleClaimChallenge = (key: 'pack' | 'guess' | 'ttt') => {
    const today = getTodayDateStr();
    if (hub.dailyChallenges.date !== today) return;
    if (!hub.dailyChallenges.tasks[key] || hub.dailyChallenges.claimed[key]) return;
    sfx.correct();
    updateHub((prev) => ({
      ...prev,
      coins: prev.coins + DAILY_CHALLENGE_COINS,
      dailyChallenges: {
        ...prev.dailyChallenges,
        claimed: { ...prev.dailyChallenges.claimed, [key]: true }
      }
    }));
    showToast(`Challenge reward: +${DAILY_CHALLENGE_COINS} Coins!`);
  };

  const handleOpenPack = (pack: PackConfig): Player[] | null => {
    if (hub.coins < pack.price) {
      showToast(`Need ${pack.price} Coins for ${pack.name}!`);
      return null;
    }
    sfx.packOpen();
    const pulled = drawRandomPackPlayers(pack);
    const today = getTodayDateStr();

    updateHub((prev) => {
      const nextInv = { ...prev.inventory };
      for (const p of pulled) {
        nextInv[p.name] = (nextInv[p.name] || 0) + 1;
      }
      const dc =
        prev.dailyChallenges.date === today
          ? prev.dailyChallenges
          : { date: today, tasks: { pack: false, guess: false, ttt: false }, claimed: { pack: false, guess: false, ttt: false } };

      return {
        ...prev,
        coins: prev.coins - pack.price,
        inventory: nextInv,
        stats: {
          ...prev.stats,
          packsOpened: prev.stats.packsOpened + 1
        },
        dailyChallenges: {
          ...dc,
          tasks: { ...dc.tasks, pack: true }
        }
      };
    });
    return pulled;
  };

  const handleToggleLineup = (playerName: string) => {
    updateHub((prev) => {
      const exists = prev.lineup.includes(playerName);
      let nextLineup: string[];
      if (exists) {
        nextLineup = prev.lineup.filter((n) => n !== playerName);
      } else {
        if (prev.lineup.length >= 11) {
          showToast('Starting 11 is full (11/11). Remove one player first.');
          return prev;
        }
        nextLineup = [...prev.lineup, playerName];
      }
      const power = nextLineup.reduce((s, n) => s + (getPlayerByName(n)?.rating || 0), 0);
      return {
        ...prev,
        lineup: nextLineup,
        stats: {
          ...prev.stats,
          bestTeamPower: Math.max(prev.stats.bestTeamPower, power)
        }
      };
    });
  };

  const handleAutoPickBest11 = () => {
    const owned = PLAYERS_DATABASE.filter((p) => (hub.inventory[p.name] || 0) > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 11)
      .map((p) => p.name);
    if (owned.length === 0) {
      showToast('Your inventory is empty! Open packs to collect players first.');
      return;
    }
    const power = owned.reduce((s, n) => s + (getPlayerByName(n)?.rating || 0), 0);
    sfx.correct();
    updateHub((prev) => ({
      ...prev,
      lineup: owned,
      stats: {
        ...prev.stats,
        bestTeamPower: Math.max(prev.stats.bestTeamPower, power)
      }
    }));
    showToast(`Auto-picked Best 11 (${power} Power)!`);
  };

  const handleFinishGame = useCallback(
    (
      gameId: GameId,
      score: number,
      meta?: {
        won?: boolean;
        solvedCount?: number;
        auctionResult?: 'win' | 'draw' | 'loss';
        streak?: number;
        isFriendDuel?: boolean;
        label?: string;
      }
    ): number => {
      const prize = calculateArenaPrize(gameId, score, meta);
      const friendBonus = meta?.isFriendDuel && meta?.won ? FRIEND_DUEL_WIN_BONUS : 0;
      const totalCoins = prize.coins + friendBonus;
      const today = getTodayDateStr();

      updateHub((prev) => {
        const dc =
          prev.dailyChallenges.date === today
            ? prev.dailyChallenges
            : { date: today, tasks: { pack: false, guess: false, ttt: false }, claimed: { pack: false, guess: false, ttt: false } };

        const nextStats = {
          ...prev.stats,
          totalPoints: prev.stats.totalPoints + Math.max(0, Math.round(score)),
          gamesPlayed: prev.stats.gamesPlayed + 1,
          gamesWon: prev.stats.gamesWon + (meta?.won ? 1 : 0),
          bestGuessScore:
            gameId === 'guess-player'
              ? Math.max(prev.stats.bestGuessScore, score)
              : prev.stats.bestGuessScore,
          guessGamesPlayed:
            gameId === 'guess-player' ? prev.stats.guessGamesPlayed + 1 : prev.stats.guessGamesPlayed,
          tttWins: gameId === 'tictactoe' && meta?.won ? prev.stats.tttWins + 1 : prev.stats.tttWins,
          tttPlayed: gameId === 'tictactoe' ? prev.stats.tttPlayed + 1 : prev.stats.tttPlayed,
          auctionWins:
            gameId === 'auction' && meta?.auctionResult === 'win'
              ? prev.stats.auctionWins + 1
              : prev.stats.auctionWins,
          auctionPlayed: gameId === 'auction' ? prev.stats.auctionPlayed + 1 : prev.stats.auctionPlayed,
          bestStreak: Math.max(prev.stats.bestStreak, meta?.streak || 0)
        };

        const historyItem = {
          date: new Date().toISOString(),
          mode: meta?.label || gameId,
          result: meta?.won ? 'Win' : meta?.auctionResult === 'draw' ? 'Draw' : 'Played',
          score: Math.round(score),
          coins: totalCoins,
          won: Boolean(meta?.won)
        };

        return {
          ...prev,
          coins: prev.coins + totalCoins,
          stats: nextStats,
          dailyChallenges: {
            ...dc,
            tasks: {
              ...dc.tasks,
              guess: dc.tasks.guess || gameId === 'guess-player',
              ttt: dc.tasks.ttt || gameId === 'tictactoe'
            }
          },
          matchHistory: [historyItem, ...prev.matchHistory].slice(0, 25)
        };
      });

      showToast(`+${totalCoins} Coins earned!`);
      return totalCoins;
    },
    [updateHub, showToast]
  );

  const handleResetClub = async () => {
    if (authUser) {
      try {
        const res = await fetch('/api/save/reset', {
          method: 'POST',
          headers: authHeaders(true),
          credentials: 'same-origin',
          body: '{}'
        });
        const data = (await res.json()) as { state?: HubState };
        if (res.ok && data.state) {
          setHub(data.state);
          showToast('Club reset cleanly.');
          return;
        }
      } catch {
        // ignore
      }
    }
    const fresh = createDefaultHubState(hub.username);
    setHub(fresh);
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Club reset cleanly.');
  };

  const navigate = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== 'games') setActiveGame(null);
    if (tab === 'auction') {
      setActiveTab('games');
      setActiveGame('auction');
    }
  };

  const launchGame = (id: GameId) => {
    setActiveTab('games');
    setActiveGame(id);
  };

  const handleInviteFriend = useCallback(
    (friendId: string, gameId: GameId) => {
      setActiveTab('games');
      setActiveGame(gameId);
      socket.send({ type: 'invite:send', toUserId: friendId, gameId });
      showToast('Live game invite sent to your friend!');
    },
    [socket, showToast]
  );

  const handleAcceptMatchInvite = useCallback(
    (inv: PendingMatchInvite) => {
      socket.dismissInvite(inv.id);
      setActiveTab('games');
      setActiveGame(inv.gameId);
      if (inv.gameId === 'tictactoe') {
        socket.send({ type: 'ttt:join', code: inv.roomCode });
      } else if (inv.gameId === 'auction') {
        socket.send({ type: 'auc:join', code: inv.roomCode });
      } else if (inv.gameId === 'penalty') {
        socket.send({ type: 'pen:join', code: inv.roomCode });
      } else {
        socket.send({ type: 'duel:join', gameId: inv.gameId, code: inv.roomCode });
      }
      sfx.click();
    },
    [socket]
  );

  const handleAddFriendQuick = useCallback(
    async (userId: string) => {
      if (!authUser) {
        setAuthModalOpen(true);
        showToast('Sign in to add friends.');
        return;
      }
      try {
        const res = await fetch('/api/friends/request', {
          method: 'POST',
          headers: authHeaders(true),
          credentials: 'same-origin',
          body: JSON.stringify({ toUserId: userId })
        });
        const data = (await res.json()) as { error?: string; status?: string };
        if (!res.ok) {
          showToast(data.error || 'Could not send request.');
          return;
        }
        showToast(data.status === 'accepted' ? 'Friend added!' : 'Friend request sent!');
      } catch {
        showToast('Network error.');
      }
    },
    [authUser, authHeaders, showToast]
  );

  const desktopLinks: { id: NavTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'games', label: 'Games' },
    { id: 'packs', label: 'Packs' },
    { id: 'inventory', label: 'Squad' },
    { id: 'friends', label: 'Friends' },
    { id: 'leaderboard', label: 'Ranks' },
    { id: 'profile', label: 'Profile' },
    { id: 'settings', label: 'Settings' }
  ];

  return (
    <div className="min-h-dvh flex flex-col pb-[74px] md:pb-8">
      {/* Compact Sticky Header (48px height -> well inside 15% mobile budget) */}
      <header className="sticky top-0 z-40 h-12 bg-slate-950/90 backdrop-blur-md border-b border-white/10 px-3 sm:px-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2 text-left shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 font-display font-extrabold text-sm flex items-center justify-center">
            FU
          </span>
          <span className="font-display text-lg font-extrabold tracking-wide text-white hidden xs:inline sm:inline">
            FOOTBALL ULTIMATE
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {desktopLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === item.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Wallet & Account Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('packs')}
            className="h-8 px-2.5 rounded-lg bg-slate-900 border border-amber-400/35 text-xs font-bold text-amber-300 flex items-center gap-1 tabular-nums"
          >
            <Coins className="w-3.5 h-3.5" />
            {hub.coins.toLocaleString()}
          </button>

          <button
            type="button"
            onClick={() => navigate('settings')}
            aria-label="Settings"
            className="md:hidden w-8 h-8 rounded-lg bg-slate-900 border border-white/10 text-slate-300 flex items-center justify-center"
          >
            <Settings className="w-4 h-4" />
          </button>

          {authUser ? (
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="h-8 px-2.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-300 flex items-center gap-1 max-w-[120px]"
            >
              <span>{hub.avatar}</span>
              <span className="truncate">{authUser.username}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="h-8 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-5 pt-4">
        {/* Live Incoming Friend Match Invites */}
        {socket.pendingInvites.length > 0 && (
          <div className="mb-3 space-y-2">
            {socket.pendingInvites.map((inv) => (
              <div
                key={inv.id}
                className="bg-emerald-950/90 border border-emerald-400/55 rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-lg"
              >
                <div className="flex items-center gap-2.5 text-xs text-white">
                  <span className="text-lg">{inv.fromAvatar}</span>
                  <span>
                    <strong>{inv.fromUsername}</strong> invited you to{' '}
                    <strong className="text-emerald-300">{inv.gameTitle}</strong>!
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAcceptMatchInvite(inv)}
                    className="min-h-[34px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept & Join
                  </button>
                  <button
                    type="button"
                    onClick={() => socket.dismissInvite(inv.id)}
                    aria-label="Decline invite"
                    className="min-h-[34px] w-8 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            hub={hub}
            isSignedIn={Boolean(authUser)}
            totalAccounts={totalAccounts}
            onClaimDailyLogin={handleClaimDailyLogin}
            onClaimChallenge={handleClaimChallenge}
            onNavigate={navigate}
            onLaunchGame={launchGame}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {activeTab === 'games' && !activeGame && (
          <div className="space-y-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-emerald-400" /> All 14 Football Games
              </h1>
              <p className="text-xs text-slate-400">
                Every game mode includes <strong className="text-emerald-400">1v1 with Friends</strong> live rooms!
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {GAMES_CATALOG.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGame(g.id)}
                  className="text-left rounded-2xl bg-slate-900/90 border border-white/10 hover:border-emerald-400/60 p-4 space-y-1.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold text-white">{g.title}</span>
                    {g.id === 'auction' ? (
                      <Gavel className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : g.id === 'penalty' ? (
                      <Target className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Swords className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{g.desc}</p>
                  <div className="text-[11px] font-bold text-emerald-400 pt-0.5">{g.badge}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'games' && activeGame && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  socket.clearDuelRoom();
                  socket.clearTttRoom();
                  socket.clearAucRoom();
                  socket.clearPenRoom();
                  setActiveGame(null);
                }}
                className="min-h-[38px] px-3 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> All Games
              </button>
              <h2 className="font-display text-xl font-bold text-white truncate">
                {GAMES_CATALOG.find((g) => g.id === activeGame)?.title}
              </h2>
            </div>

            {activeGame === 'penalty' && (
              <PenaltyShootoutGame
                connected={socket.connected}
                clientId={socket.clientId}
                penRoom={socket.penRoom}
                openRooms={socket.penOpenRooms}
                wsError={socket.wsError}
                friends={friendsList}
                onInviteFriend={handleInviteFriend}
                send={socket.send}
                clearPenRoom={socket.clearPenRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'guess-player' && (
              <GuessPlayerGame
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
                onSelectPlayer={setSelectedPlayer}
              />
            )}

            {activeGame === 'tictactoe' && (
              <TicTacToeGame
                connected={socket.connected}
                clientId={socket.clientId}
                tttRoom={socket.tttRoom}
                openRooms={socket.tttOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearTttRoom={socket.clearTttRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {(activeGame === 'eyes' || activeGame === 'guess-hair') && (
              <VisorGame
                gameId={activeGame}
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'country-draft' && (
              <CountryDraftGame
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'blurred-player' && (
              <BlurredPlayerGame
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'more-goals' && (
              <MoreGoalsGame
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'odd-one-out' && (
              <OddOneOutGame
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {(activeGame === 'guess-club' ||
              activeGame === 'guess-country' ||
              activeGame === 'career-quiz') && (
              <TriviaGame
                gameId={activeGame}
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'jersey-number' && (
              <JerseyNumberGame
                connected={socket.connected}
                clientId={socket.clientId}
                duelRoom={socket.duelRoom}
                openRooms={socket.duelOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearDuelRoom={socket.clearDuelRoom}
                onFinishGame={handleFinishGame}
              />
            )}

            {activeGame === 'auction' && (
              <AuctionGame
                connected={socket.connected}
                clientId={socket.clientId}
                aucRoom={socket.aucRoom}
                openRooms={socket.aucOpenRooms}
                wsError={socket.wsError}
                send={socket.send}
                clearAucRoom={socket.clearAucRoom}
                onFinishGame={handleFinishGame}
              />
            )}
          </div>
        )}

        {activeTab === 'packs' && (
          <PacksView
            coins={hub.coins}
            inventory={hub.inventory}
            lineup={hub.lineup}
            onOpenPack={handleOpenPack}
            onSelectPlayer={setSelectedPlayer}
            onToggleLineup={handleToggleLineup}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            inventory={hub.inventory}
            lineup={hub.lineup}
            onToggleLineup={handleToggleLineup}
            onAutoPickBest11={handleAutoPickBest11}
            onSelectPlayer={setSelectedPlayer}
            onOpenPacks={() => navigate('packs')}
          />
        )}

        {activeTab === 'friends' && (
          <SocialTradeView
            isSignedIn={Boolean(authUser)}
            currentUserId={authUser?.id || null}
            authToken={wsToken}
            myCoins={hub.coins}
            myInventory={hub.inventory}
            friendsTick={socket.friendsTick}
            tradesTick={socket.tradesTick}
            onOpenAuth={() => setAuthModalOpen(true)}
            onInviteFriend={handleInviteFriend}
            onRefreshState={refreshFromServer}
            onToast={showToast}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            currentUsername={hub.username}
            isSignedIn={Boolean(authUser)}
            leaderboardTick={socket.leaderboardTick}
            friendIds={friendsList.map((f) => f.userId)}
            onAddFriend={handleAddFriendQuick}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            hub={hub}
            isSignedIn={Boolean(authUser)}
            onChangeAvatar={(avatar) => updateHub((p) => ({ ...p, avatar }))}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            hub={hub}
            isSignedIn={Boolean(authUser)}
            onToggleMute={() => updateHub((p) => ({ ...p, muted: !p.muted }))}
            onResetClub={handleResetClub}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation Bar (58px, <= 15% budget) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[58px] bg-slate-950/95 backdrop-blur-md border-t border-white/10 grid grid-cols-6 px-1">
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'games', label: 'Games', Icon: Gamepad2 },
            { id: 'packs', label: 'Packs', Icon: Package },
            { id: 'inventory', label: 'Squad', Icon: Shield },
            { id: 'friends', label: 'Friends', Icon: Users },
            { id: 'leaderboard', label: 'Ranks', Icon: Trophy }
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
                active ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-emerald-400/50 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* Username & Password Account Modal (No Google Sign-In) */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        guestState={hub}
      />

      {/* Player Card Detail Modal */}
      <PlayerDetailModal
        player={selectedPlayer}
        ownedCount={selectedPlayer ? hub.inventory[selectedPlayer.name] || 0 : 0}
        inLineup={selectedPlayer ? hub.lineup.includes(selectedPlayer.name) : false}
        onClose={() => setSelectedPlayer(null)}
        onToggleLineup={handleToggleLineup}
      />
    </div>
  );
}

export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Icon';

export interface Player {
  name: string;
  country: string;
  flagCode: string;
  flagUrl: string;
  position: string;
  league: string;
  club: string;
  playerImageUrl: string;
  clubLogoUrl: string;
  leagueLogoUrl: string;
  status: 'Current Star' | 'Icon';
  info: string;
  jerseyNumber: number;
  isIcon: boolean;
  rating: number;
  rarity: Rarity;
  clubsPlayed: string[];
}

export type GameId =
  | 'guess-player'
  | 'tictactoe'
  | 'eyes'
  | 'guess-hair'
  | 'guess-club'
  | 'guess-country'
  | 'career-quiz'
  | 'country-draft'
  | 'blurred-player'
  | 'more-goals'
  | 'odd-one-out'
  | 'auction'
  | 'penalty'
  | 'jersey-number';

export type NavTab =
  | 'home'
  | 'games'
  | 'packs'
  | 'inventory'
  | 'friends'
  | 'auction'
  | 'leaderboard'
  | 'profile'
  | 'settings';

export interface MatchHistoryItem {
  date: string;
  mode: string;
  result: string;
  score: number;
  coins: number;
  won: boolean;
}

export interface HubStats {
  bestGuessScore: number;
  guessGamesPlayed: number;
  totalPoints: number;
  gamesPlayed: number;
  gamesWon: number;
  auctionWins: number;
  auctionPlayed: number;
  tttWins: number;
  tttPlayed: number;
  bestTeamPower: number;
  packsOpened: number;
  bestStreak: number;
}

export interface DailyChallengesState {
  date: string;
  tasks: {
    pack: boolean;
    guess: boolean;
    ttt: boolean;
  };
  claimed: {
    pack: boolean;
    guess: boolean;
    ttt: boolean;
  };
}

export interface HubState {
  username: string;
  avatar: string;
  coins: number;
  inventory: Record<string, number>;
  lineup: string[];
  stats: HubStats;
  achievements: Record<string, number>;
  dailyRewardLastDate: string;
  dailyChallenges: DailyChallengesState;
  matchHistory: MatchHistoryItem[];
  muted: boolean;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar: string;
  points: number;
  bestGuessScore: number;
  tttWins: number;
  auctionWins: number;
  bestPower: number;
  gamesPlayed: number;
  winPct: number;
  updatedAt: number;
}

export interface TttCategory {
  type: 'club' | 'country' | 'league';
  value: string;
  img: string;
  isFlag: boolean;
}

export interface TttCellEntry {
  owner: 1 | 2;
  playerName: string;
}

export interface PackConfig {
  id: string;
  cssClass: string;
  name: string;
  price: number;
  count: number;
  guarantee: Rarity[] | null;
  weights: Record<Rarity, number>;
}

export interface FriendProfile {
  userId: string;
  username: string;
  avatar: string;
  online: boolean;
  totalPoints: number;
  bestPower: number;
  cardsCount: number;
}

export interface FriendRequestItem {
  id: string;
  fromUserId: string;
  fromUsername: string;
  fromAvatar: string;
  toUserId: string;
  toUsername: string;
  toAvatar: string;
  createdAt: number;
}

export interface PendingMatchInvite {
  id: string;
  fromUserId: string;
  fromUsername: string;
  fromAvatar: string;
  gameId: GameId;
  gameTitle: string;
  roomCode: string;
  createdAt: number;
}

export interface CardTradeItem {
  playerName: string;
  count: number;
}

export interface CardTradeOffer {
  id: string;
  fromUserId: string;
  fromUsername: string;
  fromAvatar: string;
  toUserId: string;
  toUsername: string;
  toAvatar: string;
  offeredCards: CardTradeItem[];
  requestedCards: CardTradeItem[];
  offeredCoins: number;
  requestedCoins: number;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  createdAt: number;
  updatedAt: number;
}

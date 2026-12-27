export type ThemeMode = 'light' | 'dark' | 'pastel';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Mythical' | 'Legendary';
export type VibeTheme = 'coquette' | 'vinyl-club' | 'prism' | 'indie-zine' | 'classic-lounge';

export type NavTab =
  | 'hub'
  | 'photocards'
  | 'find-objects'
  | 'bias'
  | 'social'
  | 'scrapbook'
  | 'music-room'
  | 'friday'
  | 'museum'
  | 'leaderboards'
  | 'stats'
  | 'reviews'
  | 'settings';

export type ArtistType = 'soloist' | 'group' | 'band' | 'member' | 'duo';

export interface Artist {
  id: string;
  name: string;
  type: ArtistType;
  parentGroup?: string;
  genre: string;
  country: string;
  era: string; // e.g., '2020s', '1990s', '1970s'
  popularity: 'popular' | 'rising' | 'indie' | 'classic';
  gender: 'female' | 'male' | 'mixed' | 'nonbinary';
  wikiTitle: string;
  accentColor: string;
  tagline: string;
  yearDebut: number;
}

export interface ArtistPhoto {
  url: string | null;
  sourceUrl: string | null;
  attribution: string;
  license: string;
  cached?: boolean;
}

export interface PhotocardEnvironment {
  id: string;
  name: string;
  subtitle: string;
  query: string;
  palette: [string, string, string];
  note: string;
}

export interface Photocard {
  id: string;
  artistId: string;
  rarity: Rarity;
  environmentId: string;
  pulledAt: string;
  editionNumber: number;
  holoCode: string;
  isFridaySpecial?: boolean;
  isBirthdaySpecial?: boolean;
  isFavorite?: boolean;
  customCaption?: string;
  sellValue: number;
  scoreValue: number;
}

export interface GemTransaction {
  id: string;
  amount: number;
  reason: string;
  timestamp: string;
}

export interface BiasState {
  artistId: string | null;
  level: number;
  xp: number;
  points: number;
  streakDays: number;
  lastCheckIn: string | null;
  unlockedMilestones: number[];
  completedMissionIds: string[];
  photoTier?: number;
  savedPhotoUrl?: string | null;
}

export interface BiasChallenge {
  id: string;
  kind: 'personal' | 'versus';
  title: string;
  artistId: string;
  targetDays: number;
  currentProgress: number;
  opponentName?: string;
  opponentUsername?: string;
  opponentArtistId?: string;
  opponentProgress?: number;
  rewardGems: number;
  status: 'active' | 'completed';
  createdAt: string;
  claimed?: boolean;
}

export interface ScrapbookItem {
  id: string;
  type: 'card' | 'note' | 'doodle' | 'sticker';
  x: number; // percent 0..92
  y: number; // percent 0..88
  rotation: number;
  scale: number;
  cardId?: string;
  text?: string;
  color?: string;
  doodleKind?: 'star' | 'heart' | 'note' | 'vinyl' | 'flower' | 'spark' | 'crown' | 'tape';
}

export interface MusicRoomItem {
  id: string;
  kind:
    | 'turntable'
    | 'speakers'
    | 'plant'
    | 'lamp'
    | 'poster'
    | 'bookshelf'
    | 'guitar'
    | 'vinyl-crate'
    | 'neon-sign'
    | 'fairy-lights'
    | 'rug'
    | 'plush'
    | 'keyboard'
    | 'polaroid-wall';
  x: number;
  y: number;
  scale: number;
  label?: string;
  color?: string;
}

export interface MusicRoomConfig {
  wallColor: string;
  floorColor: string;
  wallPhotoUrl: string | null;
  lighting: 'warm' | 'cool' | 'sunset' | 'cozy';
  ambientSound: 'none' | 'vinyl' | 'lofi' | 'chords';
  items: MusicRoomItem[];
}

export interface FriendPrivacy {
  profileVisibility: 'everyone' | 'friends' | 'private';
  allowFriendRequests: boolean;
  showBias: boolean;
  showBestCard: boolean;
  showActivity: boolean;
}

export interface FriendUser {
  id: string;
  username: string;
  displayName: string;
  country: string;
  level: number;
  biasName: string;
  bestCardRarity: Rarity;
  gemsEarned: number;
  roundsWon: number;
  avatarColor: string;
  frameId: string;
  bio: string;
  online: boolean;
}

export interface FriendRequest {
  id: string;
  fromId: string;
  fromUsername: string;
  fromDisplayName: string;
  toId: string;
  toUsername: string;
  toDisplayName: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface FriendCompetition {
  id: string;
  friendId: string;
  friendName: string;
  mode: 'find-objects' | 'bias-streak' | 'photocard-score';
  myScore: number;
  friendScore: number;
  rewardGems: number;
  status: 'active' | 'won' | 'lost';
  createdAt: string;
}

export interface UserPreferences {
  language: string;
  gender: string;
  country: string;
  age: string;
  birthday: string; // MM-DD
  favoriteArtistIds: string[];
  themeMode: ThemeMode;
  vibeTheme: VibeTheme;
  keepVibeWhenChangingGender: boolean;
  accentColor: string;
  bgStyle: 'solid' | 'gradient' | 'multicolor' | 'photo';
  bgColorA: string;
  bgColorB: string;
  bgColorC: string;
  bgPhotoDataUrl: string | null;
  seasonalAnimations: boolean;
  seasonOverride: Season | 'auto';
  reducedMotion: boolean;
  soundEnabled: boolean;
  birthdayPreview: boolean;
  fridayEventPreview: boolean;
  onboardingCompleted: boolean;
}

export interface AccountProfile {
  id: string;
  provider: 'google' | 'apple' | 'facebook' | 'email' | 'tiktok' | 'local';
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  avatarColor: string;
  frameId: string;
  unlockedFrames: string[];
  badges: string[];
  bio: string;
  level: number;
  xp: number;
  createdAt: string;
  displayNameChanges?: string[];
}

export interface GameStats {
  roundsPlayed: number;
  roundsWon: number;
  bestTimeSeconds: number | null;
  totalItemsFound: number;
  cardsOpened: number;
  cardsSold: number;
  gemsEarned: number;
  gemsSpent: number;
  mysteryBoxesOpened: number;
  fridayEventsJoined: number;
  reviewsSubmitted: number;
  streakBest: number;
}

export interface PlayerState {
  account: AccountProfile;
  preferences: UserPreferences;
  gems: number;
  gemHistory: GemTransaction[];
  photocards: Photocard[];
  wishlistArtistIds: string[];
  showcaseCardIds: string[];
  bestCardId: string | null;
  bias: BiasState;
  biasChallenges: BiasChallenge[];
  scrapbookItems: ScrapbookItem[];
  musicRoom: MusicRoomConfig;
  claimedDailyDays: number[];
  lastDailyClaimDate: string | null;
  claimedAchievementIds: string[];
  claimedBirthdayYear: number | null;
  claimedFridayDate: string | null;
  claimedSurpriseIds: string[];
  mysteryBoxLastClaimDate: string | null;
  friends: string[]; // IDs of accepted friends ONLY
  blockedIds: string[];
  privacy: FriendPrivacy;
  friendCompetitions: FriendCompetition[];
  stats: GameStats;
  updatedAt: string;
}

export interface ReviewEntry {
  id: string;
  authorName: string;
  authorUsername: string;
  rating: number;
  text: string;
  createdAt: string;
  response: {
    verdict: 'praise' | 'verified_issue' | 'false_claim' | 'mixed';
    apologyMade: boolean;
    thanksGiven: boolean;
    refutedClaim: boolean;
    replyText: string;
    fixAppliedLabel: string | null;
    fixActionId: string | null;
    source: 'ai' | 'fact-check';
  };
}

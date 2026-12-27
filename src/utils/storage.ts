import {
  AccountProfile,
  MusicRoomConfig,
  PlayerState,
  UserPreferences,
} from '../types';

const ACCOUNTS_KEY = 'beatbook_accounts_v1';
const ACTIVE_ACCOUNT_KEY = 'beatbook_active_account_v1';
const SYNC_QUEUE_KEY = 'beatbook_sync_queue_v1';
const STATE_PREFIX = 'beatbook_state_v1_';

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}

export function createDefaultPreferences(): UserPreferences {
  return {
    language: 'English',
    gender: 'Prefer not to say',
    country: 'United States',
    age: '',
    birthday: '',
    favoriteArtistIds: [],
    themeMode: 'light',
    vibeTheme: 'classic-lounge',
    keepVibeWhenChangingGender: false,
    accentColor: '#e11d48',
    bgStyle: 'solid',
    bgColorA: '#faf6f0',
    bgColorB: '#fce7f3',
    bgColorC: '#e0f2fe',
    bgPhotoDataUrl: null,
    seasonalAnimations: true,
    seasonOverride: 'auto',
    reducedMotion: false,
    soundEnabled: true,
    birthdayPreview: false,
    fridayEventPreview: false,
    onboardingCompleted: false,
  };
}

export function createDefaultMusicRoom(): MusicRoomConfig {
  return {
    wallColor: '#f5efe6',
    floorColor: '#c9a982',
    wallPhotoUrl: null,
    lighting: 'warm',
    ambientSound: 'none',
    items: [
      {id: 'mr_1', kind: 'turntable', x: 22, y: 66, scale: 1.05, label: 'Vinyl Deck', color: '#1c1917'},
      {id: 'mr_2', kind: 'speakers', x: 10, y: 68, scale: 1, label: 'Bookshelf Speaker', color: '#334155'},
      {id: 'mr_3', kind: 'plant', x: 84, y: 66, scale: 1.1, label: 'Monstera', color: '#15803d'},
      {id: 'mr_4', kind: 'poster', x: 46, y: 28, scale: 1.05, label: 'Tour Poster', color: '#e11d48'},
      {id: 'mr_5', kind: 'fairy-lights', x: 50, y: 11, scale: 1.25, label: 'Fairy Lights', color: '#fbbf24'},
      {id: 'mr_6', kind: 'vinyl-crate', x: 64, y: 74, scale: 1, label: 'LP Crate', color: '#92400e'},
      {id: 'mr_7', kind: 'rug', x: 50, y: 84, scale: 1.15, label: 'Woven Rug', color: '#b45309'},
    ],
  };
}

export function createNewPlayerState(partial?: Partial<AccountProfile>): PlayerState {
  const id = partial?.id ?? uid('usr');
  const username = partial?.username ?? `listener${id.slice(-4)}`;
  const displayName = partial?.displayName ?? 'Vinyl Collector';
  const account: AccountProfile = {
    id,
    provider: partial?.provider ?? 'local',
    username,
    displayName,
    email: partial?.email ?? '',
    avatarUrl: partial?.avatarUrl ?? null,
    avatarColor: partial?.avatarColor ?? '#e11d48',
    frameId: partial?.frameId ?? 'frame-classic',
    unlockedFrames: partial?.unlockedFrames ?? ['frame-classic'],
    badges: partial?.badges ?? ['New Collector'],
    bio: partial?.bio ?? 'Collecting sounds, ticket stubs, and global photocards.',
    level: partial?.level ?? 1,
    xp: partial?.xp ?? 0,
    createdAt: partial?.createdAt ?? new Date().toISOString(),
  };

  return {
    account,
    preferences: createDefaultPreferences(),
    gems: 60, // generous starter gems so user can immediately open photocards!
    gemHistory: [
      {id: uid('tx'), amount: 60, reason: 'Starter Welcome Gift', timestamp: new Date().toISOString()},
    ],
    photocards: [],
    wishlistArtistIds: [],
    showcaseCardIds: [],
    bestCardId: null,
    bias: {
      artistId: null,
      level: 1,
      xp: 0,
      points: 20,
      streakDays: 0,
      lastCheckIn: null,
      unlockedMilestones: [],
      completedMissionIds: [],
    },
    biasChallenges: [
      {
        id: 'ch_starter_1',
        kind: 'personal',
        title: '3-Day Listening Streak',
        artistId: 'illit',
        targetDays: 3,
        currentProgress: 0,
        rewardGems: 25,
        status: 'active',
        createdAt: new Date().toISOString(),
      },
    ],
    scrapbookItems: [
      {id: 'sb_note_1', type: 'note', x: 8, y: 12, rotation: -3, scale: 1, text: 'My favorite vinyl memories & pulled photocards', color: '#fef08a'},
      {id: 'sb_doodle_1', type: 'doodle', x: 76, y: 14, rotation: 8, scale: 1.15, doodleKind: 'vinyl', color: '#1c1917'},
      {id: 'sb_doodle_2', type: 'doodle', x: 64, y: 72, rotation: -6, scale: 1, doodleKind: 'note', color: '#e11d48'},
    ],
    musicRoom: createDefaultMusicRoom(),
    claimedDailyDays: [],
    lastDailyClaimDate: null,
    claimedAchievementIds: [],
    claimedBirthdayYear: null,
    claimedFridayDate: null,
    claimedSurpriseIds: [],
    mysteryBoxLastClaimDate: null,
    friends: [], // strictly empty — nobody is added automatically!
    blockedIds: [],
    privacy: {
      profileVisibility: 'everyone',
      allowFriendRequests: true,
      showBias: true,
      showBestCard: true,
      showActivity: true,
    },
    friendCompetitions: [],
    stats: {
      roundsPlayed: 0,
      roundsWon: 0,
      bestTimeSeconds: null,
      totalItemsFound: 0,
      cardsOpened: 0,
      cardsSold: 0,
      gemsEarned: 60,
      gemsSpent: 0,
      mysteryBoxesOpened: 0,
      fridayEventsJoined: 0,
      reviewsSubmitted: 0,
      streakBest: 0,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function listSavedAccounts(): AccountProfile[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAccountSummary(profile: AccountProfile) {
  const existing = listSavedAccounts().filter((a) => a.id !== profile.id);
  const next = [profile, ...existing];
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
    localStorage.setItem(ACTIVE_ACCOUNT_KEY, profile.id);
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function getActiveAccountId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ACCOUNT_KEY);
  } catch {
    return null;
  }
}

export function loadPlayerState(accountId?: string | null): PlayerState {
  const id = accountId ?? getActiveAccountId();
  if (id) {
    try {
      const raw = localStorage.getItem(`${STATE_PREFIX}${id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as PlayerState;
        return {
          ...createNewPlayerState(parsed.account),
          ...parsed,
          preferences: {...createDefaultPreferences(), ...parsed.preferences},
          musicRoom: {...createDefaultMusicRoom(), ...parsed.musicRoom},
        };
      }
    } catch {
      // fall through
    }
  }
  const fresh = createNewPlayerState();
  persistPlayerState(fresh);
  return fresh;
}

export function persistPlayerState(state: PlayerState) {
  const updated = {...state, updatedAt: new Date().toISOString()};
  try {
    localStorage.setItem(`${STATE_PREFIX}${updated.account.id}`, JSON.stringify(updated));
    saveAccountSummary(updated.account);
  } catch {
    // handle quota gracefully (e.g., trim huge photo data URLs only if needed)
    try {
      const trimmed = {
        ...updated,
        preferences: {...updated.preferences, bgPhotoDataUrl: null},
      };
      localStorage.setItem(`${STATE_PREFIX}${updated.account.id}`, JSON.stringify(trimmed));
      saveAccountSummary(trimmed.account);
    } catch {
      // ignore
    }
  }
}

export function deleteLocalAccount(accountId: string): PlayerState {
  try {
    localStorage.removeItem(`${STATE_PREFIX}${accountId}`);
    const remaining = listSavedAccounts().filter((a) => a.id !== accountId);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(remaining));
    if (remaining.length > 0) {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, remaining[0].id);
      return loadPlayerState(remaining[0].id);
    }
    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
  } catch {
    // ignore
  }
  const fresh = createNewPlayerState();
  persistPlayerState(fresh);
  return fresh;
}

export function queueOfflineSync(action: {type: string; payload?: Record<string, unknown>}) {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.push({...action, queuedAt: new Date().toISOString()});
    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(list.slice(-120)));
  } catch {
    // ignore
  }
}

export function getOfflineQueueCount(): number {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    return list.length;
  } catch {
    return 0;
  }
}

export function clearOfflineQueue() {
  try {
    localStorage.setItem(SYNC_QUEUE_KEY, '[]');
  } catch {
    // ignore
  }
}

export async function syncWithServer(state: PlayerState): Promise<{ok: boolean; syncedAt: string; message: string}> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {ok: false, syncedAt: new Date().toISOString(), message: 'Offline — changes queued safely on this device.'};
  }
  try {
    const queueRaw = localStorage.getItem(SYNC_QUEUE_KEY);
    const queue = queueRaw ? JSON.parse(queueRaw) : [];
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({state, queue}),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    clearOfflineQueue();
    return {ok: true, syncedAt: new Date().toISOString(), message: 'All progress synced.'};
  } catch {
    return {ok: false, syncedAt: new Date().toISOString(), message: 'Could not reach server — saved locally.'};
  }
}

export function compressImageFile(file: File, maxSize = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

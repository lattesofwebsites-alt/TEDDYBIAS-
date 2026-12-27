import React, {useCallback, useEffect, useState} from 'react';
import {ARTISTS, pickRandomArtist} from './data/artists';
import {
  ENVIRONMENTS,
  PACK_3_COST,
  PHOTOCARD_COST,
  RARITY_CONFIG,
  SEASON_INFO,
  VIBE_THEMES,
  getSeasonForCountry,
  getVibeDef,
  isRealFriday,
} from './data/config';
import {
  TreasureId,
  getTreasureBg,
  getTreasurePalette,
  loadTreasureId,
  saveTreasureId,
} from './data/treasure';
import {
  AccountProfile,
  BiasChallenge,
  NavTab,
  Photocard,
  PlayerState,
  Rarity,
  UserPreferences,
} from './types';
import {sfx, stopAmbient} from './utils/audio';
import {
  createNewPlayerState,
  deleteLocalAccount,
  getOfflineQueueCount,
  loadPlayerState,
  persistPlayerState,
  queueOfflineSync,
  syncWithServer,
  todayKey,
  uid,
} from './utils/storage';
import {AccountModal} from './components/AccountModal';
import {clearPhotoMemoryCache} from './components/ArtistPhotoView';
import {AuthGateModal, SignInProvider} from './components/AuthGateModal';
import {BiasView} from './components/BiasView';
import {LeaderboardsView, MuseumView, StatsView} from './components/ExtrasViews';
import {FanCardModal} from './components/FanCardModal';
import {FindObjectsGame} from './components/FindObjectsGame';
import {FridayGalaView} from './components/FridayGalaView';
import {HubView} from './components/HubView';
import {MusicRoomView} from './components/MusicRoomView';
import {PhotocardsView} from './components/PhotocardsView';
import {ReviewsView} from './components/ReviewsView';
import {ScrapbookView} from './components/ScrapbookView';
import {SeasonalOverlay} from './components/SeasonalOverlay';
import {SettingsView} from './components/SettingsView';
import {SocialView} from './components/SocialView';
import {PageDecorBanner, VibeBackgroundDecor, VibeEmblem} from './components/ThemeDecorations';
import {TreasureQuizModal} from './components/TreasureQuizModal';
import {TreasureSpinModal, canClaimFreeDailySpin} from './components/TreasureSpinModal';
import {WelcomeModal} from './components/WelcomeModal';
import {ArrowLeft, Gem, Menu, WifiOff, X} from 'lucide-react';

const RARITY_RANK: Record<Rarity, number> = {
  Common: 1,
  Uncommon: 2,
  Rare: 3,
  Mythical: 4,
  Legendary: 5,
};

function rollRarity(isFridayGala: boolean): Rarity {
  const entries = (Object.keys(RARITY_CONFIG) as Rarity[]).map((r) => ({
    r,
    w: isFridayGala ? RARITY_CONFIG[r].fridayWeight : RARITY_CONFIG[r].weight,
  }));
  const total = entries.reduce((s, e) => s + e.w, 0);
  let pick = Math.random() * total;
  for (const e of entries) {
    pick -= e.w;
    if (pick <= 0) return e.r;
  }
  return 'Common';
}

export default function App() {
  const [state, setState] = useState<PlayerState>(() => loadPlayerState());
  const [activeTab, setActiveTab] = useState<NavTab>('bias');
  const [navHistory, setNavHistory] = useState<NavTab[]>([]);
  const navigateTo = useCallback((tab: NavTab) => {
    setActiveTab((cur) => {
      if (cur !== tab) {
        setNavHistory((h) => [...h.slice(-14), cur]);
      }
      return tab;
    });
  }, []);
  const handleBack = useCallback(() => {
    setNavHistory((h) => {
      if (h.length === 0) {
        setActiveTab('bias');
        return h;
      }
      const prev = h[h.length - 1];
      setActiveTab(prev);
      return h.slice(0, -1);
    });
  }, []);
  const [showWelcome, setShowWelcome] = useState(() => !loadPlayerState().preferences.onboardingCompleted);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showSpinModal, setShowSpinModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showFanCardModal, setShowFanCardModal] = useState(false);
  const [spinTick, setSpinTick] = useState(0);
  const [treasureId, setTreasureId] = useState<TreasureId>(() => loadTreasureId());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lastSyncMsg, setLastSyncMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [photoRefreshTick, setPhotoRefreshTick] = useState(0);
  const [spotlightSeed, setSpotlightSeed] = useState(1);

  const handleChangeTreasure = useCallback((id: TreasureId) => {
    setTreasureId(id);
    saveTreasureId(id);
  }, []);

  const treasurePalette = getTreasurePalette(treasureId);
  const requiresAuth = state.account.provider === 'local';
  const dailySpinReady = spinTick >= 0 && canClaimFreeDailySpin(state.account.id);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3400);
  }, []);

  // Persist every state change locally immediately for offline safety
  useEffect(() => {
    persistPlayerState(state);
  }, [state]);

  // Silently auto-sync level, bias, and unlocked photo to server whenever they change
  useEffect(() => {
    if (!isOnline || requiresAuth) return;
    const timer = window.setTimeout(() => {
      syncWithServer(state).catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, [
    isOnline,
    requiresAuth,
    state.bias.artistId,
    state.bias.level,
    state.bias.xp,
    state.bias.points,
    state.bias.photoTier,
    state.bias.savedPhotoUrl,
  ]);

  // Apply theme mode, active vibe palette, and custom accent color onto document root
  useEffect(() => {
    const root = document.documentElement;
    const vibeDef = getVibeDef(state.preferences.vibeTheme);
    root.classList.remove('dark', 'pastel');
    if (state.preferences.themeMode === 'dark') root.classList.add('dark');
    if (state.preferences.themeMode === 'pastel') root.classList.add('pastel');
    root.style.setProperty('--accent', state.preferences.accentColor || vibeDef.accent);
    root.style.setProperty('--vibe-secondary', vibeDef.secondary);
    root.style.setProperty('--vibe-tertiary', vibeDef.tertiary);
    root.style.setProperty('--tape-a', vibeDef.tapeA);
    root.style.setProperty('--tape-b', vibeDef.tapeB);
    const canvas =
      state.preferences.themeMode === 'dark'
        ? vibeDef.canvasDark
        : state.preferences.themeMode === 'pastel'
        ? vibeDef.canvasPastel
        : vibeDef.canvasLight;
    root.style.setProperty('--bg-canvas', canvas);
  }, [state.preferences.themeMode, state.preferences.vibeTheme, state.preferences.accentColor]);

  // Connectivity tracking & auto-sync on reconnect
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      const res = await syncWithServer(state);
      setLastSyncMsg(res.message);
      if (res.ok) showToast('Back online — progress synced!');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('Offline mode active — your game keeps saving locally.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [state, showToast]);

  // Stop ambient sound when leaving music room or hub
  useEffect(() => {
    if (activeTab !== 'music-room' && activeTab !== 'hub') stopAmbient();
  }, [activeTab]);

  const activeSeason =
    state.preferences.seasonOverride === 'auto'
      ? getSeasonForCountry(state.preferences.country)
      : state.preferences.seasonOverride;

  const isFridayGala = isRealFriday() || state.preferences.fridayEventPreview;

  const todayMMDD = `${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const isBirthday = Boolean(
    state.preferences.birthdayPreview ||
      (state.preferences.birthday && state.preferences.birthday === todayMMDD)
  );

  // Helper to mutate state + queue offline sync
  const updateState = useCallback(
    (updater: (prev: PlayerState) => PlayerState, syncAction?: string) => {
      setState((prev) => {
        const next = updater(prev);
        if (syncAction) queueOfflineSync({type: syncAction});
        return next;
      });
    },
    []
  );

  const addGems = useCallback(
    (prev: PlayerState, amount: number, reason: string): PlayerState => {
      const nextGems = Math.max(0, prev.gems + amount);
      const newXp = prev.account.xp + (amount > 0 ? Math.max(6, Math.round(amount * 1.4)) : 0);
      const xpThreshold = prev.account.level * 120;
      const leveledUp = newXp >= xpThreshold;
      return {
        ...prev,
        gems: nextGems,
        gemHistory: [
          {id: uid('tx'), amount, reason, timestamp: new Date().toISOString()},
          ...prev.gemHistory.slice(0, 60),
        ],
        account: {
          ...prev.account,
          xp: leveledUp ? newXp - xpThreshold : newXp,
          level: leveledUp ? prev.account.level + 1 : prev.account.level,
        },
        stats: {
          ...prev.stats,
          gemsEarned: amount > 0 ? prev.stats.gemsEarned + amount : prev.stats.gemsEarned,
          gemsSpent: amount < 0 ? prev.stats.gemsSpent + Math.abs(amount) : prev.stats.gemsSpent,
        },
      };
    },
    []
  );

  const handlePullCards = (count: 1 | 3): Photocard[] | null => {
    const cost = count === 3 ? PACK_3_COST : PHOTOCARD_COST;
    if (state.gems < cost) {
      showToast('Not enough Musical Gems yet — play Find Treasures to earn more!');
      return null;
    }
    const chosenIds = state.preferences.favoriteArtistIds;
    const validChosen =
      chosenIds.length > 0 && chosenIds.length < ARTISTS.length
        ? ARTISTS.filter((a) => chosenIds.includes(a.id))
        : [];
    const drawPool = validChosen.length > 0 ? validChosen : ARTISTS;

    const pulled: Photocard[] = [];
    for (let i = 0; i < count; i++) {
      const artist =
        drawPool.length === ARTISTS.length
          ? pickRandomArtist()
          : drawPool[Math.floor(Math.random() * drawPool.length)];
      const rarity = rollRarity(isFridayGala);
      const env = ENVIRONMENTS[Math.floor(Math.random() * ENVIRONMENTS.length)];
      const rc = RARITY_CONFIG[rarity];
      pulled.push({
        id: uid('pc'),
        artistId: artist.id,
        rarity,
        environmentId: env.id,
        pulledAt: new Date().toISOString(),
        editionNumber: Math.floor(1 + Math.random() * 9999),
        holoCode: `BB-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        isFridaySpecial: isFridayGala,
        isBirthdaySpecial: isBirthday,
        sellValue: rc.sellGems,
        scoreValue: rc.score,
      });
    }
    const highest = pulled.reduce((best, c) =>
      RARITY_RANK[c.rarity] > RARITY_RANK[best.rarity] ? c : best
    );
    sfx.cardPull(state.preferences.soundEnabled, highest.rarity);

    updateState((prev) => {
      let next = addGems(prev, -cost, count === 3 ? 'Opened 3-Card Pack' : 'Opened Photocard');
      const allCards = [...pulled, ...next.photocards];
      const currentBest = next.bestCardId ? allCards.find((c) => c.id === next.bestCardId) : null;
      const newBest = pulled.reduce(
        (b, c) => (!b || RARITY_RANK[c.rarity] > RARITY_RANK[b.rarity] ? c : b),
        currentBest ?? null
      );
      const unlockedFrames = new Set(next.account.unlockedFrames);
      if (highest.rarity === 'Mythical' || highest.rarity === 'Legendary') unlockedFrames.add('frame-holo');
      if (isFridayGala) unlockedFrames.add('frame-friday');
      const seasonFrame = SEASON_INFO[activeSeason].frameId;
      unlockedFrames.add(seasonFrame);
      next = {
        ...next,
        photocards: allCards,
        bestCardId: newBest?.id ?? next.bestCardId,
        account: {...next.account, unlockedFrames: Array.from(unlockedFrames)},
        stats: {...next.stats, cardsOpened: next.stats.cardsOpened + pulled.length},
      };
      return next;
    }, 'pull_cards');
    return pulled;
  };

  const handleSellCard = (cardId: string) => {
    const target = state.photocards.find((c) => c.id === cardId);
    if (!target) return;
    sfx.gem(state.preferences.soundEnabled);
    updateState((prev) => {
      const remaining = prev.photocards.filter((c) => c.id !== cardId);
      const next = addGems(prev, target.sellValue, `Sold ${target.rarity} photocard`);
      return {
        ...next,
        photocards: remaining,
        showcaseCardIds: prev.showcaseCardIds.filter((id) => id !== cardId),
        bestCardId:
          prev.bestCardId === cardId
            ? remaining.sort((a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity])[0]?.id ?? null
            : prev.bestCardId,
        stats: {...next.stats, cardsSold: prev.stats.cardsSold + 1},
      };
    }, 'sell_card');
    showToast(`Sold photocard for +${target.sellValue} gems.`);
  };

  const handleRoundComplete = (seconds: number, itemsFound: number, rewardGems: number) => {
    updateState((prev) => {
      const next = addGems(prev, rewardGems, isFridayGala ? 'Find Treasures Win (Friday 2×)' : 'Find Treasures Win');
      return {
        ...next,
        stats: {
          ...next.stats,
          roundsPlayed: next.stats.roundsPlayed + 1,
          roundsWon: next.stats.roundsWon + 1,
          totalItemsFound: next.stats.totalItemsFound + itemsFound,
          bestTimeSeconds:
            next.stats.bestTimeSeconds === null ? seconds : Math.min(next.stats.bestTimeSeconds, seconds),
        },
      };
    }, 'find_objects_win');
    showToast(`Awesome! Found all 27 treasures in ${seconds}s — earned +${rewardGems} gems!`);
  };

  const handleBiasUpgrade = (mode: 'gems' | 'points') => {
    if (mode === 'gems' && state.gems < 12) return;
    if (mode === 'points' && state.bias.points < 25) return;
    sfx.gem(state.preferences.soundEnabled);
    updateState((prev) => {
      const base = mode === 'gems' ? addGems(prev, -12, 'Upgraded Bias XP') : prev;
      const gainXp = mode === 'gems' ? 60 : 50;
      let xp = base.bias.xp + gainXp;
      let level = base.bias.level;
      const frames = new Set(base.account.unlockedFrames);
      const badges = new Set(base.account.badges);
      while (xp >= level * 100) {
        xp -= level * 100;
        level += 1;
        if (level >= 2) frames.add('frame-gold-vinyl');
        if (level >= 5) frames.add('frame-bias-crown');
        if (level >= 10) badges.add('Devoted Fan');
      }
      const prevTier = Math.floor(base.bias.level / 10);
      const nextTier = Math.floor(level / 10);
      return {
        ...base,
        bias: {
          ...base.bias,
          xp,
          level,
          points: mode === 'points' ? base.bias.points - 25 : base.bias.points,
          photoTier: nextTier,
          savedPhotoUrl: nextTier > prevTier ? null : base.bias.savedPhotoUrl,
        },
        account: {...base.account, unlockedFrames: Array.from(frames), badges: Array.from(badges)},
      };
    }, 'bias_upgrade');
  };

  const handleAwardTreasureBonus = (gemsDelta: number, points: number, xpGain: number, reason: string) => {
    updateState((prev) => {
      const base = gemsDelta !== 0 ? addGems(prev, gemsDelta, reason) : prev;
      let xp = base.bias.xp + xpGain;
      let level = base.bias.level;
      const frames = new Set(base.account.unlockedFrames);
      const badges = new Set(base.account.badges);
      while (xp >= level * 100) {
        xp -= level * 100;
        level += 1;
        if (level >= 2) frames.add('frame-gold-vinyl');
        if (level >= 5) frames.add('frame-bias-crown');
        if (level >= 10) badges.add('Devoted Fan');
      }
      const prevTier = Math.floor(base.bias.level / 10);
      const nextTier = Math.floor(level / 10);
      return {
        ...base,
        bias: {
          ...base.bias,
          xp,
          level,
          points: base.bias.points + points,
          photoTier: nextTier,
          savedPhotoUrl: nextTier > prevTier ? null : base.bias.savedPhotoUrl,
        },
        account: {...base.account, unlockedFrames: Array.from(frames), badges: Array.from(badges)},
      };
    }, 'treasure_bonus');
    setSpinTick((t) => t + 1);
    showToast(`${reason}${points > 0 ? ` · +${points} pts` : ''}${xpGain > 0 ? ` · +${xpGain} XP` : ''}`);
  };

  const handleReviewFix = (fixActionId: string) => {
    if (fixActionId === 'refresh_photos') {
      clearPhotoMemoryCache();
      setPhotoRefreshTick((t) => t + 1);
    } else if (fixActionId === 'force_resync') {
      syncWithServer(state).then((r) => setLastSyncMsg(r.message));
    } else if (fixActionId === 'enable_smooth_mode') {
      updateState((prev) => ({...prev, preferences: {...prev.preferences, reducedMotion: true}}));
    } else if (fixActionId === 'mute_audio') {
      stopAmbient();
      updateState((prev) => ({
        ...prev,
        preferences: {...prev.preferences, soundEnabled: false},
        musicRoom: {...prev.musicRoom, ambientSound: 'none'},
      }));
    } else if (fixActionId === 'reset_theme_contrast') {
      updateState((prev) => ({
        ...prev,
        preferences: {...prev.preferences, themeMode: 'light', bgStyle: 'solid'},
      }));
    }
  };

  // Whole-website Treasure Theme background (explicitly uploaded user photo overrides)
  const isDarkTheme = state.preferences.themeMode === 'dark';
  const customBgStyle: React.CSSProperties =
    state.preferences.bgStyle === 'photo' && state.preferences.bgPhotoDataUrl
      ? {backgroundImage: `url(${state.preferences.bgPhotoDataUrl})`, backgroundSize: 'cover', backgroundAttachment: 'fixed'}
      : {background: getTreasureBg(treasurePalette, state.preferences.themeMode)};

  const PRIMARY_NAV: Array<{id: NavTab; label: string}> = [
    {id: 'bias', label: 'Home'},
    {id: 'photocards', label: 'Photocards'},
    {id: 'find-objects', label: 'Find Treasures'},
    {id: 'social', label: 'Friends'},
    {id: 'hub', label: 'Artist Lounge'},
  ];

  const EXTRA_NAV: Array<{id: NavTab; label: string}> = [
    {id: 'friday', label: 'Friday Gala'},
    {id: 'scrapbook', label: 'Scrapbook'},
    {id: 'music-room', label: 'Music Room'},
    {id: 'museum', label: 'Museum & Daily'},
    {id: 'leaderboards', label: 'Leaderboards'},
    {id: 'stats', label: 'Statistics'},
    {id: 'reviews', label: 'Reviews'},
    {id: 'settings', label: 'Settings'},
  ];

  const PAGE_LABELS: Record<NavTab, string> = {
    hub: 'Home Lounge',
    photocards: 'Virtual Photocard Studio',
    'find-objects': 'Find the Treasures Vault',
    bias: 'Upgrade Your Bias',
    friday: 'Friday Night Vinyl Gala',
    social: 'Friends & Duels',
    scrapbook: 'Photocard Scrapbook',
    'music-room': 'Music Room Sanctuary',
    museum: 'Museum & Daily Gifts',
    leaderboards: 'Global Leaderboards',
    stats: 'Collector Statistics',
    reviews: 'Reviews & Instant Fixes',
    settings: 'Studio Settings',
  };

  const handleCycleVibe = () => {
    const idx = VIBE_THEMES.findIndex((v) => v.id === state.preferences.vibeTheme);
    const nextVibe = VIBE_THEMES[(idx + 1) % VIBE_THEMES.length];
    updateState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        vibeTheme: nextVibe.id,
        accentColor: nextVibe.accent,
        keepVibeWhenChangingGender: true,
      },
    }));
    showToast(`Switched decorations to ${nextVibe.name}!`);
  };

  const vibeClass = `vibe-${state.preferences.vibeTheme || 'classic-lounge'}`;

  return (
    <div className={`relative min-h-screen ${vibeClass}`} style={customBgStyle}>
      {activeTab !== 'bias' && (
        <>
          <div className="treasure-filigree pointer-events-none fixed inset-0 z-0 opacity-65" aria-hidden="true" />
          <VibeBackgroundDecor
            vibe={state.preferences.vibeTheme || 'classic-lounge'}
            reducedMotion={state.preferences.reducedMotion}
            seasonalEnabled={state.preferences.seasonalAnimations}
            isDark={isDarkTheme}
          />
          <SeasonalOverlay
            season={activeSeason}
            enabled={state.preferences.seasonalAnimations}
            isBirthday={isBirthday}
            isFridayGala={isFridayGala}
            reducedMotion={state.preferences.reducedMotion}
          />
        </>
      )}

      {/* Clean 3-Zone Top Bar (hidden on open Bias stage so only the 4 top buttons show) */}
      {activeTab !== 'bias' && (
        <header
          className="sticky top-0 z-40 border-b-2 backdrop-blur-md"
          style={{
            borderColor: treasurePalette.border,
            backgroundColor: isDarkTheme ? treasurePalette.headerBgDark : treasurePalette.headerBgLight,
            boxShadow: `0 6px 24px -10px ${treasurePalette.glow}`,
          }}
        >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigateTo('bias')}
            className="flex items-center gap-2 font-display text-xl font-black tracking-tight whitespace-nowrap shrink-0"
            style={{color: isDarkTheme ? treasurePalette.textAccentDark : treasurePalette.textAccentLight}}
          >
            <VibeEmblem vibe={state.preferences.vibeTheme || 'classic-lounge'} size={24} />
            TEDDYBIAS🧸
          </button>

          <nav className="hidden items-center gap-6 md:flex">
            {PRIMARY_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'underline decoration-2 underline-offset-8'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={activeTab === item.id ? {color: isDarkTheme ? treasurePalette.textAccentDark : treasurePalette.textAccentLight} : undefined}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              className="flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-black shadow-sm transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              style={{
                background: treasurePalette.btnBg,
                color: treasurePalette.btnText,
                borderColor: treasurePalette.btnBorder,
              }}
            >
              <Gem className="h-3.5 w-3.5" />
              <span className="font-mono-num">{state.gems}</span>
              <span className="hidden sm:inline">· {state.account.displayName}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg border-2 p-2 md:hidden"
              style={{borderColor: `${treasurePalette.border}80`}}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Workspace sub-strip for quick access to rich secondary sections */}
        <div
          className="hidden border-t md:block"
          style={{
            borderColor: `${treasurePalette.border}45`,
            backgroundColor: isDarkTheme ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.4)',
          }}
        >
          <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto px-6 py-2 text-xs font-semibold text-[var(--text-secondary)]">
            {EXTRA_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] ${
                  activeTab === item.id ? 'font-bold text-accent' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
            <span className="h-3.5 w-px bg-current opacity-20" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setShowSpinModal(true)}
              className="whitespace-nowrap shrink-0 font-black transition-colors hover:opacity-80"
              style={{color: isDarkTheme ? treasurePalette.textAccentDark : treasurePalette.textAccentLight}}
            >
              Wheel{dailySpinReady ? ' • FREE' : ''}
            </button>
            <button
              type="button"
              onClick={() => setShowQuizModal(true)}
              className="whitespace-nowrap shrink-0 font-bold transition-colors hover:text-[var(--text-primary)]"
            >
              Trivia Quiz
            </button>
            <button
              type="button"
              onClick={() => setShowFanCardModal(true)}
              className="whitespace-nowrap shrink-0 font-bold transition-colors hover:text-[var(--text-primary)]"
            >
              Royal Pass
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {[...PRIMARY_NAV, ...EXTRA_NAV].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigateTo(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                    activeTab === item.id ? 'btn-accent' : 'hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
        </header>
      )}

      {/* Main Content */}
      <main className={activeTab === 'bias' ? 'relative z-10 w-full' : 'relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10'}>
        {activeTab !== 'bias' && (
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black shadow-sm transition-transform hover:-translate-y-0.5"
              style={{
                borderColor: treasurePalette.border,
                backgroundColor: isDarkTheme ? treasurePalette.headerBgDark : treasurePalette.headerBgLight,
                color: isDarkTheme ? treasurePalette.textAccentDark : treasurePalette.textAccentLight,
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => navigateTo('bias')}
              className="text-xs font-bold opacity-80 hover:opacity-100"
              style={{color: isDarkTheme ? treasurePalette.textAccentDark : treasurePalette.textAccentLight}}
            >
              Return to Vault
            </button>
          </div>
        )}
        {activeTab !== 'hub' && activeTab !== 'bias' && (
          <PageDecorBanner
            vibe={state.preferences.vibeTheme || 'classic-lounge'}
            reducedMotion={state.preferences.reducedMotion}
            pageLabel={PAGE_LABELS[activeTab]}
            onCycleVibe={handleCycleVibe}
          />
        )}
        {activeTab === 'hub' && (
          <HubView
            state={state}
            season={activeSeason}
            isBirthday={isBirthday}
            isFridayGala={isFridayGala}
            photoRefreshTick={photoRefreshTick}
            onNavigate={navigateTo}
            spotlightSeed={spotlightSeed}
            onShuffleSpotlight={() => setSpotlightSeed((s) => s + 1)}
            onSelectVibe={(vibe, accent) => {
              updateState((prev) => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  vibeTheme: vibe,
                  accentColor: accent,
                  keepVibeWhenChangingGender: true,
                },
              }));
              showToast(`Switched decorations to ${getVibeDef(vibe).name}!`);
            }}
            onClaimBirthdayGift={() => {
              sfx.birthday(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, 50, 'Birthday Celebration Gift');
                return {
                  ...next,
                  claimedBirthdayYear: new Date().getFullYear(),
                  account: {
                    ...next.account,
                    unlockedFrames: Array.from(new Set([...next.account.unlockedFrames, 'frame-birthday'])),
                    badges: Array.from(new Set([...next.account.badges, 'Birthday Star'])),
                  },
                };
              }, 'birthday_gift');
              showToast('Happy Birthday! +50 gems & Birthday Cake frame unlocked!');
            }}
          />
        )}

        {activeTab === 'photocards' && (
          <PhotocardsView
            state={state}
            isFridayGala={isFridayGala}
            photoRefreshTick={photoRefreshTick}
            onPullCards={handlePullCards}
            onSellCard={handleSellCard}
            onToggleShowcase={(id) =>
              updateState((prev) => {
                const exists = prev.showcaseCardIds.includes(id);
                const next = exists
                  ? prev.showcaseCardIds.filter((x) => x !== id)
                  : [...prev.showcaseCardIds, id].slice(0, 6);
                return {...prev, showcaseCardIds: next};
              })
            }
            onToggleWishlist={(artistId) =>
              updateState((prev) => ({
                ...prev,
                wishlistArtistIds: prev.wishlistArtistIds.includes(artistId)
                  ? prev.wishlistArtistIds.filter((x) => x !== artistId)
                  : [...prev.wishlistArtistIds, artistId],
              }))
            }
            onUpdateCaption={(cardId, caption) =>
              updateState((prev) => ({
                ...prev,
                photocards: prev.photocards.map((c) => (c.id === cardId ? {...c, customCaption: caption} : c)),
              }))
            }
            onUpdateFavoritePool={(artistIds) =>
              updateState((prev) => ({
                ...prev,
                preferences: {...prev.preferences, favoriteArtistIds: artistIds},
              }))
            }
          />
        )}

        {activeTab === 'find-objects' && (
          <FindObjectsGame
            isFridayGala={isFridayGala}
            soundEnabled={state.preferences.soundEnabled}
            onRoundComplete={handleRoundComplete}
          />
        )}

        {activeTab === 'bias' && (
          <BiasView
            state={state}
            isOnline={isOnline}
            photoRefreshTick={photoRefreshTick}
            vibe={state.preferences.vibeTheme || 'classic-lounge'}
            treasureId={treasureId}
            onChangeTreasure={handleChangeTreasure}
            reducedMotion={state.preferences.reducedMotion}
            onNavigate={navigateTo}
            onOpenAccount={() => setShowAccountModal(true)}
            dailySpinReady={dailySpinReady}
            onOpenSpinWheel={() => setShowSpinModal(true)}
            onOpenQuiz={() => setShowQuizModal(true)}
            onOpenFanCard={() => setShowFanCardModal(true)}
            onSelectBias={(artistId) =>
              updateState(
                (prev) => ({
                  ...prev,
                  bias: {
                    ...prev.bias,
                    artistId,
                    photoTier: Math.floor(prev.bias.level / 10),
                    savedPhotoUrl: null,
                  },
                }),
                'select_bias'
              )
            }
            onSaveBiasPhoto={(photoUrl, tier) =>
              updateState((prev) => {
                if (prev.bias.savedPhotoUrl === photoUrl && prev.bias.photoTier === tier) return prev;
                return {
                  ...prev,
                  bias: {
                    ...prev.bias,
                    savedPhotoUrl: photoUrl,
                    photoTier: tier,
                  },
                };
              }, 'save_bias_photo')
            }
            onCheckInBias={() => {
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => {
                const streak = prev.bias.streakDays + 1;
                let xp = prev.bias.xp + 35;
                let level = prev.bias.level;
                const frames = new Set(prev.account.unlockedFrames);
                const badges = new Set(prev.account.badges);
                while (xp >= level * 100) {
                  xp -= level * 100;
                  level += 1;
                  if (level >= 2) frames.add('frame-gold-vinyl');
                  if (level >= 5) frames.add('frame-bias-crown');
                  if (level >= 10) badges.add('Devoted Fan');
                }
                const prevTier = Math.floor(prev.bias.level / 10);
                const nextTier = Math.floor(level / 10);
                return {
                  ...prev,
                  bias: {
                    ...prev.bias,
                    xp,
                    level,
                    points: prev.bias.points + 15,
                    streakDays: streak,
                    lastCheckIn: todayKey(),
                    photoTier: nextTier,
                    savedPhotoUrl: nextTier > prevTier ? null : prev.bias.savedPhotoUrl,
                  },
                  account: {...prev.account, unlockedFrames: Array.from(frames), badges: Array.from(badges)},
                  stats: {...prev.stats, streakBest: Math.max(prev.stats.streakBest, streak)},
                };
              }, 'bias_checkin');
              showToast('Bias check-in complete! +35 XP & +15 Bias Points.');
            }}
            onUpgradeBias={handleBiasUpgrade}
            onClaimMission={(id, gems, pts) => {
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, gems, 'Bias Mission Reward');
                return {
                  ...next,
                  bias: {
                    ...next.bias,
                    points: next.bias.points + pts,
                    completedMissionIds: [...next.bias.completedMissionIds, id],
                  },
                };
              }, 'bias_mission');
            }}
            onCreateChallenge={(ch: BiasChallenge) =>
              updateState((prev) => ({...prev, biasChallenges: [ch, ...prev.biasChallenges]}), 'bias_challenge_create')
            }
            onAdvanceChallenge={(id) =>
              updateState((prev) => ({
                ...prev,
                biasChallenges: prev.biasChallenges.map((c) =>
                  c.id === id ? {...c, currentProgress: Math.min(c.targetDays, c.currentProgress + 1)} : c
                ),
              }))
            }
            onClaimChallenge={(id) => {
              const target = state.biasChallenges.find((c) => c.id === id);
              if (!target || target.claimed) return;
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, target.rewardGems, `Bias Challenge: ${target.title}`);
                return {
                  ...next,
                  biasChallenges: next.biasChallenges.map((c) =>
                    c.id === id ? {...c, claimed: true, status: 'completed'} : c
                  ),
                };
              }, 'bias_challenge_claim');
            }}
          />
        )}

        {activeTab === 'friday' && (
          <FridayGalaView
            state={state}
            isFridayGala={isFridayGala}
            onTogglePreview={() =>
              updateState((prev) => ({
                ...prev,
                preferences: {...prev.preferences, fridayEventPreview: !prev.preferences.fridayEventPreview},
              }))
            }
            onClaimFridayDrop={() => {
              sfx.roundWin(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, 45, 'Friday Gala Vinyl Gift');
                return {
                  ...next,
                  claimedFridayDate: todayKey(),
                  account: {
                    ...next.account,
                    unlockedFrames: Array.from(new Set([...next.account.unlockedFrames, 'frame-friday'])),
                    badges: Array.from(new Set([...next.account.badges, 'Friday Gala VIP'])),
                  },
                  stats: {...next.stats, fridayEventsJoined: next.stats.fridayEventsJoined + 1},
                };
              }, 'friday_drop');
              showToast('Friday Gala Gift claimed! +45 gems & Friday Gala Star frame.');
            }}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'social' && (
          <SocialView
            state={state}
            isOnline={isOnline}
            onUpdateFriends={(patch) => updateState((prev) => ({...prev, ...patch}), 'friends_update')}
            onEarnGems={(amt, reason) => {
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => addGems(prev, amt, reason), 'friend_duel_win');
            }}
          />
        )}

        {activeTab === 'scrapbook' && (
          <ScrapbookView
            state={state}
            photoRefreshTick={photoRefreshTick}
            onUpdateItems={(items) => updateState((prev) => ({...prev, scrapbookItems: items}))}
          />
        )}

        {activeTab === 'music-room' && (
          <MusicRoomView
            room={state.musicRoom}
            onUpdateRoom={(room) => updateState((prev) => ({...prev, musicRoom: room}))}
          />
        )}

        {activeTab === 'museum' && (
          <MuseumView
            state={state}
            onClaimAchievement={(id, gems) => {
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, gems, 'Achievement Reward');
                return {...next, claimedAchievementIds: [...next.claimedAchievementIds, id]};
              }, 'achievement_claim');
            }}
            onClaimDaily={(day, gems) => {
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, gems, `Daily Reward Day ${day}`);
                const nextDays = prev.claimedDailyDays.length >= 7 ? [day] : [...prev.claimedDailyDays, day];
                return {...next, claimedDailyDays: nextDays, lastDailyClaimDate: todayKey()};
              }, 'daily_claim');
              showToast(`Day ${day} claimed! +${gems} gems.`);
            }}
            onOpenMysteryBox={() => {
              const prizes = [
                {gems: 15, pts: 10, label: 'Unwrapped +15 Musical Gems & +10 Bias Points!'},
                {gems: 25, pts: 15, label: 'Silver Cassette! +25 Musical Gems & +15 Bias Points!'},
                {gems: 40, pts: 20, label: 'Golden Encore! +40 Musical Gems & +20 Bias Points!'},
                {gems: 12, pts: 30, label: 'Fanletter Drop! +12 Musical Gems & +30 Bias Points!'},
              ];
              const p = prizes[Math.floor(Math.random() * prizes.length)];
              sfx.cardPull(state.preferences.soundEnabled, p.gems >= 40 ? 'Legendary' : 'Rare');
              updateState((prev) => {
                const next = addGems(prev, p.gems, 'Mystery Prize Box');
                return {
                  ...next,
                  bias: {...next.bias, points: next.bias.points + p.pts},
                  mysteryBoxLastClaimDate: todayKey(),
                  stats: {...next.stats, mysteryBoxesOpened: next.stats.mysteryBoxesOpened + 1},
                };
              }, 'mystery_box');
              return p.label;
            }}
            onClaimSurprise={(id, gems) => {
              sfx.gem(state.preferences.soundEnabled);
              updateState((prev) => {
                const next = addGems(prev, gems, 'Surprise Challenge Bonus');
                return {...next, claimedSurpriseIds: [...next.claimedSurpriseIds, id]};
              }, 'surprise_claim');
            }}
          />
        )}

        {activeTab === 'leaderboards' && (
          <LeaderboardsView
            state={state}
            isOnline={isOnline}
            vibe={state.preferences.vibeTheme || 'classic-lounge'}
            reducedMotion={state.preferences.reducedMotion}
          />
        )}

        {activeTab === 'stats' && <StatsView state={state} />}

        {activeTab === 'reviews' && (
          <ReviewsView
            state={state}
            onApplyFix={handleReviewFix}
            onReviewSubmitted={() =>
              updateState((prev) => ({
                ...prev,
                stats: {...prev.stats, reviewsSubmitted: prev.stats.reviewsSubmitted + 1},
              }))
            }
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            isOnline={isOnline}
            queueCount={getOfflineQueueCount()}
            lastSyncMsg={lastSyncMsg}
            treasureId={treasureId}
            onChangeTreasure={handleChangeTreasure}
            onUpdatePrefs={(patch: Partial<UserPreferences>) =>
              updateState((prev) => ({...prev, preferences: {...prev.preferences, ...patch}}))
            }
            onSyncNow={async () => {
              const res = await syncWithServer(state);
              setLastSyncMsg(res.message);
              showToast(res.message);
            }}
            onOpenWelcome={() => setShowWelcome(true)}
          />
        )}
      </main>

      {/* Quiet Footer (hidden on open Bias stage) */}
      {activeTab !== 'bias' && (
        <footer
          className="relative z-10 mt-12 border-t-2 backdrop-blur-md"
          style={{
            borderColor: treasurePalette.border,
            backgroundColor: isDarkTheme ? treasurePalette.headerBgDark : treasurePalette.headerBgLight,
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs font-medium text-[var(--text-secondary)]">
            <span className="font-bold" style={{color: isDarkTheme ? treasurePalette.textAccentDark : treasurePalette.textAccentLight}}>
              TEDDYBIAS🧸 · Made by TEDDYBEAR🧸 · {ARTISTS.length} global artists · Free Musical Gems only
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => setActiveTab('friday')} className="hover:text-[var(--text-primary)]">
                Friday Gala
              </button>
              <button type="button" onClick={() => setActiveTab('reviews')} className="hover:text-[var(--text-primary)]">
                Reviews &amp; Fixes
              </button>
              <button type="button" onClick={() => setActiveTab('settings')} className="hover:text-[var(--text-primary)]">
                Settings
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="h-3.5 w-3.5" />
          Offline Mode — Progress saves locally &amp; syncs on reconnect.
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Mandatory Sign-In Gate (Google, Apple, Facebook, Email, TikTok) */}
      {requiresAuth && (
        <AuthGateModal
          palette={treasurePalette}
          treasureId={treasureId}
          themeMode={state.preferences.themeMode}
          onChangeTreasure={handleChangeTreasure}
          onCompleteSignIn={(provider: SignInProvider, username: string, displayName: string, email?: string) => {
            const fresh = createNewPlayerState({provider, username, displayName, email: email || ''});
            persistPlayerState(fresh);
            setState(fresh);
            setShowWelcome(true);
            showToast(`Welcome to TEDDYBIAS🧸, @${username}!`);
          }}
          onSwitchExistingAccount={(id: string) => {
            const loaded = loadPlayerState(id);
            setState(loaded);
            setShowWelcome(!loaded.preferences.onboardingCompleted);
            showToast(`Welcome back, @${loaded.account.username}!`);
          }}
        />
      )}

      {!requiresAuth && showWelcome && (
        <WelcomeModal
          preferences={state.preferences}
          photoRefreshTick={photoRefreshTick}
          onComplete={(prefs) => {
            updateState((prev) => ({...prev, preferences: prefs}));
            setShowWelcome(false);
          }}
          onSkip={() => {
            updateState((prev) => ({...prev, preferences: {...prev.preferences, onboardingCompleted: true}}));
            setShowWelcome(false);
          }}
        />
      )}

      {!requiresAuth && showAccountModal && (
        <AccountModal
          state={state}
          vibe={state.preferences.vibeTheme || 'classic-lounge'}
          reducedMotion={state.preferences.reducedMotion}
          onClose={() => setShowAccountModal(false)}
          onUpdateAccount={(patch: Partial<AccountProfile>) =>
            updateState((prev) => ({...prev, account: {...prev.account, ...patch}}), 'profile_update')
          }
          onCreateOrSignIn={(
            provider: 'google' | 'apple' | 'facebook' | 'email' | 'tiktok' | 'local',
            username: string,
            displayName: string,
            email?: string
          ) => {
            const fresh = createNewPlayerState({provider, username, displayName, email: email || ''});
            persistPlayerState(fresh);
            setState(fresh);
            setShowAccountModal(false);
            showToast(`Signed in as @${username}!`);
          }}
          onSwitchAccount={(id) => {
            const loaded = loadPlayerState(id);
            setState(loaded);
            setShowAccountModal(false);
            showToast(`Switched to @${loaded.account.username}`);
          }}
          onLogout={() => {
            const guest = createNewPlayerState({
              provider: 'local',
              displayName: 'Guest Collector',
              username: `guest${Date.now().toString().slice(-4)}`,
            });
            persistPlayerState(guest);
            setState(guest);
            setShowAccountModal(false);
            showToast('Signed out — create or choose an account to re-enter.');
          }}
          onDeleteAccount={() => {
            const next = deleteLocalAccount(state.account.id);
            setState(next);
            setShowAccountModal(false);
            showToast(
              next.account.provider === 'local'
                ? 'Account deleted — sign in to continue.'
                : `Account deleted. Switched to @${next.account.username}.`
            );
          }}
        />
      )}

      {!requiresAuth && showSpinModal && (
        <TreasureSpinModal
          accountId={state.account.id}
          palette={treasurePalette}
          isDark={isDarkTheme}
          gems={state.gems}
          soundEnabled={state.preferences.soundEnabled}
          onClose={() => setShowSpinModal(false)}
          onAward={handleAwardTreasureBonus}
        />
      )}

      {!requiresAuth && showQuizModal && (
        <TreasureQuizModal
          palette={treasurePalette}
          isDark={isDarkTheme}
          photoRefreshTick={photoRefreshTick}
          soundEnabled={state.preferences.soundEnabled}
          onClose={() => setShowQuizModal(false)}
          onAward={handleAwardTreasureBonus}
        />
      )}

      {!requiresAuth && showFanCardModal && (
        <FanCardModal
          state={state}
          palette={treasurePalette}
          isDark={isDarkTheme}
          photoRefreshTick={photoRefreshTick}
          onClose={() => setShowFanCardModal(false)}
        />
      )}
    </div>
  );
}

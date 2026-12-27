import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ARTISTS, ARTIST_BY_ID} from '../data/artists';
import {getVibeDef} from '../data/config';
import {
  TREASURE_PALETTES,
  TreasureId,
  getTreasurePalette,
} from '../data/treasure';
import {Artist, BiasChallenge, NavTab, PlayerState, VibeTheme} from '../types';
import {todayKey, uid} from '../utils/storage';
import {ArtistPhotoView} from './ArtistPhotoView';
import {EqualizerBars, VibeEmblem, VibeGarland} from './ThemeDecorations';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarHeart,
  Check,
  Crown,
  Diamond,
  Flame,
  Gamepad2,
  Gem,
  Gift,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  MessageSquare,
  Music2,
  Palette,
  Plus,
  Search,
  Settings,
  Sparkles,
  Star,
  Swords,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react';

interface BiasViewProps {
  state: PlayerState;
  isOnline: boolean;
  photoRefreshTick: number;
  vibe?: VibeTheme;
  treasureId: TreasureId;
  onChangeTreasure: (id: TreasureId) => void;
  reducedMotion?: boolean;
  onNavigate: (tab: NavTab) => void;
  onOpenAccount: () => void;
  dailySpinReady?: boolean;
  onOpenSpinWheel?: () => void;
  onOpenQuiz?: () => void;
  onOpenFanCard?: () => void;
  onSelectBias: (artistId: string) => void;
  onSaveBiasPhoto?: (photoUrl: string, tier: number) => void;
  onCheckInBias: () => void;
  onUpgradeBias: (mode: 'gems' | 'points') => void;
  onClaimMission: (missionId: string, rewardGems: number, rewardPoints: number) => void;
  onCreateChallenge: (ch: BiasChallenge) => void;
  onAdvanceChallenge: (id: string) => void;
  onClaimChallenge: (id: string) => void;
}

type BiasOverlay = 'none' | 'more' | 'picker' | 'missions' | 'challenges';
type PickKind = 'bias' | 'group';

interface XpPopup {
  id: number;
  text: string;
  color: string;
}

interface LeaderboardRow {
  id: string;
  username: string;
  displayName: string;
  level?: number;
  biasLevel?: number;
}

interface LeaderboardPayload {
  biasLevel: LeaderboardRow[];
  totalPlayers?: number;
}

const isGroupArtist = (a: Artist) => a.type === 'group' || a.type === 'band' || a.type === 'duo';

const MILESTONES = [
  {level: 2, reward: 'Gold Vinyl Frame + 15 gems'},
  {level: 5, reward: 'Bias Crown Frame + 35 gems'},
  {level: 10, reward: 'Devoted Fan Badge + 60 gems'},
  {level: 20, reward: 'Double-Ten Superstar Celebration'},
  {level: 30, reward: 'Triple-Ten Legend Celebration'},
  {level: 50, reward: 'Halfway to 100 Icon Celebration'},
  {level: 100, reward: 'Century Hall of Fame Crown'},
];

const FLOATING_TREASURES = [
  {id: 0, left: '5%', top: '16%', size: 17, kind: 'diamond', delay: '0s'},
  {id: 1, left: '18%', top: '88%', size: 15, kind: 'coin', delay: '-1.5s'},
  {id: 2, left: '34%', top: '10%', size: 14, kind: 'star', delay: '-2.2s'},
  {id: 3, left: '66%', top: '12%', size: 16, kind: 'diamond', delay: '-0.8s'},
  {id: 4, left: '52%', top: '90%', size: 15, kind: 'star', delay: '-3.1s'},
  {id: 5, left: '70%', top: '84%', size: 14, kind: 'coin', delay: '-1.2s'},
];

const CONFETTI_PIECES = Array.from({length: 40}, (_, i) => {
  const angle = (i / 40) * Math.PI * 2 + (i % 3) * 0.12;
  const dist = 170 + (i % 5) * 70;
  const colors = ['#facc15', '#fbbf24', '#38bdf8', '#e0f2fe', '#f43f5e', '#a855f7', '#fef08a'];
  return {
    id: i,
    cx: `${Math.round(Math.cos(angle) * dist)}px`,
    cy: `${Math.round(Math.sin(angle) * dist + 55)}px`,
    cr: `${(i % 2 === 0 ? 1 : -1) * (360 + (i % 4) * 180)}deg`,
    color: colors[i % colors.length],
    size: 8 + (i % 4) * 4,
    round: i % 3 === 0,
    delay: `${(i % 6) * 0.035}s`,
  };
});

/**
 * Different celebration headline for every 10th level (10, 20, 30, 40, ...).
 */
function getTensCelebrationCopy(level: number): {headline: string; subtitle: string} {
  const messages: Record<number, {headline: string; subtitle: string}> = {
    10: {headline: 'TENTH LEVEL ALREADY!? 🤯', subtitle: 'Golden milestone unlocked — Devoted Fan energy!'},
    20: {headline: 'TWENTY LEVELS STRONG! NO WAY! 🔥', subtitle: 'Diamonds sparkling — flying like a headliner.'},
    30: {headline: 'LEVEL 30?! ACTUALLY UNSTOPPABLE! ✨', subtitle: 'Pure treasure-tier dedication.'},
    40: {headline: 'FORTY?! MAIN CHARACTER ENERGY! 👑', subtitle: 'Crown shining, crowd roaring, jewels falling!'},
    50: {headline: 'HALFWAY TO 100! ABSOLUTE ICON! 🏆', subtitle: 'Fifty royal levels locked into your vault.'},
    60: {headline: 'SIXTY LEVELS DEEP — LEGEND STATUS! 💎', subtitle: 'Every tap shines brighter than solid gold.'},
    70: {headline: 'SEVENTY?! THIS STREAK IS WILD! 🌟', subtitle: 'Diamond lights dazzling across the whole vault.'},
    80: {headline: 'EIGHTY LEVELS! STOP EVERYTHING! ⚡', subtitle: 'Pure royal fan club energy!'},
    90: {headline: 'NINETY! ALMOST AT THE CROWN! 🚀', subtitle: 'One more ten and you hit triple digits forever.'},
    100: {headline: 'ONE HUNDRED!! HALL OF FAME! 🎉', subtitle: 'Century treasure status achieved!'},
  };
  if (messages[level]) return messages[level];
  const extras = [
    {headline: `LEVEL ${level}?! STILL GOING CRAZY! 🎆`, subtitle: 'New all-time treasure milestone!'},
    {headline: `OH WOW — LEVEL ${level} UNLOCKED! 💫`, subtitle: 'No ceiling on this royal level.'},
    {headline: `WHOA! ${level} LEVELS OF PURE LOVE! 💖`, subtitle: 'Every ten levels hits harder than the last!'},
    {headline: `LEVEL ${level} — CROWN FOREVER! 👑`, subtitle: 'Legendary TEDDYBIAS🧸 treasure energy.'},
  ];
  return extras[(Math.floor(level / 10) - 1) % extras.length];
}

export const BiasView: React.FC<BiasViewProps> = ({
  state,
  isOnline,
  photoRefreshTick,
  vibe,
  treasureId,
  onChangeTreasure,
  reducedMotion = false,
  onNavigate,
  onOpenAccount,
  dailySpinReady = false,
  onOpenSpinWheel,
  onOpenQuiz,
  onOpenFanCard,
  onSelectBias,
  onSaveBiasPhoto,
  onCheckInBias,
  onUpgradeBias,
  onCreateChallenge,
  onAdvanceChallenge,
  onClaimChallenge,
  onClaimMission,
}) => {
  const activeVibe = vibe || state.preferences.vibeTheme || 'classic-lounge';
  const vibeDef = getVibeDef(activeVibe);

  const selectedArtist = state.bias.artistId ? ARTIST_BY_ID[state.bias.artistId] : null;
  const selectedIsGroup = selectedArtist ? isGroupArtist(selectedArtist) : false;

  const chooseTreasure = (id: TreasureId) => onChangeTreasure(id);
  const palette = getTreasurePalette(treasureId);
  const isDark = state.preferences.themeMode === 'dark';
  const vaultBg = isDark
    ? palette.bgDark
    : state.preferences.themeMode === 'pastel'
    ? palette.bgPastel
    : palette.bgLight;
  const accentText = isDark ? palette.textAccentDark : palette.textAccentLight;

  const [overlay, setOverlay] = useState<BiasOverlay>('none');
  const [pickKind, setPickKind] = useState<PickKind>(selectedIsGroup ? 'group' : 'bias');
  const [missionSubTab, setMissionSubTab] = useState<'missions' | 'milestones'>('missions');
  const [search, setSearch] = useState('');
  const [showAllPicker, setShowAllPicker] = useState(false);
  const [chTitle, setChTitle] = useState('');
  const [chKind, setChKind] = useState<'personal' | 'versus'>('personal');
  const [chDays, setChDays] = useState(5);
  const [chOpponent, setChOpponent] = useState('minavynl');
  const [rippleKey, setRippleKey] = useState(0);
  const [popups, setPopups] = useState<XpPopup[]>([]);
  const [tenthCelebrationLevel, setTenthCelebrationLevel] = useState<number | null>(null);
  const [serverBoard, setServerBoard] = useState<LeaderboardPayload | null>(null);

  const prevLevelRef = useRef<number>(state.bias.level);
  const popupIdRef = useRef(0);

  useEffect(() => {
    if (!isOnline) return;
    let cancelled = false;
    fetch('/api/leaderboards')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: LeaderboardPayload | null) => {
        if (!cancelled && json) setServerBoard(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOnline, state.bias.level]);

  useEffect(() => {
    const prev = prevLevelRef.current;
    const curr = state.bias.level;
    if (curr > prev) {
      const crossedTen = Math.floor(curr / 10) > Math.floor(prev / 10);
      if (crossedTen && curr >= 10) {
        setTenthCelebrationLevel(Math.floor(curr / 10) * 10);
      }
    }
    prevLevelRef.current = curr;
  }, [state.bias.level]);

  const spawnPopup = (text: string, color: string) => {
    const id = ++popupIdRef.current;
    setPopups((p) => [...p, {id, text, color}]);
    window.setTimeout(() => {
      setPopups((p) => p.filter((item) => item.id !== id));
    }, 1150);
  };

  const openPickerFor = (kind: PickKind) => {
    setPickKind(kind);
    setSearch('');
    setShowAllPicker(false);
    setOverlay('picker');
  };

  const xpNeeded = state.bias.level * 100;
  const xpPct = Math.min(100, Math.round((state.bias.xp / xpNeeded) * 100));
  const checkedInToday = state.bias.lastCheckIn === todayKey();
  const canBoostGems = state.gems >= 12;
  const canBoostPoints = state.bias.points >= 25;
  const nextTen = Math.floor(state.bias.level / 10) * 10 + 10;
  const photoTier = Math.floor(state.bias.level / 10);
  const currentSavedPhoto =
    state.bias.photoTier === photoTier && state.bias.savedPhotoUrl ? state.bias.savedPhotoUrl : null;

  const {rankedRows, levelCounts, maxCount, playersAtMyLevel} = useMemo(() => {
    const selfRow: LeaderboardRow = {
      id: state.account.id,
      username: state.account.username,
      displayName: state.account.displayName,
      biasLevel: state.bias.level,
    };
    const base = (serverBoard?.biasLevel || []).filter((r) => r.id !== state.account.id);
    const merged = [selfRow, ...base];
    merged.sort((a, b) => Math.max(1, b.biasLevel || 1) - Math.max(1, a.biasLevel || 1));

    const map = new Map<number, number>();
    for (const r of merged) {
      const lv = Math.max(1, Math.floor(r.biasLevel || 1));
      map.set(lv, (map.get(lv) || 0) + 1);
    }
    const counts = Array.from(map.keys())
      .sort((a, b) => b - a)
      .map((lv) => ({level: lv, count: map.get(lv) || 0}));

    return {
      rankedRows: merged,
      levelCounts: counts,
      maxCount: Math.max(1, ...counts.map((c) => c.count)),
      playersAtMyLevel: map.get(state.bias.level) || 1,
    };
  }, [serverBoard, state.account, state.bias.level]);

  // Strictly separated Bias/Solo (member + soloist) vs Group (group + band + duo)
  const matchedArtists = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARTISTS.filter((a) => {
      const matchesKind = pickKind === 'group' ? isGroupArtist(a) : !isGroupArtist(a);
      if (!matchesKind) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.genre.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        (a.parentGroup && a.parentGroup.toLowerCase().includes(q))
      );
    });
  }, [search, pickKind]);

  const filteredArtists = showAllPicker || search.trim().length > 0 ? matchedArtists : matchedArtists.slice(0, 48);

  const missions = [
    {id: 'bm_pull', title: 'Open 3 photocards', done: state.stats.cardsOpened >= 3, gems: 12, pts: 40},
    {id: 'bm_find', title: 'Win 2 Find the Objects rounds', done: state.stats.roundsWon >= 2, gems: 15, pts: 50},
    {id: 'bm_streak', title: 'Reach a 3-day Bias/Solo streak', done: state.bias.streakDays >= 3, gems: 20, pts: 60},
    {id: 'bm_wish', title: 'Add 2 artists to Wishlist', done: state.wishlistArtistIds.length >= 2, gems: 10, pts: 30},
  ];
  const claimableMissions = missions.filter(
    (m) => m.done && !state.bias.completedMissionIds.includes(m.id)
  ).length;
  const claimableChallenges = state.biasChallenges.filter(
    (c) => c.currentProgress >= c.targetDays && !c.claimed
  ).length;

  const handleBigOrbUpgrade = () => {
    setRippleKey((k) => k + 1);
    if (!checkedInToday) {
      onCheckInBias();
      spawnPopup('+35 XP · Free!', '#38bdf8');
      return;
    }
    if (canBoostGems) {
      onUpgradeBias('gems');
      spawnPopup('+60 XP!', palette.border);
      return;
    }
    if (canBoostPoints) {
      onUpgradeBias('points');
      spawnPopup('+50 XP!', '#f59e0b');
      return;
    }
    spawnPopup('Need 12 gems or 25 pts', '#f43f5e');
  };

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    const artistId = state.bias.artistId || ARTISTS[0].id;
    const ch: BiasChallenge = {
      id: uid('bch'),
      kind: chKind,
      title: chTitle.trim() || (chKind === 'versus' ? `Head-to-head vs @${chOpponent}` : `${chDays}-Day Streak`),
      artistId,
      targetDays: chDays,
      currentProgress: 1,
      opponentName: chKind === 'versus' ? chOpponent : undefined,
      opponentUsername: chKind === 'versus' ? chOpponent : undefined,
      opponentProgress: chKind === 'versus' ? Math.max(0, Math.floor(chDays / 2)) : undefined,
      rewardGems: chKind === 'versus' ? 40 : Math.max(15, chDays * 6),
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    onCreateChallenge(ch);
    setChTitle('');
  };

  const orbSubLabel = !checkedInToday
    ? 'FREE +35 XP'
    : canBoostGems
    ? '+60 XP · 12 GEMS'
    : canBoostPoints
    ? '+50 XP · 25 PTS'
    : 'NEED 12 GEMS';

  const celebrationCopy = tenthCelebrationLevel !== null ? getTensCelebrationCopy(tenthCelebrationLevel) : null;
  const headingNoun = selectedIsGroup ? 'group' : 'bias/solo';
  const cardBadgeLabel = selectedIsGroup ? 'GROUP' : 'BIAS/SOLO';

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center p-2 sm:p-4 lg:p-6"
      style={{background: palette.outerFrame}}
    >
      {/* iPAD 4:3 LANDSCAPE TREASURE VAULT FRAME — EVERYTHING SIDE-BY-SIDE! */}
      <div
        className="relative grid w-full max-w-[1160px] grid-cols-1 overflow-hidden rounded-[2rem] border-[3px] shadow-[0_24px_80px_rgba(0,0,0,0.65)] lg:aspect-[4/3] lg:grid-cols-[1fr_268px]"
        style={{
          background: vaultBg,
          borderColor: palette.border,
          boxShadow: `0 0 0 2px rgba(255,255,255,0.28), 0 0 42px ${palette.glow}, 0 24px 70px rgba(0,0,0,0.65)`,
        }}
      >
        {/* Ornate Filigree & Floating Jewels */}
        <div className="treasure-filigree pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_TREASURES.map((t) => (
            <div
              key={t.id}
              className={`absolute ${reducedMotion ? '' : 'animate-float-slow'}`}
              style={{left: t.left, top: t.top, animationDelay: t.delay}}
            >
              {t.kind === 'diamond' && (
                <Diamond
                  style={{width: t.size, height: t.size, fill: palette.gemFill, color: palette.gemStroke}}
                  className="drop-shadow"
                />
              )}
              {t.kind === 'coin' && (
                <span
                  className="flex items-center justify-center rounded-full border border-white/80 shadow"
                  style={{width: t.size, height: t.size, background: palette.swatch}}
                />
              )}
              {t.kind === 'star' && (
                <Star
                  style={{width: t.size, height: t.size, fill: palette.gemFill, color: palette.border}}
                  className="drop-shadow"
                />
              )}
            </div>
          ))}
        </div>

        {/* LEFT MAIN STAGE (~75% inside iPad frame) */}
        <div className="relative z-10 flex flex-col justify-between gap-4 p-4 sm:p-6">
          {/* TOP: 4 BUTTONS + HERO TITLE + BIAS/SOLO vs GROUP TOGGLE */}
          <div className="flex flex-col items-center">
            <nav className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3" aria-label="Main navigation">
              <button
                type="button"
                onClick={() => onNavigate('photocards')}
                className="flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black shadow-md transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 sm:text-sm"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                <ImageIcon className="h-4 w-4" />
                Photocards
              </button>

              <button
                type="button"
                onClick={() => onNavigate('find-objects')}
                className="flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black shadow-md transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 sm:text-sm"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                <Gamepad2 className="h-4 w-4" />
                Find Treasures
              </button>

              <button
                type="button"
                onClick={() => onNavigate('social')}
                className="flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black shadow-md transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 sm:text-sm"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                <Users className="h-4 w-4" />
                Friends
              </button>

              <button
                type="button"
                onClick={() => setOverlay('more')}
                className="relative flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black shadow-md transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 sm:text-sm"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                <LayoutGrid className="h-4 w-4" />
                More
                {claimableMissions + claimableChallenges > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">
                    {claimableMissions + claimableChallenges}
                  </span>
                )}
              </button>
            </nav>

            {/* HERO */}
            <div className="mt-4 text-center">
              <div
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-black uppercase tracking-widest backdrop-blur-sm"
                style={{borderColor: palette.border, color: accentText, backgroundColor: `${palette.border}1f`}}
              >
                <Crown className="h-3.5 w-3.5" />
                TEDDYBIAS🧸 · LV. {state.bias.level}
                <Diamond className="h-3 w-3" style={{fill: palette.gemFill, color: palette.gemStroke}} />
                {selectedArtist ? selectedArtist.name : 'Pick below'}
              </div>

              <h1
                className="mt-1.5 bg-clip-text font-display text-4xl font-black leading-[0.95] tracking-tight text-transparent drop-shadow-sm sm:text-5xl lg:text-6xl"
                style={{backgroundImage: isDark ? palette.titleGradDark : palette.titleGradLight}}
              >
                Level your {headingNoun}
              </h1>

              {/* Explicit BIAS/SOLO vs GROUP switcher */}
              <div
                className="mt-3 inline-flex items-center rounded-full border-2 bg-[var(--bg-surface)]/90 p-0.5 shadow-md"
                style={{borderColor: palette.border}}
              >
                <button
                  type="button"
                  onClick={() => openPickerFor('bias')}
                  className="flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-black transition-all"
                  style={
                    !selectedIsGroup
                      ? {background: palette.btnBg, color: palette.btnText}
                      : {color: 'var(--text-secondary)'}
                  }
                >
                  <UserRound className="h-3.5 w-3.5" />
                  Bias/Solo
                </button>
                <button
                  type="button"
                  onClick={() => openPickerFor('group')}
                  className="flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-black transition-all"
                  style={
                    selectedIsGroup
                      ? {background: palette.btnBg, color: palette.btnText}
                      : {color: 'var(--text-secondary)'}
                  }
                >
                  <Users className="h-3.5 w-3.5" />
                  Group
                </button>
              </div>
            </div>
          </div>

          {/* BOTTOM 3-ACROSS SIDE-BY-SIDE ROW: [1] BIAS/SOLO CARD  |  [2] DIAMOND & TREASURE LEVEL UP!  |  [3] TREASURE BOARD */}
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[190px_190px_1fr] sm:items-center lg:gap-5">
            {/* [1] BIAS/SOLO OR GROUP CARD */}
            <div className="relative flex justify-center">
              <div
                className={`pointer-events-none absolute -inset-2 rounded-3xl opacity-35 blur-md ${reducedMotion ? '' : 'animate-orbit-slow'}`}
                style={{background: palette.ringConic}}
                aria-hidden="true"
              />
              {selectedArtist ? (
                <button
                  type="button"
                  onClick={() => openPickerFor(selectedIsGroup ? 'group' : 'bias')}
                  className="relative z-10 flex w-[184px] cursor-pointer flex-col rounded-2xl border-2 bg-[var(--bg-surface)]/95 p-2 shadow-xl transition-transform duration-200 hover:-translate-y-1"
                  style={{borderColor: palette.border, boxShadow: `0 10px 26px ${palette.glow}`}}
                  title={`Tap to switch ${headingNoun}`}
                >
                  <Diamond
                    className="pointer-events-none absolute -left-2 -top-2 h-4 w-4 drop-shadow"
                    style={{fill: palette.gemFill, color: palette.gemStroke}}
                  />
                  <Diamond
                    className="pointer-events-none absolute -right-2 -top-2 h-4 w-4 drop-shadow"
                    style={{fill: palette.gemFill, color: palette.border}}
                  />
                  <div
                    className="mb-1 flex items-center justify-between text-[9px] font-black uppercase tracking-wider"
                    style={{color: accentText}}
                  >
                    <span className="flex items-center gap-1">
                      {selectedIsGroup ? <Users className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
                      {cardBadgeLabel}
                    </span>
                    <span className="font-mono-num">Lv. {state.bias.level}</span>
                  </div>
                  <ArtistPhotoView
                    artist={selectedArtist}
                    className="h-[225px] w-full rounded-xl border border-white/40"
                    showCredit
                    refreshTick={photoRefreshTick}
                    variant={photoTier}
                    photoUrlOverride={currentSavedPhoto}
                    onPhotoLoaded={(url) => {
                      if (url && onSaveBiasPhoto && (state.bias.savedPhotoUrl !== url || state.bias.photoTier !== photoTier)) {
                        onSaveBiasPhoto(url, photoTier);
                      }
                    }}
                  />
                  <p className="mt-2 truncate text-center font-hand text-xl font-bold leading-none">
                    {selectedArtist.name}
                  </p>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openPickerFor('bias')}
                  className="relative z-10 flex h-[284px] w-[184px] flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-[var(--bg-surface)]/90 p-4 text-center shadow-xl transition-transform hover:scale-[1.03]"
                  style={{borderColor: palette.border}}
                >
                  <Diamond className="mb-2 h-9 w-9 drop-shadow" style={{fill: palette.gemFill, color: palette.gemStroke}} />
                  <p className="font-hand text-xl font-bold">Pick Bias/Solo</p>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">or Group</p>
                </button>
              )}
            </div>

            {/* [2] DIAMOND & TREASURE "LEVEL UP!" CIRCULAR BUTTON */}
            <div className="relative mx-auto flex h-48 w-48 shrink-0 items-center justify-center">
              {popups.map((p) => (
                <div
                  key={p.id}
                  className="animate-xp-float pointer-events-none absolute left-1/2 -top-3 z-40 whitespace-nowrap font-display text-lg font-extrabold drop-shadow-md"
                  style={{color: p.color}}
                >
                  {p.text}
                </div>
              ))}

              {rippleKey > 0 && (
                <div
                  key={rippleKey}
                  className="animate-ring-ripple pointer-events-none absolute inset-0 rounded-full border-4"
                  style={{borderColor: palette.border, boxShadow: `0 0 24px ${palette.glow}`}}
                  aria-hidden="true"
                />
              )}

              <div className={`pointer-events-none absolute inset-0 ${reducedMotion ? '' : 'animate-orbit'}`} aria-hidden="true">
                <Diamond
                  className="absolute -top-2 left-1/2 h-5 w-5 -translate-x-1/2 drop-shadow"
                  style={{fill: palette.gemFill, color: palette.gemStroke}}
                />
                <Star
                  className="absolute -bottom-1.5 left-1/2 h-5 w-5 -translate-x-1/2 drop-shadow"
                  style={{fill: palette.gemFill, color: palette.border}}
                />
                <Diamond
                  className="absolute -left-1.5 top-1/2 h-4 w-4 -translate-y-1/2 drop-shadow"
                  style={{fill: palette.gemFill, color: palette.gemStroke}}
                />
                <Crown
                  className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 drop-shadow"
                  style={{fill: palette.gemFill, color: palette.border}}
                />
              </div>

              <div
                className={`pointer-events-none absolute inset-1.5 rounded-full p-[7px] ${reducedMotion ? '' : 'animate-orb-pulse'}`}
                style={{background: palette.ringConic, boxShadow: `0 0 26px ${palette.glow}`}}
                aria-hidden="true"
              >
                <div className="h-full w-full rounded-full bg-black/50" />
              </div>

              <button
                type="button"
                onClick={handleBigOrbUpgrade}
                className="relative z-20 flex h-36 w-36 cursor-pointer flex-col items-center justify-center rounded-full border-4 border-white/90 text-center text-white shadow-2xl transition-transform duration-150 hover:scale-105 active:scale-90"
                style={{background: palette.orbBg}}
              >
                <Diamond
                  className={`h-8 w-8 fill-white/80 text-white drop-shadow ${reducedMotion ? '' : 'animate-float-slow'}`}
                />
                <span className="mt-0.5 font-display text-lg font-black leading-tight drop-shadow">
                  LEVEL UP!
                </span>
                <span className="mt-1 rounded-full border border-white/50 bg-black/35 px-2.5 py-0.5 font-mono-num text-[9px] font-black backdrop-blur-sm">
                  {orbSubLabel}
                </span>
              </button>
            </div>

            {/* [3] TREASURE BOARD LEADERBOARD (SIDE-BY-SIDE NEXT TO THEM!) */}
            <aside
              className="relative w-full overflow-hidden rounded-2xl border-2 bg-[var(--bg-surface)]/95 p-3.5 shadow-xl backdrop-blur-md"
              style={{borderColor: palette.border, boxShadow: `0 10px 26px ${palette.glow}`}}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1" style={{background: palette.barGrad}} />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate('leaderboards')}
                    className="flex items-center gap-1 text-left font-display text-lg font-black leading-none hover:underline"
                    style={{color: accentText}}
                  >
                    <Crown className="h-4 w-4" />
                    Treasure Board
                  </button>
                  <p className="mt-0.5 font-mono-num text-[10px] font-bold text-[var(--text-muted)]">
                    {playersAtMyLevel} {playersAtMyLevel === 1 ? 'player' : 'players'} at Lv. {state.bias.level}
                  </p>
                </div>
                <Diamond className="h-4 w-4 shrink-0" style={{fill: palette.gemFill, color: palette.gemStroke}} />
              </div>

              <div className="mt-2.5 space-y-1">
                {rankedRows.slice(0, 5).map((r, idx) => {
                  const isSelf = r.id === state.account.id;
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px]"
                      style={
                        isSelf
                          ? {backgroundColor: `${palette.border}28`, border: `1px solid ${palette.border}`, fontWeight: 900}
                          : {backgroundColor: `${palette.border}0d`, fontWeight: 600}
                      }
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono-num text-[9px] font-black"
                          style={{
                            background: idx === 0 ? palette.btnBg : idx === 1 ? '#cbd5e1' : idx === 2 ? '#fdba74' : `${palette.border}25`,
                            color: idx <= 2 ? '#1c1917' : 'inherit',
                          }}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">
                          {r.displayName} {isSelf ? '💎' : ''}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono-num font-black" style={{color: accentText}}>
                        Lv.{r.biasLevel || 1}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 border-t pt-2" style={{borderColor: `${palette.border}40`}}>
                <p className="mb-1.5 flex items-center gap-1 text-[9px] font-black uppercase tracking-wider" style={{color: accentText}}>
                  <Gem className="h-3 w-3" />
                  Players per level
                </p>
                <div className="space-y-1">
                  {levelCounts.slice(0, 3).map((b) => {
                    const isMine = b.level === state.bias.level;
                    const pct = Math.max(12, Math.round((b.count / maxCount) * 100));
                    return (
                      <div key={b.level} className="flex items-center gap-1.5 text-[10px]">
                        <span className="w-9 shrink-0 font-mono-num font-bold" style={{color: isMine ? accentText : 'var(--text-secondary)'}}>
                          Lv.{b.level}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{width: `${pct}%`, background: palette.barGrad, opacity: isMine ? 1 : 0.65}}
                          />
                        </div>
                        <span className="w-4 shrink-0 text-right font-mono-num font-black">{b.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* RIGHT FULL-HEIGHT COLUMN — TWO STACKED "decor" PANELS + TREASURE COLOR PICKER */}
        <div
          className="relative z-10 flex flex-col border-t-2 lg:border-l-2 lg:border-t-0"
          style={{borderColor: palette.border}}
        >
          {/* TOP-RIGHT DECOR */}
          <div
            className="relative flex flex-1 flex-col items-center justify-center overflow-hidden border-b-2 p-5 text-center min-h-[220px]"
            style={{
              borderColor: palette.border,
              background: `radial-gradient(circle at 50% 45%, ${palette.glow} 0%, transparent 72%)`,
            }}
          >
            <Diamond className={`pointer-events-none absolute left-4 top-5 h-5 w-5 drop-shadow ${reducedMotion ? '' : 'animate-twinkle'}`} style={{fill: palette.gemFill, color: palette.gemStroke}} />
            <Star className={`pointer-events-none absolute right-5 top-6 h-5 w-5 drop-shadow ${reducedMotion ? '' : 'animate-twinkle'}`} style={{fill: palette.gemFill, color: palette.border}} />
            <Crown className={`pointer-events-none absolute left-6 bottom-6 h-5 w-5 ${reducedMotion ? '' : 'animate-float-slow'}`} style={{fill: palette.gemFill, color: palette.border}} />
            <Heart className={`pointer-events-none absolute right-6 bottom-8 h-4 w-4 fill-rose-400 text-rose-500 ${reducedMotion ? '' : 'animate-float-slow'}`} />

            <div className="relative flex items-center justify-center">
              <svg
                width="136"
                height="136"
                viewBox="0 0 136 136"
                className={`drop-shadow-xl ${reducedMotion ? '' : 'animate-vinyl'}`}
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id={`treasureVinyl_${palette.id}`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={palette.vinylStopA} />
                    <stop offset="45%" stopColor={palette.vinylStopB} />
                    <stop offset="100%" stopColor={palette.vinylStopC} />
                  </radialGradient>
                </defs>
                <circle cx="68" cy="68" r="64" fill={`url(#treasureVinyl_${palette.id})`} stroke="#fff" strokeWidth="2.5" />
                <circle cx="68" cy="68" r="48" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.5" />
                <circle cx="68" cy="68" r="34" fill="none" stroke="#000" strokeWidth="1.2" opacity="0.25" />
                <circle cx="68" cy="68" r="20" fill={palette.vinylCenter} stroke="#fff" strokeWidth="2" />
                <circle cx="68" cy="68" r="6" fill="#fff" />
              </svg>
              <div
                className="absolute -bottom-1.5 -right-1.5 rounded-xl border-2 bg-[var(--bg-surface)] p-1.5 shadow-md"
                style={{borderColor: palette.border}}
              >
                <VibeEmblem vibe={activeVibe} size={22} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <EqualizerBars active={!reducedMotion} color={palette.border} />
              <span className="font-hand text-lg font-bold" style={{color: accentText}}>
                {palette.name}
                {palette.isOriginal ? ' · Original' : ''}
              </span>
              <EqualizerBars active={!reducedMotion} color={palette.gemStroke} />
            </div>
          </div>

          {/* BOTTOM-RIGHT DECOR + TREASURE COLOR CHOOSER */}
          <div
            className="relative flex flex-1 flex-col justify-between overflow-hidden p-4 text-center min-h-[240px]"
            style={{background: `linear-gradient(195deg, ${palette.glow} 0%, transparent 90%)`}}
          >
            <div className="pointer-events-none w-full">
              <VibeGarland vibe={activeVibe} reducedMotion={reducedMotion} />
            </div>

            {/* XP + Stats */}
            <div className="space-y-2.5">
              <div>
                <p className="font-mono-num text-[10px] font-black uppercase tracking-widest" style={{color: accentText}}>
                  Next Big Pop · Lv. {nextTen}
                </p>
                <div className="mt-1 h-3 w-full overflow-hidden rounded-full border bg-black/15" style={{borderColor: palette.border}}>
                  <div
                    className="bias-progress-shine h-full rounded-full transition-all duration-500"
                    style={{width: `${Math.max(6, xpPct)}%`, background: palette.barGrad}}
                  />
                </div>
                <p className="mt-0.5 font-mono-num text-[10px] font-bold text-[var(--text-secondary)]">
                  {state.bias.xp} / {xpNeeded} XP
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl border bg-[var(--bg-surface)]/85 p-1.5" style={{borderColor: palette.border}}>
                  <Flame className="mx-auto h-3.5 w-3.5 text-orange-500" />
                  <p className="font-mono-num text-xs font-black">{state.bias.streakDays}d</p>
                </div>
                <div className="rounded-xl border bg-[var(--bg-surface)]/85 p-1.5" style={{borderColor: palette.border}}>
                  <Diamond className="mx-auto h-3.5 w-3.5" style={{fill: palette.gemFill, color: palette.gemStroke}} />
                  <p className="font-mono-num text-xs font-black">{state.gems}</p>
                </div>
                <div className="rounded-xl border bg-[var(--bg-surface)]/85 p-1.5" style={{borderColor: palette.border}}>
                  <Crown className="mx-auto h-3.5 w-3.5" style={{color: palette.border}} />
                  <p className="font-mono-num text-xs font-black">{state.bias.points}</p>
                </div>
              </div>
            </div>

            {/* TREASURE COLOR PICKER — "Original" badge on Royal Gold */}
              <div className="mt-2 rounded-2xl border bg-[var(--bg-surface)]/85 p-2.5 backdrop-blur-sm" style={{borderColor: `${palette.border}80`}}>
              <p className="mb-1.5 flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-wider" style={{color: accentText}}>
                <Palette className="h-3 w-3" />
                Treasure Color
              </p>
              <div className="flex items-center justify-center gap-1.5">
                {TREASURE_PALETTES.map((p) => {
                  const active = p.id === treasureId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => chooseTreasure(p.id)}
                      title={p.isOriginal ? `${p.name} (Original)` : p.name}
                      className={`relative h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                        active ? 'scale-110 ring-2 ring-white shadow-lg' : 'opacity-80'
                      }`}
                      style={{background: p.swatch, borderColor: active ? '#fff' : 'rgba(0,0,0,0.2)'}}
                      aria-label={p.isOriginal ? `${p.name} (Original)` : p.name}
                    >
                      {p.isOriginal && (
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-1 text-[7px] font-black uppercase text-amber-200">
                          ORIG
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[10px] font-bold opacity-80" style={{color: accentText}}>
                Made by TEDDYBEAR🧸
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MODALS: MORE MENU, BIAS/SOLO vs GROUP PICKER, MISSIONS (+MILESTONES), CHALLENGES */}
      {overlay !== 'none' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setOverlay('none')}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 bg-[var(--bg-surface)] p-6 shadow-2xl"
            style={{borderColor: palette.border, boxShadow: `0 0 36px ${palette.glow}`}}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOverlay('none')}
              className="absolute right-4 top-4 rounded-xl border p-2 hover:bg-black/5 dark:hover:bg-white/10"
              style={{borderColor: `${palette.border}66`}}
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>

            {overlay === 'more' && (
              <div>
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold" style={{color: accentText}}>
                  <Crown className="h-6 w-6" />
                  Explore TEDDYBIAS🧸
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Made by TEDDYBEAR🧸 · Jump anywhere, switch treasure colors, or manage your account.
                </p>

                {/* Treasure Color Selector inside More menu too */}
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border p-3" style={{borderColor: `${palette.border}55`}}>
                  <span className="text-xs font-black" style={{color: accentText}}>Treasure Color:</span>
                  {TREASURE_PALETTES.map((p) => {
                    const active = p.id === treasureId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => chooseTreasure(p.id)}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all ${
                          active ? 'ring-2 ring-offset-1' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{borderColor: p.border}}
                      >
                        <span className="h-3 w-3 rounded-full" style={{background: p.swatch}} />
                        {p.name}
                        {p.isOriginal && (
                          <span className="rounded bg-amber-500/20 px-1 text-[9px] font-black text-amber-700 dark:text-amber-300">
                            Original
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Featured Treasure Arcade & Collector Pass */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onOpenSpinWheel?.();
                    }}
                    className="relative flex flex-col items-start gap-1 rounded-2xl border-2 p-3.5 text-left text-xs font-black shadow-sm transition-transform hover:-translate-y-0.5"
                    style={{
                      borderColor: palette.border,
                      background: `${palette.border}1f`,
                    }}
                  >
                    {dailySpinReady && (
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-black text-white">
                        FREE!
                      </span>
                    )}
                    <Gift className="h-5 w-5" style={{color: palette.border}} />
                    <span>Daily Treasure Wheel</span>
                    <span className="text-[10px] font-semibold opacity-75">Win up to 100 gems</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onOpenQuiz?.();
                    }}
                    className="flex flex-col items-start gap-1 rounded-2xl border-2 p-3.5 text-left text-xs font-black shadow-sm transition-transform hover:-translate-y-0.5"
                    style={{
                      borderColor: palette.border,
                      background: `${palette.border}1a`,
                    }}
                  >
                    <Trophy className="h-5 w-5 text-amber-500" />
                    <span>Artist Trivia Quiz</span>
                    <span className="text-[10px] font-semibold opacity-75">Earn gems, XP &amp; pts</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onOpenFanCard?.();
                    }}
                    className="flex flex-col items-start gap-1 rounded-2xl border-2 p-3.5 text-left text-xs font-black shadow-sm transition-transform hover:-translate-y-0.5"
                    style={{
                      borderColor: palette.border,
                      background: `${palette.border}1a`,
                    }}
                  >
                    <Crown className="h-5 w-5" style={{color: accentText}} />
                    <span>Royal Collector Pass</span>
                    <span className="text-[10px] font-semibold opacity-75">Download &amp; share PNG</span>
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => openPickerFor('bias')}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <UserRound className="h-4 w-4" style={{color: palette.border}} />
                    Pick Bias/Solo
                  </button>
                  <button
                    type="button"
                    onClick={() => openPickerFor('group')}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Users className="h-4 w-4 text-sky-500" />
                    Pick Group
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMissionSubTab('missions');
                      setOverlay('missions');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Trophy className="h-4 w-4 text-amber-500" />
                    Missions {claimableMissions > 0 ? `(${claimableMissions})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverlay('challenges')}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Swords className="h-4 w-4 text-purple-500" />
                    Challenges {claimableChallenges > 0 ? `(${claimableChallenges})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('hub');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    Artist Lounge
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('leaderboards');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Crown className="h-4 w-4 text-amber-500" />
                    Full Leaderboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('museum');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Gift className="h-4 w-4 text-emerald-500" />
                    Daily &amp; Museum
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('friday');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <CalendarHeart className="h-4 w-4 text-rose-500" />
                    Friday Gala
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('scrapbook');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <BookOpen className="h-4 w-4 text-sky-500" />
                    Scrapbook
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('music-room');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Music2 className="h-4 w-4 text-indigo-500" />
                    Music Room
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('stats');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <BarChart3 className="h-4 w-4 text-teal-500" />
                    Statistics
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('reviews');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <MessageSquare className="h-4 w-4 text-orange-500" />
                    Reviews &amp; Fixes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlay('none');
                      onNavigate('settings');
                    }}
                    className="surface-muted flex flex-col items-start gap-1 rounded-2xl p-3.5 text-left text-xs font-bold hover:ring-2"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    Settings
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOverlay('none');
                    onOpenAccount();
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 py-2.5 text-sm font-black shadow-md"
                  style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
                >
                  <Diamond className="h-4 w-4" />
                  {state.gems} gems · Account ({state.account.displayName})
                </button>
              </div>
            )}

            {overlay === 'picker' && (
              <div>
                <button
                  type="button"
                  onClick={() => setOverlay('none')}
                  className="mb-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold hover:opacity-80"
                  style={{color: accentText}}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold" style={{color: accentText}}>
                  {pickKind === 'group' ? <Users className="h-5 w-5" /> : <Crown className="h-5 w-5" />}
                  {pickKind === 'group' ? 'Choose a Group' : 'Choose Bias/Solo'}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {pickKind === 'group'
                    ? 'Groups, bands, and duos only.'
                    : 'Individual members & soloists only — 1-person portrait.'}
                </p>

                <div className="mt-4 inline-flex rounded-xl border p-1" style={{borderColor: `${palette.border}80`}}>
                  <button
                    type="button"
                    onClick={() => setPickKind('bias')}
                    className="rounded-lg px-4 py-1.5 text-xs font-black transition-all"
                    style={
                      pickKind === 'bias'
                        ? {background: palette.btnBg, color: palette.btnText}
                        : {color: 'var(--text-secondary)'}
                    }
                  >
                    Bias/Solo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickKind('group')}
                    className="rounded-lg px-4 py-1.5 text-xs font-black transition-all"
                    style={
                      pickKind === 'group'
                        ? {background: palette.btnBg, color: palette.btnText}
                        : {color: 'var(--text-secondary)'}
                    }
                  >
                    Group
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={pickKind === 'group' ? 'Search KATSEYE, ILLIT, CORTIS, IVE...' : 'Search Manon, Sophia, Yunah, Martin...'}
                      className="surface-muted w-full rounded-xl py-2 pl-9 pr-3 text-sm"
                    />
                  </div>
                  {matchedArtists.length > 48 && !search.trim() && (
                    <button
                      type="button"
                      onClick={() => setShowAllPicker((v) => !v)}
                      className="rounded-xl border px-3 py-2 text-xs font-bold"
                      style={{borderColor: `${palette.border}80`}}
                    >
                      {showAllPicker ? 'Show fewer' : `Show all ${matchedArtists.length}`}
                    </button>
                  )}
                </div>

                <div className="mt-4 grid max-h-80 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
                  {filteredArtists.map((a) => {
                    const active = state.bias.artistId === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          onSelectBias(a.id);
                          setOverlay('none');
                        }}
                        className={`flex flex-col overflow-hidden rounded-xl border-2 bg-[var(--bg-surface)] p-1.5 text-left transition-all hover:-translate-y-0.5 ${
                          active ? 'ring-2' : ''
                        }`}
                        style={{borderColor: active ? palette.gemStroke : `${palette.border}70`}}
                      >
                        <ArtistPhotoView artist={a} className="h-24 w-full rounded-lg" refreshTick={photoRefreshTick} />
                        <div className="mt-1.5 px-0.5">
                          <p className="truncate text-xs font-bold leading-tight">{a.name}</p>
                          <p className="truncate text-[10px] opacity-70">
                            {isGroupArtist(a) ? 'Group' : 'Bias/Solo'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {overlay === 'missions' && (
              <div>
                <button
                  type="button"
                  onClick={() => setOverlay('more')}
                  className="mb-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold hover:opacity-80"
                  style={{color: accentText}}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <div className="flex items-center gap-3 pr-10">
                  <button
                    type="button"
                    onClick={() => setMissionSubTab('missions')}
                    className="rounded-xl border px-4 py-2 text-sm font-extrabold"
                    style={
                      missionSubTab === 'missions'
                        ? {background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}
                        : {borderColor: `${palette.border}55`}
                    }
                  >
                    Missions
                  </button>
                  <button
                    type="button"
                    onClick={() => setMissionSubTab('milestones')}
                    className="rounded-xl border px-4 py-2 text-sm font-extrabold"
                    style={
                      missionSubTab === 'milestones'
                        ? {background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}
                        : {borderColor: `${palette.border}55`}
                    }
                  >
                    Milestones
                  </button>
                </div>

                {missionSubTab === 'missions' ? (
                  <div className="mt-4 divide-y divide-[var(--border-hairline)]">
                    {missions.map((m) => {
                      const claimed = state.bias.completedMissionIds.includes(m.id);
                      return (
                        <div key={m.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                          <div>
                            <p className="font-bold">{m.title}</p>
                            <p className="font-mono-num text-xs text-[var(--text-muted)]">+{m.gems} gems · +{m.pts} pts</p>
                          </div>
                          {claimed ? (
                            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              <Check className="h-3.5 w-3.5" /> Claimed
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!m.done}
                              onClick={() => onClaimMission(m.id, m.gems, m.pts)}
                              className="rounded-xl border px-4 py-1.5 text-xs font-black disabled:opacity-40"
                              style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
                            >
                              Claim
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-[var(--border-hairline)]">
                    {MILESTONES.map((m) => {
                      const reached = state.bias.level >= m.level;
                      return (
                        <div key={m.level} className="flex items-center justify-between py-3 text-sm">
                          <div>
                            <p className="font-bold">Level {m.level}</p>
                            <p className="text-xs text-[var(--text-muted)]">{m.reward}</p>
                          </div>
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                              reached
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
                            }`}
                          >
                            {reached ? 'Unlocked' : 'Locked'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {overlay === 'challenges' && (
              <div>
                <button
                  type="button"
                  onClick={() => setOverlay('more')}
                  className="mb-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold hover:opacity-80"
                  style={{color: accentText}}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold" style={{color: accentText}}>
                  <Swords className="h-5 w-5" />
                  Challenges
                </h2>
                <form onSubmit={handleCreateChallenge} className="surface-muted mt-4 grid grid-cols-1 gap-2.5 rounded-2xl p-4 sm:grid-cols-12">
                  <select
                    value={chKind}
                    onChange={(e) => setChKind(e.target.value as 'personal' | 'versus')}
                    className="surface-card rounded-xl px-3 py-2 text-xs sm:col-span-3"
                  >
                    <option value="personal">Personal streak</option>
                    <option value="versus">Vs player</option>
                  </select>
                  <input
                    value={chTitle}
                    onChange={(e) => setChTitle(e.target.value)}
                    placeholder="Challenge name..."
                    className="surface-card rounded-xl px-3 py-2 text-xs sm:col-span-4"
                  />
                  {chKind === 'versus' ? (
                    <input
                      value={chOpponent}
                      onChange={(e) => setChOpponent(e.target.value)}
                      placeholder="@username"
                      className="surface-card rounded-xl px-3 py-2 text-xs sm:col-span-2"
                    />
                  ) : (
                    <select
                      value={chDays}
                      onChange={(e) => setChDays(Number(e.target.value))}
                      className="surface-card rounded-xl px-3 py-2 text-xs sm:col-span-2"
                    >
                      <option value={3}>3 days</option>
                      <option value={5}>5 days</option>
                      <option value={7}>7 days</option>
                      <option value={14}>14 days</option>
                    </select>
                  )}
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-black sm:col-span-3"
                    style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
                  >
                    <Plus className="h-3.5 w-3.5" /> Start
                  </button>
                </form>

                <div className="mt-4 space-y-3">
                  {state.biasChallenges.map((ch) => {
                    const pct = Math.min(100, Math.round((ch.currentProgress / ch.targetDays) * 100));
                    const done = ch.currentProgress >= ch.targetDays;
                    return (
                      <div key={ch.id} className="rounded-2xl border p-4" style={{borderColor: `${palette.border}55`}}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs text-[var(--text-muted)]">
                              {ch.kind === 'versus' ? `Versus @${ch.opponentUsername || 'player'}` : 'Personal streak'} · +{ch.rewardGems} gems
                            </p>
                            <h3 className="text-sm font-bold">{ch.title}</h3>
                          </div>
                          <span className="font-mono-num text-xs font-bold">
                            {ch.currentProgress}/{ch.targetDays}
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                          <div className="h-full rounded-full transition-all" style={{width: `${pct}%`, background: palette.barGrad}} />
                        </div>
                        <div className="mt-3 flex gap-2">
                          {!done && (
                            <button
                              type="button"
                              onClick={() => onAdvanceChallenge(ch.id)}
                              className="rounded-xl border px-3 py-1.5 text-xs font-semibold"
                              style={{borderColor: `${palette.border}80`}}
                            >
                              Log Today (+1)
                            </button>
                          )}
                          {done && !ch.claimed && (
                            <button
                              type="button"
                              onClick={() => onClaimChallenge(ch.id)}
                              className="rounded-xl border px-3.5 py-1.5 text-xs font-black"
                              style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
                            >
                              Claim +{ch.rewardGems} Gems
                            </button>
                          )}
                          {ch.claimed && <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Claimed</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EVERY-10TH-LEVEL CELEBRATION */}
      {tenthCelebrationLevel !== null && celebrationCopy && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black/75 p-4 backdrop-blur-md">
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 animate-orbit-slow"
            style={{background: palette.ringConic}}
            aria-hidden="true"
          />

          <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
            {CONFETTI_PIECES.map((c) => (
              <span
                key={c.id}
                className="animate-confetti-blast absolute block shadow-md"
                style={
                  {
                    width: `${c.size}px`,
                    height: `${c.round ? c.size : c.size * 0.6}px`,
                    borderRadius: c.round ? '9999px' : '2px',
                    backgroundColor: c.color,
                    animationDelay: c.delay,
                    '--cx': c.cx,
                    '--cy': c.cy,
                    '--cr': c.cr,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div
            className="animate-tenth-pop relative z-10 max-w-lg rounded-[2rem] border-4 border-white/90 p-8 text-center text-white shadow-2xl"
            style={{background: palette.orbBg}}
          >
            <Crown className="mx-auto h-14 w-14 fill-yellow-100 text-white drop-shadow-lg animate-bounce" />
            <p className="mt-2 font-mono-num text-sm font-black uppercase tracking-widest text-white/90">
              LIVE · LEVEL {tenthCelebrationLevel}
              {selectedArtist ? ` · ${selectedArtist.name}` : ''}
            </p>
            <h2 className="mt-2 font-display text-3xl font-black leading-tight tracking-tight drop-shadow-md sm:text-5xl">
              {celebrationCopy.headline}
            </h2>
            <p className="mt-3 text-sm font-medium text-white/95">
              {celebrationCopy.subtitle}
            </p>
            {selectedArtist && (
              <div className="mx-auto mt-4 flex w-36 flex-col items-center rounded-2xl border-2 border-white/80 bg-black/25 p-2 shadow-lg">
                <ArtistPhotoView
                  artist={selectedArtist}
                  className="h-36 w-full rounded-xl"
                  variant={Math.floor(tenthCelebrationLevel / 10)}
                  photoUrlOverride={
                    state.bias.photoTier === Math.floor(tenthCelebrationLevel / 10)
                      ? state.bias.savedPhotoUrl
                      : null
                  }
                  refreshTick={photoRefreshTick}
                />
                <span className="mt-1.5 text-[10px] font-black uppercase tracking-wider text-yellow-100">
                  New Lv. {tenthCelebrationLevel} Photo Saved!
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setTenthCelebrationLevel(null)}
              className="mt-5 rounded-2xl bg-white px-8 py-3 font-display text-base font-black text-slate-900 shadow-xl transition-transform hover:scale-105 active:scale-95"
            >
              Keep Leveling Up!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

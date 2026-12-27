import React, {useEffect, useState} from 'react';
import {ACHIEVEMENTS, DAILY_REWARDS, RARITY_CONFIG, SURPRISE_CHALLENGES, getVibeDef} from '../data/config';
import {PlayerState, Rarity, VibeTheme} from '../types';
import {todayKey} from '../utils/storage';
import {EqualizerBars, VibeEmblem} from './ThemeDecorations';
import {Award, Crown, Gift, Infinity as InfinityIcon, Sparkles, Trophy, Users, Zap} from 'lucide-react';

interface MuseumViewProps {
  state: PlayerState;
  onClaimAchievement: (id: string, rewardGems: number) => void;
  onClaimDaily: (day: number, rewardGems: number) => void;
  onOpenMysteryBox: () => string;
  onClaimSurprise: (id: string, rewardGems: number) => void;
}

export const MuseumView: React.FC<MuseumViewProps> = ({
  state,
  onClaimAchievement,
  onClaimDaily,
  onOpenMysteryBox,
  onClaimSurprise,
}) => {
  const [mysteryResult, setMysteryResult] = useState<string | null>(null);
  const today = todayKey();
  const dailyClaimedToday = state.lastDailyClaimDate === today;
  const nextDailyDay = (state.claimedDailyDays.length % 7) + 1;
  const mysteryClaimedToday = state.mysteryBoxLastClaimDate === today;

  const isSurpriseReady = (id: string) => {
    if (id === 'surp-speed') return state.stats.bestTimeSeconds !== null && state.stats.bestTimeSeconds < 65;
    if (id === 'surp-wishlist') return state.wishlistArtistIds.length >= 3;
    if (id === 'surp-room') return state.musicRoom.items.length >= 8;
    if (id === 'surp-bias') return state.bias.lastCheckIn === today;
    return false;
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-hand text-xl text-accent">Rewards, Exhibits &amp; Surprises</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Achievement Museum</h1>
      </div>

      {/* Daily Rewards & Mystery Box */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="surface-card rounded-2xl p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">7-Day Daily Rewards</h2>
            <span className="text-xs text-[var(--text-muted)]">Day {nextDailyDay} of 7</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
            {DAILY_REWARDS.map((d) => {
              const claimed = state.claimedDailyDays.includes(d.day);
              const canClaim = d.day === nextDailyDay && !dailyClaimedToday;
              return (
                <button
                  key={d.day}
                  type="button"
                  disabled={!canClaim}
                  onClick={() => onClaimDaily(d.day, d.gems)}
                  className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                    claimed
                      ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : canClaim
                      ? 'border-accent bg-[var(--accent-soft)] shadow-sm'
                      : 'border-[var(--border-hairline)] opacity-60'
                  }`}
                >
                  <span className="text-[11px] font-semibold">Day {d.day}</span>
                  <span className="mt-1 font-mono-num text-base font-extrabold">+{d.gems}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{claimed ? 'Claimed' : canClaim ? 'Claim!' : d.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="surface-card flex flex-col items-center justify-between rounded-2xl p-6 text-center lg:col-span-4">
          <div>
            <Gift className="mx-auto h-10 w-10 text-amber-500" />
            <h2 className="mt-2 text-lg font-bold">Daily Mystery Prize</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Unwrap a free gift box for random gems, bias points, or a bonus frame!
            </p>
            {mysteryResult && (
              <p className="mt-3 rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-accent">
                {mysteryResult}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={mysteryClaimedToday}
            onClick={() => setMysteryResult(onOpenMysteryBox())}
            className="btn-accent mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-45"
          >
            {mysteryClaimedToday ? 'Opened Today' : 'Unwrap Mystery Box'}
          </button>
        </section>
      </div>

      {/* Surprise Challenges */}
      <section className="surface-card rounded-2xl p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Zap className="h-4 w-4 text-amber-500" />
          Surprise Challenges
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SURPRISE_CHALLENGES.map((sc) => {
            const claimed = state.claimedSurpriseIds.includes(sc.id);
            const ready = isSurpriseReady(sc.id);
            return (
              <div key={sc.id} className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] p-4">
                <div>
                  <p className="font-mono-num text-xs font-semibold text-accent">+{sc.rewardGems} gems</p>
                  <h3 className="mt-1 text-sm font-bold">{sc.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{sc.desc}</p>
                </div>
                {claimed ? (
                  <span className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">Completed</span>
                ) : (
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => onClaimSurprise(sc.id, sc.rewardGems)}
                    className="btn-accent mt-3 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    {ready ? 'Claim Bonus' : 'In Progress'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievement Gallery */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((ach) => {
          const val = Number(state.stats[ach.metric] || 0);
          const pct = Math.min(100, Math.round((val / ach.target) * 100));
          const done = val >= ach.target;
          const claimed = state.claimedAchievementIds.includes(ach.id);
          return (
            <div key={ach.id} className="surface-card flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Award className={`h-6 w-6 ${done ? 'text-amber-500' : 'text-[var(--text-muted)]'}`} />
                  <span className="font-mono-num text-xs text-[var(--text-muted)]">+{ach.rewardGems} gems</span>
                </div>
                <h3 className="mt-3 text-base font-bold">{ach.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{ach.desc}</p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{width: `${pct}%`}} />
                </div>
                <p className="mt-1 font-mono-num text-[11px] text-[var(--text-muted)]">
                  {Math.min(val, ach.target)}/{ach.target}
                </p>
              </div>
              <div className="mt-3">
                {claimed ? (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Exhibit Claimed</span>
                ) : (
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => onClaimAchievement(ach.id, ach.rewardGems)}
                    className="btn-accent rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    Claim Reward
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

interface LeaderboardRow {
  id: string;
  username: string;
  displayName: string;
  country: string;
  level?: number;
  biasLevel?: number;
  biasName?: string;
  gemsEarned: number;
  roundsWon: number;
  bestTimeSeconds?: number | null;
  photocardScore?: number;
  avatarColor?: string;
}

interface LevelBucket {
  level: number;
  count: number;
  reachedOrHigher: number;
}

interface LeaderboardPayload {
  biasLevel: LeaderboardRow[];
  accountLevel: LeaderboardRow[];
  gems: LeaderboardRow[];
  rounds: LeaderboardRow[];
  photocards: LeaderboardRow[];
  speed: LeaderboardRow[];
  biasLevelCounts: LevelBucket[];
  accountLevelCounts: LevelBucket[];
  totalPlayers: number;
}

export const LeaderboardsView: React.FC<{
  state: PlayerState;
  isOnline: boolean;
  vibe?: VibeTheme;
  reducedMotion?: boolean;
}> = ({state, isOnline, vibe, reducedMotion = false}) => {
  const activeVibe = vibe || state.preferences.vibeTheme || 'classic-lounge';
  const vibeDef = getVibeDef(activeVibe);

  const [board, setBoard] = useState<'biasLevel' | 'accountLevel' | 'gems' | 'rounds' | 'photocards' | 'speed'>('biasLevel');

  const selfRow: LeaderboardRow = {
    id: state.account.id,
    username: state.account.username,
    displayName: state.account.displayName,
    country: state.preferences.country,
    level: state.account.level,
    biasLevel: state.bias.level,
    gemsEarned: state.stats.gemsEarned,
    roundsWon: state.stats.roundsWon,
    bestTimeSeconds: state.stats.bestTimeSeconds,
    photocardScore: state.photocards.reduce((s, c) => s + c.scoreValue, 0),
    avatarColor: state.account.avatarColor,
  };

  const [serverData, setServerData] = useState<LeaderboardPayload | null>(null);

  useEffect(() => {
    if (!isOnline) return;
    fetch('/api/leaderboards')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: LeaderboardPayload | null) => {
        if (json) setServerData(json);
      })
      .catch(() => {});
  }, [isOnline, state.bias.level, state.account.level]);

  // Merge live local player level into whichever list we're viewing so updates show INSTANTLY
  const mergeWithSelf = (list: LeaderboardRow[] | undefined, sortKey: typeof board) => {
    const base = (list || []).filter((r) => r.id !== state.account.id);
    const merged = [selfRow, ...base];
    merged.sort((a, b) => {
      if (sortKey === 'biasLevel') return (b.biasLevel || 1) - (a.biasLevel || 1);
      if (sortKey === 'accountLevel') return (b.level || 1) - (a.level || 1);
      if (sortKey === 'gems') return b.gemsEarned - a.gemsEarned;
      if (sortKey === 'rounds') return b.roundsWon - a.roundsWon;
      if (sortKey === 'photocards') return (b.photocardScore || 0) - (a.photocardScore || 0);
      return (a.bestTimeSeconds || 99999) - (b.bestTimeSeconds || 99999);
    });
    return sortKey === 'speed' ? merged.filter((r) => typeof r.bestTimeSeconds === 'number' && (r.bestTimeSeconds || 0) > 0) : merged;
  };

  const rows = mergeWithSelf(serverData?.[board], board);
  const topThree = rows.slice(0, 3);

  // Live level counts including the user's current unlimited level!
  const isLevelBoard = board === 'biasLevel' || board === 'accountLevel';
  const myActiveLevel = board === 'accountLevel' ? state.account.level : state.bias.level;
  const allLevelsForDist = rows.map((r) => (board === 'accountLevel' ? r.level || 1 : r.biasLevel || 1));
  const countMap = new Map<number, number>();
  for (const lv of allLevelsForDist) {
    const clean = Math.max(1, Math.floor(lv || 1));
    countMap.set(clean, (countMap.get(clean) || 0) + 1);
  }
  const liveDistribution: LevelBucket[] = Array.from(countMap.keys())
    .sort((a, b) => b - a)
    .map((lvl) => ({
      level: lvl,
      count: countMap.get(lvl) || 0,
      reachedOrHigher: allLevelsForDist.filter((x) => Math.max(1, Math.floor(x || 1)) >= lvl).length,
    }));
  const maxCount = Math.max(1, ...liveDistribution.map((b) => b.count));
  const exactAtMyLevel = countMap.get(myActiveLevel) || 1;
  const reachedMyLevelOrHigher = allLevelsForDist.filter((x) => x >= myActiveLevel).length;

  const formatScore = (r: LeaderboardRow) => {
    if (board === 'biasLevel') return `Lv. ${r.biasLevel || 1}`;
    if (board === 'accountLevel') return `Lv. ${r.level || 1}`;
    if (board === 'gems') return `${r.gemsEarned} gems`;
    if (board === 'rounds') return `${r.roundsWon} wins`;
    if (board === 'photocards') return `${r.photocardScore || 0} pts`;
    return `${r.bestTimeSeconds || '—'}s`;
  };

  return (
    <div className="space-y-6">
      {/* Themed Hero Header */}
      <section
        className="surface-card bias-stage-dots relative overflow-hidden rounded-3xl border-2 p-6 shadow-xl"
        style={{borderColor: vibeDef.accent}}
      >
        <div
          className={`pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full blur-3xl ${reducedMotion ? '' : 'animate-aurora'}`}
          style={{backgroundColor: vibeDef.secondary, opacity: 0.42}}
          aria-hidden="true"
        />
        <div
          className={`pointer-events-none absolute -left-16 -bottom-16 h-56 w-56 rounded-full blur-3xl ${reducedMotion ? '' : 'animate-aurora'}`}
          style={{backgroundColor: vibeDef.tertiary, opacity: 0.35, animationDelay: '-2.5s'}}
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-surface)] shadow-md ${reducedMotion ? '' : 'animate-sway'}`}>
              <VibeEmblem vibe={activeVibe} size={30} />
            </div>
            <div>
              <p className="flex items-center gap-2 font-hand text-xl text-accent">
                Live Global Rankings
                <InfinityIcon className="h-4 w-4" />
                Unlimited Levels
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight">Themed Leaderboard</h1>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Levels never cap — climb forever and see live how many players reached every level!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-4 py-2.5 shadow-sm">
            <EqualizerBars active={!reducedMotion} color={vibeDef.accent} />
            <div className="text-right">
              <p className="font-mono-num text-sm font-black text-accent">
                Lv. {myActiveLevel} · {exactAtMyLevel} {exactAtMyLevel === 1 ? 'player' : 'players'} here
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {reachedMyLevelOrHigher} of {rows.length} reached Lv. {myActiveLevel}+
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-1.5 w-fit">
        {([
          ['biasLevel', 'Bias Level (∞)'],
          ['accountLevel', 'Account Level (∞)'],
          ['gems', 'Total Gems'],
          ['rounds', 'Rounds Won'],
          ['photocards', 'Photocard Score'],
          ['speed', 'Fastest Time'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setBoard(key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
              board === key
                ? 'btn-accent shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/60 hover:text-[var(--text-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {topThree.map((r, idx) => {
            const medalColors = [
              'from-amber-400 via-yellow-300 to-amber-500 text-stone-950 border-amber-300',
              'from-slate-300 via-white to-slate-400 text-stone-900 border-slate-300',
              'from-orange-400 via-amber-300 to-orange-500 text-stone-950 border-orange-300',
            ];
            return (
              <div
                key={r.id}
                className={`relative overflow-hidden rounded-3xl border-2 bg-gradient-to-br p-5 shadow-lg transition-transform hover:-translate-y-1 ${medalColors[idx]}`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-display text-sm font-black">
                    <Crown className="h-4 w-4" /> #{idx + 1}
                  </span>
                  {r.id === state.account.id && (
                    <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-black uppercase">You</span>
                  )}
                </div>
                <p className="mt-3 truncate font-display text-lg font-extrabold">{r.displayName}</p>
                <p className="truncate text-xs opacity-75">@{r.username} · {r.country}</p>
                <p className="mt-3 font-mono-num text-2xl font-black">{formatScore(r)}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* How Many People Reached Each Level (Live Distribution!) */}
      {isLevelBoard && (
        <section className="surface-card vibe-halo-card relative overflow-hidden rounded-3xl border-2 border-[var(--border-hairline)] p-6">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Users className="h-5 w-5 text-accent" />
                How Many People Reached Each {board === 'accountLevel' ? 'Account' : 'Bias'} Level
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Live count across {rows.length} ranked collectors — levels go to infinity (∞)!
              </p>
            </div>
            <span className="rounded-xl bg-[var(--accent-soft)] px-3 py-1 font-mono-num text-xs font-bold text-accent">
              Your live level: Lv. {myActiveLevel}
            </span>
          </div>

          <div className="relative z-10 mt-4 space-y-2.5">
            {liveDistribution.map((bucket) => {
              const isMine = bucket.level === myActiveLevel;
              const pct = Math.max(8, Math.round((bucket.count / maxCount) * 100));
              return (
                <div
                  key={bucket.level}
                  className={`rounded-2xl border p-3 transition-all ${
                    isMine
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80'
                  }`}
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 font-mono-num font-black">
                      Level {bucket.level}
                      {isMine && (
                        <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-black text-white">
                          YOU
                        </span>
                      )}
                    </span>
                    <span className="font-mono-num font-semibold text-[var(--text-secondary)]">
                      <strong>{bucket.count}</strong> {bucket.count === 1 ? 'person' : 'people'} here ·{' '}
                      <span className="text-accent font-bold">{bucket.reachedOrHigher} reached Lv. {bucket.level}+</span>
                    </span>
                  </div>
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className="bias-progress-shine relative h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background: isMine
                          ? `linear-gradient(90deg, ${vibeDef.accent}, #a855f7, #f59e0b)`
                          : `linear-gradient(90deg, ${vibeDef.secondary}, ${vibeDef.accent})`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Rankings Table */}
      <div className="surface-card overflow-hidden rounded-3xl border border-[var(--border-hairline)] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-muted)] text-xs font-bold text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3 text-right">
                  {board === 'biasLevel' ? 'Bias Level' : board === 'accountLevel' ? 'Account Level' : 'Score'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {rows.map((r, i) => (
                <tr key={r.id} className={r.id === state.account.id ? 'bg-[var(--accent-soft)]' : ''}>
                  <td className="px-4 py-3 font-mono-num font-bold">
                    {i === 0 ? <Trophy className="inline h-4 w-4 text-amber-500" /> : `#${i + 1}`}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold">{r.displayName}</span>
                    {r.id === state.account.id && (
                      <span className="ml-2 rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-black text-white">
                        YOU
                      </span>
                    )}
                    <span className="ml-2 text-xs text-[var(--text-muted)]">@{r.username}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{r.country}</td>
                  <td className="px-4 py-3 text-right font-mono-num font-extrabold text-accent">
                    {formatScore(r)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const StatsView: React.FC<{state: PlayerState}> = ({state}) => {
  const rarities: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Mythical', 'Legendary'];
  const totalCards = Math.max(1, state.photocards.length);
  return (
    <div className="space-y-8">
      <div>
        <p className="font-hand text-xl text-accent">Your Listening Ledger</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Statistics</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          {label: 'Gems earned', value: state.stats.gemsEarned},
          {label: 'Gems spent', value: state.stats.gemsSpent},
          {label: 'Photocards opened', value: state.stats.cardsOpened},
          {label: 'Rounds won', value: state.stats.roundsWon},
          {label: 'Best Find time', value: state.stats.bestTimeSeconds ? `${state.stats.bestTimeSeconds}s` : '—'},
          {label: 'Items spotted', value: state.stats.totalItemsFound},
          {label: 'Best bias streak', value: `${Math.max(state.stats.streakBest, state.bias.streakDays)}d`},
          {label: 'Cards sold', value: state.stats.cardsSold},
        ].map((item) => (
          <div key={item.label} className="surface-card rounded-xl p-4">
            <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
            <p className="mt-1 font-mono-num text-2xl font-extrabold">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="surface-card rounded-2xl p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-4 w-4 text-accent" />
            Rarity Breakdown
          </h2>
          <div className="space-y-3">
            {rarities.map((r) => {
              const count = state.photocards.filter((c) => c.rarity === r).length;
              const pct = Math.round((count / totalCards) * 100);
              return (
                <div key={r}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold" style={{color: RARITY_CONFIG[r].color}}>{r}</span>
                    <span className="font-mono-num text-[var(--text-muted)]">{count} cards ({pct}%)</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div className="h-full rounded-full" style={{width: `${pct}%`, backgroundColor: RARITY_CONFIG[r].color}} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card rounded-2xl p-6">
          <h2 className="mb-4 text-lg font-bold">Recent Gem History</h2>
          <div className="max-h-64 divide-y divide-[var(--border-hairline)] overflow-y-auto">
            {state.gemHistory.slice(0, 20).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2.5 text-xs">
                <span>{tx.reason}</span>
                <span className={`font-mono-num font-bold ${tx.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {tx.amount >= 0 ? '+' : ''}{tx.amount} gems
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

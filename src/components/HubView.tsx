import React, {useMemo, useState} from 'react';
import {ARTISTS, ARTIST_BY_ID} from '../data/artists';
import {SEASON_INFO, VIBE_THEMES, getNextFridayCountdown, getVibeDef} from '../data/config';
import {NavTab, PlayerState, Season, VibeTheme} from '../types';
import {startAmbient, stopAmbient} from '../utils/audio';
import {ArtistPhotoView} from './ArtistPhotoView';
import {PWAInstallButton} from './PWAInstallButton';
import {EqualizerBars, VibeGarland} from './ThemeDecorations';
import {
  Award,
  BarChart3,
  BookOpen,
  Cake,
  Disc3,
  Gem,
  MessageSquare,
  Music,
  Search,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';

interface HubViewProps {
  state: PlayerState;
  season: Season;
  isBirthday: boolean;
  isFridayGala: boolean;
  photoRefreshTick: number;
  onNavigate: (tab: NavTab) => void;
  onClaimBirthdayGift: () => void;
  onShuffleSpotlight: () => void;
  onSelectVibe: (vibe: VibeTheme, accent: string) => void;
  spotlightSeed: number;
}

export const HubView: React.FC<HubViewProps> = ({
  state,
  season,
  isBirthday,
  isFridayGala,
  photoRefreshTick,
  onNavigate,
  onClaimBirthdayGift,
  onShuffleSpotlight,
  onSelectVibe,
  spotlightSeed,
}) => {
  const [genreBrowse, setGenreBrowse] = useState<'All' | 'Pop' | 'K-Pop' | 'Members' | 'Groups' | 'Soloists' | 'J-Pop' | 'Rock' | 'R&B' | 'Latin' | 'Jazz' | 'Afrobeats'>('All');
  const [artistSearch, setArtistSearch] = useState('');
  const [showAllArtists, setShowAllArtists] = useState(false);
  const [hubJukebox, setHubJukebox] = useState<'none' | 'lofi' | 'chords'>('none');
  const countdown = getNextFridayCountdown();
  const sInfo = SEASON_INFO[season];
  const activeVibe = getVibeDef(state.preferences.vibeTheme);
  const birthdayAlreadyClaimed = state.claimedBirthdayYear === new Date().getFullYear();

  const toggleJukebox = () => {
    const next = hubJukebox === 'none' ? 'lofi' : hubJukebox === 'lofi' ? 'chords' : 'none';
    setHubJukebox(next);
    if (next === 'none') stopAmbient();
    else startAmbient(next);
  };

  // Balanced random showcase across the entire 250+ global artist catalog
  const spotlightArtists = useMemo(() => {
    const copy = [...ARTISTS];
    let seed = spotlightSeed * 9301 + 49297;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 4);
  }, [spotlightSeed]);

  const matchedArtists = useMemo(() => {
    const q = artistSearch.trim().toLowerCase();
    return ARTISTS.filter((a) => {
      const matchesFilter =
        genreBrowse === 'All'
          ? true
          : genreBrowse === 'Members'
          ? a.type === 'member'
          : genreBrowse === 'Groups'
          ? a.type === 'group' || a.type === 'band' || a.type === 'duo'
          : genreBrowse === 'Soloists'
          ? a.type === 'soloist'
          : a.genre.includes(genreBrowse);
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.genre.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        (a.parentGroup && a.parentGroup.toLowerCase().includes(q))
      );
    });
  }, [genreBrowse, artistSearch]);

  const browseArtists = useMemo(() => {
    if (showAllArtists || artistSearch.trim().length > 0) return matchedArtists;
    return matchedArtists.slice(0, 24);
  }, [matchedArtists, showAllArtists, artistSearch]);

  const bestCard = state.bestCardId ? state.photocards.find((c) => c.id === state.bestCardId) : null;
  const bestArtist = bestCard ? ARTIST_BY_ID[bestCard.artistId] : null;

  return (
    <div className="space-y-8">
      {/* Draped Vibe Garland + Quick Style Switcher & Jukebox */}
      <div>
        <VibeGarland vibe={state.preferences.vibeTheme} reducedMotion={state.preferences.reducedMotion} />
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Vibe ({activeVibe.name}):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {VIBE_THEMES.map((v) => {
                const selected = state.preferences.vibeTheme === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVibe(v.id, v.accent)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                      selected
                        ? 'border-accent bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)] shadow-sm'
                        : 'border-[var(--border-hairline)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: v.accent}} />
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={toggleJukebox}
            className="flex items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <EqualizerBars active={hubJukebox !== 'none'} color={activeVibe.accent} />
            <span>
              {hubJukebox === 'none'
                ? 'Play Lounge Beats'
                : hubJukebox === 'lofi'
                ? 'Lo-fi Playing · Tap Next'
                : 'Warm Chords · Tap Off'}
            </span>
          </button>
        </div>
      </div>

      {/* Birthday Celebration Banner */}
      {isBirthday && (
        <section className="relative overflow-hidden rounded-2xl border-2 border-pink-400 bg-gradient-to-r from-pink-100 via-amber-50 to-purple-100 p-6 text-stone-900 shadow-md dark:from-pink-950/60 dark:via-amber-950/40 dark:to-purple-950/60 dark:text-stone-50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Cake className="mt-0.5 h-8 w-8 shrink-0 text-pink-600 dark:text-pink-300" />
              <div>
                <p className="font-hand text-2xl text-pink-700 dark:text-pink-300">Happy Birthday, {state.account.displayName}!</p>
                <h2 className="text-xl font-extrabold">Your celebration confetti &amp; Cake Frame are live</h2>
                <p className="mt-1 text-xs opacity-85">
                  Enjoy an optional birthday gift: +50 Musical Gems and the exclusive Birthday Cake profile frame.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={birthdayAlreadyClaimed}
              onClick={onClaimBirthdayGift}
              className="btn-accent rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              {birthdayAlreadyClaimed ? 'Birthday Gift Claimed' : 'Claim Birthday Gift (+50 gems)'}
            </button>
          </div>
        </section>
      )}

      {/* Hero Editorial Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="font-hand text-2xl text-accent">
              {sInfo.name} Edition · {sInfo.eventTitle}
            </p>
            <h1 className="mt-1 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              Your global music scrapbook &amp; game lounge
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Collect virtual photocards featuring real licensed artist photography from across the world, hunt 27 hidden items in Find the Objects, level up your bias, decorate your listening room, and play seamlessly online or offline.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('photocards')}
                className="btn-accent flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                Open a Photocard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('find-objects')}
                className="surface-card flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold hover:bg-[var(--bg-muted)]"
              >
                <Search className="h-4 w-4" />
                Play Find Objects
              </button>
              <PWAInstallButton />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Musical Gems</p>
              <p className="font-mono-num text-xl font-extrabold">{state.gems}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Photocards</p>
              <p className="font-mono-num text-xl font-extrabold">{state.photocards.length}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Global Artists</p>
              <p className="font-mono-num text-xl font-extrabold">{ARTISTS.length}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Bias Level</p>
              <p className="font-mono-num text-xl font-extrabold">Lv. {state.bias.level}</p>
            </div>
          </div>
        </div>

        {/* Polaroid Collage with Real Artist Photos */}
        <div className="surface-muted vibe-halo-card relative flex flex-col justify-between rounded-2xl p-6 lg:col-span-6">
          <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
            <span className="font-hand text-xl text-[var(--text-secondary)]">Random Global Spotlight</span>
            <button
              type="button"
              onClick={onShuffleSpotlight}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium hover:opacity-90"
            >
              Shuffle Artists
            </button>
          </div>
          <div className="relative z-10 grid grid-cols-2 gap-4 sm:gap-5">
            {spotlightArtists.map((artist, idx) => (
              <div
                key={artist.id}
                onClick={() => onNavigate('photocards')}
                className={`polaroid relative cursor-pointer rounded-sm transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${
                  idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                }`}
              >
                <div className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2" aria-hidden="true" />
                <ArtistPhotoView
                  artist={artist}
                  className="h-36 w-full rounded-[2px] sm:h-40"
                  showCredit
                  refreshTick={photoRefreshTick}
                />
                <div className="mt-2 px-0.5">
                  <p className="truncate font-display text-sm font-bold leading-tight">{artist.name}</p>
                  <p className="truncate text-[11px] opacity-70">
                    {artist.genre.split(' / ')[0]} · {artist.country}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Friday Gala Feature Band */}
      <section
        onClick={() => onNavigate('friday')}
        className="friday-banner cursor-pointer rounded-2xl p-6 transition-transform hover:scale-[1.005] sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Disc3 className="h-10 w-10 shrink-0 animate-vinyl text-amber-400" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
                {isFridayGala ? 'Active Right Now' : `Next Friday in ${countdown.days}d ${countdown.hours}h ${countdown.minutes}m`}
              </p>
              <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                Friday Night Vinyl Gala — 2× Gems &amp; 3× Mythical/Legendary Odds
              </h2>
            </div>
          </div>
          <span className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950 whitespace-nowrap shrink-0">
            Enter Friday Gala
          </span>
        </div>
      </section>

      {/* Feature Directory Grid */}
      <section>
        <h2 className="mb-4 text-xl font-bold">Play &amp; Create</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {tab: 'photocards' as NavTab, icon: Sparkles, title: 'Virtual Photocards', desc: bestArtist ? `Best pull: ${bestArtist.name} (${bestCard?.rarity})` : 'Open cards with Musical Gems'},
            {tab: 'find-objects' as NavTab, icon: Search, title: 'Find the Objects', desc: '3 objects × 9 each · 27 hidden items'},
            {tab: 'bias' as NavTab, icon: Swords, title: 'Upgrade Your Bias', desc: 'Streaks, missions & head-to-head duels'},
            {tab: 'scrapbook' as NavTab, icon: BookOpen, title: 'Photocard Scrapbook', desc: 'Arrange polaroids, tape & doodles'},
            {tab: 'music-room' as NavTab, icon: Music, title: 'Music Room', desc: 'Decorate & play ambient vinyl audio'},
            {tab: 'social' as NavTab, icon: Users, title: 'Friends & Duels', desc: 'Opt-in requests, blocking & privacy'},
            {tab: 'museum' as NavTab, icon: Award, title: 'Museum & Daily Gifts', desc: 'Achievements, mystery box & surprises'},
            {tab: 'leaderboards' as NavTab, icon: Trophy, title: 'Leaderboards', desc: 'Global gems, wins & fastest rounds'},
            {tab: 'stats' as NavTab, icon: BarChart3, title: 'Statistics', desc: 'Rarity bars, records & gem history'},
            {tab: 'reviews' as NavTab, icon: MessageSquare, title: 'Reviews & Fixes', desc: 'Honest responses & instant repairs'},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="surface-card flex flex-col items-start rounded-2xl p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]"
              >
                <Icon className="h-5 w-5 text-accent" />
                <h3 className="mt-3 text-base font-bold">{item.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Explore Global Artists */}
      <section className="surface-card vibe-halo-card relative overflow-hidden rounded-2xl p-6 space-y-4">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Global Artist Roster ({ARTISTS.length})</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Equal draw chance across every genre, era, country, band, soloist, group, and individual member.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={artistSearch}
              onChange={(e) => setArtistSearch(e.target.value)}
              placeholder="Search KATSEYE, ILLIT, CORTIS, any artist..."
              className="surface-muted w-full rounded-lg py-2 pl-8 pr-3 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap gap-1.5 rounded-xl bg-[var(--bg-muted)] p-1.5">
          {(['All', 'Groups', 'Members', 'Soloists', 'K-Pop', 'Pop', 'J-Pop', 'Rock', 'R&B', 'Latin', 'Jazz', 'Afrobeats'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenreBrowse(g)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                genreBrowse === g ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm font-semibold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {browseArtists.map((a) => (
            <div
              key={a.id}
              onClick={() => onNavigate('photocards')}
              className="polaroid cursor-pointer overflow-hidden rounded-sm transition-transform duration-150 hover:-translate-y-1"
            >
              <ArtistPhotoView artist={a} className="h-28 w-full rounded-[2px]" refreshTick={photoRefreshTick} />
              <div className="mt-2 px-0.5">
                <p className="truncate text-xs font-bold leading-tight">{a.name}</p>
                <p className="truncate text-[10px] opacity-75">
                  {a.parentGroup ? `${a.parentGroup} · ` : ''}{a.genre.split(' / ')[0]} · {a.yearDebut}
                </p>
              </div>
            </div>
          ))}
        </div>
        {matchedArtists.length === 0 && (
          <p className="relative z-10 py-6 text-center text-xs text-[var(--text-muted)]">
            No artists matched &ldquo;{artistSearch}&rdquo;. Try searching a name, group, genre, or country.
          </p>
        )}
        {matchedArtists.length > 24 && !artistSearch.trim() && (
          <div className="relative z-10 flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAllArtists((v) => !v)}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-bold"
            >
              {showAllArtists ? 'Show fewer artists' : `Show all ${matchedArtists.length} matching artists`}
            </button>
          </div>
        )}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <Gem className="h-3.5 w-3.5 text-amber-500" />
            All cards use free Musical Gems — never real money.
          </span>
          <span>Photos attributed to Wikimedia Commons contributors</span>
        </div>
      </section>
    </div>
  );
};

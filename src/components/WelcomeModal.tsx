import React, {useMemo, useState} from 'react';
import {ARTISTS} from '../data/artists';
import {
  ACCENT_SWATCHES,
  COUNTRIES,
  GENDER_OPTIONS,
  LANGUAGES,
  SEASON_INFO,
  VIBE_THEMES,
  getSeasonForCountry,
  getSuggestedVibeForGender,
  getVibeDef,
} from '../data/config';
import {ThemeMode, UserPreferences} from '../types';
import {ArtistPhotoView} from './ArtistPhotoView';
import {VibeEmblem, VibeGarland} from './ThemeDecorations';
import {ArrowRight, Check, Search, Sparkles, X} from 'lucide-react';

interface WelcomeModalProps {
  preferences: UserPreferences;
  photoRefreshTick?: number;
  onComplete: (next: UserPreferences) => void;
  onSkip: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  preferences,
  photoRefreshTick = 0,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [query, setQuery] = useState('');
  const [showAllArtists, setShowAllArtists] = useState(false);

  const vibeDef = getVibeDef(draft.vibeTheme);
  const detectedSeason = getSeasonForCountry(draft.country);

  const matchedArtists = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTISTS.filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.genre.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        (a.parentGroup && a.parentGroup.toLowerCase().includes(q))
    );
  }, [query]);

  const visibleArtists = useMemo(() => {
    if (showAllArtists || query.trim().length > 0) return matchedArtists;
    return matchedArtists.slice(0, 48);
  }, [matchedArtists, showAllArtists, query]);

  const toggleArtist = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      favoriteArtistIds: prev.favoriteArtistIds.includes(id)
        ? prev.favoriteArtistIds.filter((x) => x !== id)
        : [...prev.favoriteArtistIds, id],
    }));
  };

  // Live local CSS custom properties so picking Gender / Vibe / Theme Mode transforms the intro immediately!
  const modalThemeStyle = {
    '--accent': draft.accentColor || vibeDef.accent,
    '--vibe-secondary': vibeDef.secondary,
    '--vibe-tertiary': vibeDef.tertiary,
    '--tape-a': vibeDef.tapeA,
    '--tape-b': vibeDef.tapeB,
  } as React.CSSProperties;

  const modalBackdropBg =
    draft.themeMode === 'dark'
      ? vibeDef.canvasDark
      : draft.themeMode === 'pastel'
      ? vibeDef.canvasPastel
      : vibeDef.canvasLight;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4 backdrop-blur-md vibe-${draft.vibeTheme}`}
      style={{
        ...modalThemeStyle,
        backgroundColor: draft.themeMode === 'dark' ? 'rgba(9, 12, 20, 0.82)' : 'rgba(28, 25, 23, 0.58)',
      }}
    >
      {/* Floating ambient aurora glow behind the modal */}
      <div
        className={`pointer-events-none absolute -left-16 top-10 h-80 w-80 rounded-full blur-3xl ${draft.reducedMotion ? '' : 'animate-aurora'}`}
        style={{backgroundColor: vibeDef.secondary, opacity: 0.48}}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -right-16 bottom-10 h-96 w-96 rounded-full blur-3xl ${draft.reducedMotion ? '' : 'animate-aurora'}`}
        style={{backgroundColor: vibeDef.tertiary, opacity: 0.44, animationDelay: '-3s'}}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl ${draft.reducedMotion ? '' : 'animate-float-orb'}`}
        style={{backgroundColor: vibeDef.accent, opacity: 0.3}}
        aria-hidden="true"
      />

      <div
        className="surface-card vibe-halo-card staff-lines relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 p-5 shadow-2xl sm:p-7"
        style={{
          borderColor: vibeDef.accent,
          backgroundImage: `linear-gradient(155deg, ${modalBackdropBg}, var(--bg-surface))`,
        }}
      >
        {/* Decorative taped corners */}
        <div className="washi-tape pointer-events-none absolute -left-4 top-5 z-20 -rotate-12" aria-hidden="true" />
        <div className="washi-tape pointer-events-none absolute -right-4 top-5 z-20 rotate-12" aria-hidden="true" />

        {/* Draped Vibe Garland right across the intro card */}
        <div className="relative z-10 -mx-2 -mt-2">
          <VibeGarland vibe={draft.vibeTheme} reducedMotion={draft.reducedMotion} />
        </div>

        {/* Spinning vinyl disc peek in top-right background */}
        <div
          className={`pointer-events-none absolute -right-12 -top-10 z-0 opacity-[0.14] ${draft.reducedMotion ? '' : 'animate-vinyl'}`}
          aria-hidden="true"
        >
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="76" fill="#18181b" />
            <circle cx="80" cy="80" r="58" fill="none" stroke={vibeDef.secondary} strokeWidth="2" />
            <circle cx="80" cy="80" r="40" fill="none" stroke={vibeDef.tertiary} strokeWidth="1.5" />
            <circle cx="80" cy="80" r="24" fill={vibeDef.accent} />
            <circle cx="80" cy="80" r="7" fill="#fff" />
          </svg>
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-start gap-3">
            <div
              className={`mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/60 bg-[var(--bg-surface)] shadow-md ${
                draft.reducedMotion ? '' : 'animate-sway'
              }`}
            >
              <VibeEmblem vibe={draft.vibeTheme} size={30} />
            </div>
            <div>
              <p className="font-hand text-xl leading-none text-accent">
                Welcome to TEDDYBIAS🧸 · by TEDDYBEAR🧸
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {step === 0
                  ? 'Set up your music scrapbook'
                  : step === 1
                  ? `Pick your favorites (${ARTISTS.length} artists!)`
                  : 'Style your world & animations'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {vibeDef.decorLabel} — pick any look you love regardless of gender!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] whitespace-nowrap shrink-0"
          >
            Skip intro
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Quick Live Vibe Strip right inside the Intro */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 px-3 py-2 backdrop-blur-sm">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Live style preview:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {VIBE_THEMES.map((v) => {
              const active = draft.vibeTheme === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      vibeTheme: v.id,
                      accentColor: v.accent,
                      keepVibeWhenChangingGender: true,
                    })
                  }
                  className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-accent bg-[var(--accent-soft)] shadow-sm scale-[1.02]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: v.accent}} />
                  {v.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step dots */}
        <div className="relative z-10 mt-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
          {['Profile basics', 'Favorite artists', 'Aesthetic'].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`rounded-xl px-3 py-1.5 font-semibold transition-all whitespace-nowrap shrink-0 ${
                step === idx
                  ? 'btn-accent shadow-sm'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 hover:bg-[var(--bg-muted)]'
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="relative z-10 mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-3 text-sm">
              <span className="mb-1 block font-semibold text-[var(--text-secondary)]">Language</span>
              <select
                value={draft.language}
                onChange={(e) => setDraft({...draft, language: e.target.value})}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </label>

            <label className="block rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-3 text-sm">
              <span className="mb-1 block font-semibold text-[var(--text-secondary)]">Gender</span>
              <select
                value={draft.gender}
                onChange={(e) => {
                  const gender = e.target.value;
                  if (draft.keepVibeWhenChangingGender) {
                    setDraft({...draft, gender});
                  } else {
                    const suggested = getSuggestedVibeForGender(gender);
                    const def = VIBE_THEMES.find((v) => v.id === suggested)!;
                    setDraft({...draft, gender, vibeTheme: suggested, accentColor: def.accent});
                  }
                }}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                Auto-previews matching garlands &amp; glow — switch or keep any style freely!
              </span>
            </label>

            <label className="block rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-3 text-sm">
              <span className="mb-1 block font-semibold text-[var(--text-secondary)]">Country</span>
              <select
                value={draft.country}
                onChange={(e) => setDraft({...draft, country: e.target.value})}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                Season there: {SEASON_INFO[detectedSeason].name} · {SEASON_INFO[detectedSeason].eventTitle}
              </span>
            </label>

            <label className="block rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-3 text-sm">
              <span className="mb-1 block font-semibold text-[var(--text-secondary)]">Age (optional)</span>
              <input
                type="number"
                min={5}
                max={120}
                placeholder="e.g. 19"
                value={draft.age}
                onChange={(e) => setDraft({...draft, age: e.target.value})}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>

            <label className="block rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-3 text-sm sm:col-span-2">
              <span className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Birthday (for confetti celebration, exclusive frame &amp; optional +50 gem gift!)
              </span>
              <input
                type="date"
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) setDraft({...draft, birthday: val.slice(5)});
                }}
                defaultValue={draft.birthday ? `2004-${draft.birthday}` : ''}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="relative z-10 mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>
                Equal photocard odds for all {ARTISTS.length} artists, groups, bands &amp; members worldwide.
              </span>
              <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-bold text-accent">
                Selected: {draft.favoriteArtistIds.length}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search KATSEYE, Manon, Sophia, ILLIT, CORTIS, any artist..."
                  className="surface-card w-full rounded-xl py-2 pl-9 pr-3 text-sm text-[var(--text-primary)]"
                />
              </div>
              {matchedArtists.length > 48 && !query.trim() && (
                <button
                  type="button"
                  onClick={() => setShowAllArtists((v) => !v)}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold hover:bg-[var(--bg-muted)] whitespace-nowrap shrink-0"
                >
                  {showAllArtists ? 'Show fewer' : `Show all ${matchedArtists.length}`}
                </button>
              )}
            </div>
            <div className="mt-3 grid max-h-72 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
              {visibleArtists.map((artist, idx) => {
                const picked = draft.favoriteArtistIds.includes(artist.id);
                return (
                  <button
                    key={artist.id}
                    type="button"
                    onClick={() => toggleArtist(artist.id)}
                    className={`polaroid relative flex flex-col overflow-hidden rounded-sm text-left transition-all hover:-translate-y-0.5 ${
                      idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]'
                    } ${picked ? 'ring-2 ring-[var(--accent)]' : ''}`}
                  >
                    <ArtistPhotoView
                      artist={artist}
                      className="h-24 w-full rounded-[2px]"
                      refreshTick={photoRefreshTick}
                    />
                    <div className="mt-1.5 flex items-start justify-between gap-1 px-0.5">
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-bold leading-tight">{artist.name}</span>
                        <span className="block truncate text-[10px] opacity-75">
                          {artist.parentGroup ? `${artist.parentGroup} · ` : ''}{artist.country}
                        </span>
                      </span>
                      {picked && (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="relative z-10 mt-5 space-y-5">
            <div>
              <p className="mb-1 text-sm font-bold text-[var(--text-primary)]">
                Decoration Style &amp; Backgrounds
              </p>
              <p className="mb-2.5 text-xs text-[var(--text-secondary)]">
                Every style brings custom floating particles, garlands, corner doodles, and glows — open to everyone!
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {VIBE_THEMES.map((v) => {
                  const active = draft.vibeTheme === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          vibeTheme: v.id,
                          accentColor: v.accent,
                          keepVibeWhenChangingGender: true,
                        })
                      }
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 ${
                        active
                          ? 'border-accent bg-[var(--accent-soft)] shadow-md'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <div className="mt-0.5 flex shrink-0 -space-x-1.5">
                        <span className="h-5 w-5 rounded-full border border-white shadow-sm" style={{backgroundColor: v.accent}} />
                        <span className="h-5 w-5 rounded-full border border-white shadow-sm" style={{backgroundColor: v.secondary}} />
                        <span className="h-5 w-5 rounded-full border border-white shadow-sm" style={{backgroundColor: v.tertiary}} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold leading-tight">
                          {v.name}
                          <span className="ml-1.5 font-normal text-[10px] text-[var(--text-muted)]">
                            ({v.suggestedFor})
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{v.decorLabel}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-[var(--text-primary)]">Theme mode</p>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'pastel'] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDraft({...draft, themeMode: mode})}
                    className={`rounded-xl border px-3 py-3 text-sm font-semibold capitalize transition-all ${
                      draft.themeMode === mode
                        ? 'border-accent bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-sm'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-[var(--text-primary)]">Accent color</p>
              <div className="flex flex-wrap gap-2">
                {ACCENT_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    onClick={() => setDraft({...draft, accentColor: sw.value})}
                    className={`flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)]/80 px-2.5 py-1.5 text-xs ${
                      draft.accentColor === sw.value
                        ? 'border-[var(--text-primary)] font-semibold shadow-sm'
                        : 'border-[var(--border-hairline)]'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{backgroundColor: sw.value}} />
                    {sw.name}
                  </button>
                ))}
                <label className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-2.5 py-1.5 text-xs">
                  <span>Custom</span>
                  <input
                    type="color"
                    value={draft.accentColor}
                    onChange={(e) => setDraft({...draft, accentColor: e.target.value})}
                    className="h-4 w-6 cursor-pointer border-0 bg-transparent p-0"
                  />
                </label>
              </div>
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-3.5 text-sm">
              <span>
                <span className="block font-semibold">Seasonal animations ({SEASON_INFO[detectedSeason].name})</span>
                <span className="text-xs text-[var(--text-muted)]">Based on {draft.country}</span>
              </span>
              <input
                type="checkbox"
                checked={draft.seasonalAnimations}
                onChange={(e) => setDraft({...draft, seasonalAnimations: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          </div>
        )}

        <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => (step > 0 ? setStep(step - 1) : onSkip())}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-4 py-2 text-sm font-medium hover:bg-[var(--bg-muted)]"
          >
            {step > 0 ? 'Back' : 'Skip for now'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (step < 2) setStep(step + 1);
              else onComplete({...draft, onboardingCompleted: true});
            }}
            className="btn-accent flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold shadow-md transition-transform hover:scale-[1.02]"
          >
            {step < 2 ? 'Next' : 'Start playing!'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

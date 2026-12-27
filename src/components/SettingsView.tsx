import React, {useRef} from 'react';
import {
  ACCENT_SWATCHES,
  COUNTRIES,
  GENDER_OPTIONS,
  LANGUAGES,
  SEASON_INFO,
  VIBE_THEMES,
  getSeasonForCountry,
  getSuggestedVibeForGender,
} from '../data/config';
import {TREASURE_PALETTES, TreasureId} from '../data/treasure';
import {PlayerState, Season, ThemeMode, UserPreferences} from '../types';
import {compressImageFile} from '../utils/storage';
import {Cake, Palette, RefreshCw, Sparkles, Upload} from 'lucide-react';

interface SettingsViewProps {
  state: PlayerState;
  isOnline: boolean;
  queueCount: number;
  lastSyncMsg: string | null;
  treasureId: TreasureId;
  onChangeTreasure: (id: TreasureId) => void;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onSyncNow: () => void;
  onOpenWelcome: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  isOnline,
  queueCount,
  lastSyncMsg,
  treasureId,
  onChangeTreasure,
  onUpdatePrefs,
  onSyncNow,
  onOpenWelcome,
}) => {
  const {preferences} = state;
  const bgFileRef = useRef<HTMLInputElement>(null);
  const autoSeason = getSeasonForCountry(preferences.country);

  const handleBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1280, 0.75);
      onUpdatePrefs({bgStyle: 'photo', bgPhotoDataUrl: dataUrl});
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-accent">Make TEDDYBIAS🧸 Yours · by TEDDYBEAR🧸</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Settings &amp; Customization</h1>
        </div>
        <button
          type="button"
          onClick={onOpenWelcome}
          className="rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-muted)]"
        >
          Re-open Welcome Intro
        </button>
      </div>

      {/* Sync Status */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="text-sm font-bold">
            Online &amp; Offline Sync ({isOnline ? 'Connected' : 'Offline Mode'})
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {lastSyncMsg || `All gameplay saves locally automatically. Pending queued actions: ${queueCount}.`}
          </p>
        </div>
        <button
          type="button"
          onClick={onSyncNow}
          className="btn-accent flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync Now
        </button>
      </section>

      {/* Site-wide Treasure Color Theme */}
      <section className="surface-card space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Palette className="h-5 w-5 text-accent" />
              Treasure Theme Color (Whole Website)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Changes the treasure glow, borders, header, footer, and background across every page of TEDDYBIAS🧸. Royal Gold is the original.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TREASURE_PALETTES.map((p) => {
            const active = p.id === treasureId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangeTreasure(p.id)}
                className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${
                  active ? 'scale-[1.02] shadow-md' : 'opacity-85 hover:opacity-100'
                }`}
                style={{
                  borderColor: active ? p.border : 'var(--border-hairline)',
                  background: active ? `${p.border}1a` : undefined,
                }}
              >
                <span
                  className="h-9 w-9 shrink-0 rounded-full border-2 border-white shadow"
                  style={{background: p.swatch}}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold leading-tight">{p.name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {p.isOriginal ? 'Original' : active ? 'Selected' : 'Switch'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Welcome / Personal Info */}
        <section className="surface-card space-y-4 rounded-2xl p-6">
          <h2 className="text-lg font-bold">Personal Preferences</h2>
          <label className="block text-xs">
            <span className="mb-1 block text-[var(--text-muted)]">Language</span>
            <select
              value={preferences.language}
              onChange={(e) => onUpdatePrefs({language: e.target.value})}
              className="surface-muted w-full rounded-lg px-3 py-2 text-sm"
            >
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="block text-xs">
            <span className="mb-1 block text-[var(--text-muted)]">Gender</span>
            <select
              value={preferences.gender}
              onChange={(e) => {
                const gender = e.target.value;
                if (preferences.keepVibeWhenChangingGender) {
                  onUpdatePrefs({gender});
                } else {
                  const suggested = getSuggestedVibeForGender(gender);
                  const def = VIBE_THEMES.find((v) => v.id === suggested)!;
                  onUpdatePrefs({gender, vibeTheme: suggested, accentColor: def.accent});
                }
              }}
              className="surface-muted w-full rounded-lg px-3 py-2 text-sm"
            >
              {GENDER_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <label className="mt-2 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={preferences.keepVibeWhenChangingGender}
                onChange={(e) => onUpdatePrefs({keepVibeWhenChangingGender: e.target.checked})}
                className="h-3.5 w-3.5 accent-[var(--accent)]"
              />
              Keep my current decoration style even when I change gender
            </label>
          </label>
          <label className="block text-xs">
            <span className="mb-1 block text-[var(--text-muted)]">Country (drives seasonal animations)</span>
            <select
              value={preferences.country}
              onChange={(e) => onUpdatePrefs({country: e.target.value})}
              className="surface-muted w-full rounded-lg px-3 py-2 text-sm"
            >
              {COUNTRIES.map((c) => <option key={c.code} value={c.name}>{c.name}</option>)}
            </select>
            <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
              Auto-detected season: {SEASON_INFO[autoSeason].name} · {SEASON_INFO[autoSeason].eventTitle}
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="mb-1 block text-[var(--text-muted)]">Age</span>
              <input
                type="number"
                min={5}
                max={120}
                value={preferences.age}
                onChange={(e) => onUpdatePrefs({age: e.target.value})}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block text-[var(--text-muted)]">Birthday</span>
              <input
                type="date"
                defaultValue={preferences.birthday ? `2004-${preferences.birthday}` : ''}
                onChange={(e) => e.target.value && onUpdatePrefs({birthday: e.target.value.slice(5)})}
                className="surface-muted w-full rounded-lg px-3 py-2 text-sm"
              />
            </label>
          </div>
        </section>

        {/* Appearance & Background */}
        <section className="surface-card space-y-4 rounded-2xl p-6">
          <h2 className="text-lg font-bold">Theme, Colors &amp; Background</h2>
          <div className="grid grid-cols-3 gap-2">
            {(['light', 'dark', 'pastel'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdatePrefs({themeMode: mode})}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${
                  preferences.themeMode === mode ? 'border-accent bg-[var(--accent-soft)]' : 'border-[var(--border-hairline)]'
                }`}
              >
                {mode} Mode
              </button>
            ))}
          </div>

          <div>
            <p className="mb-2 text-xs text-[var(--text-muted)]">Accent color</p>
            <div className="flex flex-wrap gap-2">
              {ACCENT_SWATCHES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => onUpdatePrefs({accentColor: s.value})}
                  className={`h-7 w-7 rounded-full border-2 ${
                    preferences.accentColor === s.value ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                  }`}
                  style={{backgroundColor: s.value}}
                  title={s.name}
                />
              ))}
              <input
                type="color"
                value={preferences.accentColor}
                onChange={(e) => onUpdatePrefs({accentColor: e.target.value})}
                className="h-7 w-9 cursor-pointer border-0 bg-transparent p-0"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-[var(--text-muted)]">Background style</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['solid', 'gradient', 'multicolor', 'photo'] as UserPreferences['bgStyle'][]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdatePrefs({bgStyle: st})}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium capitalize ${
                    preferences.bgStyle === st ? 'border-accent bg-[var(--accent-soft)]' : 'border-[var(--border-hairline)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            {(preferences.bgStyle === 'solid' || preferences.bgStyle === 'gradient' || preferences.bgStyle === 'multicolor') && (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                <label className="flex items-center gap-1.5">
                  Color 1
                  <input type="color" value={preferences.bgColorA} onChange={(e) => onUpdatePrefs({bgColorA: e.target.value})} />
                </label>
                {preferences.bgStyle !== 'solid' && (
                  <label className="flex items-center gap-1.5">
                    Color 2
                    <input type="color" value={preferences.bgColorB} onChange={(e) => onUpdatePrefs({bgColorB: e.target.value})} />
                  </label>
                )}
                {preferences.bgStyle === 'multicolor' && (
                  <label className="flex items-center gap-1.5">
                    Color 3
                    <input type="color" value={preferences.bgColorC} onChange={(e) => onUpdatePrefs({bgColorC: e.target.value})} />
                  </label>
                )}
              </div>
            )}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => bgFileRef.current?.click()}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Photo from Library
              </button>
              <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
              {preferences.bgPhotoDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({bgPhotoDataUrl: null, bgStyle: 'solid'})}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Decoration Vibe Packs (open to all genders) */}
        <section className="surface-card space-y-4 rounded-2xl p-6 lg:col-span-2">
          <div>
            <h2 className="text-lg font-bold">Decoration Themes &amp; Animated Backgrounds</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Each vibe swaps your floating animations, top garland, corner art, background glow, and card shadows. No matter your gender, you can pick and stay with any style forever.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {VIBE_THEMES.map((v) => {
              const active = preferences.vibeTheme === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() =>
                    onUpdatePrefs({
                      vibeTheme: v.id,
                      accentColor: v.accent,
                      keepVibeWhenChangingGender: true,
                    })
                  }
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-accent bg-[var(--accent-soft)] shadow-sm'
                      : 'border-[var(--border-hairline)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <div className="mb-2.5 flex items-center gap-1.5">
                    <span className="h-4 w-4 rounded-full" style={{backgroundColor: v.accent}} />
                    <span className="h-4 w-4 rounded-full" style={{backgroundColor: v.secondary}} />
                    <span className="h-4 w-4 rounded-full" style={{backgroundColor: v.tertiary}} />
                  </div>
                  <p className="text-sm font-bold leading-tight">{v.name}</p>
                  <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">{v.tagline}</p>
                  <span className="mt-2 text-[10px] text-[var(--text-muted)]">
                    Suggested: {v.suggestedFor} · Open to all
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Seasons & Celebrations */}
        <section className="surface-card space-y-4 rounded-2xl p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Seasonal Animations, Audio &amp; Celebrations</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
              <span>Seasonal floating animations</span>
              <input
                type="checkbox"
                checked={preferences.seasonalAnimations}
                onChange={(e) => onUpdatePrefs({seasonalAnimations: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
              <span>Sound effects</span>
              <input
                type="checkbox"
                checked={preferences.soundEnabled}
                onChange={(e) => onUpdatePrefs({soundEnabled: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
              <span>Reduced motion</span>
              <input
                type="checkbox"
                checked={preferences.reducedMotion}
                onChange={(e) => onUpdatePrefs({reducedMotion: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
              <span className="flex items-center gap-1.5">
                <Cake className="h-3.5 w-3.5 text-pink-500" />
                Preview Birthday Celebration
              </span>
              <input
                type="checkbox"
                checked={preferences.birthdayPreview}
                onChange={(e) => onUpdatePrefs({birthdayPreview: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Preview Friday Gala Event
              </span>
              <input
                type="checkbox"
                checked={preferences.fridayEventPreview}
                onChange={(e) => onUpdatePrefs({fridayEventPreview: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] p-3 text-xs">
              <span>Season override</span>
              <select
                value={preferences.seasonOverride}
                onChange={(e) => onUpdatePrefs({seasonOverride: e.target.value as Season | 'auto'})}
                className="surface-muted rounded px-2 py-1 text-xs"
              >
                <option value="auto">Auto ({SEASON_INFO[autoSeason].name})</option>
                <option value="spring">Spring</option>
                <option value="summer">Summer</option>
                <option value="autumn">Autumn</option>
                <option value="winter">Winter</option>
              </select>
            </label>
          </div>
        </section>
      </div>
    </div>
  );
};

import React, {useMemo} from 'react';
import {VibeTheme} from '../types';
import {getVibeDef} from '../data/config';

interface ThemeDecorationsProps {
  vibe: VibeTheme;
  reducedMotion: boolean;
  seasonalEnabled: boolean;
  isDark: boolean;
}

/**
 * Full-page layered atmospheric background decorations tailored to the user's chosen VibeTheme.
 * Anyone of any gender can pick and keep any vibe freely!
 */
export const VibeBackgroundDecor: React.FC<ThemeDecorationsProps> = ({
  vibe,
  reducedMotion,
  seasonalEnabled,
  isDark,
}) => {
  const def = getVibeDef(vibe);

  const floaters = useMemo(() => {
    return Array.from({length: 12}, (_, i) => ({
      id: i,
      left: `${(i * 8.4 + 3) % 94}%`,
      dur: `${12 + (i % 5) * 3.1}s`,
      delay: `${-(i * 1.9)}s`,
      drift: `${i % 2 === 0 ? 1 : -1 * (22 + (i % 4) * 14)}px`,
      size: 16 + (i % 3) * 7,
    }));
  }, []);

  const renderFloater = (idx: number, size: number) => {
    if (vibe === 'coquette') {
      if (idx % 3 === 0) {
        // Satin ribbon bow
        return (
          <svg width={size + 6} height={size + 2} viewBox="0 0 36 28" aria-hidden="true">
            <path d="M18 14 C10 4, 2 6, 4 16 C6 22, 13 18, 18 14Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1.2" opacity="0.82" />
            <path d="M18 14 C26 4, 34 6, 32 16 C30 22, 23 18, 18 14Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1.2" opacity="0.82" />
            <path d="M16 15 L12 26 M20 15 L24 26" stroke="#db2777" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
            <circle cx="18" cy="14" r="2.8" fill="#fef3c7" stroke="#db2777" strokeWidth="1" />
          </svg>
        );
      }
      if (idx % 3 === 1) {
        // Soft heart
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20 C12 20 3 14.2 3 8.5 C3 5.5 5.4 3.5 8 3.5 C10 3.5 11.2 4.8 12 6 C12.8 4.8 14 3.5 16 3.5 C18.6 3.5 21 5.5 21 8.5 C21 14.2 12 20 12 20Z" fill="#f472b6" opacity="0.52" />
          </svg>
        );
      }
      // Shimmering pearl
      return (
        <svg width={size - 2} height={size - 2} viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="6" fill="#fff1f2" stroke="#f9a8d4" strokeWidth="1.2" opacity="0.85" />
          <circle cx="8" cy="8" r="2" fill="#ffffff" />
        </svg>
      );
    }

    if (vibe === 'vinyl-club') {
      if (idx % 3 === 0) {
        // Mini vinyl LP
        return (
          <svg width={size + 6} height={size + 6} viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" opacity="0.55" />
            <circle cx="16" cy="16" r="9" fill="none" stroke="#94a3b8" strokeWidth="0.9" opacity="0.45" />
            <circle cx="16" cy="16" r="4.5" fill="#f59e0b" opacity="0.8" />
            <circle cx="16" cy="16" r="1.4" fill="#0f172a" />
          </svg>
        );
      }
      if (idx % 3 === 1) {
        // Sound pulse bolt / pick
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M13 2 L5 13 H12 L10 22 L19 10 H12 Z" fill="#f59e0b" opacity="0.55" />
          </svg>
        );
      }
      // Equalizer diamond
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="11" width="3" height="8" rx="1" fill="#38bdf8" opacity="0.55" />
          <rect x="10.5" y="5" width="3" height="14" rx="1" fill="#2563eb" opacity="0.55" />
          <rect x="17" y="9" width="3" height="10" rx="1" fill="#f59e0b" opacity="0.55" />
        </svg>
      );
    }

    if (vibe === 'prism') {
      if (idx % 3 === 0) {
        // 4-point prism star
        return (
          <svg width={size + 2} height={size + 2} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" fill={idx % 2 === 0 ? '#a855f7' : '#2dd4bf'} opacity="0.55" />
          </svg>
        );
      }
      if (idx % 3 === 1) {
        // Dream cloud
        return (
          <svg width={size + 10} height={size} viewBox="0 0 38 22" aria-hidden="true">
            <path d="M9 19 H30 C34 19 36 16 35 12 C34 9 31 8 28 8 C27 4 23 2 18 3 C14 4 12 7 11 9 C7 9 4 12 4 15 C4 18 6 19 9 19Z" fill="#e9d5ff" opacity="0.55" />
          </svg>
        );
      }
      // Holo ring
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="7" fill="none" stroke="#f472b6" strokeWidth="2" opacity="0.52" />
          <circle cx="12" cy="12" r="3" fill="#5eead4" opacity="0.65" />
        </svg>
      );
    }

    if (vibe === 'indie-zine') {
      if (idx % 3 === 0) {
        // Pressed botanical leaf
        return (
          <svg width={size + 4} height={size + 4} viewBox="0 0 28 28" aria-hidden="true">
            <path d="M5 23 C6 11, 14 5, 24 5 C23 16, 16 23, 5 23 Z" fill={idx % 2 === 0 ? '#16a34a' : '#ea580c'} opacity="0.52" />
            <path d="M5 23 L22 7" stroke="#fef9c3" strokeWidth="1.2" opacity="0.7" />
          </svg>
        );
      }
      if (idx % 3 === 1) {
        // Mini cassette
        return (
          <svg width={size + 6} height={size} viewBox="0 0 32 22" aria-hidden="true">
            <rect x="2" y="3" width="28" height="16" rx="2" fill="#f59e0b" opacity="0.58" />
            <rect x="6" y="6" width="20" height="7" rx="1" fill="#fffbeb" opacity="0.85" />
            <circle cx="11" cy="9.5" r="2" fill="#451a03" />
            <circle cx="21" cy="9.5" r="2" fill="#451a03" />
          </svg>
        );
      }
      // Marigold daisy
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="6" r="3.4" fill="#fde047" opacity="0.72" />
          <circle cx="17" cy="10" r="3.4" fill="#fde047" opacity="0.72" />
          <circle cx="15" cy="16" r="3.4" fill="#fde047" opacity="0.72" />
          <circle cx="9" cy="16" r="3.4" fill="#fde047" opacity="0.72" />
          <circle cx="7" cy="10" r="3.4" fill="#fde047" opacity="0.72" />
          <circle cx="12" cy="12" r="2.8" fill="#ea580c" opacity="0.82" />
        </svg>
      );
    }

    // Classic Lounge: Musical notes & crimson stars
    if (idx % 2 === 0) {
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 17 V6 L20 3 V14" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeLinecap="round" opacity="0.48" />
          <circle cx="6.5" cy="17.5" r="3" fill="#e11d48" opacity="0.48" />
          <circle cx="17.5" cy="14.5" r="3" fill="#e11d48" opacity="0.48" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z" fill="#d97706" opacity="0.46" />
      </svg>
    );
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Large soft layered ambient spotlights/orbs */}
      <div
        className={`absolute -left-24 -top-24 h-96 w-96 rounded-full blur-3xl ${reducedMotion ? '' : 'animate-aurora'}`}
        style={{backgroundColor: def.secondary, opacity: isDark ? 0.16 : 0.34}}
      />
      <div
        className={`absolute -right-28 top-1/4 h-[28rem] w-[28rem] rounded-full blur-3xl ${reducedMotion ? '' : 'animate-aurora'}`}
        style={{backgroundColor: def.tertiary, opacity: isDark ? 0.13 : 0.28, animationDelay: '-4s'}}
      />
      <div
        className={`absolute bottom-0 left-1/3 h-80 w-80 rounded-full blur-3xl ${reducedMotion ? '' : 'animate-float-orb'}`}
        style={{backgroundColor: def.accent, opacity: isDark ? 0.12 : 0.15}}
      />

      {/* Subtle diagonal musical staff texture */}
      <div className="staff-lines absolute inset-x-0 top-24 h-12 opacity-40" />
      <div className="staff-lines absolute inset-x-0 bottom-20 h-12 opacity-30" />

      {/* Large spinning peek vinyl in bottom-right corner */}
      <div className={`absolute -bottom-24 -right-24 opacity-[0.14] ${reducedMotion ? '' : 'animate-vinyl'}`}>
        <svg width="260" height="260" viewBox="0 0 260 260">
          <circle cx="130" cy="130" r="124" fill="#18181b" />
          <circle cx="130" cy="130" r="100" fill="none" stroke={def.secondary} strokeWidth="2" />
          <circle cx="130" cy="130" r="78" fill="none" stroke="#fff" strokeWidth="1" opacity="0.4" />
          <circle cx="130" cy="130" r="56" fill="none" stroke={def.tertiary} strokeWidth="1.5" />
          <circle cx="130" cy="130" r="38" fill={def.accent} />
          <circle cx="130" cy="130" r="10" fill="#fff" />
        </svg>
      </div>

      {/* Vibe-specific corner frame ornament (top-left) */}
      <div className={`absolute left-3 top-28 hidden opacity-65 lg:block ${reducedMotion ? '' : 'animate-sway'}`}>
        {vibe === 'coquette' && (
          <svg width="64" height="52" viewBox="0 0 64 52">
            <path d="M32 22 C16 4, 2 10, 6 26 C10 38, 22 30, 32 22Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="2" />
            <path d="M32 22 C48 4, 62 10, 58 26 C54 38, 42 30, 32 22Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="2" />
            <path d="M28 24 L20 48 M36 24 L44 48" stroke="#db2777" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="32" cy="22" r="5" fill="#fef3c7" stroke="#db2777" strokeWidth="2" />
          </svg>
        )}
        {vibe === 'vinyl-club' && (
          <svg width="58" height="58" viewBox="0 0 58 58">
            <rect x="4" y="28" width="8" height="24" rx="2" fill="#2563eb" />
            <rect x="17" y="12" width="8" height="40" rx="2" fill="#f59e0b" />
            <rect x="30" y="20" width="8" height="32" rx="2" fill="#38bdf8" />
            <rect x="43" y="6" width="8" height="46" rx="2" fill="#1d4ed8" />
          </svg>
        )}
        {vibe === 'prism' && (
          <svg width="62" height="56" viewBox="0 0 62 56">
            <path d="M24 4 L29 19 L44 24 L29 29 L24 44 L19 29 L4 24 L19 19 Z" fill="#a855f7" />
            <path d="M47 28 L50 36 L58 39 L50 42 L47 50 L44 42 L36 39 L44 36 Z" fill="#2dd4bf" />
          </svg>
        )}
        {vibe === 'indie-zine' && (
          <svg width="60" height="54" viewBox="0 0 60 54">
            <path d="M8 46 C10 22, 26 8, 52 8 C50 32, 34 46, 8 46 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
            <path d="M8 46 L48 12" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
        {vibe === 'classic-lounge' && (
          <svg width="52" height="58" viewBox="0 0 52 58">
            <path d="M18 44 V14 L44 8 V38" fill="none" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />
            <circle cx="12" cy="46" r="7" fill="#e11d48" />
            <circle cx="38" cy="40" r="7" fill="#e11d48" />
          </svg>
        )}
      </div>

      {/* Floating vibe-specific particles */}
      {seasonalEnabled && !reducedMotion && floaters.map((f) => (
        <div
          key={`${vibe}_${f.id}`}
          className="season-particle"
          style={
            {
              left: f.left,
              '--dur': f.dur,
              '--delay': f.delay,
              '--drift': f.drift,
            } as React.CSSProperties
          }
        >
          {renderFloater(f.id, f.size)}
        </div>
      ))}
    </div>
  );
};

/**
 * Decorative garland draped across the top of the workspace tailored to the user's vibe!
 */
export const VibeGarland: React.FC<{vibe: VibeTheme; reducedMotion: boolean}> = ({
  vibe,
  reducedMotion,
}) => {
  const def = getVibeDef(vibe);
  const count = 13;

  return (
    <div
      className="relative mb-6 flex h-10 w-full items-start justify-between overflow-hidden px-2"
      aria-hidden="true"
    >
      {/* Draped string */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-8 w-full" preserveAspectRatio="none" viewBox="0 0 1000 32">
        <path
          d="M0 4 Q250 30 500 8 T1000 6"
          fill="none"
          stroke={def.accent}
          strokeWidth="1.6"
          opacity="0.45"
        />
      </svg>

      {Array.from({length: count}).map((_, i) => {
        const sag = i % 2 === 0 ? 'mt-1.5' : 'mt-3.5';
        const delayStyle = {animationDelay: `${i * 0.22}s`};

        if (vibe === 'coquette') {
          return (
            <div key={i} className={`${sag} ${reducedMotion ? '' : 'animate-sway'}`} style={delayStyle}>
              {i % 2 === 0 ? (
                <svg width="20" height="16" viewBox="0 0 24 18">
                  <path d="M12 9 C6 2, 1 4, 2 11 C4 15, 9 12, 12 9Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1" />
                  <path d="M12 9 C18 2, 23 4, 22 11 C20 15, 15 12, 12 9Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1" />
                  <circle cx="12" cy="9" r="2" fill="#fef3c7" />
                </svg>
              ) : (
                <span className="block h-2.5 w-2.5 rounded-full border border-pink-300 bg-rose-50 shadow-sm" />
              )}
            </div>
          );
        }

        if (vibe === 'vinyl-club') {
          const col = i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#38bdf8' : '#2563eb';
          return (
            <div key={i} className={sag}>
              <span
                className={`block h-3 w-3 rounded-full shadow-md ${reducedMotion ? '' : 'animate-marquee-bulb'}`}
                style={{backgroundColor: col, boxShadow: `0 0 12px ${col}`, ...delayStyle}}
              />
            </div>
          );
        }

        if (vibe === 'prism') {
          const col = i % 3 === 0 ? '#a855f7' : i % 3 === 1 ? '#2dd4bf' : '#f472b6';
          return (
            <div key={i} className={`${sag} ${reducedMotion ? '' : 'animate-twinkle'}`} style={delayStyle}>
              <svg width="16" height="16" viewBox="0 0 20 20">
                <path d="M10 1 L12.5 7.5 L19 10 L12.5 12.5 L10 19 L7.5 12.5 L1 10 L7.5 7.5 Z" fill={col} />
              </svg>
            </div>
          );
        }

        if (vibe === 'indie-zine') {
          const col = i % 3 === 0 ? '#ea580c' : i % 3 === 1 ? '#16a34a' : '#eab308';
          return (
            <div key={i} className={`${sag} ${reducedMotion ? '' : 'animate-sway'}`} style={delayStyle}>
              <svg width="16" height="18" viewBox="0 0 16 18">
                <path d="M1 1 H15 L8 17 Z" fill={col} opacity="0.82" />
              </svg>
            </div>
          );
        }

        // classic-lounge
        return (
          <div key={i} className={`${sag} ${reducedMotion ? '' : 'animate-sway'}`} style={delayStyle}>
            <svg width="14" height="16" viewBox="0 0 16 18">
              <path d="M6 13 V3 L14 1 V11" fill="none" stroke={i % 2 === 0 ? '#e11d48' : '#d97706'} strokeWidth="2" />
              <circle cx="4" cy="13" r="2.5" fill={i % 2 === 0 ? '#e11d48' : '#d97706'} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Animated Mini Equalizer Bars used in the Hub jukebox toggle & pull effects.
 */
export const EqualizerBars: React.FC<{active: boolean; color?: string}> = ({
  active,
  color = 'var(--accent)',
}) => {
  return (
    <div className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0, 0.18, 0.34, 0.12, 0.28].map((delay, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${active ? 'animate-eq' : ''}`}
          style={{
            backgroundColor: color,
            height: active ? '100%' : `${30 + (i % 3) * 20}%`,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
};

/**
 * Compact vibe-specific hand-drawn emblem for headers, modals, and cards.
 */
export const VibeEmblem: React.FC<{vibe: VibeTheme; size?: number; className?: string}> = ({
  vibe,
  size = 28,
  className = '',
}) => {
  if (vibe === 'coquette') {
    return (
      <svg width={size} height={size * 0.78} viewBox="0 0 36 28" className={className} aria-hidden="true">
        <path d="M18 14 C10 4, 2 6, 4 16 C6 22, 13 18, 18 14Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1.5" />
        <path d="M18 14 C26 4, 34 6, 32 16 C30 22, 23 18, 18 14Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1.5" />
        <path d="M16 15 L12 25 M20 15 L24 25" stroke="#db2777" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="18" cy="14" r="3" fill="#fef3c7" stroke="#db2777" strokeWidth="1.2" />
      </svg>
    );
  }
  if (vibe === 'vinyl-club') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
        <circle cx="16" cy="16" r="9" fill="none" stroke="#94a3b8" strokeWidth="1" opacity="0.6" />
        <circle cx="16" cy="16" r="4.8" fill="#f59e0b" />
        <circle cx="16" cy="16" r="1.5" fill="#0f172a" />
      </svg>
    );
  }
  if (vibe === 'prism') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" className={className} aria-hidden="true">
        <path d="M14 2 L17.3 10.7 L26 14 L17.3 17.3 L14 26 L10.7 17.3 L2 14 L10.7 10.7 Z" fill="#a855f7" />
        <circle cx="22" cy="6" r="2.5" fill="#2dd4bf" />
        <circle cx="6" cy="22" r="2" fill="#f472b6" />
      </svg>
    );
  }
  if (vibe === 'indie-zine') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 24" className={className} aria-hidden="true">
        <rect x="2" y="3" width="28" height="18" rx="3" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
        <rect x="6" y="6.5" width="20" height="7" rx="1" fill="#fffbeb" />
        <circle cx="11" cy="10" r="2.1" fill="#451a03" />
        <circle cx="21" cy="10" r="2.1" fill="#451a03" />
        <path d="M8 17 H24" stroke="#78350f" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path d="M10 21 V7 L22 4 V18" fill="none" stroke="#e11d48" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="7.5" cy="21.5" r="3.4" fill="#e11d48" />
      <circle cx="19.5" cy="18.5" r="3.4" fill="#d97706" />
    </svg>
  );
};

/**
 * Compact decorative header strip rendered above every non-hub page so the entire app
 * carries the user's chosen vibe garland, staff texture, emblem, and live glow.
 */
export const PageDecorBanner: React.FC<{
  vibe: VibeTheme;
  reducedMotion: boolean;
  pageLabel: string;
  onCycleVibe?: () => void;
}> = ({vibe, reducedMotion, pageLabel, onCycleVibe}) => {
  const def = getVibeDef(vibe);

  return (
    <div className="mb-6">
      <VibeGarland vibe={vibe} reducedMotion={reducedMotion} />
      <div className="surface-card staff-lines relative -mt-3 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-2.5">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl"
          style={{backgroundColor: def.secondary, opacity: 0.32}}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-8 -bottom-10 h-24 w-24 rounded-full blur-2xl"
          style={{backgroundColor: def.tertiary, opacity: 0.25}}
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className={reducedMotion ? '' : 'animate-sway'}>
            <VibeEmblem vibe={vibe} size={26} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-hand text-lg leading-none text-accent">{pageLabel}</span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span className="font-medium text-[var(--text-secondary)]">
              {def.name} ({def.decorLabel})
            </span>
          </div>
        </div>
        {onCycleVibe && (
          <button
            type="button"
            onClick={onCycleVibe}
            className="relative z-10 flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--bg-muted)] whitespace-nowrap shrink-0"
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: def.accent}} />
            Switch Vibe
          </button>
        )}
      </div>
    </div>
  );
};


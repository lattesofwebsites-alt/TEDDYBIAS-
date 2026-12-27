import React, {useMemo} from 'react';
import {Season} from '../types';

interface SeasonalOverlayProps {
  season: Season;
  enabled: boolean;
  isBirthday: boolean;
  isFridayGala: boolean;
  reducedMotion: boolean;
}

export const SeasonalOverlay: React.FC<SeasonalOverlayProps> = ({
  season,
  enabled,
  isBirthday,
  isFridayGala,
  reducedMotion,
}) => {
  const particles = useMemo(() => {
    return Array.from({length: 14}, (_, i) => ({
      id: i,
      left: `${(i * 7.3 + 4) % 96}%`,
      dur: `${11 + (i % 6) * 2.4}s`,
      delay: `${-(i * 1.3)}s`,
      drift: `${i % 2 === 0 ? 1 : -1 * (24 + (i % 4) * 14)}px`,
      size: 10 + (i % 4) * 3,
    }));
  }, []);

  if (reducedMotion) return null;

  const renderShape = (size: number, idx: number) => {
    if (isBirthday) {
      const colors = ['#ec4899', '#f59e0b', '#38bdf8', '#a855f7', '#10b981'];
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          {idx % 2 === 0 ? (
            <rect x="3" y="5" width="10" height="6" rx="1.5" fill={colors[idx % colors.length]} transform="rotate(20 8 8)" />
          ) : (
            <circle cx="8" cy="8" r="4" fill={colors[idx % colors.length]} />
          )}
        </svg>
      );
    }
    if (isFridayGala) {
      const colors = ['#f59e0b', '#fde047', '#f43f5e', '#c084fc'];
      return (
        <svg width={size + 2} height={size + 2} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 1l2.4 6.2L19 10l-6.6 2.8L10 19l-2.4-6.2L1 10l6.6-2.8z" fill={colors[idx % colors.length]} opacity="0.82" />
        </svg>
      );
    }
    if (season === 'spring') {
      return (
        <svg width={size + 2} height={size + 2} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 2C13 4 16 8 10 17C4 8 7 4 10 2Z" fill={idx % 2 === 0 ? '#f9a8d4' : '#fbcfe8'} opacity="0.88" />
        </svg>
      );
    }
    if (season === 'summer') {
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="4.5" fill="#fde047" opacity="0.55" />
        </svg>
      );
    }
    if (season === 'autumn') {
      const cols = ['#ea580c', '#d97706', '#b91c1c', '#ca8a04'];
      return (
        <svg width={size + 4} height={size + 4} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2L14 8L20 7L16 12L21 15L14 15L12 22L10 15L3 15L8 12L4 7L10 8Z" fill={cols[idx % cols.length]} opacity="0.82" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 2v16M2 10h16M4.3 4.3l11.4 11.4M15.7 4.3L4.3 15.7" stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  };

  if (!enabled && !isBirthday && !isFridayGala) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="season-particle"
          style={
            {
              left: p.left,
              '--dur': p.dur,
              '--delay': p.delay,
              '--drift': p.drift,
            } as React.CSSProperties
          }
        >
          {renderShape(p.size, p.id)}
        </div>
      ))}
    </div>
  );
};

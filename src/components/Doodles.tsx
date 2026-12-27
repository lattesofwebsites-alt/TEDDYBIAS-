import React from 'react';

export interface HiddenObjectDef {
  id: string;
  label: string;
  color: string;
}

export const HIDDEN_OBJECT_POOL: HiddenObjectDef[] = [
  {id: 'diamond', label: 'Cut Diamond', color: '#38bdf8'},
  {id: 'crown', label: 'Gold Crown', color: '#f59e0b'},
  {id: 'chest', label: 'Treasure Chest', color: '#b45309'},
  {id: 'coin', label: 'Gold Coin', color: '#eab308'},
  {id: 'ruby', label: 'Ruby Gem', color: '#e11d48'},
  {id: 'emerald', label: 'Emerald Gem', color: '#059669'},
  {id: 'ring', label: 'Sapphire Ring', color: '#2563eb'},
  {id: 'pearl', label: 'Pearl Necklace', color: '#f472b6'},
  {id: 'key', label: 'Golden Key', color: '#d97706'},
  {id: 'goblet', label: 'Royal Goblet', color: '#ca8a04'},
  {id: 'tiara', label: 'Star Tiara', color: '#a855f7'},
  {id: 'compass', label: 'Gold Compass', color: '#0284c7'},
  {id: 'amethyst', label: 'Amethyst Shard', color: '#9333ea'},
  {id: 'heart-gem', label: 'Ruby Heart', color: '#f43f5e'},
  {id: 'star-gem', label: 'Golden Star', color: '#facc15'},
  {id: 'brooch', label: 'Jewel Brooch', color: '#0ea5e9'},
];

export const HiddenObjectIcon: React.FC<{id: string; color?: string; className?: string}> = ({
  id,
  color = 'currentColor',
  className = 'h-7 w-7',
}) => {
  switch (id) {
    case 'diamond':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="10,7 26,7 33,15 18,31 3,15" fill={color} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="10,7 18,15 3,15" fill="rgba(255,255,255,0.45)" />
          <polygon points="18,15 26,7 33,15" fill="rgba(255,255,255,0.22)" />
          <polygon points="18,15 18,31 33,15" fill="rgba(0,0,0,0.16)" />
          <line x1="10" y1="7" x2="18" y2="31" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
        </svg>
      );
    case 'chest':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M5 14a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill={color} stroke="#451a03" strokeWidth="1.5" />
          <rect x="4" y="15" width="28" height="3.5" fill="#fbbf24" stroke="#451a03" strokeWidth="1" />
          <rect x="10" y="8" width="3" height="22" fill="#f59e0b" />
          <rect x="23" y="8" width="3" height="22" fill="#f59e0b" />
          <rect x="15" y="14" width="6" height="7" rx="1.5" fill="#fef08a" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="18" cy="17.5" r="1.2" fill="#451a03" />
        </svg>
      );
    case 'coin':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill={color} stroke="#fef08a" strokeWidth="2.4" />
          <circle cx="18" cy="18" r="10" fill="none" stroke="#92400e" strokeWidth="1.3" strokeDasharray="2 2" />
          <path d="M18 11l2.2 4.6 5 .6-3.7 3.5.9 5-4.4-2.4-4.4 2.4.9-5-3.7-3.5 5-.6z" fill="#fef9c3" />
        </svg>
      );
    case 'ruby':
    case 'emerald':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="12,4 24,4 31,12 31,24 24,32 12,32 5,24 5,12" fill={color} stroke="#fff" strokeWidth="1.5" />
          <polygon points="14,9 22,9 26,14 26,22 22,27 14,27 10,22 10,14" fill="rgba(255,255,255,0.28)" />
          <line x1="12" y1="4" x2="14" y2="9" stroke="#fff" strokeWidth="1" />
          <line x1="24" y1="4" x2="22" y2="9" stroke="#fff" strokeWidth="1" />
          <circle cx="15" cy="13" r="2" fill="rgba(255,255,255,0.75)" />
        </svg>
      );
    case 'ring':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="21" r="10" fill="none" stroke="#fbbf24" strokeWidth="4.2" />
          <circle cx="18" cy="21" r="10" fill="none" stroke="#fef08a" strokeWidth="1.2" />
          <polygon points="12,6 24,6 27,11 18,16 9,11" fill={color} stroke="#fff" strokeWidth="1.4" />
        </svg>
      );
    case 'pearl':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M7 10c0 12 5 20 11 20s11-8 11-20" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="8" cy="11" r="3.2" fill="#fff1f2" stroke={color} strokeWidth="1.1" />
          <circle cx="11" cy="19" r="3.4" fill="#fff1f2" stroke={color} strokeWidth="1.1" />
          <circle cx="18" cy="26" r="4.4" fill="#ffffff" stroke={color} strokeWidth="1.3" />
          <circle cx="25" cy="19" r="3.4" fill="#fff1f2" stroke={color} strokeWidth="1.1" />
          <circle cx="28" cy="11" r="3.2" fill="#fff1f2" stroke={color} strokeWidth="1.1" />
        </svg>
      );
    case 'key':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="12" cy="18" r="7" fill="none" stroke={color} strokeWidth="3.8" />
          <circle cx="12" cy="18" r="3" fill="#fef08a" />
          <rect x="18" y="16" width="14" height="4" rx="1.5" fill={color} stroke="#78350f" strokeWidth="1" />
          <rect x="26" y="20" width="3" height="6" rx="1" fill={color} />
          <rect x="21" y="20" width="3" height="4" rx="1" fill={color} />
        </svg>
      );
    case 'goblet':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M9 6h18l-2 10a7 7 0 0 1-14 0z" fill={color} stroke="#fef08a" strokeWidth="1.5" />
          <rect x="16" y="21" width="4" height="8" fill={color} />
          <rect x="11" y="28" width="14" height="3.5" rx="1.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
          <circle cx="18" cy="13" r="2.6" fill="#f43f5e" stroke="#fff" strokeWidth="0.9" />
        </svg>
      );
    case 'tiara':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M4 25c3-9 7-8 9-3l5-13 5 13c2-5 6-6 9 3z" fill={color} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M4 25h28" stroke="#fef08a" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="18" cy="16" r="2.6" fill="#38bdf8" stroke="#fff" strokeWidth="0.9" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="19" r="12" fill="#fffbeb" stroke="#d97706" strokeWidth="3.2" />
          <circle cx="18" cy="5.5" r="2.4" fill="none" stroke="#d97706" strokeWidth="1.8" />
          <polygon points="18,9 21,19 18,22 15,19" fill="#e11d48" />
          <polygon points="18,29 21,19 18,16 15,19" fill={color} />
          <circle cx="18" cy="19" r="2" fill="#fef08a" />
        </svg>
      );
    case 'amethyst':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="18,3 28,13 24,31 12,31 8,13" fill={color} stroke="#f3e8ff" strokeWidth="1.6" />
          <polygon points="18,3 23,14 18,29 13,14" fill="rgba(255,255,255,0.3)" />
          <circle cx="16" cy="11" r="1.8" fill="#fff" />
        </svg>
      );
    case 'heart-gem':
    case 'heart':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M18 31C18 31 5 21.5 5 12.5C5 8 8.5 5 12.5 5C15.5 5 17 6.8 18 8.5C19 6.8 20.5 5 23.5 5C27.5 5 31 8 31 12.5C31 21.5 18 31 18 31Z" fill={color} stroke="#fff" strokeWidth="1.6" />
          <path d="M11 11l3-3" stroke="rgba(255,255,255,0.75)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'star-gem':
    case 'star':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M18 3l4.2 9.4L32 13.7l-7.2 7L26.5 31 18 26.2 9.5 31l1.7-10.3L4 13.7l9.8-1.3z" fill={color} stroke="#92400e" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="3" fill="#fff" opacity="0.65" />
        </svg>
      );
    case 'brooch':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="12" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
          <ellipse cx="18" cy="18" rx="6.5" ry="8.5" fill={color} stroke="#fff" strokeWidth="1.5" />
          <circle cx="16" cy="14" r="1.8" fill="#fff" opacity="0.8" />
        </svg>
      );
    case 'vinyl':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill={color} stroke="#fff" strokeWidth="1.5" />
          <circle cx="18" cy="18" r="10.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
          <circle cx="18" cy="18" r="5.5" fill="#fbbf24" />
          <circle cx="18" cy="18" r="2" fill="#fff" />
        </svg>
      );
    case 'note':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M14 25V9l14-3v16" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10.5" cy="26" r="4.5" fill={color} stroke="#fff" strokeWidth="1.2" />
          <circle cx="24.5" cy="23" r="4.5" fill={color} stroke="#fff" strokeWidth="1.2" />
        </svg>
      );
    case 'crown':
    default:
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M4 26L7 10l6.5 7L18 7l4.5 10L29 10l3 16z" fill={color} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="4" y="26" width="28" height="4" rx="1.5" fill="#d97706" />
          <circle cx="18" cy="18" r="2.2" fill="#38bdf8" stroke="#fff" strokeWidth="0.9" />
          <circle cx="10" cy="21" r="1.6" fill="#f43f5e" />
          <circle cx="26" cy="21" r="1.6" fill="#10b981" />
        </svg>
      );
  }
};

export const DoodleSVG: React.FC<{kind: string; color?: string; className?: string}> = ({
  kind,
  color = '#1c1917',
  className = 'h-12 w-12',
}) => {
  switch (kind) {
    case 'vinyl':
      return <HiddenObjectIcon id="vinyl" color={color} className={className} />;
    case 'note':
      return <HiddenObjectIcon id="note" color={color} className={className} />;
    case 'heart':
      return <HiddenObjectIcon id="heart" color={color} className={className} />;
    case 'star':
      return <HiddenObjectIcon id="star" color={color} className={className} />;
    case 'crown':
      return <HiddenObjectIcon id="crown" color={color} className={className} />;
    case 'flower':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="11" r="6" fill={color} opacity="0.85" />
          <circle cx="29" cy="17" r="6" fill={color} opacity="0.85" />
          <circle cx="26" cy="27" r="6" fill={color} opacity="0.85" />
          <circle cx="14" cy="27" r="6" fill={color} opacity="0.85" />
          <circle cx="11" cy="17" r="6" fill={color} opacity="0.85" />
          <circle cx="20" cy="20" r="5" fill="#fde047" />
        </svg>
      );
    case 'tape':
      return (
        <svg viewBox="0 0 80 22" className={className} aria-hidden="true">
          <path d="M2 3 L78 1 L76 20 L4 21 Z" fill={color} opacity="0.65" />
        </svg>
      );
    default:
      return <HiddenObjectIcon id="diamond" color={color} className={className} />;
  }
};

import {ThemeMode} from '../types';

export type TreasureId = 'gold' | 'rose' | 'emerald' | 'sapphire' | 'amethyst';

export interface TreasurePalette {
  id: TreasureId;
  name: string;
  isOriginal?: boolean;
  swatch: string;
  bgLight: string;
  bgPastel: string;
  bgDark: string;
  border: string;
  glow: string;
  textAccentLight: string;
  textAccentDark: string;
  ringConic: string;
  orbBg: string;
  titleGradLight: string;
  titleGradDark: string;
  btnBg: string;
  btnText: string;
  btnBorder: string;
  barGrad: string;
  vinylCenter: string;
  vinylStopA: string;
  vinylStopB: string;
  vinylStopC: string;
  gemFill: string;
  gemStroke: string;
  outerFrame: string;
  headerBgLight: string;
  headerBgDark: string;
}

export const TREASURE_STORAGE_KEY = 'beatbook_treasure_color_v1';

export const TREASURE_PALETTES: TreasurePalette[] = [
  {
    id: 'gold',
    name: 'Royal Gold',
    isOriginal: true,
    swatch: 'linear-gradient(135deg,#fef08a,#f59e0b,#38bdf8)',
    bgLight:
      'radial-gradient(circle at 18% 18%, rgba(251,191,36,0.34) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(56,189,248,0.24) 0%, transparent 42%), linear-gradient(145deg,#fff8e6 0%,#fceac0 48%,#f8db92 100%)',
    bgPastel:
      'radial-gradient(circle at 20% 20%, rgba(253,224,71,0.38) 0%, transparent 44%), radial-gradient(circle at 80% 24%, rgba(186,230,253,0.4) 0%, transparent 44%), linear-gradient(145deg,#fff9e6 0%,#fef1c7 52%,#f6ebff 100%)',
    bgDark:
      'radial-gradient(circle at 18% 18%, rgba(245,158,11,0.3) 0%, transparent 44%), radial-gradient(circle at 82% 24%, rgba(56,189,248,0.24) 0%, transparent 42%), linear-gradient(155deg,#180f24 0%,#22152e 50%,#0f1c2e 100%)',
    border: '#d97706',
    glow: 'rgba(251,191,36,0.45)',
    textAccentLight: '#92400e',
    textAccentDark: '#fde68a',
    ringConic: 'conic-gradient(from 0deg,#78350f,#fbbf24,#fef9c3,#38bdf8,#fef9c3,#d97706,#f59e0b,#e0f2fe,#fbbf24,#78350f)',
    orbBg: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.85) 0%, rgba(186,230,253,0.45) 18%, transparent 38%), linear-gradient(145deg,#0284c7 0%,#7c3aed 38%,#d97706 78%,#fef08a 100%)',
    titleGradLight: 'linear-gradient(90deg,#92400e,#f59e0b,#fde047,#b45309)',
    titleGradDark: 'linear-gradient(90deg,#f59e0b,#fef08a,#ffffff,#fbbf24)',
    btnBg: 'linear-gradient(180deg,#fef3c7 0%,#fbbf24 48%,#d97706 100%)',
    btnText: '#451a03',
    btnBorder: '#fef9c3',
    barGrad: 'linear-gradient(90deg,#f59e0b,#fef08a,#38bdf8)',
    vinylCenter: '#0284c7',
    vinylStopA: '#fef9c3',
    vinylStopB: '#fbbf24',
    vinylStopC: '#92400e',
    gemFill: '#bae6fd',
    gemStroke: '#0ea5e9',
    outerFrame: '#1f160c',
    headerBgLight: 'rgba(255,248,230,0.9)',
    headerBgDark: 'rgba(24,15,36,0.9)',
  },
  {
    id: 'rose',
    name: 'Rose Quartz',
    swatch: 'linear-gradient(135deg,#fce7f3,#f472b6,#fbbf24)',
    bgLight:
      'radial-gradient(circle at 18% 18%, rgba(244,114,182,0.34) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(251,191,36,0.24) 0%, transparent 42%), linear-gradient(145deg,#fff1f6 0%,#fbd5e5 50%,#fde9d6 100%)',
    bgPastel:
      'radial-gradient(circle at 20% 20%, rgba(249,168,212,0.44) 0%, transparent 44%), radial-gradient(circle at 80% 22%, rgba(254,240,138,0.32) 0%, transparent 44%), linear-gradient(145deg,#fff5f9 0%,#ffe4ef 52%,#fff6e5 100%)',
    bgDark:
      'radial-gradient(circle at 18% 18%, rgba(236,72,153,0.32) 0%, transparent 44%), radial-gradient(circle at 82% 24%, rgba(251,191,36,0.2) 0%, transparent 42%), linear-gradient(155deg,#240e1d 0%,#2d1226 50%,#1f1421 100%)',
    border: '#db2777',
    glow: 'rgba(244,114,182,0.48)',
    textAccentLight: '#9d174d',
    textAccentDark: '#fbcfe8',
    ringConic: 'conic-gradient(from 0deg,#831843,#f472b6,#fce7f3,#fbbf24,#fff1f2,#ec4899,#f9a8d4,#fde047,#831843)',
    orbBg: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.85) 0%, rgba(251,207,232,0.45) 18%, transparent 38%), linear-gradient(145deg,#db2777 0%,#f43f5e 45%,#fbbf24 100%)',
    titleGradLight: 'linear-gradient(90deg,#9d174d,#ec4899,#f59e0b,#be185d)',
    titleGradDark: 'linear-gradient(90deg,#f9a8d4,#fff1f2,#fde68a,#f472b6)',
    btnBg: 'linear-gradient(180deg,#fce7f3 0%,#f472b6 50%,#be185d 100%)',
    btnText: '#500724',
    btnBorder: '#fff1f2',
    barGrad: 'linear-gradient(90deg,#ec4899,#fbcfe8,#fbbf24)',
    vinylCenter: '#be185d',
    vinylStopA: '#fce7f3',
    vinylStopB: '#f472b6',
    vinylStopC: '#831843',
    gemFill: '#fbcfe8',
    gemStroke: '#ec4899',
    outerFrame: '#24101a',
    headerBgLight: 'rgba(255,241,246,0.9)',
    headerBgDark: 'rgba(36,14,29,0.9)',
  },
  {
    id: 'emerald',
    name: 'Emerald Vault',
    swatch: 'linear-gradient(135deg,#a7f3d0,#10b981,#fbbf24)',
    bgLight:
      'radial-gradient(circle at 18% 18%, rgba(16,185,129,0.28) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(251,191,36,0.25) 0%, transparent 42%), linear-gradient(145deg,#ecfdf5 0%,#cbf5e2 50%,#f8efc6 100%)',
    bgPastel:
      'radial-gradient(circle at 20% 20%, rgba(110,231,183,0.4) 0%, transparent 44%), radial-gradient(circle at 80% 22%, rgba(254,240,138,0.34) 0%, transparent 44%), linear-gradient(145deg,#f0fdf4 0%,#d1fae5 52%,#fef9c3 100%)',
    bgDark:
      'radial-gradient(circle at 18% 18%, rgba(16,185,129,0.28) 0%, transparent 44%), radial-gradient(circle at 82% 24%, rgba(251,191,36,0.2) 0%, transparent 42%), linear-gradient(155deg,#062119 0%,#0b2b21 50%,#1b2210 100%)',
    border: '#059669',
    glow: 'rgba(16,185,129,0.45)',
    textAccentLight: '#065f46',
    textAccentDark: '#a7f3d0',
    ringConic: 'conic-gradient(from 0deg,#064e3b,#34d399,#d1fae5,#fbbf24,#ecfdf5,#059669,#6ee7b7,#fde047,#064e3b)',
    orbBg: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.85) 0%, rgba(167,243,208,0.45) 18%, transparent 38%), linear-gradient(145deg,#047857 0%,#10b981 48%,#eab308 100%)',
    titleGradLight: 'linear-gradient(90deg,#065f46,#10b981,#d97706,#047857)',
    titleGradDark: 'linear-gradient(90deg,#34d399,#ecfdf5,#fde68a,#10b981)',
    btnBg: 'linear-gradient(180deg,#d1fae5 0%,#34d399 48%,#059669 100%)',
    btnText: '#022c22',
    btnBorder: '#ecfdf5',
    barGrad: 'linear-gradient(90deg,#10b981,#a7f3d0,#fbbf24)',
    vinylCenter: '#b45309',
    vinylStopA: '#d1fae5',
    vinylStopB: '#10b981',
    vinylStopC: '#064e3b',
    gemFill: '#a7f3d0',
    gemStroke: '#10b981',
    outerFrame: '#091f17',
    headerBgLight: 'rgba(236,253,245,0.9)',
    headerBgDark: 'rgba(6,33,25,0.9)',
  },
  {
    id: 'sapphire',
    name: 'Sapphire Sea',
    swatch: 'linear-gradient(135deg,#bae6fd,#2563eb,#e0f2fe)',
    bgLight:
      'radial-gradient(circle at 18% 18%, rgba(56,189,248,0.34) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(99,102,241,0.22) 0%, transparent 42%), linear-gradient(145deg,#eff8ff 0%,#d3e9ff 50%,#e6edff 100%)',
    bgPastel:
      'radial-gradient(circle at 20% 20%, rgba(125,211,252,0.42) 0%, transparent 44%), radial-gradient(circle at 80% 22%, rgba(196,181,253,0.36) 0%, transparent 44%), linear-gradient(145deg,#f0f9ff 0%,#e0f2fe 52%,#eef2ff 100%)',
    bgDark:
      'radial-gradient(circle at 18% 18%, rgba(56,189,248,0.3) 0%, transparent 44%), radial-gradient(circle at 82% 24%, rgba(99,102,241,0.25) 0%, transparent 42%), linear-gradient(155deg,#081529 0%,#0f2042 50%,#111633 100%)',
    border: '#0284c7',
    glow: 'rgba(56,189,248,0.5)',
    textAccentLight: '#0c4a6e',
    textAccentDark: '#bae6fd',
    ringConic: 'conic-gradient(from 0deg,#0c4a6e,#38bdf8,#e0f2fe,#818cf8,#f0f9ff,#0284c7,#7dd3fc,#c7d2fe,#0c4a6e)',
    orbBg: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.9) 0%, rgba(186,230,253,0.5) 18%, transparent 38%), linear-gradient(145deg,#1d4ed8 0%,#0ea5e9 52%,#e0f2fe 100%)',
    titleGradLight: 'linear-gradient(90deg,#1e3a8a,#0284c7,#38bdf8,#1d4ed8)',
    titleGradDark: 'linear-gradient(90deg,#38bdf8,#e0f2fe,#a5b4fc,#0ea5e9)',
    btnBg: 'linear-gradient(180deg,#e0f2fe 0%,#38bdf8 50%,#0369a1 100%)',
    btnText: '#082f49',
    btnBorder: '#f0f9ff',
    barGrad: 'linear-gradient(90deg,#0284c7,#bae6fd,#818cf8)',
    vinylCenter: '#6366f1',
    vinylStopA: '#e0f2fe',
    vinylStopB: '#38bdf8',
    vinylStopC: '#0c4a6e',
    gemFill: '#e0f2fe',
    gemStroke: '#38bdf8',
    outerFrame: '#091526',
    headerBgLight: 'rgba(239,248,255,0.9)',
    headerBgDark: 'rgba(8,21,41,0.9)',
  },
  {
    id: 'amethyst',
    name: 'Amethyst Crown',
    swatch: 'linear-gradient(135deg,#e9d5ff,#9333ea,#fbbf24)',
    bgLight:
      'radial-gradient(circle at 18% 18%, rgba(168,85,247,0.3) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(251,191,36,0.24) 0%, transparent 42%), linear-gradient(145deg,#faf5ff 0%,#e9d8fd 50%,#fde9d6 100%)',
    bgPastel:
      'radial-gradient(circle at 20% 20%, rgba(216,180,254,0.44) 0%, transparent 44%), radial-gradient(circle at 80% 22%, rgba(253,224,71,0.3) 0%, transparent 44%), linear-gradient(145deg,#fcf8ff 0%,#f3e8ff 52%,#fef3c7 100%)',
    bgDark:
      'radial-gradient(circle at 18% 18%, rgba(168,85,247,0.32) 0%, transparent 44%), radial-gradient(circle at 82% 24%, rgba(251,191,36,0.22) 0%, transparent 42%), linear-gradient(155deg,#180b29 0%,#26123d 50%,#1f1526 100%)',
    border: '#9333ea',
    glow: 'rgba(168,85,247,0.48)',
    textAccentLight: '#581c87',
    textAccentDark: '#e9d5ff',
    ringConic: 'conic-gradient(from 0deg,#581c87,#a855f7,#f3e8ff,#fbbf24,#faf5ff,#7e22ce,#d8b4fe,#fde047,#581c87)',
    orbBg: 'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.85) 0%, rgba(233,213,255,0.5) 18%, transparent 38%), linear-gradient(145deg,#6b21a8 0%,#a855f7 50%,#f59e0b 100%)',
    titleGradLight: 'linear-gradient(90deg,#581c87,#9333ea,#d97706,#6b21a8)',
    titleGradDark: 'linear-gradient(90deg,#d8b4fe,#ffffff,#fde68a,#a855f7)',
    btnBg: 'linear-gradient(180deg,#f3e8ff 0%,#c084fc 50%,#7e22ce 100%)',
    btnText: '#2e1065',
    btnBorder: '#faf5ff',
    barGrad: 'linear-gradient(90deg,#9333ea,#e9d5ff,#fbbf24)',
    vinylCenter: '#d97706',
    vinylStopA: '#f3e8ff',
    vinylStopB: '#a855f7',
    vinylStopC: '#581c87',
    gemFill: '#e9d5ff',
    gemStroke: '#a855f7',
    outerFrame: '#160b24',
    headerBgLight: 'rgba(250,245,255,0.9)',
    headerBgDark: 'rgba(24,11,41,0.9)',
  },
];

export function loadTreasureId(): TreasureId {
  try {
    const saved = localStorage.getItem(TREASURE_STORAGE_KEY) as TreasureId | null;
    if (saved && TREASURE_PALETTES.some((p) => p.id === saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'gold';
}

export function saveTreasureId(id: TreasureId) {
  try {
    localStorage.setItem(TREASURE_STORAGE_KEY, id);
  } catch {
    // ignore
  }
}

export function getTreasurePalette(id: TreasureId): TreasurePalette {
  return TREASURE_PALETTES.find((p) => p.id === id) || TREASURE_PALETTES[0];
}

export function getTreasureBg(palette: TreasurePalette, mode: ThemeMode): string {
  if (mode === 'dark') return palette.bgDark;
  if (mode === 'pastel') return palette.bgPastel;
  return palette.bgLight;
}

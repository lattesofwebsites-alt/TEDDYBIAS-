import {PhotocardEnvironment, Rarity, Season} from '../types';

export const COUNTRIES = [
  {name: 'United States', hemisphere: 'N' as const, code: 'US'},
  {name: 'Canada', hemisphere: 'N' as const, code: 'CA'},
  {name: 'United Kingdom', hemisphere: 'N' as const, code: 'GB'},
  {name: 'South Korea', hemisphere: 'N' as const, code: 'KR'},
  {name: 'Japan', hemisphere: 'N' as const, code: 'JP'},
  {name: 'France', hemisphere: 'N' as const, code: 'FR'},
  {name: 'Germany', hemisphere: 'N' as const, code: 'DE'},
  {name: 'Italy', hemisphere: 'N' as const, code: 'IT'},
  {name: 'Spain', hemisphere: 'N' as const, code: 'ES'},
  {name: 'Sweden', hemisphere: 'N' as const, code: 'SE'},
  {name: 'Norway', hemisphere: 'N' as const, code: 'NO'},
  {name: 'Netherlands', hemisphere: 'N' as const, code: 'NL'},
  {name: 'Poland', hemisphere: 'N' as const, code: 'PL'},
  {name: 'Mexico', hemisphere: 'N' as const, code: 'MX'},
  {name: 'Puerto Rico', hemisphere: 'N' as const, code: 'PR'},
  {name: 'Colombia', hemisphere: 'N' as const, code: 'CO'},
  {name: 'India', hemisphere: 'N' as const, code: 'IN'},
  {name: 'Thailand', hemisphere: 'N' as const, code: 'TH'},
  {name: 'Philippines', hemisphere: 'N' as const, code: 'PH'},
  {name: 'Vietnam', hemisphere: 'N' as const, code: 'VN'},
  {name: 'Nigeria', hemisphere: 'N' as const, code: 'NG'},
  {name: 'Ghana', hemisphere: 'N' as const, code: 'GH'},
  {name: 'Jamaica', hemisphere: 'N' as const, code: 'JM'},
  {name: 'Australia', hemisphere: 'S' as const, code: 'AU'},
  {name: 'New Zealand', hemisphere: 'S' as const, code: 'NZ'},
  {name: 'Brazil', hemisphere: 'S' as const, code: 'BR'},
  {name: 'Argentina', hemisphere: 'S' as const, code: 'AR'},
  {name: 'Chile', hemisphere: 'S' as const, code: 'CL'},
  {name: 'South Africa', hemisphere: 'S' as const, code: 'ZA'},
  {name: 'Indonesia', hemisphere: 'S' as const, code: 'ID'},
];

export const LANGUAGES = [
  'English',
  '한국어 (Korean)',
  '日本語 (Japanese)',
  'Español',
  'Français',
  'Português',
  'Deutsch',
  'Italiano',
  'Bahasa Indonesia',
  'ไทย (Thai)',
  'Tagalog',
  'हिन्दी (Hindi)',
];

export const GENDER_OPTIONS = [
  'Prefer not to say',
  'Female',
  'Male',
  'Non-binary',
  'Other',
];

export interface VibeThemeDef {
  id: 'coquette' | 'vinyl-club' | 'prism' | 'indie-zine' | 'classic-lounge';
  name: string;
  tagline: string;
  suggestedFor: string;
  accent: string;
  secondary: string;
  tertiary: string;
  canvasLight: string;
  canvasDark: string;
  canvasPastel: string;
  tapeA: string;
  tapeB: string;
  decorLabel: string;
}

export const VIBE_THEMES: VibeThemeDef[] = [
  {
    id: 'coquette',
    name: 'Ribbon & Rose',
    tagline: 'Satin bows, pressed petals, floating pearls & lacy ticket corners.',
    suggestedFor: 'Female',
    accent: '#db2777',
    secondary: '#f9a8d4',
    tertiary: '#fde68a',
    canvasLight: '#fff4f8',
    canvasDark: '#1c1018',
    canvasPastel: '#fff0f7',
    tapeA: 'rgba(249, 168, 212, 0.72)',
    tapeB: 'rgba(253, 230, 138, 0.65)',
    decorLabel: 'Bows, petals, hearts & pearl garlands',
  },
  {
    id: 'vinyl-club',
    name: 'Midnight Vinyl',
    tagline: 'Amber marquee bulbs, soundwave pulses, drifting LPs & brass accents.',
    suggestedFor: 'Male',
    accent: '#2563eb',
    secondary: '#f59e0b',
    tertiary: '#38bdf8',
    canvasLight: '#f1f5fb',
    canvasDark: '#0d111a',
    canvasPastel: '#edf4ff',
    tapeA: 'rgba(56, 189, 248, 0.55)',
    tapeB: 'rgba(251, 191, 36, 0.55)',
    decorLabel: 'Marquee lights, vinyl discs & soundwaves',
  },
  {
    id: 'prism',
    name: 'Prism Aurora',
    tagline: 'Holographic sheen, floating clouds, iridescent stars & sonic ribbons.',
    suggestedFor: 'Non-binary',
    accent: '#9333ea',
    secondary: '#2dd4bf',
    tertiary: '#f472b6',
    canvasLight: '#f6f2ff',
    canvasDark: '#130f1e',
    canvasPastel: '#f7f0ff',
    tapeA: 'rgba(196, 181, 253, 0.72)',
    tapeB: 'rgba(94, 234, 212, 0.62)',
    decorLabel: 'Prism stars, clouds & holo streamers',
  },
  {
    id: 'indie-zine',
    name: 'Sunlit Zine',
    tagline: 'Pressed leaves, marigold doodles, cassette sketches & golden dust.',
    suggestedFor: 'Other',
    accent: '#ea580c',
    secondary: '#16a34a',
    tertiary: '#eab308',
    canvasLight: '#fcf8ee',
    canvasDark: '#17150f',
    canvasPastel: '#fef9e7',
    tapeA: 'rgba(253, 224, 71, 0.68)',
    tapeB: 'rgba(134, 239, 172, 0.62)',
    decorLabel: 'Botanical leaves, tickets & cassette art',
  },
  {
    id: 'classic-lounge',
    name: 'Velvet Lounge',
    tagline: 'Cream sheet music, crimson stamps, swirling treble notes & warm glow.',
    suggestedFor: 'Prefer not to say',
    accent: '#e11d48',
    secondary: '#d97706',
    tertiary: '#0ea5e9',
    canvasLight: '#faf5ed',
    canvasDark: '#141115',
    canvasPastel: '#fdf3f6',
    tapeA: 'rgba(251, 191, 36, 0.6)',
    tapeB: 'rgba(254, 205, 211, 0.68)',
    decorLabel: 'Sheet music notes, wax seals & vinyl rings',
  },
];

export function getSuggestedVibeForGender(gender: string): VibeThemeDef['id'] {
  if (gender === 'Female') return 'coquette';
  if (gender === 'Male') return 'vinyl-club';
  if (gender === 'Non-binary') return 'prism';
  if (gender === 'Other') return 'indie-zine';
  return 'classic-lounge';
}

export function getVibeDef(id?: string): VibeThemeDef {
  return VIBE_THEMES.find((v) => v.id === id) || VIBE_THEMES[4];
}

export const ACCENT_SWATCHES = [
  {name: 'Rosewood', value: '#e11d48'},
  {name: 'Amber Vinyl', value: '#d97706'},
  {name: 'Cobalt', value: '#2563eb'},
  {name: 'Forest Mint', value: '#059669'},
  {name: 'Plum', value: '#9333ea'},
  {name: 'Terracotta', value: '#ea580c'},
  {name: 'Berry', value: '#c026d3'},
  {name: 'Slate Ink', value: '#334155'},
];

export const PROFILE_FRAMES = [
  {id: 'frame-classic', name: 'Notebook Line', unlock: 'Starter'},
  {id: 'frame-gold-vinyl', name: 'Gold Vinyl', unlock: 'Bias Lv. 2'},
  {id: 'frame-sakura', name: 'Spring Blossom', unlock: 'Spring Event'},
  {id: 'frame-summer', name: 'Summer Sun', unlock: 'Summer Event'},
  {id: 'frame-autumn', name: 'Autumn Leaf', unlock: 'Autumn Event'},
  {id: 'frame-winter', name: 'Winter Frost', unlock: 'Winter Event'},
  {id: 'frame-holo', name: 'Prism Holo', unlock: 'Pull a Mythical'},
  {id: 'frame-friday', name: 'Friday Gala Star', unlock: 'Friday Event'},
  {id: 'frame-birthday', name: 'Birthday Cake', unlock: 'Birthday Gift'},
  {id: 'frame-bias-crown', name: 'Bias Crown', unlock: 'Bias Lv. 5'},
];

export const RARITY_CONFIG: Record<
  Rarity,
  {
    color: string;
    bgSoft: string;
    border: string;
    weight: number;
    fridayWeight: number;
    sellGems: number;
    score: number;
  }
> = {
  Common: {
    color: '#57534e',
    bgSoft: '#f5f5f4',
    border: '#d6d3d1',
    weight: 48,
    fridayWeight: 26,
    sellGems: 3,
    score: 10,
  },
  Uncommon: {
    color: '#047857',
    bgSoft: '#ecfdf5',
    border: '#6ee7b7',
    weight: 28,
    fridayWeight: 24,
    sellGems: 6,
    score: 25,
  },
  Rare: {
    color: '#1d4ed8',
    bgSoft: '#eff6ff',
    border: '#93c5fd',
    weight: 16,
    fridayWeight: 24,
    sellGems: 12,
    score: 60,
  },
  Mythical: {
    color: '#7e22ce',
    bgSoft: '#faf5ff',
    border: '#d8b4fe',
    weight: 6,
    fridayWeight: 17,
    sellGems: 28,
    score: 150,
  },
  Legendary: {
    color: '#b45309',
    bgSoft: '#fffbeb',
    border: '#fcd34d',
    weight: 2,
    fridayWeight: 9,
    sellGems: 65,
    score: 360,
  },
};

export const PHOTOCARD_COST = 10;
export const PACK_3_COST = 25;
export const FIND_OBJECTS_REWARD = 5;
export const FRIDAY_FIND_OBJECTS_REWARD = 10;

export const ENVIRONMENTS: PhotocardEnvironment[] = [
  {
    id: 'bedroom-desk',
    name: 'Cozy Bedroom Desk',
    subtitle: 'Sunlit polaroids & fairy lights',
    query: 'cozy bedroom aesthetic desk lamp',
    palette: ['#fde68a', '#fca5a5', '#fef3c7'],
    note: 'Quiet afternoon listening session',
  },
  {
    id: 'concert-stage',
    name: 'Main Concert Stage',
    subtitle: 'Crowd lights & encore confetti',
    query: 'concert stage lights crowd music',
    palette: ['#1e1b4b', '#be123c', '#f59e0b'],
    note: 'Final chorus under the spotlights',
  },
  {
    id: 'record-shop',
    name: 'Vintage Record Shop',
    subtitle: 'Wooden crates & rare pressings',
    query: 'vinyl record shop store shelves',
    palette: ['#451a03', '#b45309', '#fde68a'],
    note: 'Browsing sleeve notes on a Saturday',
  },
  {
    id: 'rooftop-sunset',
    name: 'Rooftop Sunset',
    subtitle: 'City skyline at golden hour',
    query: 'rooftop sunset city skyline warm',
    palette: ['#7c2d12', '#fb7185', '#fde047'],
    note: 'Windy headphones moment above town',
  },
  {
    id: 'rainy-cafe',
    name: 'Rainy Window Café',
    subtitle: 'Warm latte & cassette hum',
    query: 'cozy coffee shop rainy window',
    palette: ['#334155', '#92400e', '#cbd5e1'],
    note: 'Acoustic B-sides while it pours',
  },
  {
    id: 'practice-studio',
    name: 'Practice Studio',
    subtitle: 'Mirrors, speakers & scuffed floor',
    query: 'recording studio microphone music',
    palette: ['#18181b', '#0d9488', '#99f6e4'],
    note: 'One more take before midnight',
  },
  {
    id: 'festival-lawn',
    name: 'Summer Festival Lawn',
    subtitle: 'Open sky & pennant banners',
    query: 'outdoor music festival crowd sunset',
    palette: ['#0369a1', '#22c55e', '#fde047'],
    note: 'Singing along barefoot on the grass',
  },
  {
    id: 'subway-platform',
    name: 'Late-Night Station',
    subtitle: 'Tiled walls & train echoes',
    query: 'subway station night lights aesthetic',
    palette: ['#1e293b', '#3b82f6', '#f472b6'],
    note: 'Last train home with shuffle on',
  },
];

export const DAILY_REWARDS = [
  {day: 1, gems: 10, label: 'Welcome Note'},
  {day: 2, gems: 15, label: 'Cassette Bonus'},
  {day: 3, gems: 20, label: 'Vinyl Spin'},
  {day: 4, gems: 25, label: 'Midweek Encore'},
  {day: 5, gems: 40, label: 'Friday Teaser'},
  {day: 6, gems: 30, label: 'Scrapbook Tape'},
  {day: 7, gems: 60, label: 'Jackpot Pull'},
];

export const ACHIEVEMENTS = [
  {id: 'first-pull', title: 'First Sleeve', desc: 'Open your very first virtual photocard.', target: 1, metric: 'cardsOpened' as const, rewardGems: 15},
  {id: 'collector-10', title: 'Binder Starter', desc: 'Open 10 photocards across any era.', target: 10, metric: 'cardsOpened' as const, rewardGems: 25},
  {id: 'collector-25', title: 'Curator Wall', desc: 'Open 25 photocards for your collection.', target: 25, metric: 'cardsOpened' as const, rewardGems: 50},
  {id: 'finder-1', title: 'Sharp Eyes', desc: 'Complete 1 round of Find the Objects (27 items).', target: 1, metric: 'roundsWon' as const, rewardGems: 15},
  {id: 'finder-5', title: 'Hidden Gem Hunter', desc: 'Complete 5 rounds of Find the Objects.', target: 5, metric: 'roundsWon' as const, rewardGems: 35},
  {id: 'finder-15', title: 'Eagle Ear & Eye', desc: 'Complete 15 rounds of Find the Objects.', target: 15, metric: 'roundsWon' as const, rewardGems: 75},
  {id: 'gems-100', title: 'Pocket Full of Notes', desc: 'Earn 100 total Musical Gems.', target: 100, metric: 'gemsEarned' as const, rewardGems: 20},
  {id: 'gems-300', title: 'Platinum Savings', desc: 'Earn 300 total Musical Gems.', target: 300, metric: 'gemsEarned' as const, rewardGems: 45},
  {id: 'mystery-3', title: 'Ribbon Ripper', desc: 'Open 3 Mystery Prize boxes.', target: 3, metric: 'mysteryBoxesOpened' as const, rewardGems: 20},
  {id: 'friday-1', title: 'Friday VIP', desc: 'Claim a Friday Gala special drop.', target: 1, metric: 'fridayEventsJoined' as const, rewardGems: 30},
  {id: 'reviewer-1', title: 'Honest Critic', desc: 'Submit a review in the Feedback Booth.', target: 1, metric: 'reviewsSubmitted' as const, rewardGems: 20},
  {id: 'trader-3', title: 'Crate Flipper', desc: 'Sell 3 duplicate photocards for gems.', target: 3, metric: 'cardsSold' as const, rewardGems: 20},
];

export const SURPRISE_CHALLENGES = [
  {id: 'surp-speed', title: 'Speed Seeker', desc: 'Finish a Find the Objects round under 65 seconds.', rewardGems: 18},
  {id: 'surp-wishlist', title: 'Dream List', desc: 'Add 3 artists from different countries to your Wishlist.', rewardGems: 12},
  {id: 'surp-room', title: 'Soundcheck', desc: 'Place an item and change lighting in your Music Room.', rewardGems: 15},
  {id: 'surp-bias', title: 'Check-In Spark', desc: 'Check in with your chosen Bias today.', rewardGems: 10},
];

export function getSeasonForCountry(countryName: string, date = new Date()): Season {
  const country = COUNTRIES.find((c) => c.name === countryName);
  const south = country?.hemisphere === 'S';
  const m = date.getMonth(); // 0-11
  let northSeason: Season;
  if (m >= 2 && m <= 4) northSeason = 'spring';
  else if (m >= 5 && m <= 7) northSeason = 'summer';
  else if (m >= 8 && m <= 10) northSeason = 'autumn';
  else northSeason = 'winter';

  if (!south) return northSeason;
  const flip: Record<Season, Season> = {
    spring: 'autumn',
    summer: 'winter',
    autumn: 'spring',
    winter: 'summer',
  };
  return flip[northSeason];
}

export const SEASON_INFO: Record<Season, {name: string; eventTitle: string; desc: string; color: string; frameId: string}> = {
  spring: {
    name: 'Spring',
    eventTitle: 'Blossom Sound Festival',
    desc: 'Petal confetti, acoustic debuts, and the Spring Blossom profile frame.',
    color: '#db2777',
    frameId: 'frame-sakura',
  },
  summer: {
    name: 'Summer',
    eventTitle: 'Golden Soundwave',
    desc: 'Warm sun-motes, open-air festival stages, and the Summer Sun frame.',
    color: '#ca8a04',
    frameId: 'frame-summer',
  },
  autumn: {
    name: 'Autumn',
    eventTitle: 'Maple Vinyl Fair',
    desc: 'Drifting autumn leaves, cozy coffee-shop sleeves, and the Autumn Leaf frame.',
    color: '#c2410c',
    frameId: 'frame-autumn',
  },
  winter: {
    name: 'Winter',
    eventTitle: 'Snowflake Encore',
    desc: 'Soft snowfall, candlelit ballads, and the Winter Frost frame.',
    color: '#0284c7',
    frameId: 'frame-winter',
  },
};

export function isRealFriday(date = new Date()): boolean {
  return date.getDay() === 5;
}

export function getNextFridayCountdown(date = new Date()): {days: number; hours: number; minutes: number; isNow: boolean} {
  if (date.getDay() === 5) {
    return {days: 0, hours: 0, minutes: 0, isNow: true};
  }
  const target = new Date(date);
  const diffDays = (5 - date.getDay() + 7) % 7 || 7;
  target.setDate(date.getDate() + diffDays);
  target.setHours(0, 0, 0, 0);
  const ms = Math.max(0, target.getTime() - date.getTime());
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  return {days, hours, minutes, isNow: false};
}

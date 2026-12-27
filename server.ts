import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const PHOTO_CACHE_PATH = path.join(DATA_DIR, 'photo-cache.json');
const ENV_CACHE_PATH = path.join(DATA_DIR, 'env-cache.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, {recursive: true});

interface CachedPhoto {
  url: string | null;
  sourceUrl: string | null;
  attribution: string;
  license: string;
  ts: number;
}

interface StoredFriendUser {
  id: string;
  username: string;
  displayName: string;
  country: string;
  level: number;
  biasLevel?: number;
  biasName: string;
  bestCardRarity: 'Common' | 'Uncommon' | 'Rare' | 'Mythical' | 'Legendary';
  gemsEarned: number;
  roundsWon: number;
  bestTimeSeconds?: number | null;
  photocardScore?: number;
  avatarColor: string;
  frameId: string;
  bio: string;
  online: boolean;
}

interface StoredFriendRequest {
  id: string;
  fromId: string;
  fromUsername: string;
  fromDisplayName: string;
  toId: string;
  toUsername: string;
  toDisplayName: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

interface StoredReview {
  id: string;
  authorName: string;
  authorUsername: string;
  rating: number;
  text: string;
  createdAt: string;
  response: {
    verdict: 'praise' | 'verified_issue' | 'false_claim' | 'mixed';
    apologyMade: boolean;
    thanksGiven: boolean;
    refutedClaim: boolean;
    replyText: string;
    fixAppliedLabel: string | null;
    fixActionId: string | null;
    source: 'ai' | 'fact-check';
  };
}

interface DatabaseShape {
  players: Record<string, Record<string, unknown>>;
  community: StoredFriendUser[];
  friendRequests: StoredFriendRequest[];
  reviews: StoredReview[];
}

const DEFAULT_COMMUNITY: StoredFriendUser[] = [
  {id: 'comm_mina', username: 'minavynl', displayName: 'Mina Sato', country: 'Japan', level: 12, biasLevel: 20, biasName: 'Lamp', bestCardRarity: 'Legendary', gemsEarned: 410, roundsWon: 18, bestTimeSeconds: 46, photocardScore: 1280, avatarColor: '#db2777', frameId: 'frame-sakura', bio: 'City pop LPs & late-night tea.', online: true},
  {id: 'comm_diego', username: 'diegobeats', displayName: 'Diego Morales', country: 'Colombia', level: 9, biasLevel: 10, biasName: 'Natalia Lafourcade', bestCardRarity: 'Mythical', gemsEarned: 295, roundsWon: 11, bestTimeSeconds: 54, photocardScore: 840, avatarColor: '#d97706', frameId: 'frame-gold-vinyl', bio: 'Hunting acoustic & Latin folk sleeves.', online: true},
  {id: 'comm_amara', username: 'amara_grooves', displayName: 'Amara Okafor', country: 'Nigeria', level: 24, biasLevel: 40, biasName: 'Tems', bestCardRarity: 'Legendary', gemsEarned: 530, roundsWon: 24, bestTimeSeconds: 41, photocardScore: 1540, avatarColor: '#059669', frameId: 'frame-friday', bio: 'Afrobeats Friday Gala regular.', online: true},
  {id: 'comm_lucas', username: 'lucasspin', displayName: 'Lucas Lindholm', country: 'Sweden', level: 7, biasLevel: 10, biasName: 'Robyn', bestCardRarity: 'Rare', gemsEarned: 180, roundsWon: 7, bestTimeSeconds: 68, photocardScore: 520, avatarColor: '#2563eb', frameId: 'frame-winter', bio: 'Nordic synth-pop & coffee.', online: false},
  {id: 'comm_jiwoo', username: 'jiwootape', displayName: 'Jiwoo Park', country: 'South Korea', level: 18, biasLevel: 30, biasName: 'DAY6', bestCardRarity: 'Mythical', gemsEarned: 365, roundsWon: 14, bestTimeSeconds: 49, photocardScore: 1090, avatarColor: '#7c3aed', frameId: 'frame-holo', bio: 'Live bands, polaroids & cassette decks.', online: true},
  {id: 'comm_claire', username: 'clairezines', displayName: 'Claire Moreau', country: 'France', level: 8, biasLevel: 12, biasName: 'Pomme', bestCardRarity: 'Rare', gemsEarned: 220, roundsWon: 9, bestTimeSeconds: 59, photocardScore: 670, avatarColor: '#ea580c', frameId: 'frame-autumn', bio: 'Scrapbook stickers & vinyl crates.', online: false},
  {id: 'comm_priya', username: 'priyachords', displayName: 'Priya Nair', country: 'India', level: 15, biasLevel: 20, biasName: 'A. R. Rahman', bestCardRarity: 'Mythical', gemsEarned: 330, roundsWon: 13, bestTimeSeconds: 52, photocardScore: 950, avatarColor: '#0284c7', frameId: 'frame-bias-crown', bio: 'Orchestral soundtracks & Find the Objects.', online: true},
  {id: 'comm_tomas', username: 'tomas_amp', displayName: 'Tomas Reyes', country: 'Philippines', level: 6, biasLevel: 6, biasName: 'BINI', bestCardRarity: 'Uncommon', gemsEarned: 145, roundsWon: 5, bestTimeSeconds: 74, photocardScore: 390, avatarColor: '#e11d48', frameId: 'frame-summer', bio: 'Just started my photocard binder!', online: true},
];

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeJson(filePath: string, value: unknown) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8');
  } catch {
    // ignore disk errors gracefully
  }
}

let db: DatabaseShape = readJson<DatabaseShape>(DB_PATH, {
  players: {},
  community: DEFAULT_COMMUNITY,
  friendRequests: [],
  reviews: [
    {
      id: 'rev_seed_1',
      authorName: 'Mina Sato',
      authorUsername: 'minavynl',
      rating: 5,
      text: 'I love that the photocards use free Musical Gems instead of real money, and the Friday Gala double gem rounds are so fun!',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      response: {
        verdict: 'praise',
        apologyMade: false,
        thanksGiven: true,
        refutedClaim: false,
        replyText: 'Thank you so much, Mina! We are thrilled you enjoy our zero-real-money Musical Gems economy and the Friday Gala double-gem specials. See you under the confetti every Friday!',
        fixAppliedLabel: null,
        fixActionId: null,
        source: 'fact-check',
      },
    },
  ],
});

let photoCache: Record<string, CachedPhoto> = readJson(PHOTO_CACHE_PATH, {});
let envCache: Record<string, CachedPhoto> = readJson(ENV_CACHE_PATH, {});

const USER_AGENT = 'BeatbookMusicGame/1.0 (educational music scrapbook app; Wikimedia attribution compliant)';

const ENV_QUERIES: Record<string, string> = {
  'bedroom-desk': 'cozy bedroom desk lamp window interior',
  'concert-stage': 'rock concert stage lights crowd',
  'record-shop': 'vinyl record store shelves',
  'rooftop-sunset': 'city skyline sunset rooftop warm',
  'rainy-cafe': 'coffee shop cafe interior window warm',
  'practice-studio': 'music recording studio microphone mixing',
  'festival-lawn': 'outdoor music festival stage sunset',
  'subway-platform': 'tokyo subway station night lights',
};

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    })
  : null;

function factCheckReview(text: string, rating: number): StoredReview['response'] {
  const low = text.toLowerCase();
  const hasPraise = /(love|great|amazing|awesome|fun|cute|beautiful|cool|good|nice|best|thank|enjoy|fantastic|creative|aesthetic|real photo|offline works|friday)/.test(low);

  // Check common FALSE claims contradicting verified TEDDYBIAS🧸 facts
  const falseClaims: {regex: RegExp; correction: string}[] = [
    {
      regex: /(real money|pay to win|pay-to-win|credit card|costs cash|charge money|microtransaction|scam money|steal money)/,
      correction: 'that photocards or gems cost real money. In fact, TEDDYBIAS🧸 never charges real money — every virtual photocard is opened strictly using free Musical Gems earned through games, daily rewards, missions, and Friday Gala events.',
    },
    {
      regex: /(has bts|includes bts|bts is in|bts cards|bangtan)/,
      correction: 'that BTS is included in TEDDYBIAS🧸. TEDDYBIAS🧸 intentionally excludes BTS and focuses equally on global artists, groups, bands, and soloists across every continent and decade.',
    },
    {
      regex: /(only illit|only cortis|all about illit|all about cortis|just k-?pop|no other genres)/,
      correction: 'that TEDDYBIAS🧸 is only about ILLIT, CORTIS, or K-Pop. Every artist in our global roster has completely equal random odds across Pop, Rock, Jazz, Soul, Hip-Hop, City Pop, J-Pop, Latin, Afrobeats, Classical, Country, Indie, P-Pop, and T-Pop.',
    },
    {
      regex: /(no offline|doesn'?t work offline|requires internet|can'?t play offline)/,
      correction: 'that TEDDYBIAS🧸 cannot be used offline. Offline gameplay, saved collections, Find the Treasures, gems, bias/solo & group upgrades, scrapbook editing, and customization all work locally with automatic sync once you reconnect.',
    },
    {
      regex: /(no dark mode|no light mode|no pastel mode|can'?t customize|no custom background)/,
      correction: 'that customization or theme modes are missing. TEDDYBIAS🧸 includes Light, Dark, and Pastel modes, custom treasure colors (with Royal Gold as the original), accents, gradients, multicolor backgrounds, and photo uploads from your own library.',
    },
    {
      regex: /(no friday|doesn'?t have friday|fake friday)/,
      correction: 'that Friday events are missing. TEDDYBIAS🧸 runs a special Friday Gala every single Friday (with double Find the Treasures gems, boosted Mythical/Legendary odds, exclusive Friday frames, and a mystery vinyl drop), plus a preview toggle so you can check it out any day.',
    },
    {
      regex: /(can'?t delete account|no account deletion|no logout|auto.?add friend|adds friends automatically)/,
      correction: 'that account deletion is missing or friends are added automatically. TEDDYBIAS🧸 includes logout, account switching, full account deletion, and strict friend requests where nobody is ever added until accepted.',
    },
  ];

  const matchedFalse = falseClaims.find((c) => c.regex.test(low));
  if (matchedFalse) {
    const thanks = hasPraise
      ? 'Thank you as well for sharing the parts of TEDDYBIAS🧸 you enjoyed! '
      : '';
    return {
      verdict: hasPraise ? 'mixed' : 'false_claim',
      apologyMade: false,
      thanksGiven: hasPraise,
      refutedClaim: true,
      replyText: `${thanks}We reviewed your note carefully and want to clarify a statement that is not accurate: it is not true ${matchedFalse.correction} If there is a separate issue you are experiencing, please share it so we can fix it right away.`,
      fixAppliedLabel: null,
      fixActionId: null,
      source: 'fact-check',
    };
  }

  // Detect genuine / actionable issues we can honestly apologize for & fix immediately
  const realIssues: {regex: RegExp; fixId: string; fixLabel: string; apology: string}[] = [
    {
      regex: /(photo|image|picture|broken|blank|not loading|missing pic|avatar)/,
      fixId: 'refresh_photos',
      fixLabel: 'Refreshed licensed photo cache & fallbacks',
      apology: 'I am sincerely sorry you ran into missing or slow artist photos. Wikimedia rate limits or offline states can occasionally delay thumbnails.',
    },
    {
      regex: /(sync|save|progress|offline queue|stuck|lost gem|not saving)/,
      fixId: 'force_resync',
      fixLabel: 'Repaired local save & queued cloud resync',
      apology: 'I am truly sorry for any worry about syncing or saving your progress. We have repaired your save snapshot and triggered an immediate resync check.',
    },
    {
      regex: /(lag|slow|freeze|animation|motion|dizzy|choppy|crash|glitch|bug|timer|stuck)/,
      fixId: 'enable_smooth_mode',
      fixLabel: 'Cleared stale timers & enabled smooth performance mode',
      apology: 'I apologize for the lag, animation flicker, or glitch you experienced. I have immediately cleared any stale timer state and switched on lighter animations to smooth things out.',
    },
    {
      regex: /(sound|audio|loud|noisy|mute|music room)/,
      fixId: 'mute_audio',
      fixLabel: 'Stopped ambient audio & muted sound effects',
      apology: 'I am sorry the audio felt intrusive or glitched out. I immediately stopped active ambient audio and muted effects for you — you can re-enable them anytime in Settings.',
    },
    {
      regex: /(contrast|hard to read|dark|bright|text|font|small)/,
      fixId: 'reset_theme_contrast',
      fixLabel: 'Reset theme palette to high-contrast Light mode',
      apology: 'I am sorry the colors or contrast made anything hard to read. I immediately reset your background to clean, high-contrast stationery mode so every label stays legible.',
    },
  ];

  const matchedIssue = realIssues.find((i) => i.regex.test(low));
  if (matchedIssue || rating <= 2) {
    const issue = matchedIssue ?? {
      fixId: 'force_resync',
      fixLabel: 'Logged bug ticket & refreshed workspace state',
      apology: 'I am genuinely sorry you had a frustrating experience with TEDDYBIAS🧸. I have logged this right away and refreshed your local workspace state.',
    };
    const thanks = hasPraise
      ? 'Thank you also for pointing out the things you do like about the app! '
      : '';
    return {
      verdict: hasPraise ? 'mixed' : 'verified_issue',
      apologyMade: true,
      thanksGiven: hasPraise,
      refutedClaim: false,
      replyText: `${issue.apology} ${thanks}I have immediately applied a fix: ${issue.fixLabel}.`,
      fixAppliedLabel: issue.fixLabel,
      fixActionId: issue.fixId,
      source: 'fact-check',
    };
  }

  return {
    verdict: 'praise',
    apologyMade: false,
    thanksGiven: true,
    refutedClaim: false,
    replyText: `Thank you so much for your kind review! TEDDYBEAR🧸 really appreciates you highlighting what you love about TEDDYBIAS🧸 — enjoy exploring global artists, finding hidden treasures, and opening photocards with free Musical Gems!`,
    fixAppliedLabel: null,
    fixActionId: null,
    source: 'fact-check',
  };
}

async function fetchCommonsSingleFile(fileTitle: string): Promise<CachedPhoto> {
  try {
    const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=640&format=json`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(endpoint, {headers: {'User-Agent': USER_AGENT, Accept: 'application/json'}, signal: controller.signal});
    clearTimeout(timer);
    if (!res.ok) throw new Error('commons file failed');
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              thumburl?: string;
              url?: string;
              descriptionurl?: string;
              extmetadata?: {LicenseShortName?: {value?: string}; Artist?: {value?: string}};
            }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages || {});
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      const imgUrl = info?.thumburl || info?.url;
      if (!imgUrl) continue;
      return {
        url: imgUrl,
        sourceUrl: info?.descriptionurl || null,
        attribution: (info?.extmetadata?.Artist?.value || p.title || 'Wikimedia Commons').replace(/<[^>]+>/g, '').slice(0, 80),
        license: info?.extmetadata?.LicenseShortName?.value || 'CC via Wikimedia Commons',
        ts: Date.now(),
      };
    }
    return {url: null, sourceUrl: null, attribution: 'Wikimedia Commons', license: 'CC', ts: Date.now()};
  } catch {
    return {url: null, sourceUrl: null, attribution: 'Offline fallback', license: 'Editorial card', ts: Date.now()};
  }
}

async function fetchCommonsCategoryPortrait(catTitle: string): Promise<CachedPhoto> {
  try {
    const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(catTitle)}&gcmtype=file&gcmlimit=10&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=640&format=json`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(endpoint, {headers: {'User-Agent': USER_AGENT, Accept: 'application/json'}, signal: controller.signal});
    clearTimeout(timer);
    if (!res.ok) throw new Error('commons cat failed');
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              thumburl?: string;
              url?: string;
              mime?: string;
              width?: number;
              height?: number;
              descriptionurl?: string;
              extmetadata?: {LicenseShortName?: {value?: string}; Artist?: {value?: string}};
            }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages || {});
    const memberToken = catTitle
      .replace(/^Category:/i, '')
      .replace(/\(.*?\)/g, '')
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase() || '';
    // Prefer portrait/vertical solo photos whose filename explicitly names the individual member
    const scored = pages
      .map((p) => {
        const info = p.imageinfo?.[0];
        if (!info) return null;
        if (info.mime && !info.mime.startsWith('image/jpeg') && !info.mime.startsWith('image/png')) return null;
        const lowTitle = (p.title || '').toLowerCase();
        if (lowTitle.includes('logo') || lowTitle.includes('signature') || lowTitle.includes('icon')) return null;
        const ratio = info.width && info.height ? info.height / info.width : 1;
        const nameBonus = memberToken && lowTitle.includes(memberToken) ? 20 : 0;
        const portraitScore = ratio >= 1 ? 10 + Math.min(ratio, 2) : ratio * 5;
        return {p, info, score: nameBonus + portraitScore};
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.score - a.score);

    const best = scored[0];
    if (best) {
      const thumb = best.info.thumburl || best.info.url || null;
      return {
        url: thumb,
        sourceUrl: best.info.descriptionurl || null,
        attribution: (best.info.extmetadata?.Artist?.value || best.p.title || 'Wikimedia Commons').replace(/<[^>]+>/g, '').slice(0, 80),
        license: best.info.extmetadata?.LicenseShortName?.value || 'CC via Wikimedia Commons',
        ts: Date.now(),
      };
    }
    return {url: null, sourceUrl: null, attribution: 'Wikimedia Commons', license: 'CC', ts: Date.now()};
  } catch {
    return {url: null, sourceUrl: null, attribution: 'Offline fallback', license: 'Editorial card', ts: Date.now()};
  }
}

async function fetchWikipediaArtistPhoto(wikiTitle: string): Promise<CachedPhoto> {
  const key = wikiTitle.trim();
  const cached = photoCache[key];
  if (cached && cached.url && Date.now() - cached.ts < 1000 * 60 * 60 * 24 * 14) {
    return cached;
  }

  if (key.startsWith('commons:File:')) {
    const fileTitle = key.slice('commons:'.length);
    const entry = await fetchCommonsSingleFile(fileTitle);
    if (entry.url) {
      photoCache[key] = entry;
      writeJson(PHOTO_CACHE_PATH, photoCache);
    }
    return entry;
  }

  if (key.startsWith('commons:Category:')) {
    const catTitle = key.slice('commons:'.length);
    const entry = await fetchCommonsCategoryPortrait(catTitle);
    if (entry.url) {
      photoCache[key] = entry;
      writeJson(PHOTO_CACHE_PATH, photoCache);
    }
    return entry;
  }

  try {
    const endpoint = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(key)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch(endpoint, {
      headers: {'User-Agent': USER_AGENT, Accept: 'application/json'},
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      const miss: CachedPhoto = {url: null, sourceUrl: null, attribution: 'Wikipedia', license: 'CC BY-SA', ts: Date.now()};
      photoCache[key] = miss;
      writeJson(PHOTO_CACHE_PATH, photoCache);
      return miss;
    }
    const data = (await res.json()) as {
      originalimage?: {source?: string};
      thumbnail?: {source?: string};
      content_urls?: {desktop?: {page?: string}};
      title?: string;
    };
    const imgUrl = data.thumbnail?.source || data.originalimage?.source || null;
    const entry: CachedPhoto = {
      url: imgUrl,
      sourceUrl: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(key)}`,
      attribution: data.title ? `${data.title} via Wikimedia Commons` : 'Wikimedia Commons',
      license: 'CC / Public Domain via Wikimedia',
      ts: Date.now(),
    };
    photoCache[key] = entry;
    writeJson(PHOTO_CACHE_PATH, photoCache);
    return entry;
  } catch {
    return cached ?? {url: null, sourceUrl: null, attribution: 'Offline fallback', license: 'Editorial card', ts: Date.now()};
  }
}

async function fetchCommonsEnvPhoto(envId: string): Promise<CachedPhoto> {
  const cached = envCache[envId];
  if (cached && cached.url && Date.now() - cached.ts < 1000 * 60 * 60 * 24 * 30) {
    return cached;
  }
  const q = ENV_QUERIES[envId] || 'music studio vinyl';
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=800&format=json`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, {headers: {'User-Agent': USER_AGENT}, signal: controller.signal});
    clearTimeout(timer);
    if (!res.ok) throw new Error('commons failed');
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              thumburl?: string;
              url?: string;
              mime?: string;
              descriptionurl?: string;
              extmetadata?: {LicenseShortName?: {value?: string}; Artist?: {value?: string}};
            }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages || {});
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      if (info.mime && !info.mime.startsWith('image/jpeg') && !info.mime.startsWith('image/png')) continue;
      const thumb = info.thumburl || info.url;
      if (!thumb) continue;
      const entry: CachedPhoto = {
        url: thumb,
        sourceUrl: info.descriptionurl || null,
        attribution: (info.extmetadata?.Artist?.value || p.title || 'Wikimedia Commons').replace(/<[^>]+>/g, '').slice(0, 80),
        license: info.extmetadata?.LicenseShortName?.value || 'CC via Wikimedia Commons',
        ts: Date.now(),
      };
      envCache[envId] = entry;
      writeJson(ENV_CACHE_PATH, envCache);
      return entry;
    }
    return {url: null, sourceUrl: null, attribution: 'Wikimedia Commons', license: 'CC', ts: Date.now()};
  } catch {
    return cached ?? {url: null, sourceUrl: null, attribution: 'Offline palette', license: 'CSS backdrop', ts: Date.now()};
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '4mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true, app: 'TEDDYBIAS🧸', creator: 'TEDDYBEAR🧸', timestamp: new Date().toISOString()});
  });

  const variantsCachePath = path.join(DATA_DIR, 'photo-variants-cache.json');
  const variantsCache = readJson<Record<string, CachedPhoto[]>>(variantsCachePath, {});

  async function fetchArtistPhotoVariants(wikiTitle: string, artistName: string): Promise<CachedPhoto[]> {
    const key = wikiTitle.trim();
    const existing = variantsCache[key];
    if (existing && existing.length > 1 && existing[0]?.ts && Date.now() - existing[0].ts < 1000 * 60 * 60 * 24 * 14) {
      return existing;
    }

    const base = await fetchWikipediaArtistPhoto(key);
    const list: CachedPhoto[] = base.url ? [base] : [];

    try {
      let endpoint = '';
      if (key.startsWith('commons:Category:')) {
        const catTitle = key.slice('commons:'.length);
        endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(catTitle)}&gcmtype=file&gcmlimit=24&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=640&format=json`;
      } else {
        const searchTerm = (artistName || key.replace(/^commons:File:/i, '').replace(/_/g, ' ')).trim();
        endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchTerm)}&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=640&format=json`;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7500);
      const res = await fetch(endpoint, {headers: {'User-Agent': USER_AGENT, Accept: 'application/json'}, signal: controller.signal});
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                title?: string;
                imageinfo?: Array<{
                  thumburl?: string;
                  url?: string;
                  mime?: string;
                  width?: number;
                  height?: number;
                  descriptionurl?: string;
                  extmetadata?: {LicenseShortName?: {value?: string}; Artist?: {value?: string}};
                }>;
              }
            >;
          };
        };
        const token = (artistName || key.replace(/^commons:(Category:|File:)/i, ''))
          .replace(/\(.*?\)/g, '')
          .trim()
          .split(/\s+/)[0]
          ?.toLowerCase() || '';

        const pages = Object.values(data.query?.pages || {});
        const seen = new Set(list.map((x) => x.url).filter(Boolean));
        const scored = pages
          .map((p) => {
            const info = p.imageinfo?.[0];
            if (!info) return null;
            if (info.mime && !info.mime.startsWith('image/jpeg') && !info.mime.startsWith('image/png')) return null;
            const lowTitle = (p.title || '').toLowerCase();
            if (
              lowTitle.includes('logo') ||
              lowTitle.includes('signature') ||
              lowTitle.includes('icon') ||
              lowTitle.includes('wordmark') ||
              lowTitle.includes('flag') ||
              lowTitle.includes('map')
            ) {
              return null;
            }
            const imgUrl = info.thumburl || info.url || null;
            if (!imgUrl || seen.has(imgUrl)) return null;
            const w = info.width || 0;
            const h = info.height || 0;
            if (w > 0 && w < 220) return null;
            const ratio = w && h ? h / w : 1;
            const nameBonus = token && lowTitle.includes(token) ? 18 : 0;
            const portraitBonus = ratio >= 0.75 && ratio <= 2.2 ? 10 : 2;
            return {p, info, imgUrl, score: nameBonus + portraitBonus};
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x))
          .sort((a, b) => b.score - a.score);

        for (const item of scored) {
          if (seen.has(item.imgUrl)) continue;
          seen.add(item.imgUrl);
          list.push({
            url: item.imgUrl,
            sourceUrl: item.info.descriptionurl || null,
            attribution: (item.info.extmetadata?.Artist?.value || item.p.title || 'Wikimedia Commons')
              .replace(/<[^>]+>/g, '')
              .slice(0, 80),
            license: item.info.extmetadata?.LicenseShortName?.value || 'CC via Wikimedia Commons',
            ts: Date.now(),
          });
          if (list.length >= 12) break;
        }
      }
    } catch {
      // keep base photo fallback
    }

    if (list.length > 0) {
      variantsCache[key] = list;
      writeJson(variantsCachePath, variantsCache);
    }
    return list;
  }

  app.get('/api/artist-photo', async (req, res) => {
    const wiki = String(req.query.wiki || '').trim();
    const variantRaw = Number(req.query.variant || 0);
    const variant = Number.isFinite(variantRaw) && variantRaw > 0 ? Math.floor(variantRaw) : 0;
    const name = String(req.query.name || '').trim();
    if (!wiki) return res.status(400).json({error: 'Missing wiki parameter'});

    if (variant > 0) {
      const variants = await fetchArtistPhotoVariants(wiki, name);
      if (variants.length > 0) {
        const picked = variants[variant % variants.length];
        return res.json(picked);
      }
    }

    const photo = await fetchWikipediaArtistPhoto(wiki);
    res.json(photo);
  });

  app.get('/api/environment-photo', async (req, res) => {
    const envId = String(req.query.envId || '').trim();
    if (!envId) return res.status(400).json({error: 'Missing envId parameter'});
    const photo = await fetchCommonsEnvPhoto(envId);
    res.json(photo);
  });

  app.post('/api/sync', (req, res) => {
    const state = req.body?.state as Record<string, unknown> | undefined;
    const account = state?.account as {id?: string; username?: string; displayName?: string; level?: number; avatarColor?: string; frameId?: string; bio?: string} | undefined;
    if (!state || !account?.id) {
      return res.status(400).json({error: 'Invalid sync payload'});
    }
    const safeId = String(account.id).slice(0, 80);
    // Avoid storing massive base64 photos in the shared server JSON db
    const sanitized = {...state};
    if (sanitized.preferences && typeof sanitized.preferences === 'object') {
      sanitized.preferences = {...(sanitized.preferences as Record<string, unknown>), bgPhotoDataUrl: null};
    }
    db.players[safeId] = sanitized;

    // Update community directory entry so friends can search real synced accounts
    const stats = (state.stats as {gemsEarned?: number; roundsWon?: number; bestTimeSeconds?: number | null}) || {};
    const prefs = (state.preferences as {country?: string}) || {};
    const cards = (Array.isArray(state.photocards) ? state.photocards : []) as Array<{rarity?: string; scoreValue?: number}>;
    const rarityRank: Record<string, number> = {Common: 1, Uncommon: 2, Rare: 3, Mythical: 4, Legendary: 5};
    let bestRarity: StoredFriendUser['bestCardRarity'] = 'Common';
    let photocardScore = 0;
    for (const c of cards) {
      photocardScore += Number(c.scoreValue || 0);
      if (c.rarity && (rarityRank[c.rarity] || 0) > (rarityRank[bestRarity] || 0)) {
        bestRarity = c.rarity as StoredFriendUser['bestCardRarity'];
      }
    }
    const bias = (state.bias as {artistId?: string | null; level?: number}) || {};
    const entry: StoredFriendUser = {
      id: safeId,
      username: String(account.username || 'listener').slice(0, 40),
      displayName: String(account.displayName || 'Listener').slice(0, 60),
      country: String(prefs.country || 'United States').slice(0, 50),
      level: Math.max(1, Math.floor(Number(account.level || 1))),
      biasLevel: Math.max(1, Math.floor(Number(bias.level || 1))),
      biasName: bias.artistId ? String(bias.artistId).replace(/-/g, ' ') : 'Exploring',
      bestCardRarity: bestRarity,
      gemsEarned: Number(stats.gemsEarned || 0),
      roundsWon: Number(stats.roundsWon || 0),
      bestTimeSeconds: typeof stats.bestTimeSeconds === 'number' ? stats.bestTimeSeconds : null,
      photocardScore,
      avatarColor: String(account.avatarColor || '#e11d48'),
      frameId: String(account.frameId || 'frame-classic'),
      bio: String(account.bio || '').slice(0, 140),
      online: true,
    };
    db.community = [entry, ...db.community.filter((u) => u.id !== safeId)].slice(0, 200);
    writeJson(DB_PATH, db);
    res.json({ok: true, syncedAt: new Date().toISOString()});
  });

  app.get('/api/players/search', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const excludeId = String(req.query.excludeId || '');
    const results = db.community
      .filter((u) => u.id !== excludeId)
      .filter((u) => !q || u.username.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q) || u.country.toLowerCase().includes(q) || u.biasName.toLowerCase().includes(q))
      .slice(0, 30);
    res.json({players: results});
  });

  app.get('/api/friends/requests', (req, res) => {
    const userId = String(req.query.userId || '');
    const incoming = db.friendRequests.filter((r) => r.toId === userId && r.status === 'pending');
    const outgoing = db.friendRequests.filter((r) => r.fromId === userId && r.status === 'pending');
    res.json({incoming, outgoing});
  });

  app.post('/api/friends/request', (req, res) => {
    const {fromId, fromUsername, fromDisplayName, toId, toUsername, toDisplayName} = req.body || {};
    if (!fromId || !toId || fromId === toId) {
      return res.status(400).json({error: 'Invalid friend request'});
    }
    const existing = db.friendRequests.find(
      (r) =>
        r.status === 'pending' &&
        ((r.fromId === fromId && r.toId === toId) || (r.fromId === toId && r.toId === fromId))
    );
    if (existing) {
      return res.json({request: existing, duplicate: true});
    }
    const request: StoredFriendRequest = {
      id: `freq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      fromId: String(fromId),
      fromUsername: String(fromUsername || 'user'),
      fromDisplayName: String(fromDisplayName || 'Listener'),
      toId: String(toId),
      toUsername: String(toUsername || 'user'),
      toDisplayName: String(toDisplayName || 'Listener'),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.friendRequests.unshift(request);
    writeJson(DB_PATH, db);
    res.json({request});
  });

  app.post('/api/friends/respond', (req, res) => {
    const {requestId, action} = req.body || {};
    const target = db.friendRequests.find((r) => r.id === requestId);
    if (!target) return res.status(404).json({error: 'Request not found'});
    if (action !== 'accept' && action !== 'decline' && action !== 'cancel') {
      return res.status(400).json({error: 'Invalid action'});
    }
    if (action === 'cancel') {
      db.friendRequests = db.friendRequests.filter((r) => r.id !== requestId);
    } else {
      target.status = action === 'accept' ? 'accepted' : 'declined';
    }
    writeJson(DB_PATH, db);
    res.json({ok: true, request: target});
  });

  app.get('/api/leaderboards', (_req, res) => {
    const buildLevelCounts = (levels: number[]) => {
      const map = new Map<number, number>();
      for (const lv of levels) {
        const clean = Math.max(1, Math.floor(lv || 1));
        map.set(clean, (map.get(clean) || 0) + 1);
      }
      const uniqueLevels = Array.from(map.keys()).sort((a, b) => b - a);
      return uniqueLevels.map((lvl) => ({
        level: lvl,
        count: map.get(lvl) || 0,
        reachedOrHigher: levels.filter((x) => Math.max(1, Math.floor(x || 1)) >= lvl).length,
      }));
    };

    const sortedByBiasLevel = [...db.community]
      .sort((a, b) => (b.biasLevel || 1) - (a.biasLevel || 1))
      .slice(0, 50);
    const sortedByAccountLevel = [...db.community]
      .sort((a, b) => (b.level || 1) - (a.level || 1))
      .slice(0, 50);
    const sortedByGems = [...db.community].sort((a, b) => b.gemsEarned - a.gemsEarned).slice(0, 25);
    const sortedByRounds = [...db.community].sort((a, b) => b.roundsWon - a.roundsWon).slice(0, 25);
    const sortedByCards = [...db.community].sort((a, b) => (b.photocardScore || 0) - (a.photocardScore || 0)).slice(0, 25);
    const sortedByTime = [...db.community]
      .filter((u) => typeof u.bestTimeSeconds === 'number' && (u.bestTimeSeconds || 0) > 0)
      .sort((a, b) => (a.bestTimeSeconds || 999) - (b.bestTimeSeconds || 999))
      .slice(0, 25);

    res.json({
      biasLevel: sortedByBiasLevel,
      accountLevel: sortedByAccountLevel,
      gems: sortedByGems,
      rounds: sortedByRounds,
      photocards: sortedByCards,
      speed: sortedByTime,
      biasLevelCounts: buildLevelCounts(db.community.map((u) => u.biasLevel || 1)),
      accountLevelCounts: buildLevelCounts(db.community.map((u) => u.level || 1)),
      totalPlayers: db.community.length,
    });
  });

  app.get('/api/reviews', (_req, res) => {
    res.json({reviews: db.reviews.slice(0, 40)});
  });

  app.post('/api/reviews/respond', async (req, res) => {
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
    const text = String(req.body?.text || '').trim().slice(0, 800);
    const authorName = String(req.body?.authorName || 'Listener').slice(0, 60);
    const authorUsername = String(req.body?.authorUsername || 'listener').slice(0, 40);
    if (!text) return res.status(400).json({error: 'Please write a short review before submitting.'});

    // Always run deterministic fact-checking baseline
    let responseObj = factCheckReview(text, rating);

    // Upgrade reply prose with Gemini if API key is configured
    if (ai) {
      try {
        const prompt = `You are the TEDDYBIAS🧸 (made by TEDDYBEAR🧸) music gaming website's honest Review & Support desk.
Verified facts about TEDDYBIAS🧸 (ground truth):
- Virtual photocards NEVER cost real money; they use only free Musical Gems earned in-game.
- Includes 100+ global artists across all genres/eras/countries including ILLIT and CORTIS, and intentionally does NOT include BTS.
- All artists have equal random odds (not mainly about ILLIT or CORTIS).
- Full offline AND online gameplay works (saved locally and synced on reconnect).
- Light, Dark, and Pastel modes, custom colors/gradients/multicolor, and user photo uploads work.
- Seasonal animations adapt to the user's country hemisphere (spring, summer, autumn, winter).
- Find the Objects picks 3 random objects appearing 9 times each (27 total) and awards 5 gems (10 gems during Friday Gala).
- Friends are NEVER added automatically — only after accepting a request. Blocking, declining, privacy settings, and friend competitions all exist.
- Accounts support Google & Apple sign-in options, logout, account switching, and account deletion.
- Every Friday hosts a special Friday Gala event (double gems, boosted Mythical/Legendary odds, exclusive frame, mystery vinyl drop).
- Available instant client fix IDs: "refresh_photos", "force_resync", "enable_smooth_mode", "mute_audio", "reset_theme_contrast" (or null if no fix needed).

User rating: ${rating}/5
User review text: """${text}"""

Instructions:
1. If the user says anything good/praise, thank them warmly for those good sides.
2. If the user reports something bad that could be TRUE (like slow loading, missing photo, lag, confusing contrast, audio annoyance, sync glitch, timer issue), sincerely apologize for that issue AND pick the best matching fixActionId to fix it immediately.
3. If the user makes a FALSE claim contradicting the verified facts above (a lie/inaccurate statement), politely and professionally tell them it is not true/accurate and state the real fact.
4. Keep replyText concise (2-4 clear sentences), human, respectful, and helpful.`;

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: prompt,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                verdict: {type: 'string', enum: ['praise', 'verified_issue', 'false_claim', 'mixed']},
                apologyMade: {type: 'boolean'},
                thanksGiven: {type: 'boolean'},
                refutedClaim: {type: 'boolean'},
                replyText: {type: 'string'},
                fixActionId: {type: 'string'},
                fixAppliedLabel: {type: 'string'},
              },
              required: ['verdict', 'apologyMade', 'thanksGiven', 'refutedClaim', 'replyText'],
            },
          },
        });
        const parsed = JSON.parse((interaction.output_text || '').trim()) as Partial<StoredReview['response']>;
        const validFixIds = ['refresh_photos', 'force_resync', 'enable_smooth_mode', 'mute_audio', 'reset_theme_contrast'];
        const fixId = parsed.fixActionId && validFixIds.includes(parsed.fixActionId) ? parsed.fixActionId : responseObj.fixActionId;
        if (parsed.replyText) {
          responseObj = {
            verdict: parsed.verdict || responseObj.verdict,
            apologyMade: Boolean(parsed.apologyMade),
            thanksGiven: Boolean(parsed.thanksGiven),
            refutedClaim: Boolean(parsed.refutedClaim),
            replyText: parsed.replyText,
            fixActionId: fixId,
            fixAppliedLabel: parsed.fixAppliedLabel || responseObj.fixAppliedLabel,
            source: 'ai',
          };
        }
      } catch {
        // Gracefully keep our deterministic fact-check response
      }
    }

    const entry: StoredReview = {
      id: `rev_${Date.now().toString(36)}`,
      authorName,
      authorUsername,
      rating,
      text,
      createdAt: new Date().toISOString(),
      response: responseObj,
    };
    db.reviews.unshift(entry);
    db.reviews = db.reviews.slice(0, 60);
    writeJson(DB_PATH, db);
    res.json({review: entry});
  });

  // Mount Vite middleware in dev or serve dist in prod
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`TEDDYBIAS🧸 (by TEDDYBEAR🧸) server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TEDDYBIAS🧸 server:', err);
  process.exit(1);
});

import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ENVIRONMENTS, FIND_OBJECTS_REWARD, FRIDAY_FIND_OBJECTS_REWARD} from '../data/config';
import {sfx} from '../utils/audio';
import {HIDDEN_OBJECT_POOL, HiddenObjectDef, HiddenObjectIcon} from './Doodles';
import {Clock, Flame, HelpCircle, Play, RotateCcw, Trophy} from 'lucide-react';

interface SpawnedItem {
  id: string;
  objectId: string;
  x: number; // %
  y: number; // %
  rotation: number;
  scale: number;
  found: boolean;
  isDecoy?: boolean;
}

type Difficulty = 'relaxed' | 'standard' | 'speed';
const DURATION_BY_DIFF: Record<Difficulty, number> = {
  relaxed: 120,
  standard: 95,
  speed: 70,
};

interface FindObjectsGameProps {
  isFridayGala: boolean;
  soundEnabled: boolean;
  onRoundComplete: (secondsTaken: number, itemsFound: number, rewardGems: number) => void;
}

function buildRound() {
  const shuffledPool = [...HIDDEN_OBJECT_POOL].sort(() => Math.random() - 0.5);
  const targets = shuffledPool.slice(0, 3);
  const decoyPool = shuffledPool.slice(3, 9);
  const env = ENVIRONMENTS[Math.floor(Math.random() * ENVIRONMENTS.length)];

  const spots: {x: number; y: number}[] = [];
  const tryPlace = (): {x: number; y: number} => {
    for (let attempt = 0; attempt < 90; attempt++) {
      const x = 6 + Math.random() * 88;
      const y = 8 + Math.random() * 84;
      const tooClose = spots.some((p) => Math.hypot(p.x - x, p.y - y) < 8.6);
      if (!tooClose) {
        spots.push({x, y});
        return {x, y};
      }
    }
    const fallback = {x: 6 + Math.random() * 88, y: 8 + Math.random() * 84};
    spots.push(fallback);
    return fallback;
  };

  const items: SpawnedItem[] = [];
  // EXACTLY 9 occurrences of each of the 3 selected objects = 27 target items
  for (const t of targets) {
    for (let i = 0; i < 9; i++) {
      const pos = tryPlace();
      items.push({
        id: `${t.id}_${i}`,
        objectId: t.id,
        x: pos.x,
        y: pos.y,
        rotation: Math.round((Math.random() - 0.5) * 44),
        scale: 0.88 + Math.random() * 0.28,
        found: false,
      });
    }
  }

  // Light scenic decoys
  for (let i = 0; i < 6; i++) {
    const d = decoyPool[i % decoyPool.length];
    const pos = tryPlace();
    items.push({
      id: `decoy_${i}`,
      objectId: d.id,
      x: pos.x,
      y: pos.y,
      rotation: Math.round((Math.random() - 0.5) * 60),
      scale: 0.78 + Math.random() * 0.2,
      found: false,
      isDecoy: true,
    });
  }

  return {targets, items, env};
}

export const FindObjectsGame: React.FC<FindObjectsGameProps> = ({
  isFridayGala,
  soundEnabled,
  onRoundComplete,
}) => {
  const [phase, setPhase] = useState<'title' | 'playing' | 'won' | 'lost'>('title');
  const [difficulty, setDifficulty] = useState<Difficulty>('standard');
  const [targets, setTargets] = useState<HiddenObjectDef[]>([]);
  const [items, setItems] = useState<SpawnedItem[]>([]);
  const [sceneName, setSceneName] = useState('Cozy Bedroom Desk');
  const [palette, setPalette] = useState<[string, string, string]>(['#fde68a', '#fca5a5', '#fef3c7']);
  const [timeLeft, setTimeLeft] = useState(95);
  const [hintItemId, setHintItemId] = useState<string | null>(null);
  const [hintsLeft, setHintsLeft] = useState(2);
  const [missFlash, setMissFlash] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lastBonusGems, setLastBonusGems] = useState(0);
  const lastHitRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const rewardGems = isFridayGala ? FRIDAY_FIND_OBJECTS_REWARD : FIND_OBJECTS_REWARD;

  const startRound = () => {
    const round = buildRound();
    setTargets(round.targets);
    setItems(round.items);
    setSceneName(round.env.name);
    setPalette(round.env.palette);
    const dur = DURATION_BY_DIFF[difficulty];
    setTimeLeft(dur);
    setHintsLeft(2);
    setHintItemId(null);
    setElapsed(0);
    setCombo(0);
    setMaxCombo(0);
    setLastBonusGems(0);
    lastHitRef.current = 0;
    startTimeRef.current = Date.now();
    setPhase('playing');
    sfx.click(soundEnabled);
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setPhase('lost');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const foundCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of targets) map[t.id] = 0;
    for (const it of items) {
      if (!it.isDecoy && it.found) map[it.objectId] = (map[it.objectId] || 0) + 1;
    }
    return map;
  }, [items, targets]);

  const totalFound = Object.values(foundCounts).reduce((a, b) => a + b, 0);

  const handleItemClick = (item: SpawnedItem) => {
    if (phase !== 'playing') return;
    if (item.isDecoy) {
      sfx.miss(soundEnabled);
      setCombo(0);
      setMissFlash(true);
      setTimeLeft((t) => Math.max(0, t - 2));
      window.setTimeout(() => setMissFlash(false), 260);
      return;
    }
    if (item.found) return;
    sfx.found(soundEnabled);
    if (hintItemId === item.id) setHintItemId(null);

    const now = Date.now();
    const nextCombo = now - lastHitRef.current <= 4200 ? combo + 1 : 1;
    lastHitRef.current = now;
    setCombo(nextCombo);
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    setMaxCombo(nextMaxCombo);

    const nextItems = items.map((it) => (it.id === item.id ? {...it, found: true} : it));
    setItems(nextItems);
    const newFound = nextItems.filter((it) => !it.isDecoy && it.found).length;
    if (newFound === 27) {
      const secs = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const bonusGems = Math.min(5, Math.floor(nextMaxCombo / 3));
      setLastBonusGems(bonusGems);
      setElapsed(secs);
      setPhase('won');
      sfx.roundWin(soundEnabled);
      onRoundComplete(secs, 27, rewardGems + bonusGems);
    }
  };

  const triggerHint = () => {
    if (hintsLeft <= 0 || phase !== 'playing') return;
    const remaining = items.find((i) => !i.isDecoy && !i.found);
    if (!remaining) return;
    setHintItemId(remaining.id);
    setHintsLeft((h) => h - 1);
    sfx.click(soundEnabled);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-accent">
            {isFridayGala ? 'Friday Gala Double Gems' : 'Offline & Online Mini-Game'}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">Find the Treasures</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Each round hides 3 sparkling treasures appearing 9 times each (27 treasures total). Find them all before the timer hits zero to earn{' '}
            <strong className="font-mono-num">{rewardGems} gems</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-[var(--bg-muted)] p-1">
          {(['relaxed', 'standard', 'speed'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              disabled={phase === 'playing'}
              onClick={() => setDifficulty(d)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                difficulty === d
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              } disabled:opacity-50`}
            >
              {d} ({DURATION_BY_DIFF[d]}s)
            </button>
          ))}
        </div>
      </div>

      {/* HUD */}
      {phase === 'playing' && (
        <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-4">
            {targets.map((t) => {
              const count = foundCounts[t.id] || 0;
              const done = count === 9;
              return (
                <div
                  key={t.id}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${
                    done
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-muted)]'
                  }`}
                >
                  <HiddenObjectIcon id={t.id} color={t.color} className="h-6 w-6 shrink-0" />
                  <div>
                    <p className="font-semibold leading-tight">{t.label}</p>
                    <p className="font-mono-num text-[11px] opacity-80">{count}/9</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-sm font-bold">{totalFound}/27</span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-black text-amber-600 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                {combo}× Combo!
              </span>
            )}
            <span
              className={`flex items-center gap-1 font-mono-num text-sm font-bold ${
                timeLeft <= 15 ? 'text-red-600 dark:text-red-400' : ''
              }`}
            >
              <Clock className="h-4 w-4" />
              {timeLeft}s
            </span>
            <button
              type="button"
              onClick={triggerHint}
              disabled={hintsLeft <= 0}
              className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)] disabled:opacity-45"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Hint ({hintsLeft})
            </button>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-sky-400 transition-all duration-200"
              style={{width: `${Math.round((totalFound / 27) * 100)}%`}}
            />
          </div>
        </div>
      )}

      {/* Playing Board */}
      <div
        className={`relative min-h-[460px] w-full overflow-hidden rounded-2xl border-2 transition-colors ${
          missFlash ? 'border-red-500' : 'border-[var(--border-hairline)]'
        }`}
        style={{
          background: `radial-gradient(circle at 20% 20%, ${palette[0]}88, transparent 55%), radial-gradient(circle at 80% 80%, ${palette[1]}77, transparent 55%), var(--bg-surface)`,
        }}
      >
        {/* Subtle desk/notebook grid texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        {phase === 'title' && (
          <div className="relative z-10 flex min-h-[460px] flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex items-center gap-3">
              <HiddenObjectIcon id="diamond" color="#38bdf8" className="h-12 w-12" />
              <HiddenObjectIcon id="crown" color="#f59e0b" className="h-12 w-12" />
              <HiddenObjectIcon id="chest" color="#b45309" className="h-12 w-12" />
            </div>
            <h2 className="text-2xl font-bold">Ready to spot all 27 hidden treasures?</h2>
            <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
              Tap every copy of the 3 sparkling treasures shown in the bar. Chain fast taps for up to <strong>+5 combo bonus gems</strong>! Avoid the 6 decoy trinkets (wrong taps cost 2 seconds).
            </p>
            <button
              type="button"
              onClick={startRound}
              className="btn-accent mt-6 flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-sm"
            >
              <Play className="h-4 w-4" />
              Start Treasure Hunt
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="relative h-[460px] w-full select-none sm:h-[520px]">
            <span className="pointer-events-none absolute bottom-2 right-3 text-xs font-medium opacity-55">
              Scene: {sceneName}
            </span>
            {items.map((item) => {
              if (item.found) return null;
              const def = HIDDEN_OBJECT_POOL.find((d) => d.id === item.objectId);
              if (!def) return null;
              const isHint = hintItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  aria-label={def.label}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1.5 transition-transform duration-150 hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    isHint ? 'ring-4 ring-amber-400 bg-amber-200/70' : ''
                  }`}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale})`,
                  }}
                >
                  <HiddenObjectIcon
                    id={def.id}
                    color={item.isDecoy ? '#64748b' : def.color}
                    className="h-9 w-9 drop-shadow-md sm:h-10 sm:w-10"
                  />
                </button>
              );
            })}
          </div>
        )}

        {phase === 'won' && (
          <div className="relative z-10 flex min-h-[460px] flex-col items-center justify-center p-8 text-center">
            <Trophy className="mb-3 h-12 w-12 text-amber-500" />
            <h2 className="text-3xl font-extrabold">All 27 treasures found!</h2>
            <p className="mt-2 font-mono-num text-sm text-[var(--text-secondary)]">
              Cleared in {elapsed}s · Earned +{rewardGems + lastBonusGems} Musical Gems
              {lastBonusGems > 0 ? ` (includes +${lastBonusGems} combo bonus!)` : ''}
              {isFridayGala ? ' · Friday Gala 2×!' : ''}
            </p>
            {maxCombo >= 2 && (
              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-black text-amber-600 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                Best Combo: {maxCombo}×
              </p>
            )}
            <button
              type="button"
              onClick={startRound}
              className="btn-accent mt-6 flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
        )}

        {phase === 'lost' && (
          <div className="relative z-10 flex min-h-[460px] flex-col items-center justify-center p-8 text-center">
            <Clock className="mb-3 h-12 w-12 text-rose-500" />
            <h2 className="text-3xl font-extrabold">Time&apos;s up!</h2>
            <p className="mt-2 font-mono-num text-sm text-[var(--text-secondary)]">
              You spotted {totalFound}/27 treasures. Give it another spin to grab {rewardGems} Musical Gems.
            </p>
            <button
              type="button"
              onClick={startRound}
              className="btn-accent mt-6 flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

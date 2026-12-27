import React, {useMemo, useState} from 'react';
import {TreasurePalette} from '../data/treasure';
import {sfx} from '../utils/audio';
import {todayKey} from '../utils/storage';
import {Crown, Diamond, Gift, Sparkles, X} from 'lucide-react';

interface SpinPrize {
  id: string;
  label: string;
  sub: string;
  gems: number;
  points: number;
  xp: number;
  color: string;
}

const PRIZES: SpinPrize[] = [
  {id: 'g10', label: '+10 Gems', sub: 'Sparkle Drop', gems: 10, points: 0, xp: 10, color: '#f59e0b'},
  {id: 'p20', label: '+20 Pts', sub: 'Bias Boost', gems: 0, points: 20, xp: 15, color: '#ec4899'},
  {id: 'g25', label: '+25 Gems', sub: 'Jewel Pouch', gems: 25, points: 5, xp: 15, color: '#0ea5e9'},
  {id: 'xp80', label: '+80 XP', sub: 'Stage Hype', gems: 5, points: 10, xp: 80, color: '#8b5cf6'},
  {id: 'g50', label: '+50 Gems', sub: 'Ruby Chest', gems: 50, points: 10, xp: 25, color: '#10b981'},
  {id: 'p45', label: '+45 Pts', sub: 'Royal Cheer', gems: 8, points: 45, xp: 25, color: '#f43f5e'},
  {id: 'dbl', label: 'DOUBLE!', sub: '+35 Gems +30 Pts', gems: 35, points: 30, xp: 40, color: '#d97706'},
  {id: 'jp', label: '+100 GEMS', sub: 'CROWN JACKPOT', gems: 100, points: 30, xp: 60, color: '#eab308'},
];

const EXTRA_SPIN_COST = 20;

export function getSpinStorageKey(accountId: string) {
  return `teddybias_daily_spin_v1_${accountId}`;
}

export function canClaimFreeDailySpin(accountId: string): boolean {
  try {
    return localStorage.getItem(getSpinStorageKey(accountId)) !== todayKey();
  } catch {
    return true;
  }
}

interface TreasureSpinModalProps {
  accountId: string;
  palette: TreasurePalette;
  isDark: boolean;
  gems: number;
  soundEnabled: boolean;
  onClose: () => void;
  onAward: (gemsDelta: number, points: number, xp: number, reason: string) => void;
}

export const TreasureSpinModal: React.FC<TreasureSpinModalProps> = ({
  accountId,
  palette,
  isDark,
  gems,
  soundEnabled,
  onClose,
  onAward,
}) => {
  const accentText = isDark ? palette.textAccentDark : palette.textAccentLight;
  const [freeAvailable, setFreeAvailable] = useState(() => canClaimFreeDailySpin(accountId));
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastPrize, setLastPrize] = useState<SpinPrize | null>(null);
  const [error, setError] = useState<string | null>(null);

  const conicStops = useMemo(() => {
    const step = 360 / PRIZES.length;
    return PRIZES.map((p, i) => `${p.color} ${i * step}deg ${(i + 1) * step}deg`).join(', ');
  }, []);

  const spin = (useFree: boolean) => {
    if (spinning) return;
    if (!useFree && gems < EXTRA_SPIN_COST) {
      setError(`Need ${EXTRA_SPIN_COST} Musical Gems for a bonus spin — play Find Treasures or Trivia!`);
      return;
    }
    setError(null);
    setLastPrize(null);
    setSpinning(true);
    sfx.click(soundEnabled);

    // Weighted random so jackpot feels special
    const weights = [20, 18, 16, 15, 10, 10, 7, 4];
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let winIdx = 0;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        winIdx = i;
        break;
      }
    }

    const sliceAngle = 360 / PRIZES.length;
    const centerAngle = winIdx * sliceAngle + sliceAngle / 2;
    const targetMod = (360 - centerAngle) % 360;
    const extraTurns = 360 * (5 + Math.floor(Math.random() * 2));
    const currentMod = rotation % 360;
    const delta = extraTurns + ((targetMod - currentMod + 360) % 360);

    setRotation((prev) => prev + delta);

    if (useFree) {
      try {
        localStorage.setItem(getSpinStorageKey(accountId), todayKey());
      } catch {
        // ignore storage errors
      }
      setFreeAvailable(false);
    }

    window.setTimeout(() => {
      const prize = PRIZES[winIdx];
      setSpinning(false);
      setLastPrize(prize);
      if (prize.id === 'jp' || prize.gems >= 50) {
        sfx.roundWin(soundEnabled);
      } else {
        sfx.gem(soundEnabled);
      }
      const gemNet = useFree ? prize.gems : prize.gems - EXTRA_SPIN_COST;
      onAward(gemNet, prize.points, prize.xp, `Treasure Wheel: ${prize.label}`);
    }, 3400);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[2rem] border-[3px] bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
        style={{borderColor: palette.border, boxShadow: `0 0 40px ${palette.glow}`}}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border p-2 hover:bg-black/5 dark:hover:bg-white/10"
          style={{borderColor: `${palette.border}66`}}
          aria-label="Close wheel"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className="mx-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest"
          style={{borderColor: palette.border, color: accentText, backgroundColor: `${palette.border}1f`}}
        >
          <Gift className="h-3.5 w-3.5" />
          Daily Treasure Wheel
        </div>
        <h2 className="mt-2 font-display text-2xl font-black" style={{color: accentText}}>
          Spin for Free Jewels!
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          1 free spin every day · Balance: <strong className="font-mono-num">{gems} gems</strong>
        </p>

        {/* Wheel */}
        <div className="relative mx-auto mt-6 flex h-72 w-72 items-center justify-center">
          {/* Pointer */}
          <div
            className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-md"
            aria-hidden="true"
          >
            <div
              className="h-0 w-0 border-x-[12px] border-t-[22px] border-x-transparent"
              style={{borderTopColor: palette.border}}
            />
          </div>

          {/* Outer jeweled ring */}
          <div
            className="flex h-full w-full items-center justify-center rounded-full p-2.5 shadow-xl"
            style={{background: palette.ringConic, boxShadow: `0 0 28px ${palette.glow}`}}
          >
            <div
              className="relative h-full w-full overflow-hidden rounded-full border-4 border-white/80"
              style={{
                background: `conic-gradient(${conicStops})`,
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 3.3s cubic-bezier(0.14, 0.85, 0.16, 1)' : 'none',
              }}
            >
              {PRIZES.map((p, i) => {
                const sliceAngle = 360 / PRIZES.length;
                const deg = i * sliceAngle + sliceAngle / 2;
                return (
                  <div
                    key={p.id}
                    className="pointer-events-none absolute left-1/2 top-1/2 flex h-[48%] w-16 -translate-x-1/2 origin-bottom flex-col items-center justify-start pt-3 text-center"
                    style={{transform: `translate(-50%, -100%) rotate(${deg}deg)`}}
                  >
                    <span className="text-[10px] font-black leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                      {p.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Crown Cap */}
          <div
            className="absolute z-10 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-white shadow-lg"
            style={{background: palette.orbBg}}
          >
            <Crown className="h-6 w-6 text-white drop-shadow" />
          </div>
        </div>

        {/* Result Banner */}
        {lastPrize && (
          <div
            className="mt-4 rounded-2xl border-2 p-3"
            style={{borderColor: palette.border, backgroundColor: `${palette.border}1f`}}
          >
            <p className="flex items-center justify-center gap-1.5 text-sm font-black" style={{color: accentText}}>
              <Sparkles className="h-4 w-4" />
              You won {lastPrize.label}!
            </p>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              {lastPrize.sub} · +{lastPrize.xp} Bias XP
            </p>
          </div>
        )}

        {error && <p className="mt-3 text-xs font-bold text-rose-600 dark:text-rose-400">{error}</p>}

        {/* Actions */}
        <div className="mt-5 space-y-2">
          {freeAvailable ? (
            <button
              type="button"
              disabled={spinning}
              onClick={() => spin(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 py-3 text-sm font-black shadow-md transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
            >
              <Sparkles className="h-4 w-4" />
              {spinning ? 'Spinning...' : 'Spin FREE Daily Wheel!'}
            </button>
          ) : (
            <button
              type="button"
              disabled={spinning || gems < EXTRA_SPIN_COST}
              onClick={() => spin(false)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 py-3 text-sm font-black shadow-md transition-transform hover:-translate-y-0.5 disabled:opacity-50"
              style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
            >
              <Diamond className="h-4 w-4" />
              {spinning ? 'Spinning...' : `Bonus Spin (${EXTRA_SPIN_COST} Gems)`}
            </button>
          )}
          <p className="text-[10px] font-bold opacity-75" style={{color: accentText}}>
            Free in-game Musical Gems only · Made by TEDDYBEAR🧸
          </p>
        </div>
      </div>
    </div>
  );
};

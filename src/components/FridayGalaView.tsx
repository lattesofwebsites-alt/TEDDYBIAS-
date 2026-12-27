import React from 'react';
import {getNextFridayCountdown, isRealFriday} from '../data/config';
import {NavTab, PlayerState} from '../types';
import {todayKey} from '../utils/storage';
import {Calendar, Disc3, Gift, Sparkles, Star} from 'lucide-react';

interface FridayGalaViewProps {
  state: PlayerState;
  isFridayGala: boolean;
  onTogglePreview: () => void;
  onClaimFridayDrop: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const FridayGalaView: React.FC<FridayGalaViewProps> = ({
  state,
  isFridayGala,
  onTogglePreview,
  onClaimFridayDrop,
  onNavigate,
}) => {
  const realFriday = isRealFriday();
  const countdown = getNextFridayCountdown();
  const alreadyClaimed = state.claimedFridayDate === todayKey();

  return (
    <div className="space-y-8">
      <section className="friday-banner relative overflow-hidden rounded-2xl p-6 shadow-lg sm:p-10">
        <div className="relative z-10 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="font-hand text-2xl text-amber-300">
              {isFridayGala ? 'It is Friday Gala Time!' : 'Every Single Friday'}
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Friday Night Vinyl Gala
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-amber-100/90">
              Every Friday, TEDDYBIAS🧸 turns up the confetti with special rewards: double Find the Treasures gems (10 per round), tripled Mythical &amp; Legendary photocard odds, a free mystery vinyl gift box, and the exclusive Friday Gala Star profile frame!
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold text-amber-200">
              {countdown.isNow ? (
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  Live all day today (Friday!)
                </span>
              ) : (
                <span className="flex items-center gap-1.5 font-mono-num">
                  <Calendar className="h-4 w-4" />
                  Next Friday in {countdown.days}d {countdown.hours}h {countdown.minutes}m
                </span>
              )}
              {!realFriday && (
                <button
                  type="button"
                  onClick={onTogglePreview}
                  className="rounded-lg border border-amber-300/60 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  {state.preferences.fridayEventPreview ? 'Exit Preview Mode' : 'Preview Friday Gala Now'}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center md:col-span-4">
            <div className="animate-vinyl flex h-36 w-36 items-center justify-center rounded-full border-4 border-amber-300/60 bg-stone-950 shadow-2xl">
              <Disc3 className="h-24 w-24 text-amber-400" />
            </div>
            <button
              type="button"
              disabled={!isFridayGala || alreadyClaimed}
              onClick={onClaimFridayDrop}
              className="mt-5 flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950 shadow hover:bg-amber-300 disabled:opacity-45"
            >
              <Gift className="h-4 w-4" />
              {alreadyClaimed
                ? 'Friday Drop Claimed!'
                : isFridayGala
                ? 'Claim Friday Gala Gift (+45 gems)'
                : 'Preview to Claim Early'}
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
          <div>
            <Star className="h-6 w-6 text-amber-500" />
            <h2 className="mt-3 text-lg font-bold">2× Gem Rounds</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Every completed Find the Objects round pays out 10 Musical Gems instead of 5 all Friday long.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('find-objects')}
            className="btn-accent mt-5 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Play Find the Objects
          </button>
        </div>

        <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
          <div>
            <Sparkles className="h-6 w-6 text-fuchsia-500" />
            <h2 className="mt-3 text-lg font-bold">3× Rare &amp; Legendary Odds</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Mythical jumps from 6% to 17% and Legendary climbs from 2% to 9% with Friday Gala holographic stamps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('photocards')}
            className="btn-accent mt-5 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Open Friday Photocards
          </button>
        </div>

        <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
          <div>
            <Gift className="h-6 w-6 text-rose-500" />
            <h2 className="mt-3 text-lg font-bold">Exclusive Friday Frame</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Claim your Friday Gala Gift to permanently unlock the golden Friday Gala Star profile frame and badge.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('music-room')}
            className="mt-5 rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold hover:bg-[var(--bg-muted)]"
          >
            Visit Music Room
          </button>
        </div>
      </section>
    </div>
  );
};

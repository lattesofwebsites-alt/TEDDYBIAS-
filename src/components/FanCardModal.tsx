import React, {useState} from 'react';
import {ARTIST_BY_ID} from '../data/artists';
import {TreasurePalette} from '../data/treasure';
import {PlayerState} from '../types';
import {ArtistPhotoView} from './ArtistPhotoView';
import {Check, Copy, Crown, Diamond, Download, Flame, Sparkles, X} from 'lucide-react';

interface FanCardModalProps {
  state: PlayerState;
  palette: TreasurePalette;
  isDark: boolean;
  photoRefreshTick: number;
  onClose: () => void;
}

export const FanCardModal: React.FC<FanCardModalProps> = ({
  state,
  palette,
  isDark,
  photoRefreshTick,
  onClose,
}) => {
  const accentText = isDark ? palette.textAccentDark : palette.textAccentLight;
  const selectedArtist = state.bias.artistId ? ARTIST_BY_ID[state.bias.artistId] : null;
  const isGroup =
    selectedArtist &&
    (selectedArtist.type === 'group' || selectedArtist.type === 'band' || selectedArtist.type === 'duo');
  const [copied, setCopied] = useState(false);

  const shareText = [
    `TEDDYBIAS🧸 Royal Collector Pass`,
    `Collector: ${state.account.displayName} (@${state.account.username})`,
    `${isGroup ? 'Group' : 'Bias/Solo'}: ${selectedArtist ? selectedArtist.name : 'Not chosen yet'} · Lv. ${state.bias.level}`,
    `Gems: ${state.gems} · Photocards: ${state.photocards.length} · Streak: ${state.bias.streakDays}d`,
    `Theme: ${palette.name}${palette.isOriginal ? ' (Original)' : ''} · Made by TEDDYBEAR🧸`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient matching treasure palette
    const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bg.addColorStop(0, isDark ? '#180f24' : '#fff8e6');
    bg.addColorStop(1, palette.border);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Inner glass card
    ctx.fillStyle = isDark ? 'rgba(20, 14, 30, 0.88)' : 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.roundRect(36, 36, canvas.width - 72, canvas.height - 72, 34);
    ctx.fill();

    // Border frame
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Title
    ctx.fillStyle = palette.border;
    ctx.font = '900 44px system-ui, -apple-system, sans-serif';
    ctx.fillText('TEDDYBIAS🧸', 76, 112);

    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = isDark ? '#e5e7eb' : '#4b5563';
    ctx.fillText(`ROYAL COLLECTOR PASS · ${palette.name.toUpperCase()}${palette.isOriginal ? ' (ORIGINAL)' : ''}`, 76, 146);

    // Collector info
    ctx.fillStyle = isDark ? '#ffffff' : '#111827';
    ctx.font = '900 52px system-ui, -apple-system, sans-serif';
    ctx.fillText(state.account.displayName.slice(0, 22), 76, 232);

    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = isDark ? '#fde68a' : palette.textAccentLight;
    ctx.fillText(`@${state.account.username} · ${state.account.provider.toUpperCase()}`, 76, 270);

    // Bias & Level highlight
    ctx.fillStyle = palette.border;
    ctx.beginPath();
    ctx.roundRect(76, 306, 808, 92, 22);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(isGroup ? 'GROUP' : 'BIAS / SOLO', 106, 340);
    ctx.font = '900 36px system-ui, -apple-system, sans-serif';
    ctx.fillText(selectedArtist ? selectedArtist.name : 'Choose Your Bias/Solo!', 106, 380);

    ctx.font = '900 42px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Lv. ${state.bias.level}`, 854, 370);
    ctx.textAlign = 'left';

    // Stats row
    const stats = [
      {label: 'MUSICAL GEMS', val: String(state.gems)},
      {label: 'PHOTOCARDS', val: String(state.photocards.length)},
      {label: 'STREAK', val: `${state.bias.streakDays}d`},
      {label: 'ROUNDS WON', val: String(state.stats.roundsWon)},
    ];
    stats.forEach((s, idx) => {
      const x = 76 + idx * 206;
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';
      ctx.beginPath();
      ctx.roundRect(x, 422, 188, 72, 16);
      ctx.fill();
      ctx.fillStyle = isDark ? '#d1d5db' : '#6b7280';
      ctx.font = '800 13px system-ui, -apple-system, sans-serif';
      ctx.fillText(s.label, x + 16, 448);
      ctx.fillStyle = isDark ? '#ffffff' : '#111827';
      ctx.font = '900 28px system-ui, -apple-system, sans-serif';
      ctx.fillText(s.val, x + 16, 482);
    });

    // Credit footer
    ctx.fillStyle = isDark ? '#fde68a' : palette.textAccentLight;
    ctx.font = '800 16px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Made by TEDDYBEAR🧸', 884, 514);

    const link = document.createElement('a');
    link.download = `teddybias-pass-${state.account.username}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-[3px] bg-[var(--bg-surface)] p-6 shadow-2xl"
        style={{borderColor: palette.border, boxShadow: `0 0 40px ${palette.glow}`}}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border p-2 hover:bg-black/5 dark:hover:bg-white/10"
          style={{borderColor: `${palette.border}66`}}
          aria-label="Close collector pass"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="flex items-center gap-2 font-display text-2xl font-black" style={{color: accentText}}>
          <Crown className="h-6 w-6" />
          Royal Collector Pass
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Download your shareable TEDDYBIAS🧸 pass or copy your stats!
        </p>

        {/* Live Preview Card */}
        <div
          className="mt-4 overflow-hidden rounded-3xl border-[3px] p-5 shadow-xl"
          style={{
            borderColor: palette.border,
            background: isDark ? palette.bgDark : palette.bgLight,
            boxShadow: `0 0 28px ${palette.glow}`,
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest" style={{color: accentText}}>
                TEDDYBIAS🧸 · {palette.name}{palette.isOriginal ? ' (Original)' : ''}
              </p>
              <h3 className="mt-1 truncate font-display text-2xl font-black">
                {state.account.displayName}
              </h3>
              <p className="truncate text-xs font-bold opacity-80">
                @{state.account.username} · {state.account.provider.toUpperCase()}
              </p>

              <div
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {selectedArtist ? selectedArtist.name : 'No bias picked'} · Lv. {state.bias.level}
              </div>
            </div>

            {selectedArtist && (
              <div
                className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 shadow-md"
                style={{borderColor: palette.border}}
              >
                <ArtistPhotoView
                  artist={selectedArtist}
                  className="h-full w-full"
                  refreshTick={photoRefreshTick}
                  variant={Math.floor(state.bias.level / 10)}
                  photoUrlOverride={
                    state.bias.photoTier === Math.floor(state.bias.level / 10)
                      ? state.bias.savedPhotoUrl
                      : null
                  }
                />
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border bg-[var(--bg-surface)]/80 p-2" style={{borderColor: `${palette.border}80`}}>
              <Diamond className="mx-auto h-3.5 w-3.5" style={{fill: palette.gemFill, color: palette.gemStroke}} />
              <p className="font-mono-num text-sm font-black">{state.gems}</p>
              <p className="text-[9px] font-bold uppercase opacity-75">Gems</p>
            </div>
            <div className="rounded-xl border bg-[var(--bg-surface)]/80 p-2" style={{borderColor: `${palette.border}80`}}>
              <Flame className="mx-auto h-3.5 w-3.5 text-orange-500" />
              <p className="font-mono-num text-sm font-black">{state.bias.streakDays}d</p>
              <p className="text-[9px] font-bold uppercase opacity-75">Streak</p>
            </div>
            <div className="rounded-xl border bg-[var(--bg-surface)]/80 p-2" style={{borderColor: `${palette.border}80`}}>
              <Crown className="mx-auto h-3.5 w-3.5" style={{color: palette.border}} />
              <p className="font-mono-num text-sm font-black">{state.photocards.length}</p>
              <p className="text-[9px] font-bold uppercase opacity-75">Cards</p>
            </div>
          </div>

          <p className="mt-3 text-right text-[10px] font-black opacity-80" style={{color: accentText}}>
            Made by TEDDYBEAR🧸
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 py-2.5 text-sm font-black shadow-md transition-transform hover:-translate-y-0.5"
            style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
          >
            <Download className="h-4 w-4" />
            Download PNG Card
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 rounded-xl border-2 px-4 py-2.5 text-sm font-bold"
            style={{borderColor: palette.border, color: accentText}}
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Stats'}
          </button>
        </div>
      </div>
    </div>
  );
};

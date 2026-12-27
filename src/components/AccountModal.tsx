import React, {useRef, useState} from 'react';
import {PROFILE_FRAMES, getVibeDef} from '../data/config';
import {AccountProfile, PlayerState, VibeTheme} from '../types';
import {compressImageFile, listSavedAccounts} from '../utils/storage';
import {VibeEmblem, VibeGarland} from './ThemeDecorations';
import {Check, LogOut, Shield, Sparkles, Trash2, Upload, UserPlus, X} from 'lucide-react';

interface AccountModalProps {
  state: PlayerState;
  vibe?: VibeTheme;
  reducedMotion?: boolean;
  onClose: () => void;
  onUpdateAccount: (patch: Partial<AccountProfile>) => void;
  onCreateOrSignIn: (
    provider: 'google' | 'apple' | 'facebook' | 'email' | 'tiktok' | 'local',
    username: string,
    displayName: string,
    email?: string
  ) => void;
  onSwitchAccount: (accountId: string) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  state,
  vibe,
  reducedMotion = false,
  onClose,
  onUpdateAccount,
  onCreateOrSignIn,
  onSwitchAccount,
  onLogout,
  onDeleteAccount,
}) => {
  const {account} = state;
  const activeVibe = vibe || state.preferences.vibeTheme || 'classic-lounge';
  const vibeDef = getVibeDef(activeVibe);
  const savedAccounts = listSavedAccounts();
  const [username, setUsername] = useState(account.username);
  const [displayName, setDisplayName] = useState(account.displayName);
  const [bio, setBio] = useState(account.bio);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newProvider, setNewProvider] = useState<'google' | 'apple' | 'facebook' | 'email' | 'tiktok' | 'local'>('google');
  const [newUser, setNewUser] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 360, 0.8);
      onUpdateAccount({avatarUrl: dataUrl});
      setNotice('Profile photo updated.');
    } catch {
      setNotice('Could not read that photo.');
    }
  };

  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const MAX_DISPLAY_CHANGES_PER_WEEK = 2;
  const nowMs = Date.now();
  const recentNameChanges = (account.displayNameChanges || [])
    .filter((iso) => {
      const ts = Date.parse(iso);
      return Number.isFinite(ts) && nowMs - ts < WEEK_MS;
    })
    .sort((a, b) => Date.parse(a) - Date.parse(b));
  const displayChangesLeft = Math.max(0, MAX_DISPLAY_CHANGES_PER_WEEK - recentNameChanges.length);
  const nextUnlockMs =
    displayChangesLeft === 0 && recentNameChanges[0]
      ? Date.parse(recentNameChanges[0]) + WEEK_MS - nowMs
      : 0;
  const nextUnlockLabel = (() => {
    if (nextUnlockMs <= 0) return 'soon';
    const days = Math.floor(nextUnlockMs / (24 * 60 * 60 * 1000));
    if (days >= 1) return `${days} day${days === 1 ? '' : 's'}`;
    const hours = Math.max(1, Math.ceil(nextUnlockMs / (60 * 60 * 1000)));
    return `${hours} hour${hours === 1 ? '' : 's'}`;
  })();

  const handleSaveProfile = () => {
    const cleanUsername = username.replace(/[^a-zA-Z0-9_.-]/g, '').toLowerCase().slice(0, 24) || account.username;
    const nextDisplay = displayName.trim().slice(0, 40) || account.displayName;
    const changingDisplay = nextDisplay !== account.displayName;

    if (changingDisplay && displayChangesLeft <= 0) {
      setDisplayName(account.displayName);
      setNotice(`You already changed your display name 2 times this week. Next change unlocks in ${nextUnlockLabel}.`);
      return;
    }

    const updatedHistory = changingDisplay
      ? [...recentNameChanges, new Date().toISOString()]
      : recentNameChanges;

    onUpdateAccount({
      username: cleanUsername,
      displayName: nextDisplay,
      bio: bio.trim().slice(0, 140),
      displayNameChanges: updatedHistory,
    });

    if (changingDisplay) {
      const leftAfter = Math.max(0, MAX_DISPLAY_CHANGES_PER_WEEK - updatedHistory.length);
      setNotice(`Profile saved! ${leftAfter} display name change${leftAfter === 1 ? '' : 's'} left this week.`);
    } else {
      setNotice('Profile saved!');
    }
  };

  const handleProviderClick = (provider: 'google' | 'apple' | 'facebook' | 'email' | 'tiktok') => {
    setNewProvider(provider);
    setShowNewForm(true);
    setNewEmail('');
    const labels = {
      google: 'Google / Gmail',
      apple: 'Apple ID / iCloud',
      facebook: 'Facebook',
      email: 'Email',
      tiktok: 'TikTok',
    };
    setNotice(
      provider === 'tiktok'
        ? 'Enter your TikTok @handle to create this TEDDYBIAS🧸 profile.'
        : `Choose your ${labels[provider]} email to create this TEDDYBIAS🧸 profile.`
    );
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContact = newEmail.trim();
    if (newProvider === 'tiktok') {
      const handle = cleanContact.replace(/^@+/, '');
      if (handle.length < 2) {
        setNotice('Please enter your TikTok @handle (for example, @yourname).');
        return;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanContact.toLowerCase())) {
      setNotice('Please enter a valid email address (for example, name@gmail.com).');
      return;
    }
    const u = newUser.replace(/[^a-zA-Z0-9_.-]/g, '').toLowerCase().slice(0, 24);
    if (!u) {
      setNotice('Please choose a unique username.');
      return;
    }
    const stored = newProvider === 'tiktok' ? `@${cleanContact.replace(/^@+/, '')}` : cleanContact.toLowerCase();
    onCreateOrSignIn(newProvider, u, newName.trim() || u, stored);
    setShowNewForm(false);
    setNewUser('');
    setNewName('');
    setNewEmail('');
    setNotice('Account switched & ready!');
  };

  const xpNext = account.level * 120;
  const xpPct = Math.min(100, Math.round((account.xp / xpNext) * 100));

  const cardBg =
    state.preferences.themeMode === 'dark'
      ? vibeDef.canvasDark
      : state.preferences.themeMode === 'pastel'
      ? vibeDef.canvasPastel
      : vibeDef.canvasLight;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/60 p-4 backdrop-blur-md vibe-${activeVibe}`}>
      {/* Ambient vibe glow orbs */}
      <div
        className={`pointer-events-none absolute -left-20 top-12 h-72 w-72 rounded-full blur-3xl ${reducedMotion ? '' : 'animate-aurora'}`}
        style={{backgroundColor: vibeDef.secondary, opacity: 0.42}}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -right-20 bottom-12 h-80 w-80 rounded-full blur-3xl ${reducedMotion ? '' : 'animate-aurora'}`}
        style={{backgroundColor: vibeDef.tertiary, opacity: 0.36, animationDelay: '-3.5s'}}
        aria-hidden="true"
      />

      <div
        className="surface-card vibe-halo-card staff-lines relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 p-6 shadow-2xl"
        style={{
          borderColor: vibeDef.accent,
          backgroundImage: `linear-gradient(155deg, ${cardBg}, var(--bg-surface))`,
        }}
      >
        {/* Washi tape corners */}
        <div className="washi-tape pointer-events-none absolute -left-4 top-5 z-20 -rotate-12" aria-hidden="true" />
        <div className="washi-tape pointer-events-none absolute -right-4 top-5 z-20 rotate-12" aria-hidden="true" />

        {/* Draped Vibe Garland */}
        <div className="relative z-10 -mx-2 -mt-2">
          <VibeGarland vibe={activeVibe} reducedMotion={reducedMotion} />
        </div>

        {/* Profile Header with Spinning Vinyl behind Avatar */}
        <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div className="flex items-center gap-5">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              {/* Spinning mini vinyl peek */}
              <div
                className={`absolute -right-4 top-1/2 h-16 w-16 -translate-y-1/2 rounded-full opacity-90 shadow-md ${
                  reducedMotion ? '' : 'animate-vinyl'
                }`}
                style={{
                  background: `radial-gradient(circle at center, #fff 0 12%, ${vibeDef.accent} 13% 32%, #18181b 33% 100%)`,
                }}
                aria-hidden="true"
              />
              <div className={`relative z-10 h-16 w-16 overflow-hidden rounded-full bg-[var(--bg-surface)] shadow-md ${account.frameId}`}>
                {account.avatarUrl ? (
                  <img src={account.avatarUrl} alt={account.displayName} className="h-full w-full object-cover" />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-white"
                    style={{backgroundColor: account.avatarColor}}
                  >
                    {account.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-hand text-lg text-accent">{vibeDef.name} Collector Card</span>
                <VibeEmblem vibe={activeVibe} size={20} className={reducedMotion ? '' : 'animate-sway'} />
              </div>
              <h2 className="text-2xl font-extrabold leading-tight">{account.displayName}</h2>
              <p className="text-xs text-[var(--text-muted)]">
                @{account.username} · Level {account.level} · {account.provider.toUpperCase()} account
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-2.5 w-40 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                  <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{width: `${xpPct}%`}} />
                </div>
                <span className="font-mono-num text-[10px] font-semibold text-[var(--text-muted)]">{xpPct}% XP</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 p-2 hover:bg-[var(--bg-muted)]"
            aria-label="Close account modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {notice && (
          <div className="relative z-10 mt-3 flex items-center gap-2 rounded-xl border border-accent bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent" />
            {notice}
          </div>
        )}

        {/* Google / Apple / Facebook / Email / TikTok Sign In */}
        <div className="relative z-10 mt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            Create or sign in with provider
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <button
              type="button"
              onClick={() => handleProviderClick('google')}
              className="polaroid flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] px-2.5 py-2.5 text-xs font-bold transition-transform hover:-translate-y-0.5"
            >
              <span className="font-display text-sm font-extrabold text-[#2563eb]">G</span>
              Google
            </button>
            <button
              type="button"
              onClick={() => handleProviderClick('apple')}
              className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-stone-800 bg-[#1c1917] px-2.5 py-2.5 text-xs font-bold text-white shadow-md transition-transform hover:-translate-y-0.5"
            >
              <span className="text-sm leading-none"></span>
              Apple
            </button>
            <button
              type="button"
              onClick={() => handleProviderClick('facebook')}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1877f2] px-2.5 py-2.5 text-xs font-bold text-white shadow-md transition-transform hover:-translate-y-0.5"
            >
              <span className="font-display text-sm font-black">f</span>
              Facebook
            </button>
            <button
              type="button"
              onClick={() => handleProviderClick('email')}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-2.5 py-2.5 text-xs font-bold text-white shadow-md transition-transform hover:-translate-y-0.5"
            >
              @ Email
            </button>
            <button
              type="button"
              onClick={() => handleProviderClick('tiktok')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-pink-500 bg-black px-2.5 py-2.5 text-xs font-bold text-cyan-300 shadow-md transition-transform hover:-translate-y-0.5"
            >
              ♪ TikTok
            </button>
          </div>
        </div>

        {showNewForm && (
          <form
            onSubmit={handleCreateAccount}
            className="relative z-10 mt-4 space-y-3 overflow-hidden rounded-2xl border-2 border-accent bg-[var(--bg-surface)]/90 p-4 shadow-md"
          >
            <div className="flex items-center gap-2">
              <VibeEmblem vibe={activeVibe} size={22} />
              <p className="text-sm font-extrabold">
                New {newProvider.charAt(0).toUpperCase() + newProvider.slice(1)} TEDDYBIAS🧸 Profile
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Unique username (e.g. katseye_fan)"
                value={newUser}
                onChange={(e) => setNewUser(e.target.value)}
                className="surface-muted rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Display name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="surface-muted rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              {newProvider === 'tiktok' ? (
                <input
                  type="text"
                  required
                  placeholder="Required: TikTok @handle (e.g. @yourname)"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="surface-muted w-full rounded-xl px-3 py-2 text-sm"
                />
              ) : (
                <>
                  <input
                    type="email"
                    required
                    placeholder={
                      newProvider === 'google'
                        ? 'Required: Gmail / Google email (e.g. you@gmail.com)'
                        : newProvider === 'apple'
                        ? 'Required: Apple ID / iCloud email (e.g. you@icloud.com)'
                        : `Required: ${newProvider.charAt(0).toUpperCase() + newProvider.slice(1)} email address`
                    }
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="surface-muted w-full rounded-xl px-3 py-2 text-sm"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(newProvider === 'google'
                      ? ['@gmail.com', '@googlemail.com']
                      : newProvider === 'apple'
                      ? ['@icloud.com', '@me.com']
                      : ['@gmail.com', '@icloud.com', '@yahoo.com', '@outlook.com']
                    ).map((domain) => (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => {
                          const localPart = newEmail.trim().split('@')[0].replace(/\s+/g, '') || 'name';
                          setNewEmail(`${localPart}${domain}`);
                        }}
                        className="rounded-lg border border-[var(--border-hairline)] px-2 py-0.5 text-[10px] font-bold hover:bg-[var(--bg-muted)]"
                      >
                        {domain}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-accent flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-sm">
                <UserPlus className="h-3.5 w-3.5" />
                Save &amp; Switch
              </button>
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="rounded-xl border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Edit profile */}
        <div className="relative z-10 mt-6 space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Edit Profile</h3>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-muted)]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-xs">
              <span className="mb-1 block font-medium text-[var(--text-muted)]">Unique username</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="surface-muted w-full rounded-xl px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs">
              <span className="mb-1 flex items-center justify-between gap-2 font-medium text-[var(--text-muted)]">
                <span>Display name</span>
                <span className="text-[10px] font-bold">
                  {displayChangesLeft}/{MAX_DISPLAY_CHANGES_PER_WEEK} left this week
                </span>
              </span>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={displayChangesLeft <= 0}
                className="surface-muted w-full rounded-xl px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
              />
              {displayChangesLeft <= 0 && (
                <span className="mt-1 block text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                  Limit reached (2/week). Unlocks in {nextUnlockLabel}.
                </span>
              )}
            </label>
          </div>
          <label className="block text-xs">
            <span className="mb-1 block font-medium text-[var(--text-muted)]">Bio</span>
            <input
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={140}
              className="surface-muted w-full rounded-xl px-3 py-2 text-sm"
            />
          </label>
          <button type="button" onClick={handleSaveProfile} className="btn-accent rounded-xl px-4 py-2 text-xs font-bold shadow-sm">
            Save Profile
          </button>
        </div>

        {/* Profile Frames */}
        <div className="relative z-10 mt-6 border-t border-[var(--border-hairline)] pt-5">
          <h3 className="mb-2 text-sm font-bold">Profile Frames</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PROFILE_FRAMES.map((fr) => {
              const unlocked = account.unlockedFrames.includes(fr.id) || fr.id === 'frame-classic';
              const active = account.frameId === fr.id;
              return (
                <button
                  key={fr.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onUpdateAccount({frameId: fr.id})}
                  className={`flex flex-col items-center gap-1 rounded-2xl border p-2 text-center text-[11px] transition-all ${
                    active ? 'border-accent bg-[var(--accent-soft)] shadow-sm' : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/75'
                  } ${unlocked ? 'hover:-translate-y-0.5' : 'opacity-45'}`}
                >
                  <span className={`h-8 w-8 rounded-full bg-[var(--bg-surface)] ${fr.id}`} />
                  <span className="truncate font-semibold">{fr.name}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{unlocked ? (active ? 'Equipped' : 'Owned') : fr.unlock}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Badges */}
        <div className="relative z-10 mt-5 border-t border-[var(--border-hairline)] pt-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
            <Shield className="h-4 w-4 text-accent" />
            Earned Badges ({account.badges.length})
          </h3>
          <div className="flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
            {account.badges.map((b) => (
              <span key={b} className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-2.5 py-1 font-medium">
                <Check className="h-3 w-3 text-accent" />
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Switch Accounts */}
        {savedAccounts.length > 0 && (
          <div className="relative z-10 mt-5 border-t border-[var(--border-hairline)] pt-4">
            <h3 className="mb-2 text-sm font-bold">Switch Account</h3>
            <div className="flex flex-wrap gap-2">
              {savedAccounts.map((sa) => (
                <button
                  key={sa.id}
                  type="button"
                  onClick={() => onSwitchAccount(sa.id)}
                  className={`flex items-center gap-2 rounded-xl border bg-[var(--bg-surface)]/80 px-3 py-1.5 text-xs ${
                    sa.id === account.id ? 'border-accent font-bold shadow-sm' : 'border-[var(--border-hairline)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{backgroundColor: sa.avatarColor}} />
                  @{sa.username}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Logout & Deletion */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-3 py-2 text-xs font-semibold hover:bg-[var(--bg-muted)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1.5 rounded-xl border border-red-300 bg-[var(--bg-surface)]/80 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete account
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-600 dark:text-red-400">Delete permanently?</span>
              <button
                type="button"
                onClick={onDeleteAccount}
                className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

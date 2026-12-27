import React, {useMemo, useState} from 'react';
import {
  TREASURE_PALETTES,
  TreasureId,
  TreasurePalette,
  getTreasureBg,
} from '../data/treasure';
import {AccountProfile, ThemeMode} from '../types';
import {listSavedAccounts} from '../utils/storage';
import {ArrowLeft, Check, Crown, Diamond, Mail, Palette, Plus, Star} from 'lucide-react';

export type SignInProvider = 'google' | 'apple' | 'facebook' | 'email' | 'tiktok';

interface AuthGateModalProps {
  palette: TreasurePalette;
  treasureId: TreasureId;
  themeMode: ThemeMode;
  onChangeTreasure: (id: TreasureId) => void;
  onCompleteSignIn: (
    provider: SignInProvider,
    username: string,
    displayName: string,
    email: string
  ) => void;
  onSwitchExistingAccount: (accountId: string) => void;
}

const PROVIDERS: Array<{
  id: SignInProvider;
  label: string;
  chooserTitle: string;
  chooserSubtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  domains: string[];
  bg: string;
  text: string;
}> = [
  {
    id: 'google',
    label: 'Google',
    chooserTitle: 'Choose a Google / Gmail account',
    chooserSubtitle: 'Select a saved Gmail account or enter your Google email to enter TEDDYBIAS🧸.',
    emailLabel: 'Google / Gmail address',
    emailPlaceholder: 'you@gmail.com',
    domains: ['@gmail.com', '@googlemail.com'],
    bg: '#ffffff',
    text: '#111827',
  },
  {
    id: 'apple',
    label: 'Apple',
    chooserTitle: 'Choose an Apple ID email',
    chooserSubtitle: 'Pick a saved Apple account or enter your iCloud / Apple ID email.',
    emailLabel: 'Apple ID / iCloud email',
    emailPlaceholder: 'you@icloud.com',
    domains: ['@icloud.com', '@me.com', '@mac.com'],
    bg: '#09090b',
    text: '#ffffff',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    chooserTitle: 'Choose a Facebook account email',
    chooserSubtitle: 'Pick a saved Facebook account or enter the email tied to your Facebook.',
    emailLabel: 'Facebook email address',
    emailPlaceholder: 'you@gmail.com',
    domains: ['@gmail.com', '@yahoo.com', '@outlook.com'],
    bg: '#1877f2',
    text: '#ffffff',
  },
  {
    id: 'email',
    label: 'Email',
    chooserTitle: 'Enter your email address',
    chooserSubtitle: 'Use Gmail, iCloud, Outlook, Yahoo, or any valid email address.',
    emailLabel: 'Email address',
    emailPlaceholder: 'name@example.com',
    domains: ['@gmail.com', '@icloud.com', '@yahoo.com', '@outlook.com'],
    bg: '#d97706',
    text: '#ffffff',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    chooserTitle: 'Choose your TikTok account',
    chooserSubtitle: 'Pick a saved TikTok profile or enter your TikTok @handle.',
    emailLabel: 'TikTok @handle',
    emailPlaceholder: '@yourtiktok',
    domains: [],
    bg: '#111111',
    text: '#25f4ee',
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  palette,
  treasureId,
  themeMode,
  onChangeTreasure,
  onCompleteSignIn,
  onSwitchExistingAccount,
}) => {
  const isDark = themeMode === 'dark';
  const accentText = isDark ? palette.textAccentDark : palette.textAccentLight;

  const savedAccounts = useMemo(
    () => listSavedAccounts().filter((a) => a.provider && a.provider !== 'local'),
    []
  );

  const [selectedProvider, setSelectedProvider] = useState<SignInProvider | null>(null);
  const [useNewAccount, setUseNewAccount] = useState(false);
  const [email, setEmail] = useState('');
  const [tiktokHandle, setTiktokHandle] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeProviderDef = selectedProvider
    ? PROVIDERS.find((p) => p.id === selectedProvider) || null
    : null;

  const providerAccounts: AccountProfile[] = useMemo(() => {
    if (!selectedProvider) return [];
    return savedAccounts.filter((a) => a.provider === selectedProvider);
  }, [savedAccounts, selectedProvider]);

  const openProviderChooser = (id: SignInProvider) => {
    setSelectedProvider(id);
    setError(null);
    setEmail('');
    setTiktokHandle('');
    setUsername('');
    setDisplayName('');
    const matching = savedAccounts.filter((a) => a.provider === id);
    setUseNewAccount(matching.length === 0);
  };

  const applyDomain = (domain: string) => {
    const clean = email.trim();
    if (!clean) {
      setEmail(`name${domain}`);
      return;
    }
    const localPart = clean.split('@')[0].replace(/\s+/g, '');
    setEmail(`${localPart || 'name'}${domain}`);
    setError(null);
  };

  const suggestUsernameFromEmail = (nextEmail: string) => {
    setEmail(nextEmail);
    if (!username.trim() && nextEmail.includes('@')) {
      const local = nextEmail
        .split('@')[0]
        .replace(/[^a-zA-Z0-9_.-]/g, '')
        .toLowerCase()
        .slice(0, 20);
      if (local.length >= 2) setUsername(local);
    }
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider || !activeProviderDef) {
      setError('Choose Google, Apple, Facebook, Email, or TikTok to continue.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanHandle = tiktokHandle.trim().replace(/^@+/, '');

    if (selectedProvider === 'tiktok') {
      if (cleanHandle.length < 2) {
        setError('Please enter your TikTok @handle.');
        return;
      }
    } else if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
      setError(`Please enter a valid ${activeProviderDef.emailLabel.toLowerCase()} (example: name@gmail.com).`);
      return;
    }

    const fallbackUser =
      selectedProvider === 'tiktok'
        ? cleanHandle
        : cleanEmail.split('@')[0];
    const cleanUser = (username.trim() || fallbackUser)
      .replace(/[^a-zA-Z0-9_.-]/g, '')
      .toLowerCase()
      .slice(0, 24);

    if (!cleanUser || cleanUser.length < 2) {
      setError('Please enter a unique username (at least 2 letters or numbers).');
      return;
    }

    setError(null);
    const storedContact = selectedProvider === 'tiktok' ? `@${cleanHandle}` : cleanEmail;

    onCompleteSignIn(
      selectedProvider,
      cleanUser,
      displayName.trim() || (selectedProvider === 'tiktok' ? `@${cleanHandle}` : cleanUser),
      storedContact
    );
  };

  const renderProviderMark = (id: SignInProvider, large = false) => {
    const size = large ? 'h-8 w-8 text-sm' : 'h-5 w-5 text-[11px]';
    if (id === 'google') {
      return (
        <span className={`flex ${size} items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-red-500 to-yellow-400 font-black text-white shadow-sm`}>
          G
        </span>
      );
    }
    if (id === 'apple') {
      return (
        <span className={`flex ${size} items-center justify-center rounded-full bg-black font-black leading-none text-white`}>
          
        </span>
      );
    }
    if (id === 'facebook') {
      return (
        <span className={`flex ${size} items-center justify-center rounded-full bg-[#1877f2] font-black text-white`}>
          f
        </span>
      );
    }
    if (id === 'email') {
      return (
        <span className={`flex ${size} items-center justify-center rounded-full bg-amber-600 text-white`}>
          <Mail className={large ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
        </span>
      );
    }
    return (
      <span className={`flex ${size} items-center justify-center rounded-full border border-pink-500 bg-black font-black text-cyan-300`}>
        ♪
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-4"
      style={{background: getTreasureBg(palette, themeMode)}}
    >
      <div className="treasure-filigree pointer-events-none fixed inset-0 opacity-75" aria-hidden="true" />
      <Diamond
        className="animate-float-slow pointer-events-none fixed left-[8%] top-[14%] h-7 w-7 opacity-80"
        style={{fill: palette.gemFill, color: palette.gemStroke}}
      />
      <Star
        className="animate-twinkle pointer-events-none fixed right-[10%] top-[18%] h-7 w-7 opacity-80"
        style={{fill: palette.gemFill, color: palette.border}}
      />

      <div
        className="relative z-10 my-auto w-full max-w-lg rounded-[2rem] border-[3px] bg-[var(--bg-surface)]/95 p-6 shadow-2xl backdrop-blur-md sm:p-8"
        style={{borderColor: palette.border, boxShadow: `0 0 0 2px rgba(255,255,255,0.35), 0 0 42px ${palette.glow}`}}
      >
        {/* STEP 1: Choose Sign-In Provider */}
        {!activeProviderDef ? (
          <>
            <div className="text-center">
              <div
                className="mx-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-widest"
                style={{borderColor: palette.border, color: accentText, backgroundColor: `${palette.border}1f`}}
              >
                <Crown className="h-3.5 w-3.5" />
                Account Required
              </div>
              <h1
                className="mt-2 bg-clip-text font-display text-4xl font-black tracking-tight text-transparent"
                style={{backgroundImage: isDark ? palette.titleGradDark : palette.titleGradLight}}
              >
                TEDDYBIAS🧸
              </h1>
              <p className="mt-1 text-xs font-bold" style={{color: accentText}}>
                Made by TEDDYBEAR🧸 · Pick a sign-in method to choose your account &amp; email!
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openProviderChooser(p.id)}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-xs font-black shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
                  style={{
                    backgroundColor: p.bg,
                    color: p.text,
                    borderColor: 'rgba(0,0,0,0.18)',
                  }}
                >
                  {renderProviderMark(p.id)}
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Returning saved verified accounts */}
            {savedAccounts.length > 0 && (
              <div className="mt-5 border-t pt-4" style={{borderColor: `${palette.border}40`}}>
                <p className="mb-2 text-[11px] font-black uppercase tracking-wider text-[var(--text-muted)]">
                  Saved Accounts on this Device
                </p>
                <div className="space-y-2">
                  {savedAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => onSwitchExistingAccount(acc.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-transform hover:-translate-y-0.5"
                      style={{borderColor: `${palette.border}80`, backgroundColor: `${palette.border}10`}}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                          style={{backgroundColor: acc.avatarColor || palette.border}}
                        >
                          {(acc.displayName || acc.username).slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black">{acc.displayName}</p>
                          <p className="truncate text-[11px] font-semibold text-[var(--text-secondary)]">
                            {acc.email || `@${acc.username}`} · {acc.provider.toUpperCase()}
                          </p>
                        </div>
                      </div>
                      <Check className="h-4 w-4 shrink-0" style={{color: accentText}} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* STEP 2: Dedicated Account & Email Chooser for the Selected Provider */
          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedProvider(null);
                setError(null);
              }}
              className="mb-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold hover:opacity-80"
              style={{color: accentText}}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to all sign-in options
            </button>

            <div className="flex items-center gap-3 border-b pb-4" style={{borderColor: `${palette.border}45`}}>
              {renderProviderMark(activeProviderDef.id, true)}
              <div className="min-w-0">
                <h2 className="text-lg font-black leading-tight">{activeProviderDef.chooserTitle}</h2>
                <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {activeProviderDef.chooserSubtitle}
                </p>
              </div>
            </div>

            {/* Saved accounts matching this provider */}
            {providerAccounts.length > 0 && (
              <div className="mt-4 space-y-2">
                {providerAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onSwitchExistingAccount(acc.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-transform hover:-translate-y-0.5"
                    style={{borderColor: `${palette.border}85`, backgroundColor: `${palette.border}12`}}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                      style={{backgroundColor: acc.avatarColor || palette.border}}
                    >
                      {(acc.displayName || acc.username).slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black">{acc.displayName}</p>
                      <p className="truncate text-xs font-semibold text-[var(--text-secondary)]">
                        {acc.email || `@${acc.username}`}
                      </p>
                    </div>
                  </button>
                ))}

                {!useNewAccount && (
                  <button
                    type="button"
                    onClick={() => setUseNewAccount(true)}
                    className="flex w-full items-center gap-2.5 rounded-2xl border-2 border-dashed px-3.5 py-2.5 text-xs font-extrabold transition-opacity hover:opacity-85"
                    style={{borderColor: palette.border, color: accentText}}
                  >
                    <Plus className="h-4 w-4" />
                    Use another {activeProviderDef.label} account / email
                  </button>
                )}
              </div>
            )}

            {/* Required Email / Account Entry Form */}
            {(useNewAccount || providerAccounts.length === 0) && (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                {activeProviderDef.id === 'tiktok' ? (
                  <div>
                    <label className="mb-1 block text-xs font-extrabold" style={{color: accentText}}>
                      TikTok @handle <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={tiktokHandle}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTiktokHandle(val);
                        if (!username.trim()) {
                          const clean = val.replace(/^@+/, '').replace(/[^a-zA-Z0-9_.-]/g, '').toLowerCase().slice(0, 20);
                          if (clean.length >= 2) setUsername(clean);
                        }
                        if (error) setError(null);
                      }}
                      type="text"
                      required
                      placeholder="@yourtiktok"
                      className="surface-muted w-full rounded-xl border px-3 py-2.5 text-sm font-semibold"
                      style={{borderColor: `${palette.border}66`}}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-extrabold" style={{color: accentText}}>
                      {activeProviderDef.emailLabel} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={email}
                      onChange={(e) => suggestUsernameFromEmail(e.target.value)}
                      type="email"
                      required
                      placeholder={activeProviderDef.emailPlaceholder}
                      className="surface-muted w-full rounded-xl border px-3 py-2.5 text-sm font-semibold"
                      style={{borderColor: `${palette.border}66`}}
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeProviderDef.domains.map((domain) => (
                        <button
                          key={domain}
                          type="button"
                          onClick={() => applyDomain(domain)}
                          className="rounded-lg border px-2 py-1 text-[10px] font-black transition-transform hover:-translate-y-0.5"
                          style={{
                            borderColor: `${palette.border}70`,
                            color: accentText,
                            backgroundColor: `${palette.border}14`,
                          }}
                        >
                          {domain}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-extrabold" style={{color: accentText}}>
                      Username <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      placeholder="Unique username"
                      className="surface-muted w-full rounded-xl border px-3 py-2 text-sm"
                      style={{borderColor: `${palette.border}66`}}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-extrabold" style={{color: accentText}}>
                      Display name
                    </label>
                    <input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="surface-muted w-full rounded-xl border px-3 py-2 text-sm"
                      style={{borderColor: `${palette.border}66`}}
                    />
                  </div>
                </div>

                {error && <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{error}</p>}

                <button
                  type="submit"
                  className="w-full rounded-xl border-2 py-2.5 text-sm font-black shadow-md transition-transform hover:-translate-y-0.5"
                  style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
                >
                  Continue with {activeProviderDef.label} &amp; Enter TEDDYBIAS🧸
                </button>
              </form>
            )}
          </div>
        )}

        {/* Site-wide Treasure Color Picker right on Sign-In */}
        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t pt-3.5"
          style={{borderColor: `${palette.border}35`}}
        >
          <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider" style={{color: accentText}}>
            <Palette className="h-3 w-3" />
            Theme:
          </span>
          {TREASURE_PALETTES.map((p) => {
            const active = p.id === treasureId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangeTreasure(p.id)}
                title={p.isOriginal ? `${p.name} (Original)` : p.name}
                className={`relative h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${
                  active ? 'scale-110 ring-2 ring-white shadow' : 'opacity-80'
                }`}
                style={{background: p.swatch, borderColor: active ? '#fff' : 'rgba(0,0,0,0.2)'}}
                aria-label={p.isOriginal ? `${p.name} (Original)` : p.name}
              />
            );
          })}
          <span className="text-[10px] font-bold text-[var(--text-muted)]">
            {palette.name}{palette.isOriginal ? ' (Original)' : ''}
          </span>
        </div>
      </div>
    </div>
  );
};

import React, {useMemo, useState} from 'react';
import {ARTISTS, ARTIST_BY_ID, ALL_GENRES} from '../data/artists';
import {
  ENVIRONMENTS,
  PACK_3_COST,
  PHOTOCARD_COST,
  RARITY_CONFIG,
} from '../data/config';
import {Photocard, PlayerState, Rarity} from '../types';
import {ArtistPhotoView} from './ArtistPhotoView';
import {EnvironmentBackdrop} from './EnvironmentBackdrop';
import {Check, Gem, Heart, Pin, Search, Sparkles, Trash2, Users, X} from 'lucide-react';

interface PhotocardsViewProps {
  state: PlayerState;
  isFridayGala: boolean;
  photoRefreshTick: number;
  onPullCards: (count: 1 | 3) => Photocard[] | null;
  onSellCard: (cardId: string) => void;
  onToggleShowcase: (cardId: string) => void;
  onToggleWishlist: (artistId: string) => void;
  onUpdateCaption: (cardId: string, caption: string) => void;
  onUpdateFavoritePool: (artistIds: string[]) => void;
}

const RARITY_ORDER: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Mythical', 'Legendary'];

export const PhotocardsView: React.FC<PhotocardsViewProps> = ({
  state,
  isFridayGala,
  photoRefreshTick,
  onPullCards,
  onSellCard,
  onToggleShowcase,
  onToggleWishlist,
  onUpdateCaption,
  onUpdateFavoritePool,
}) => {
  const [subTab, setSubTab] = useState<'binder' | 'wishlist' | 'showcase'>('binder');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'All'>('All');
  const [genreFilter, setGenreFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'rarity' | 'artist'>('newest');
  const [search, setSearch] = useState('');
  const [wishlistQuery, setWishlistQuery] = useState('');
  const [showPoolPicker, setShowPoolPicker] = useState(false);
  const [poolSearch, setPoolSearch] = useState('');
  const [revealed, setRevealed] = useState<Photocard[] | null>(null);
  const [selectedCard, setSelectedCard] = useState<Photocard | null>(null);
  const [captionDraft, setCaptionDraft] = useState('');

  const chosenIds = state.preferences.favoriteArtistIds;
  const isAnyoneMode = chosenIds.length === 0 || chosenIds.length >= ARTISTS.length;
  const chosenSummary = isAnyoneMode
    ? `Anyone (${ARTISTS.length})`
    : chosenIds.length <= 2
    ? chosenIds.map((id) => ARTIST_BY_ID[id]?.name).filter(Boolean).join(', ')
    : `${chosenIds.length} chosen`;

  const bestCard = state.bestCardId
    ? state.photocards.find((c) => c.id === state.bestCardId) ?? null
    : null;

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.photocards]
      .filter((c) => {
        const a = ARTIST_BY_ID[c.artistId];
        if (!a) return false;
        if (rarityFilter !== 'All' && c.rarity !== rarityFilter) return false;
        if (genreFilter !== 'All' && !a.genre.includes(genreFilter)) return false;
        if (
          q &&
          !a.name.toLowerCase().includes(q) &&
          !a.country.toLowerCase().includes(q) &&
          !(a.parentGroup || '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((x, y) => {
        if (sortBy === 'rarity') return RARITY_ORDER.indexOf(y.rarity) - RARITY_ORDER.indexOf(x.rarity);
        if (sortBy === 'artist') {
          return (ARTIST_BY_ID[x.artistId]?.name || '').localeCompare(ARTIST_BY_ID[y.artistId]?.name || '');
        }
        return new Date(y.pulledAt).getTime() - new Date(x.pulledAt).getTime();
      });
  }, [state.photocards, rarityFilter, genreFilter, sortBy, search]);

  const handleOpen = (count: 1 | 3) => {
    const pulled = onPullCards(count);
    if (pulled && pulled.length > 0) {
      setRevealed(pulled);
    }
  };

  const renderCard = (card: Photocard, large = false) => {
    const artist = ARTIST_BY_ID[card.artistId];
    const env = ENVIRONMENTS.find((e) => e.id === card.environmentId) || ENVIRONMENTS[0];
    if (!artist) return null;
    const rc = RARITY_CONFIG[card.rarity];
    const pinned = state.showcaseCardIds.includes(card.id);
    const holoClass =
      card.rarity === 'Legendary'
        ? 'holo-legendary'
        : card.rarity === 'Mythical'
        ? 'holo-mythical'
        : '';

    return (
      <div
        key={card.id}
        onClick={() => {
          setSelectedCard(card);
          setCaptionDraft(card.customCaption || '');
        }}
        className={`polaroid group relative cursor-pointer rounded-sm transition-transform duration-200 hover:-translate-y-1 ${holoClass} ${
          large ? 'max-w-xs' : ''
        }`}
        style={{
          border: `2px solid ${rc.border}`,
        }}
      >
        <div
          className="washi-tape absolute -top-2.5 left-1/2 z-20 -translate-x-1/2 -rotate-2"
          aria-hidden="true"
        />
        <EnvironmentBackdrop env={env} className={`w-full rounded-[2px] ${large ? 'h-64' : 'h-48'} p-2.5`}>
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-semibold text-white drop-shadow">
              <span>{card.rarity}</span>
              <span className="font-mono-num">#{String(card.editionNumber).padStart(4, '0')}</span>
            </div>
            <div className="mx-auto my-1 h-[76%] w-[78%] overflow-hidden rounded-sm border-2 border-white/90 shadow-lg">
              <ArtistPhotoView artist={artist} className="h-full w-full" refreshTick={photoRefreshTick} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-white/90 drop-shadow">
              <span className="truncate">{env.name}</span>
              {card.isFridaySpecial && <span className="font-semibold text-amber-300">Friday Gala</span>}
            </div>
          </div>
        </EnvironmentBackdrop>
        <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold leading-tight">{artist.name}</p>
            <p className="truncate text-[11px] opacity-70">
              {artist.genre.split(' / ')[0]} · {artist.country}
            </p>
            {card.customCaption && (
              <p className="mt-0.5 truncate font-hand text-sm text-accent">{card.customCaption}</p>
            )}
          </div>
          {pinned && <Pin className="h-3.5 w-3.5 shrink-0 text-amber-600" />}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Decorated Opening Studio */}
      <section className="surface-card vibe-halo-card relative overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="relative z-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="font-hand text-xl text-accent">
                {isFridayGala ? 'Friday Gala Boosted Odds Active' : 'Scrapbook Photocard Studio'}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Open a virtual photocard from around the world
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Every pull features a real artist with equal opportunity across {ARTISTS.length} global soloists, groups, bands, and members, framed inside a random real-world setting. Opened strictly with free Musical Gems — never real money.
              </p>

              {/* Rarity odds line (clean unboxed metadata) */}
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                {RARITY_ORDER.map((r, i) => (
                  <React.Fragment key={r}>
                    {i > 0 && <span aria-hidden="true">·</span>}
                    <span className="font-medium" style={{color: RARITY_CONFIG[r].color}}>
                      {r} {isFridayGala ? RARITY_CONFIG[r].fridayWeight : RARITY_CONFIG[r].weight}%
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={state.gems < PHOTOCARD_COST}
                onClick={() => handleOpen(1)}
                className="btn-accent flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition-transform active:scale-95 disabled:opacity-45"
              >
                <Sparkles className="h-4 w-4" />
                Open a Photocard ({PHOTOCARD_COST} gems)
              </button>
              <button
                type="button"
                disabled={state.gems < PACK_3_COST}
                onClick={() => handleOpen(3)}
                className="surface-muted flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors hover:opacity-90 disabled:opacity-45"
              >
                <Gem className="h-4 w-4 text-amber-600" />
                Open 3-Card Pack ({PACK_3_COST} gems)
              </button>
              <button
                type="button"
                onClick={() => setShowPoolPicker(true)}
                className="flex items-center gap-2 rounded-xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-bold hover:border-[var(--accent)]"
              >
                <Users className="h-4 w-4 text-accent" />
                Pulling: {chosenSummary}
              </button>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                Balance: {state.gems} gems
              </span>
            </div>
            <p className="mt-2.5 text-xs text-[var(--text-muted)]">
              {isAnyoneMode
                ? 'Choose none or all to pull randomly from anyone worldwide.'
                : 'Pulls exclusively from the artists you chose — clear or select all anytime for anyone.'}
            </p>
          </div>

          {/* Best-ever card spotlight */}
          <div className="flex flex-col items-center justify-center rounded-xl bg-[var(--bg-muted)] p-5 lg:col-span-5">
            <p className="mb-3 font-hand text-lg text-[var(--text-secondary)]">Your Best-Ever Card</p>
            {bestCard ? (
              <div className="w-56 -rotate-1">{renderCard(bestCard)}</div>
            ) : (
              <div className="flex h-60 w-52 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--border-hairline)] p-4 text-center text-xs text-[var(--text-muted)]">
                Open your first photocard to crown your collection centerpiece.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
        <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] p-1">
          {([
            ['binder', `Collection (${state.photocards.length})`],
            ['showcase', `Display Shelf (${state.showcaseCardIds.length}/6)`],
            ['wishlist', `Wishlist (${state.wishlistArtistIds.length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === key
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {subTab === 'binder' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cards..."
                className="surface-card rounded-lg py-1.5 pl-8 pr-2.5 text-xs"
              />
            </div>
            <select
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value as Rarity | 'All')}
              className="surface-card rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="All">All rarities</option>
              {RARITY_ORDER.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="surface-card rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="All">All genres</option>
              {ALL_GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'rarity' | 'artist')}
              className="surface-card rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="newest">Newest</option>
              <option value="rarity">Highest rarity</option>
              <option value="artist">Artist A–Z</option>
            </select>
          </div>
        )}
      </div>

      {subTab === 'binder' && (
        filteredCards.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No photocards match yet. Click <strong>Open a Photocard</strong> above using your Musical Gems to start your binder.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredCards.map((c) => renderCard(c))}
          </div>
        )
      )}

      {subTab === 'showcase' && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {state.showcaseCardIds.length === 0 ? (
            <div className="surface-card col-span-full rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
              Click any card in your Collection and tap <strong>Pin to Display</strong> to feature up to 6 favorites here.
            </div>
          ) : (
            state.showcaseCardIds
              .map((id) => state.photocards.find((c) => c.id === id))
              .filter((c): c is Photocard => Boolean(c))
              .map((c) => renderCard(c))
          )}
        </div>
      )}

      {subTab === 'wishlist' && (() => {
        const q = wishlistQuery.trim().toLowerCase();
        const wishedList = ARTISTS.filter(
          (a) =>
            !q ||
            a.name.toLowerCase().includes(q) ||
            a.genre.toLowerCase().includes(q) ||
            a.country.toLowerCase().includes(q) ||
            (a.parentGroup && a.parentGroup.toLowerCase().includes(q))
        );
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--text-secondary)]">
                Track dream artists you hope to pull next ({wishedList.length} shown). Equal random odds always apply across our full catalog.
              </p>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={wishlistQuery}
                  onChange={(e) => setWishlistQuery(e.target.value)}
                  placeholder="Search KATSEYE, member, genre..."
                  className="surface-card w-full rounded-lg py-2 pl-8 pr-3 text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {wishedList.map((a) => {
                const wished = state.wishlistArtistIds.includes(a.id);
                const owned = state.photocards.some((c) => c.artistId === a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onToggleWishlist(a.id)}
                    className={`flex flex-col overflow-hidden rounded-xl border text-left transition-all hover:-translate-y-0.5 ${
                      wished ? 'border-accent bg-[var(--accent-soft)] shadow-sm' : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <ArtistPhotoView artist={a} className="h-28 w-full" refreshTick={photoRefreshTick} />
                    <div className="flex items-start justify-between gap-2 p-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">{a.name}</p>
                        <p className="truncate text-[10px] text-[var(--text-muted)]">
                          {a.parentGroup ? `${a.parentGroup} · ` : ''}{a.country} · {owned ? 'Collected' : 'Not pulled'}
                        </p>
                      </div>
                      <Heart className={`h-3.5 w-3.5 shrink-0 ${wished ? 'fill-rose-500 text-rose-500' : 'text-[var(--text-muted)]'}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Pull Reveal Modal */}
      {revealed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="surface-card vibe-halo-card relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-6 text-center shadow-2xl">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full animate-burst-ray"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.5) 20deg, transparent 40deg, rgba(244,63,94,0.45) 80deg, transparent 105deg, rgba(168,85,247,0.5) 160deg, transparent 190deg, rgba(56,189,248,0.45) 250deg, transparent 290deg)',
              }}
              aria-hidden="true"
            />
            <p className="relative z-10 font-hand text-3xl text-accent">
              {revealed.length === 1 ? 'New Photocard Pulled!' : '3-Card Pack Opened!'}
            </p>
            <div className={`relative z-10 mx-auto mt-6 grid gap-6 ${revealed.length === 1 ? 'max-w-xs grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {revealed.map((card) => (
                <div key={card.id} className="animate-card-reveal">
                  {renderCard(card)}
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {state.gems >= PHOTOCARD_COST && (
                <button
                  type="button"
                  onClick={() => handleOpen(1)}
                  className="btn-accent rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  Open Another ({PHOTOCARD_COST} gems)
                </button>
              )}
              <button
                type="button"
                onClick={() => setRevealed(null)}
                className="rounded-lg border border-[var(--border-hairline)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--bg-muted)]"
              >
                Keep in Collection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Card Detail Modal */}
      {selectedCard && (() => {
        const artist = ARTIST_BY_ID[selectedCard.artistId];
        const env = ENVIRONMENTS.find((e) => e.id === selectedCard.environmentId) || ENVIRONMENTS[0];
        if (!artist) return null;
        const pinned = state.showcaseCardIds.includes(selectedCard.id);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="surface-card relative w-full max-w-xl rounded-2xl p-6 shadow-2xl">
              <button
                onClick={() => setSelectedCard(null)}
                className="absolute right-4 top-4 rounded-lg p-2 hover:bg-[var(--bg-muted)]"
                aria-label="Close card details"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
                <div>{renderCard(selectedCard, true)}</div>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold" style={{color: RARITY_CONFIG[selectedCard.rarity].color}}>
                      {selectedCard.rarity} · #{String(selectedCard.editionNumber).padStart(4, '0')}
                    </p>
                    <h3 className="text-2xl font-bold">{artist.name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {artist.parentGroup ? `${artist.parentGroup} · ` : ''}
                      {artist.genre} · {artist.country} · Debut {artist.yearDebut}
                    </p>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Environment: <strong>{env.name}</strong> — {env.note}.
                  </p>
                  <p className="font-mono-num text-xs text-[var(--text-muted)]">
                    Score value: {selectedCard.scoreValue} pts · Sell value: {selectedCard.sellValue} gems
                  </p>
                  <label className="block text-xs">
                    <span className="mb-1 block text-[var(--text-muted)]">Handwritten caption</span>
                    <input
                      value={captionDraft}
                      onChange={(e) => setCaptionDraft(e.target.value)}
                      maxLength={36}
                      placeholder="e.g. Dream pull!"
                      className="surface-muted w-full rounded-lg px-3 py-1.5 text-sm"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCaption(selectedCard.id, captionDraft.trim());
                        setSelectedCard({...selectedCard, customCaption: captionDraft.trim()});
                      }}
                      className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      Save Caption
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleShowcase(selectedCard.id)}
                      className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)]"
                    >
                      <Pin className="h-3.5 w-3.5" />
                      {pinned ? 'Unpin Display' : 'Pin to Display'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSellCard(selectedCard.id);
                        setSelectedCard(null);
                      }}
                      className="flex items-center gap-1 rounded-lg border border-amber-400 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Sell (+{selectedCard.sellValue} gems)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {/* Choose Who You Pull Modal */}
      {showPoolPicker && (() => {
        const q = poolSearch.trim().toLowerCase();
        const filteredPool = ARTISTS.filter(
          (a) =>
            !q ||
            a.name.toLowerCase().includes(q) ||
            a.country.toLowerCase().includes(q) ||
            a.genre.toLowerCase().includes(q) ||
            (a.parentGroup && a.parentGroup.toLowerCase().includes(q))
        );
        const togglePick = (id: string) => {
          const next = chosenIds.includes(id)
            ? chosenIds.filter((x) => x !== id)
            : [...chosenIds, id];
          onUpdateFavoritePool(next);
        };
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            onClick={() => setShowPoolPicker(false)}
          >
            <div
              className="surface-card relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border-2 border-[var(--accent)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowPoolPicker(false)}
                className="absolute right-4 top-4 rounded-xl border border-[var(--border-hairline)] p-2 hover:bg-[var(--bg-muted)]"
                aria-label="Close artist selector"
              >
                <X className="h-4 w-4" />
              </button>
              <h2 className="text-2xl font-extrabold">Choose Who Appears in Photocards</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Pick specific artists/members to pull only them. Leave empty or select all to pull anyone randomly!
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    value={poolSearch}
                    onChange={(e) => setPoolSearch(e.target.value)}
                    placeholder="Search Manon, Sophia, ILLIT, CORTIS, any artist..."
                    className="surface-muted w-full rounded-xl py-2 pl-9 pr-3 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateFavoritePool(ARTISTS.map((a) => a.id))}
                  className="rounded-xl border border-[var(--border-hairline)] px-3 py-2 text-xs font-bold hover:bg-[var(--bg-muted)] whitespace-nowrap shrink-0"
                >
                  Select All (Anyone)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateFavoritePool([])}
                  className="rounded-xl border border-[var(--border-hairline)] px-3 py-2 text-xs font-bold hover:bg-[var(--bg-muted)] whitespace-nowrap shrink-0"
                >
                  Clear (Anyone)
                </button>
              </div>
              <p className="mt-2 text-xs font-semibold text-accent">
                Active pull pool: {chosenSummary}
              </p>
              <div className="mt-3 grid max-h-80 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
                {filteredPool.map((a) => {
                  const picked = chosenIds.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => togglePick(a.id)}
                      className={`polaroid flex flex-col overflow-hidden rounded-sm text-left transition-all hover:-translate-y-0.5 ${
                        picked ? 'ring-2 ring-[var(--accent)]' : ''
                      }`}
                    >
                      <ArtistPhotoView artist={a} className="h-24 w-full rounded-[2px]" refreshTick={photoRefreshTick} />
                      <div className="mt-1.5 flex items-start justify-between gap-1 px-0.5">
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold leading-tight">{a.name}</span>
                          <span className="block truncate text-[10px] opacity-70">{a.country}</span>
                        </span>
                        {picked && (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowPoolPicker(false)}
                  className="btn-accent rounded-xl px-6 py-2.5 text-sm font-bold"
                >
                  Done ({chosenSummary})
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

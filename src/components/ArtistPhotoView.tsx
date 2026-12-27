import React, {useEffect, useRef, useState} from 'react';
import {Artist, ArtistPhoto} from '../types';

const memoryCache = new Map<string, ArtistPhoto>();

export function clearPhotoMemoryCache() {
  memoryCache.clear();
}

export function useArtistPhoto(artist: Artist | undefined, variant = 0) {
  const safeVariant = Math.max(0, Math.floor(variant || 0));
  const cacheKey = artist ? `${artist.wikiTitle}#v${safeVariant}` : '';
  const [photo, setPhoto] = useState<ArtistPhoto | null>(() =>
    artist ? memoryCache.get(cacheKey) ?? null : null
  );

  useEffect(() => {
    if (!artist) return;
    const cached = memoryCache.get(cacheKey);
    if (cached) {
      setPhoto(cached);
      return;
    }
    let cancelled = false;
    const qs = `wiki=${encodeURIComponent(artist.wikiTitle)}&variant=${safeVariant}&name=${encodeURIComponent(artist.name)}`;
    fetch(`/api/artist-photo?${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ArtistPhoto | null) => {
        if (cancelled || !data) return;
        memoryCache.set(cacheKey, data);
        setPhoto(data);
      })
      .catch(() => {
        // Offline or network issue — keep editorial fallback
      });
    return () => {
      cancelled = true;
    };
  }, [artist, cacheKey, safeVariant]);

  return photo;
}

interface ArtistPhotoViewProps {
  artist: Artist;
  className?: string;
  showCredit?: boolean;
  refreshTick?: number;
  variant?: number;
  photoUrlOverride?: string | null;
  onPhotoLoaded?: (url: string) => void;
}

export const ArtistPhotoView: React.FC<ArtistPhotoViewProps> = ({
  artist,
  className = '',
  showCredit = false,
  refreshTick = 0,
  variant = 0,
  photoUrlOverride = null,
  onPhotoLoaded,
}) => {
  const safeVariant = Math.max(0, Math.floor(variant || 0));
  const cacheKey = `${artist.wikiTitle}#v${safeVariant}`;
  const onPhotoLoadedRef = useRef(onPhotoLoaded);
  onPhotoLoadedRef.current = onPhotoLoaded;
  const [failed, setFailed] = useState(false);
  const [photo, setPhoto] = useState<ArtistPhoto | null>(() =>
    photoUrlOverride
      ? {url: photoUrlOverride, sourceUrl: null, attribution: 'Saved photo', license: 'Wikimedia Commons'}
      : refreshTick === 0
      ? memoryCache.get(cacheKey) ?? null
      : null
  );

  useEffect(() => {
    setFailed(false);
    if (photoUrlOverride) {
      setPhoto({
        url: photoUrlOverride,
        sourceUrl: null,
        attribution: 'Saved photo',
        license: 'Wikimedia Commons',
      });
      return;
    }
    if (refreshTick === 0) {
      const cached = memoryCache.get(cacheKey);
      if (cached) {
        setPhoto(cached);
        if (cached.url && onPhotoLoadedRef.current) onPhotoLoadedRef.current(cached.url);
        return;
      }
    }
    let cancelled = false;
    const qs = `wiki=${encodeURIComponent(artist.wikiTitle)}&variant=${safeVariant}&name=${encodeURIComponent(artist.name)}`;
    fetch(`/api/artist-photo?${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ArtistPhoto | null) => {
        if (cancelled || !data) return;
        memoryCache.set(cacheKey, data);
        setPhoto(data);
        if (data.url && onPhotoLoadedRef.current) onPhotoLoadedRef.current(data.url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [artist.wikiTitle, artist.name, cacheKey, safeVariant, refreshTick, photoUrlOverride]);

  const initials = artist.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (photo?.url && !failed) {
    return (
      <div className={`relative overflow-hidden bg-stone-900 ${className}`}>
        <img
          src={photo.url}
          alt={`${artist.name} licensed photograph`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
        {showCredit && photo.attribution && (
          <a
            href={photo.sourceUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-1.5 right-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white/90 hover:bg-black/80"
            title={`${photo.attribution} (${photo.license})`}
          >
            Photo: Wikimedia
          </a>
        )}
      </div>
    );
  }

  // Handcrafted vinyl-sleeve editorial fallback (never a fake AI portrait)
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden p-4 text-center text-white ${className}`}
      style={{
        background: `linear-gradient(145deg, ${artist.accentColor} 0%, #1c1917 100%)`,
      }}
    >
      <svg
        viewBox="0 0 120 120"
        className="mb-2 h-16 w-16 opacity-90"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="52" fill="#18181b" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
        <circle cx="60" cy="60" r="39" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="27" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="20" fill={artist.accentColor} />
        <text
          x="60"
          y="66"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="16"
          fontWeight="700"
          fontFamily="Bricolage Grotesque, sans-serif"
        >
          {initials}
        </text>
        <circle cx="60" cy="60" r="3.5" fill="#18181b" />
      </svg>
      <span className="font-display text-sm font-bold leading-tight tracking-tight drop-shadow">
        {artist.name}
      </span>
      <span className="mt-0.5 text-[11px] text-white/80">
        {artist.country}
      </span>
    </div>
  );
};

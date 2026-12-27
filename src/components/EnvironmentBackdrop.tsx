import React, {useEffect, useState} from 'react';
import {ArtistPhoto, PhotocardEnvironment} from '../types';

const envMemoryCache = new Map<string, ArtistPhoto>();

interface EnvironmentBackdropProps {
  env: PhotocardEnvironment;
  className?: string;
  children?: React.ReactNode;
}

export const EnvironmentBackdrop: React.FC<EnvironmentBackdropProps> = ({
  env,
  className = '',
  children,
}) => {
  const [photo, setPhoto] = useState<ArtistPhoto | null>(() => envMemoryCache.get(env.id) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const cached = envMemoryCache.get(env.id);
    if (cached) {
      setPhoto(cached);
      return;
    }
    let cancelled = false;
    fetch(`/api/environment-photo?envId=${encodeURIComponent(env.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ArtistPhoto | null) => {
        if (cancelled || !data) return;
        envMemoryCache.set(env.id, data);
        setPhoto(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [env.id]);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, ${env.palette[0]} 0%, ${env.palette[1]} 55%, ${env.palette[2]} 100%)`,
      }}
    >
      {photo?.url && !failed && (
        <img
          src={photo.url}
          alt={env.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/15" />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

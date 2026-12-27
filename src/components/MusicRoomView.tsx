import React, {useEffect, useRef, useState} from 'react';
import {MusicRoomConfig, MusicRoomItem} from '../types';
import {startAmbient, stopAmbient} from '../utils/audio';
import {compressImageFile, uid} from '../utils/storage';
import {Disc3, Lamp, Music, Trash2, Upload, Volume2, VolumeX} from 'lucide-react';

interface MusicRoomViewProps {
  room: MusicRoomConfig;
  onUpdateRoom: (next: MusicRoomConfig) => void;
}

const CATALOG: Array<{kind: MusicRoomItem['kind']; label: string; color: string}> = [
  {kind: 'turntable', label: 'Turntable', color: '#1c1917'},
  {kind: 'speakers', label: 'Speakers', color: '#334155'},
  {kind: 'guitar', label: 'Guitar', color: '#b45309'},
  {kind: 'keyboard', label: 'Mini Synth', color: '#475569'},
  {kind: 'vinyl-crate', label: 'LP Crate', color: '#92400e'},
  {kind: 'poster', label: 'Poster', color: '#e11d48'},
  {kind: 'polaroid-wall', label: 'Polaroid Line', color: '#db2777'},
  {kind: 'plant', label: 'House Plant', color: '#15803d'},
  {kind: 'lamp', label: 'Floor Lamp', color: '#d97706'},
  {kind: 'fairy-lights', label: 'Fairy Lights', color: '#fbbf24'},
  {kind: 'rug', label: 'Woven Rug', color: '#7c2d12'},
  {kind: 'plush', label: 'Desk Plush', color: '#ec4899'},
];

const LIGHTING_OVERLAY: Record<MusicRoomConfig['lighting'], string> = {
  warm: 'rgba(253, 224, 71, 0.12)',
  cool: 'rgba(56, 189, 248, 0.14)',
  sunset: 'rgba(251, 113, 133, 0.22)',
  cozy: 'rgba(30, 27, 75, 0.30)',
};

export const MusicRoomView: React.FC<MusicRoomViewProps> = ({room, onUpdateRoom}) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startAmbient(room.ambientSound);
    return () => stopAmbient();
  }, [room.ambientSound]);

  const addItem = (kind: MusicRoomItem['kind'], label: string, color: string) => {
    onUpdateRoom({
      ...room,
      items: [
        ...room.items,
        {id: uid('mr'), kind, label, color, x: 25 + Math.random() * 50, y: 30 + Math.random() * 44, scale: 1},
      ],
    });
  };

  const handleMove = (e: React.PointerEvent) => {
    if (!draggingId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(92, Math.max(6, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(90, Math.max(10, ((e.clientY - rect.top) / rect.height) * 100));
    onUpdateRoom({
      ...room,
      items: room.items.map((i) => (i.id === draggingId ? {...i, x, y} : i)),
    });
  };

  const handleWallUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 960, 0.78);
      onUpdateRoom({...room, wallPhotoUrl: dataUrl});
    } catch {
      // ignore
    }
  };

  const renderFurniture = (item: MusicRoomItem) => {
    switch (item.kind) {
      case 'turntable':
        return (
          <div className="flex h-16 w-24 flex-col items-center justify-center rounded-md border-2 border-stone-900 bg-amber-900/90 shadow-lg">
            <div className={`flex h-11 w-11 items-center justify-center rounded-full bg-stone-950 ${room.ambientSound !== 'none' ? 'animate-vinyl' : ''}`}>
              <Disc3 className="h-7 w-7 text-rose-400" />
            </div>
          </div>
        );
      case 'speakers':
        return (
          <div className="flex h-20 w-12 flex-col items-center justify-around rounded border-2 border-stone-900 bg-stone-800 p-1.5 shadow-lg">
            <div className="h-5 w-5 rounded-full border-2 border-amber-300 bg-stone-950" />
            <div className="h-7 w-7 rounded-full border-2 border-amber-300 bg-stone-950" />
          </div>
        );
      case 'plant':
        return (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 60 44" className="h-12 w-14">
              <path d="M30 40 C15 28 8 14 20 8 C28 4 30 22 30 40Z" fill="#15803d" />
              <path d="M30 40 C45 28 52 14 40 8 C32 4 30 22 30 40Z" fill="#16a34a" />
              <path d="M30 40 C24 22 22 6 30 2 C38 6 36 22 30 40Z" fill="#22c55e" />
            </svg>
            <div className="h-8 w-10 rounded-b-lg border-2 border-stone-800 bg-orange-700" />
          </div>
        );
      case 'poster':
        return (
          <div
            className="flex h-24 w-18 flex-col items-center justify-between rounded-sm border-4 border-white p-1.5 text-center text-[9px] font-bold text-white shadow-lg"
            style={{backgroundColor: item.color || '#e11d48'}}
          >
            <span>LIVE</span>
            <Music className="h-6 w-6" />
            <span>TOUR</span>
          </div>
        );
      case 'fairy-lights':
        return (
          <div className="flex w-64 items-center justify-around border-t-2 border-stone-700/60 pt-1">
            {Array.from({length: 9}).map((_, i) => (
              <span key={i} className="h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_12px_#fde047]" />
            ))}
          </div>
        );
      case 'vinyl-crate':
        return (
          <div className="relative flex h-14 w-20 items-end justify-center rounded border-2 border-stone-900 bg-amber-800 px-1 pb-1 shadow-lg">
            <div className="absolute -top-4 left-2 h-8 w-6 rotate-[-6deg] rounded-sm bg-rose-500 border border-white" />
            <div className="absolute -top-5 left-7 h-9 w-6 rotate-[4deg] rounded-sm bg-sky-500 border border-white" />
            <div className="absolute -top-4 left-12 h-8 w-6 rotate-[10deg] rounded-sm bg-amber-400 border border-white" />
            <span className="font-mono-num text-[9px] font-bold text-amber-100">LPs</span>
          </div>
        );
      case 'rug':
        return (
          <div
            className="h-14 w-56 rounded-[50%] border-4 border-amber-100/70 shadow-inner"
            style={{backgroundColor: item.color || '#b45309'}}
          />
        );
      case 'lamp':
        return (
          <div className="flex flex-col items-center">
            <div className="flex h-10 w-14 items-center justify-center rounded-t-full border-2 border-amber-700 bg-amber-200 shadow-[0_12px_28px_rgba(251,191,36,0.55)]">
              <Lamp className="h-4 w-4 text-amber-800" />
            </div>
            <div className="h-12 w-1.5 bg-stone-800" />
            <div className="h-2 w-8 rounded-full bg-stone-800" />
          </div>
        );
      case 'guitar':
        return (
          <div className="flex flex-col items-center rotate-12">
            <div className="h-10 w-2 bg-amber-950" />
            <div className="h-12 w-10 rounded-full border-2 border-stone-900 bg-amber-600 shadow" />
          </div>
        );
      case 'keyboard':
        return (
          <div className="flex h-10 w-28 items-end justify-around rounded border-2 border-stone-900 bg-white px-1 pb-1 shadow-lg">
            {Array.from({length: 8}).map((_, i) => (
              <span key={i} className="h-6 w-2 rounded-b bg-stone-900" />
            ))}
          </div>
        );
      default:
        return (
          <div
            className="rounded-lg border-2 border-white px-3 py-2 text-xs font-bold text-white shadow-md"
            style={{backgroundColor: item.color || '#ec4899'}}
          >
            {item.label || item.kind}
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-accent">Your Listening Lounge</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Customizable Music Room</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Drag furniture, swap wall colors or upload your own photo wallpaper, tune lighting, and spin cozy Web Audio soundscapes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-muted)]"
          >
            <Upload className="h-3.5 w-3.5" />
            Wall Photo
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleWallUpload} />
          {room.wallPhotoUrl && (
            <button
              type="button"
              onClick={() => onUpdateRoom({...room, wallPhotoUrl: null})}
              className="rounded-lg border border-[var(--border-hairline)] px-2.5 py-2 text-xs"
            >
              Clear Photo
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="surface-card flex flex-wrap items-center gap-4 rounded-xl p-4 text-xs">
        <label className="flex items-center gap-2">
          <span>Wall</span>
          <input
            type="color"
            value={room.wallColor}
            onChange={(e) => onUpdateRoom({...room, wallColor: e.target.value})}
            className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
        <label className="flex items-center gap-2">
          <span>Floor</span>
          <input
            type="color"
            value={room.floorColor}
            onChange={(e) => onUpdateRoom({...room, floorColor: e.target.value})}
            className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
        <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] p-1">
          {(['warm', 'cool', 'sunset', 'cozy'] as MusicRoomConfig['lighting'][]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onUpdateRoom({...room, lighting: l})}
              className={`rounded px-2.5 py-1 capitalize ${room.lighting === l ? 'bg-[var(--bg-surface)] font-semibold shadow-sm' : ''}`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {room.ambientSound === 'none' ? <VolumeX className="h-4 w-4 text-[var(--text-muted)]" /> : <Volume2 className="h-4 w-4 text-accent" />}
          <select
            value={room.ambientSound}
            onChange={(e) => onUpdateRoom({...room, ambientSound: e.target.value as MusicRoomConfig['ambientSound']})}
            className="surface-muted rounded-lg px-2.5 py-1.5 text-xs"
          >
            <option value="none">Ambient: Off</option>
            <option value="vinyl">Vinyl Crackle</option>
            <option value="lofi">Lo-fi Keys</option>
            <option value="chords">Warm Rhodes Chords</option>
          </select>
        </div>
      </div>

      {/* Room Canvas */}
      <div
        ref={stageRef}
        onPointerMove={handleMove}
        onPointerUp={() => setDraggingId(null)}
        onPointerLeave={() => setDraggingId(null)}
        className="relative h-[440px] w-full overflow-hidden rounded-2xl border-2 border-[var(--border-hairline)] select-none"
      >
        {/* Wall */}
        <div
          className="absolute inset-x-0 top-0 h-[66%] bg-cover bg-center"
          style={{
            backgroundColor: room.wallColor,
            backgroundImage: room.wallPhotoUrl ? `url(${room.wallPhotoUrl})` : undefined,
          }}
        />
        {/* Baseboard & Floor */}
        <div className="absolute inset-x-0 bottom-0 h-[34%] border-t-4 border-stone-800/35" style={{backgroundColor: room.floorColor}} />
        {/* Lighting tint */}
        <div className="pointer-events-none absolute inset-0" style={{backgroundColor: LIGHTING_OVERLAY[room.lighting]}} />

        {room.items.map((item) => (
          <div
            key={item.id}
            onPointerDown={() => setDraggingId(item.id)}
            className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none active:cursor-grabbing"
            style={{left: `${item.x}%`, top: `${item.y}%`, transform: `translate(-50%, -50%) scale(${item.scale})`}}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateRoom({...room, items: room.items.filter((x) => x.id !== item.id)});
              }}
              className="absolute -right-2 -top-2 hidden rounded-full bg-black/80 p-1 text-white group-hover:block"
              aria-label={`Remove ${item.label}`}
            >
              <Trash2 className="h-3 w-3" />
            </button>
            {renderFurniture(item)}
          </div>
        ))}
      </div>

      {/* Item Catalog */}
      <div className="flex flex-wrap gap-2">
        {CATALOG.map((c) => (
          <button
            key={c.kind}
            type="button"
            onClick={() => addItem(c.kind, c.label, c.color)}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)]"
          >
            + {c.label}
          </button>
        ))}
      </div>
    </div>
  );
};

import React, {useRef, useState} from 'react';
import {ARTIST_BY_ID} from '../data/artists';
import {PlayerState, ScrapbookItem} from '../types';
import {uid} from '../utils/storage';
import {ArtistPhotoView} from './ArtistPhotoView';
import {DoodleSVG} from './Doodles';
import {Plus, RotateCw, Trash2} from 'lucide-react';

interface ScrapbookViewProps {
  state: PlayerState;
  photoRefreshTick: number;
  onUpdateItems: (items: ScrapbookItem[]) => void;
}

const DOODLE_KINDS: ScrapbookItem['doodleKind'][] = ['star', 'heart', 'note', 'vinyl', 'flower', 'crown', 'tape'];
const NOTE_COLORS = ['#fef08a', '#fbcfe8', '#bfdbfe', '#bbf7d0', '#fed7aa'];

export const ScrapbookView: React.FC<ScrapbookViewProps> = ({
  state,
  photoRefreshTick,
  onUpdateItems,
}) => {
  const [surface, setSurface] = useState<'notebook' | 'corkboard'>('notebook');
  const [noteText, setNoteText] = useState('');
  const [selectedCardId, setSelectedCardId] = useState<string>(state.photocards[0]?.id || '');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const addNote = () => {
    const text = noteText.trim() || 'Favorite album memory';
    onUpdateItems([
      ...state.scrapbookItems,
      {
        id: uid('sb'),
        type: 'note',
        x: 12 + Math.random() * 60,
        y: 14 + Math.random() * 58,
        rotation: Math.round((Math.random() - 0.5) * 14),
        scale: 1,
        text,
        color: NOTE_COLORS[state.scrapbookItems.length % NOTE_COLORS.length],
      },
    ]);
    setNoteText('');
  };

  const addDoodle = (kind: ScrapbookItem['doodleKind']) => {
    onUpdateItems([
      ...state.scrapbookItems,
      {
        id: uid('sb'),
        type: 'doodle',
        x: 15 + Math.random() * 65,
        y: 15 + Math.random() * 60,
        rotation: Math.round((Math.random() - 0.5) * 24),
        scale: 1,
        doodleKind: kind,
        color: state.preferences.accentColor,
      },
    ]);
  };

  const addCardToBoard = () => {
    const cid = selectedCardId || state.photocards[0]?.id;
    if (!cid) return;
    onUpdateItems([
      ...state.scrapbookItems,
      {
        id: uid('sb'),
        type: 'card',
        x: 14 + Math.random() * 58,
        y: 14 + Math.random() * 48,
        rotation: Math.round((Math.random() - 0.5) * 16),
        scale: 1,
        cardId: cid,
      },
    ]);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = Math.min(88, Math.max(2, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(84, Math.max(2, ((e.clientY - rect.top) / rect.height) * 100));
    onUpdateItems(state.scrapbookItems.map((it) => (it.id === draggingId ? {...it, x, y} : it)));
  };

  const rotateItem = (id: string) => {
    onUpdateItems(state.scrapbookItems.map((it) => (it.id === id ? {...it, rotation: it.rotation + 10} : it)));
  };

  const removeItem = (id: string) => {
    onUpdateItems(state.scrapbookItems.filter((it) => it.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-accent">Cut, Tape &amp; Arrange</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Photocard Scrapbook</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Drag pulled photocards, sticky notes, washi tape, and hand-drawn doodles anywhere across your spread. Saves automatically offline!
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] p-1">
          {(['notebook', 'corkboard'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSurface(mode)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
                surface === mode ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="surface-card flex flex-wrap items-center gap-3 rounded-xl p-4">
        <div className="flex items-center gap-2">
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Write a sticky note..."
            maxLength={60}
            className="surface-muted rounded-lg px-3 py-1.5 text-xs"
          />
          <button type="button" onClick={addNote} className="btn-accent flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold">
            <Plus className="h-3.5 w-3.5" /> Add Note
          </button>
        </div>

        {state.photocards.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={selectedCardId}
              onChange={(e) => setSelectedCardId(e.target.value)}
              className="surface-muted rounded-lg px-2.5 py-1.5 text-xs"
            >
              {state.photocards.map((c) => {
                const a = ARTIST_BY_ID[c.artistId];
                return (
                  <option key={c.id} value={c.id}>
                    {a?.name || c.artistId} ({c.rarity})
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              onClick={addCardToBoard}
              className="rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-muted)]"
            >
              Pin Card
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {DOODLE_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => addDoodle(k)}
              className="rounded-lg border border-[var(--border-hairline)] px-2 py-1 text-[11px] capitalize hover:bg-[var(--bg-muted)]"
            >
              +{k}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDraggingId(null)}
        onPointerLeave={() => setDraggingId(null)}
        className={`relative h-[520px] w-full overflow-hidden rounded-2xl border-2 border-[var(--border-hairline)] select-none ${
          surface === 'corkboard' ? 'corkboard-bg' : 'notebook-paper bg-[#fffdf8] dark:bg-[#1e1b24]'
        }`}
      >
        {state.scrapbookItems.map((it) => {
          const card = it.type === 'card' ? state.photocards.find((c) => c.id === it.cardId) : null;
          const artist = card ? ARTIST_BY_ID[card.artistId] : null;
          return (
            <div
              key={it.id}
              onPointerDown={() => setDraggingId(it.id)}
              className="group absolute cursor-grab touch-none active:cursor-grabbing"
              style={{
                left: `${it.x}%`,
                top: `${it.y}%`,
                transform: `rotate(${it.rotation}deg) scale(${it.scale})`,
              }}
            >
              <div className="absolute -top-6 right-0 hidden gap-1 rounded bg-black/75 p-1 text-white group-hover:flex">
                <button type="button" onClick={(e) => { e.stopPropagation(); rotateItem(it.id); }} aria-label="Rotate">
                  <RotateCw className="h-3 w-3" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); removeItem(it.id); }} aria-label="Remove">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>

              {it.type === 'note' && (
                <div
                  className="relative w-44 rounded-sm p-3 shadow-md"
                  style={{backgroundColor: it.color || '#fef08a', color: '#1c1917'}}
                >
                  <div className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2" />
                  <p className="font-hand text-xl leading-snug">{it.text}</p>
                </div>
              )}

              {it.type === 'doodle' && (
                <DoodleSVG kind={it.doodleKind || 'star'} color={it.color} className="h-14 w-14 drop-shadow" />
              )}

              {it.type === 'card' && artist && (
                <div className="polaroid relative w-32 rounded-sm">
                  <div className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2" />
                  <ArtistPhotoView artist={artist} className="h-28 w-full rounded-[2px]" refreshTick={photoRefreshTick} />
                  <p className="mt-1.5 truncate text-center font-hand text-base">{artist.name}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

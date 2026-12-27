import React, {useMemo, useState} from 'react';
import {ARTISTS} from '../data/artists';
import {TreasurePalette} from '../data/treasure';
import {Artist} from '../types';
import {sfx} from '../utils/audio';
import {ArtistPhotoView} from './ArtistPhotoView';
import {CheckCircle2, Sparkles, Trophy, X, XCircle} from 'lucide-react';

interface QuizQuestion {
  prompt: string;
  artist: Artist;
  options: string[];
  correct: string;
  kind: 'country' | 'genre' | 'type' | 'era';
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuizRound(count = 5): QuizQuestion[] {
  const pool = shuffle(ARTISTS).slice(0, count);
  const allCountries = Array.from(new Set(ARTISTS.map((a) => a.country)));
  const allGenres = Array.from(new Set(ARTISTS.map((a) => a.genre)));
  const allEras = Array.from(new Set(ARTISTS.map((a) => a.era)));

  return pool.map((artist, idx) => {
    const kinds: QuizQuestion['kind'][] = ['country', 'genre', 'era', 'type'];
    const kind = kinds[idx % kinds.length];

    if (kind === 'country') {
      const distractors = shuffle(allCountries.filter((c) => c !== artist.country)).slice(0, 3);
      return {
        prompt: `Which country is ${artist.name} associated with?`,
        artist,
        options: shuffle([artist.country, ...distractors]),
        correct: artist.country,
        kind,
      };
    }

    if (kind === 'genre') {
      const distractors = shuffle(allGenres.filter((g) => g !== artist.genre)).slice(0, 3);
      return {
        prompt: `What main music style is ${artist.name} known for?`,
        artist,
        options: shuffle([artist.genre, ...distractors]),
        correct: artist.genre,
        kind,
      };
    }

    if (kind === 'era') {
      const distractors = shuffle(allEras.filter((e) => e !== artist.era)).slice(0, 3);
      return {
        prompt: `Which era best matches ${artist.name}?`,
        artist,
        options: shuffle([artist.era, ...distractors]),
        correct: artist.era,
        kind,
      };
    }

    const correctLabel =
      artist.type === 'group' || artist.type === 'band' || artist.type === 'duo'
        ? 'Group / Band / Duo'
        : 'Bias/Solo Artist';
    return {
      prompt: `Is ${artist.name} a Group or a Bias/Solo artist?`,
      artist,
      options: ['Bias/Solo Artist', 'Group / Band / Duo'],
      correct: correctLabel,
      kind,
    };
  });
}

interface TreasureQuizModalProps {
  palette: TreasurePalette;
  isDark: boolean;
  photoRefreshTick: number;
  soundEnabled: boolean;
  onClose: () => void;
  onAward: (gems: number, points: number, xp: number, reason: string) => void;
}

export const TreasureQuizModal: React.FC<TreasureQuizModalProps> = ({
  palette,
  isDark,
  photoRefreshTick,
  soundEnabled,
  onClose,
  onAward,
}) => {
  const accentText = isDark ? palette.textAccentDark : palette.textAccentLight;
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuizRound(5));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = questions[index];
  const pct = useMemo(() => Math.round(((done ? questions.length : index) / questions.length) * 100), [done, index, questions.length]);

  const handlePick = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    const isRight = opt === current.correct;
    if (isRight) {
      setScore((s) => s + 1);
      sfx.found(soundEnabled);
    } else {
      sfx.miss(soundEnabled);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const gems = score * 3 + (score === questions.length ? 10 : 0);
      const pts = score * 4 + (score === questions.length ? 8 : 0);
      const xp = score * 12 + (score === questions.length ? 20 : 0);
      if (gems > 0) {
        onAward(gems, pts, xp, `Artist Trivia (${score}/${questions.length})`);
      }
      if (score === questions.length) sfx.roundWin(soundEnabled);
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  };

  const restart = () => {
    setQuestions(buildQuizRound(5));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  const rewardPreviewGems = score * 3 + (score === questions.length ? 10 : 0);
  const rewardPreviewPts = score * 4 + (score === questions.length ? 8 : 0);
  const rewardPreviewXp = score * 12 + (score === questions.length ? 20 : 0);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-[3px] bg-[var(--bg-surface)] p-6 shadow-2xl"
        style={{borderColor: palette.border, boxShadow: `0 0 38px ${palette.glow}`}}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border p-2 hover:bg-black/5 dark:hover:bg-white/10"
          style={{borderColor: `${palette.border}66`}}
          aria-label="Close quiz"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5" style={{color: palette.border}} />
          <h2 className="font-display text-2xl font-black" style={{color: accentText}}>
            Artist Trivia Vault
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          5 global music questions · Earn free Musical Gems, Bias XP &amp; Points!
        </p>

        {/* Progress Bar */}
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{width: `${pct}%`, background: palette.barGrad}}
          />
        </div>

        {!done ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border p-3" style={{borderColor: `${palette.border}55`}}>
              <ArtistPhotoView
                artist={current.artist}
                className="h-24 w-24 shrink-0 rounded-xl"
                refreshTick={photoRefreshTick}
              />
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider" style={{color: accentText}}>
                  Question {index + 1} of {questions.length} · Score {score}
                </p>
                <p className="mt-1 text-base font-extrabold leading-snug">{current.prompt}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {current.options.map((opt) => {
                const isSelected = picked === opt;
                const isCorrect = opt === current.correct;
                const showState = picked !== null;

                let borderColor = `${palette.border}70`;
                let bg = 'transparent';
                if (showState && isCorrect) {
                  borderColor = '#10b981';
                  bg = 'rgba(16,185,129,0.16)';
                } else if (showState && isSelected && !isCorrect) {
                  borderColor = '#f43f5e';
                  bg = 'rgba(244,63,94,0.16)';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handlePick(opt)}
                    className="flex items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-3 text-left text-xs font-extrabold transition-transform hover:-translate-y-0.5 disabled:hover:translate-y-0"
                    style={{borderColor, backgroundColor: bg}}
                  >
                    <span>{opt}</span>
                    {showState && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                    {showState && isSelected && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <button
                type="button"
                onClick={handleNext}
                className="w-full rounded-xl border-2 py-2.5 text-sm font-black shadow-md transition-transform hover:-translate-y-0.5"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                {index + 1 >= questions.length ? 'Finish & Claim Rewards' : 'Next Question →'}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4 text-center">
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2"
              style={{borderColor: palette.border, backgroundColor: `${palette.border}22`}}
            >
              <Sparkles className="h-8 w-8" style={{color: palette.border}} />
            </div>
            <div>
              <h3 className="font-display text-3xl font-black" style={{color: accentText}}>
                {score} / {questions.length} Correct!
              </h3>
              <p className="mt-1 text-xs font-semibold text-[var(--text-secondary)]">
                {score === questions.length
                  ? 'PERFECT SCORE! +10 bonus gems unlocked!'
                  : 'Great music knowledge — rewards added to your vault!'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border p-2.5" style={{borderColor: palette.border}}>
                <p className="font-mono-num text-lg font-black">+{rewardPreviewGems}</p>
                <p className="text-[10px] font-bold opacity-75">Gems</p>
              </div>
              <div className="rounded-xl border p-2.5" style={{borderColor: palette.border}}>
                <p className="font-mono-num text-lg font-black">+{rewardPreviewPts}</p>
                <p className="text-[10px] font-bold opacity-75">Bias Pts</p>
              </div>
              <div className="rounded-xl border p-2.5" style={{borderColor: palette.border}}>
                <p className="font-mono-num text-lg font-black">+{rewardPreviewXp}</p>
                <p className="text-[10px] font-bold opacity-75">Bias XP</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={restart}
                className="flex-1 rounded-xl border-2 py-2.5 text-sm font-black shadow-md"
                style={{background: palette.btnBg, color: palette.btnText, borderColor: palette.btnBorder}}
              >
                Play Another Round
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border px-4 py-2.5 text-sm font-bold"
                style={{borderColor: `${palette.border}80`}}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

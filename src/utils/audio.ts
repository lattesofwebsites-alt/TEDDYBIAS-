let ctx: AudioContext | null = null;
let ambientTimer: number | null = null;
let ambientNodes: AudioNode[] = [];

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

export function playTone(freq: number, duration = 0.14, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  click: (enabled = true) => {
    if (!enabled) return;
    playTone(520, 0.06, 'triangle', 0.05);
  },
  gem: (enabled = true) => {
    if (!enabled) return;
    playTone(784, 0.12, 'sine', 0.06, 0);
    playTone(1046.5, 0.2, 'sine', 0.06, 0.07);
  },
  found: (enabled = true) => {
    if (!enabled) return;
    playTone(659.25, 0.1, 'triangle', 0.07, 0);
    playTone(987.77, 0.14, 'sine', 0.07, 0.055);
  },
  miss: (enabled = true) => {
    if (!enabled) return;
    playTone(185, 0.14, 'sawtooth', 0.035);
  },
  roundWin: (enabled = true) => {
    if (!enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.28, 'triangle', 0.07, i * 0.085));
  },
  cardPull: (enabled = true, rarity = 'Common') => {
    if (!enabled) return;
    if (rarity === 'Legendary') {
      [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => playTone(f, 0.34, 'triangle', 0.08, i * 0.07));
    } else if (rarity === 'Mythical') {
      [440, 554.37, 659.25, 880].forEach((f, i) => playTone(f, 0.28, 'sine', 0.07, i * 0.08));
    } else if (rarity === 'Rare') {
      [392, 493.88, 587.33].forEach((f, i) => playTone(f, 0.22, 'triangle', 0.06, i * 0.07));
    } else {
      playTone(440, 0.14, 'sine', 0.06, 0);
      playTone(554.37, 0.18, 'sine', 0.06, 0.06);
    }
  },
  birthday: (enabled = true) => {
    if (!enabled) return;
    const notes = [392, 392, 440, 392, 523.25, 493.88];
    const times = [0, 0.18, 0.36, 0.62, 0.88, 1.16];
    notes.forEach((f, i) => playTone(f, 0.24, 'triangle', 0.07, times[i]));
  },
};

export function stopAmbient() {
  if (ambientTimer !== null) {
    window.clearInterval(ambientTimer);
    ambientTimer = null;
  }
  ambientNodes.forEach((node) => {
    try {
      node.disconnect();
    } catch {
      // ignore
    }
  });
  ambientNodes = [];
}

export function startAmbient(mode: 'none' | 'vinyl' | 'lofi' | 'chords') {
  stopAmbient();
  if (mode === 'none') return;
  const c = getCtx();
  if (!c) return;

  if (mode === 'vinyl') {
    const bufferSize = c.sampleRate * 2;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() < 0.0008 ? (Math.random() * 2 - 1) * 0.35 : (Math.random() * 2 - 1) * 0.012;
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    const gain = c.createGain();
    gain.gain.value = 0.09;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start();
    ambientNodes.push(noise, filter, gain);
    return;
  }

  const progressions =
    mode === 'chords'
      ? [
          [261.63, 329.63, 392.0, 493.88], // Cmaj7
          [220.0, 261.63, 329.63, 392.0], // Am7
          [174.61, 220.0, 261.63, 329.63], // Fmaj7
          [196.0, 246.94, 293.66, 349.23], // G7
        ]
      : [
          [293.66, 349.23, 440.0, 523.25], // Dm7
          [196.0, 246.94, 329.63, 349.23], // G13
          [261.63, 329.63, 392.0, 493.88], // Cmaj7
          [220.0, 261.63, 329.63, 392.0], // Am7
        ];

  let step = 0;
  const playChord = () => {
    const chord = progressions[step % progressions.length];
    chord.forEach((f, idx) => playTone(f, mode === 'lofi' ? 1.8 : 2.4, 'sine', 0.025, idx * 0.06));
    step++;
  };
  playChord();
  ambientTimer = window.setInterval(playChord, mode === 'lofi' ? 2200 : 2800);
}

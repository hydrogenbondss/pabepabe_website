import { ProductItem } from '../types/store';

export type ObjectSoundFeature =
  | {
      kind: 'notes';
      title: string;
      subtitle: string;
      notes: { label: string; freqHz: number }[];
      timbre: 'plucked' | 'kalimba';
    }
  | {
      kind: 'wind';
      title: string;
      subtitle: string;
      actionLabel: string;
      freqsHz: number[];
      timbre: 'flute' | 'ocarina' | 'horn';
    }
  | {
      kind: 'percussion';
      title: string;
      subtitle: string;
      actionLabel: string;
      mode: 'muyu' | 'shaker';
    }
  | {
      kind: 'switch';
      title: string;
      subtitle: string;
    };

export function getInteractiveObjectFeature(product: {
  handle: string;
  series: ProductItem['series'];
}): ObjectSoundFeature | null {
  const { handle } = product;

  if (handle === 'mini-kalimba') {
    return {
      kind: 'notes',
      title: 'Playable Kalimba Keys',
      subtitle: 'Tap a tine to hear spring-steel resonance',
      timbre: 'kalimba',
      notes: [
        { label: 'C5', freqHz: 523.25 },
        { label: 'E5', freqHz: 659.25 },
        { label: 'G5', freqHz: 783.99 },
        { label: 'A5', freqHz: 880.0 },
        { label: 'C6', freqHz: 1046.5 },
      ],
    };
  }

  if (handle === 'lyre-bag' || handle === 'lap-harp-bag-mini') {
    return {
      kind: 'notes',
      title: 'Tuned Acoustic Strings',
      subtitle: 'Pluck individual strings on the frame',
      timbre: 'plucked',
      notes: [
        { label: 'C4', freqHz: 329.63 },
        { label: 'G4', freqHz: 392.0 },
        { label: 'A4', freqHz: 440.0 },
        { label: 'C5', freqHz: 523.25 },
        { label: 'D5', freqHz: 587.33 },
      ],
    };
  }

  if (handle === 'fluet-boston' || handle === 'flute-soft-bag') {
    return {
      kind: 'wind',
      title: 'Transverse Flute Hardware',
      subtitle: 'Harmonic overtone preview of the brass keywork bar',
      actionLabel: 'Play Tone',
      timbre: 'flute',
      freqsHz: [587.33, 739.99, 880.0],
    };
  }

  if (handle === 'ocarina-bag') {
    return {
      kind: 'wind',
      title: 'Vessel Flute Acoustics',
      subtitle: 'Preview the warm ceramic ocarina chamber interval',
      actionLabel: 'Play Tone',
      timbre: 'ocarina',
      freqsHz: [523.25, 659.25, 783.99],
    };
  }

  if (handle === 'horn-bag') {
    return {
      kind: 'wind',
      title: 'Brass Horn Valve Study',
      subtitle: 'Soft coiled horn fifth preview',
      actionLabel: 'Play Tone',
      timbre: 'horn',
      freqsHz: [220.0, 329.63, 440.0],
    };
  }

  if (handle === 'muyu-aka-wooden-fish') {
    return {
      kind: 'percussion',
      title: 'Carved Temple Muyu',
      subtitle: 'Preview the hollow wood-block strike',
      actionLabel: 'Strike Block',
      mode: 'muyu',
    };
  }

  if (handle === 'shaker-bag') {
    return {
      kind: 'percussion',
      title: 'Acoustic Maraca Pods',
      subtitle: 'Preview the turned hardwood percussion shaker',
      actionLabel: 'Shake Pods',
      mode: 'shaker',
    };
  }

  if (handle === 'on-off') {
    return {
      kind: 'switch',
      title: 'Rocker Dark Mode Switch',
      subtitle: 'Toggle gallery spotlight contrast on the plate',
    };
  }

  return null;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playPluckedNote(freqHz: number, timbre: 'plucked' | 'kalimba'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = timbre === 'kalimba' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freqHz, now);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freqHz * 2, now);

    const decaySec = timbre === 'kalimba' ? 0.95 : 1.35;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.13, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + decaySec);

    harmonicGain.gain.setValueAtTime(0.001, now);
    harmonicGain.gain.exponentialRampToValueAtTime(timbre === 'kalimba' ? 0.045 : 0.035, now + 0.005);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0005, now + decaySec * 0.45);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + decaySec + 0.05);
    harmonic.stop(now + decaySec * 0.5 + 0.05);
  } catch {
    // Ignore audio context restrictions cleanly
  }
}

export function playWindChord(
  freqsHz: number[],
  timbre: 'flute' | 'ocarina' | 'horn'
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    freqsHz.forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = timbre === 'horn' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(timbre === 'horn' ? 0.09 : 0.08, start + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  } catch {
    // Ignore audio context errors cleanly
  }
}

export function playPercussionHit(mode: 'muyu' | 'shaker'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (mode === 'muyu') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(415, now + 0.075);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      return;
    }

    const bufferSize = Math.floor(ctx.sampleRate * 0.24);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(5200, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    whiteNoise.start(now);
    whiteNoise.stop(now + 0.24);
  } catch {
    // Ignore audio context errors cleanly
  }
}

export function playMechanicalClick(kind: 'switch-on' | 'switch-off' | 'latch'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'latch') {
      [0, 0.065].forEach((offset, idx) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 1320 : 960, t);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 640 : 480, t + 0.032);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.05);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const startFreq = kind === 'switch-on' ? 1480 : 1080;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.45, now + 0.022);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  } catch {
    // Ignore audio context errors cleanly
  }
}

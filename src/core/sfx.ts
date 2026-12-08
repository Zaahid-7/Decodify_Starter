/**
 * Tiny synthesized sound effects — no audio files, no licensing, works offline.
 *
 * Every call is guarded: no-ops when WebAudio is unavailable (SSR, blocked,
 * headless tests) or when muted. Browsers require a user gesture before audio
 * can start; the first key press / tap in a scene is enough. Toggle with `M`.
 *
 * Sound is purely additive — the game plays fine with every sound removed.
 */

export type SfxName =
  | 'coin'
  | 'stomp'
  | 'split'
  | 'pop'
  | 'hurt'
  | 'spring'
  | 'complete'
  | 'jump'
  | 'shoot';

const MUTE_KEY = 'decodify.muted.v1';

let audioCtx: AudioContext | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMuted(value: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    // Storage can be disabled; muting still works for this session.
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  writeMuted(value);
}

export function toggleMuted(): boolean {
  setMuted(!muted);
  return muted;
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const scope = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = scope.AudioContext ?? scope.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx ??= new Ctor();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

interface ToneOptions {
  freq: number;
  /** Seconds. */
  duration?: number;
  type?: OscillatorType;
  /** Target frequency for a sweep. */
  sweepTo?: number;
  /** Peak gain 0..1. */
  volume?: number;
  /** Seconds to delay start. */
  delay?: number;
}

function tone(ac: AudioContext, options: ToneOptions): void {
  const { freq, duration = 0.09, type = 'square', sweepTo, volume = 0.08, delay = 0 } = options;
  const start = ac.currentTime + delay;
  const end = start + duration;

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(1, freq), start);
  if (sweepTo && sweepTo > 0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), end);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

/** Play a named effect. Never throws. */
export function playSfx(name: SfxName): void {
  if (muted) return;
  try {
    const ac = getContext();
    if (!ac) return;

    switch (name) {
      case 'coin':
        tone(ac, { freq: 1046, duration: 0.05, type: 'square', volume: 0.05 });
        tone(ac, { freq: 1568, duration: 0.07, type: 'square', volume: 0.05, delay: 0.05 });
        break;
      case 'stomp':
        tone(ac, { freq: 180, sweepTo: 70, duration: 0.12, type: 'triangle', volume: 0.12 });
        break;
      case 'split':
        tone(ac, { freq: 523, duration: 0.05, type: 'square', volume: 0.05 });
        tone(ac, { freq: 659, duration: 0.05, type: 'square', volume: 0.05, delay: 0.05 });
        tone(ac, { freq: 784, duration: 0.06, type: 'square', volume: 0.05, delay: 0.1 });
        break;
      case 'pop':
        tone(ac, { freq: 880, sweepTo: 1320, duration: 0.07, type: 'sine', volume: 0.07 });
        break;
      case 'hurt':
        tone(ac, { freq: 320, sweepTo: 110, duration: 0.22, type: 'sawtooth', volume: 0.09 });
        break;
      case 'spring':
        tone(ac, { freq: 300, sweepTo: 900, duration: 0.16, type: 'sine', volume: 0.08 });
        break;
      case 'complete':
        tone(ac, { freq: 523, duration: 0.09, type: 'square', volume: 0.05 });
        tone(ac, { freq: 659, duration: 0.09, type: 'square', volume: 0.05, delay: 0.09 });
        tone(ac, { freq: 784, duration: 0.09, type: 'square', volume: 0.05, delay: 0.18 });
        tone(ac, { freq: 1046, duration: 0.14, type: 'square', volume: 0.05, delay: 0.27 });
        break;
      case 'jump':
        tone(ac, { freq: 300, sweepTo: 520, duration: 0.09, type: 'sine', volume: 0.05 });
        break;
      case 'shoot':
        tone(ac, { freq: 900, sweepTo: 260, duration: 0.08, type: 'square', volume: 0.045 });
        break;
    }
  } catch {
    // Audio must never break gameplay.
  }
}

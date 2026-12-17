"use client";

/**
 * Synthesized Apple-style subtle UI sound cues powered by the Web Audio API.
 * Zero external audio files, zero bundle overhead, and completely silent when
 * disabled in Settings -> Notifications -> Subtle UI sound cues.
 */

const STORAGE_KEY = "shipdesk:sound-cues";

let audioCtx: AudioContext | null = null;
let enabledCache: boolean | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {
      // Autoplay policies may block until next user gesture
    });
  }

  return audioCtx;
}

export function isSoundCuesEnabled(): boolean {
  if (enabledCache !== null) return enabledCache;
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "0") {
      enabledCache = false;
      return false;
    }
    if (raw === "1") {
      enabledCache = true;
      return true;
    }
  } catch {
    // Ignore storage access issues
  }
  enabledCache = true;
  return true;
}

export function setSoundCuesEnabled(enabled: boolean): void {
  enabledCache = enabled;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // Ignore storage access issues
  }
}

/** Crisp 18ms macOS tactile detent tick (switches, reopening tasks, subtle clicks) */
export function playUiTick(force = false): void {
  if (!force && !isSoundCuesEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1400, now);
  filter.Q.setValueAtTime(1.6, now);

  osc.type = "triangle";
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.025);
}

/** Warm ascending two-note Apple-style marimba tap for completing a task */
export function playTaskComplete(): void {
  if (!isSoundCuesEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 587.33, offset: 0, dur: 0.09, peak: 0.055 }, // D5
    { freq: 880.0, offset: 0.055, dur: 0.14, peak: 0.06 }, // A5
  ];

  for (const n of notes) {
    const start = now + n.offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(n.freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(n.peak, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + n.dur + 0.01);
  }
}

/** Soft upward air-pop when sending a chat message */
export function playMessageSent(): void {
  if (!isSoundCuesEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(720, now + 0.055);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.075);
}

/** Gentle warm glass chime when a new Realtime message arrives */
export function playMessageReceived(): void {
  if (!isSoundCuesEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const tones = [
    { freq: 659.25, offset: 0, dur: 0.11, peak: 0.045 }, // E5
    { freq: 783.99, offset: 0.07, dur: 0.16, peak: 0.042 }, // G5
  ];

  for (const t of tones) {
    const start = now + t.offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(t.freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(t.peak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + t.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + t.dur + 0.01);
  }
}

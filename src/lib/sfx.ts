const STORAGE_KEY = "as_sfx_enabled";

let ctx: AudioContext | null = null;
let enabled = true;
let initialized = false;
let lastHoverAt = 0;

function readInitialPref(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw === "1";
  } catch {
    return true;
  }
}

export function isSoundEnabled(): boolean {
  if (!initialized) {
    enabled = readInitialPref();
    initialized = true;
  }
  return enabled;
}

export function setSoundEnabled(next: boolean): void {
  initialized = true;
  enabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
  if (next) {
    unlockAudio();
    playToggleOn();
  }
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!isSoundEnabled()) return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function unlockAudio(): void {
  if (typeof window === "undefined" || !isSoundEnabled()) return;
  const c = getContext();
  if (c && c.state === "suspended") {
    c.resume().catch(() => {});
  }
}

function tone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
  delay = 0,
): void {
  const c = getContext();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.008, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(duration: number, volume: number, filterHz: number): void {
  const c = getContext();
  if (!c) return;
  const sampleCount = Math.max(1, Math.floor(c.sampleRate * duration));
  const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }
  const source = c.createBufferSource();
  source.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterHz;
  filter.Q.value = 1.6;

  const gain = c.createGain();
  const now = c.currentTime;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  source.start(now);
}

/** Crisp subtle micro-tick on hovering interactive controls. */
export function playHover(): void {
  const now = performance.now();
  if (now - lastHoverAt < 85) return;
  lastHoverAt = now;
  tone(920, 1180, 0.026, 0.018, "sine");
}

/** Punchy tactile detent click for primary buttons and links. */
export function playClick(): void {
  tone(220, 95, 0.055, 0.05, "triangle");
  tone(1320, 880, 0.022, 0.022, "sine");
}

/** Clean dual-tone chime when selecting a tab, skill, or state. */
export function playSelect(): void {
  tone(494, 523, 0.08, 0.04, "sine");
  tone(740, 784, 0.11, 0.032, "sine", 0.03);
}

/** Soft toggle tick for expanding/collapsing folders. */
export function playFolder(open: boolean): void {
  if (open) {
    tone(320, 560, 0.065, 0.038, "triangle");
    noiseBurst(0.04, 0.02, 2200);
  } else {
    tone(520, 290, 0.065, 0.032, "triangle");
  }
}

/** Tactile cable jack snap for Patch Bay Integrations. */
export function playPlug(connected: boolean): void {
  if (connected) {
    noiseBurst(0.03, 0.045, 2800);
    tone(180, 92, 0.045, 0.06, "triangle");
    tone(440, 880, 0.12, 0.042, "sine", 0.025);
  } else {
    noiseBurst(0.025, 0.03, 1400);
    tone(540, 210, 0.085, 0.04, "sine");
  }
}

/** Subtle Spider-Sense sub-bass ripple when pulsing the ParticleAgent. */
export function playPulse(): void {
  tone(110, 52, 0.24, 0.075, "sine");
  tone(330, 660, 0.18, 0.03, "sine", 0.02);
  tone(990, 1480, 0.14, 0.014, "sine", 0.05);
}

/** Rising sweep blip when replaying blueprint or red-pen animations. */
export function playReplay(): void {
  tone(280, 620, 0.11, 0.04, "triangle");
  tone(560, 980, 0.12, 0.026, "sine", 0.04);
}

/** Crisp double-ping confirmation when copying email. */
export function playCopy(): void {
  tone(660, 660, 0.065, 0.04, "sine");
  tone(990, 1046, 0.12, 0.042, "sine", 0.065);
}

/** Short soft chime when enabling audio. */
function playToggleOn(): void {
  tone(523, 659, 0.08, 0.042, "sine");
  tone(784, 1046, 0.11, 0.035, "sine", 0.055);
}

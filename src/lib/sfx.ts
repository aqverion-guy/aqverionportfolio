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

function noiseBurst(
  duration: number,
  volume: number,
  filterHz: number,
  delay = 0,
  q = 1.6,
): void {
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
  filter.Q.value = q;

  const gain = c.createGain();
  const now = c.currentTime + delay;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.006, duration * 0.2));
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
  tone(920, 1180, 0.026, 0.016, "sine");
}

/** Punchy tactile detent click for primary buttons and links. */
export function playClick(): void {
  tone(220, 95, 0.055, 0.048, "triangle");
  tone(1320, 880, 0.022, 0.02, "sine");
}

/** Clean dual-tone chime when selecting a tab or filter. */
export function playSelect(): void {
  tone(494, 523, 0.08, 0.038, "sine");
  tone(740, 784, 0.11, 0.03, "sine", 0.03);
}

/** Twilight down-sweep for Dark mode or warm sunlight rising chord for Light mode. */
export function playThemeSwitch(toDark: boolean): void {
  if (toDark) {
    tone(740, 330, 0.16, 0.042, "sine");
    tone(523, 247, 0.18, 0.032, "triangle", 0.035);
  } else {
    tone(440, 659, 0.14, 0.04, "sine");
    tone(659, 988, 0.17, 0.032, "sine", 0.04);
  }
}

/** Architectural drafting sweep when replaying the Blueprint Hero. */
export function playDraftingSweep(): void {
  noiseBurst(0.075, 0.028, 3200, 0, 2.2);
  tone(330, 440, 0.06, 0.03, "sine", 0.02);
  tone(523, 659, 0.07, 0.028, "sine", 0.065);
  tone(784, 1046, 0.1, 0.026, "sine", 0.11);
}

/** Clean save-to-disk latch for Resume / CV download buttons. */
export function playDownload(): void {
  tone(784, 523, 0.09, 0.04, "sine");
  tone(523, 392, 0.11, 0.036, "triangle", 0.05);
}

/** Crisp felt-tip red marker pen scratch for RedPenText replay. */
export function playPenScratch(): void {
  noiseBurst(0.055, 0.042, 2900, 0, 2.6);
  noiseBurst(0.065, 0.048, 3600, 0.075, 2.4);
  tone(820, 460, 0.045, 0.022, "triangle", 0.075);
}

/** Tuned neural state audio signature for ParticleAgent actions. */
export function playAgentState(state: string): void {
  switch (state) {
    case "listening":
      tone(440, 587, 0.12, 0.036, "sine");
      tone(880, 880, 0.09, 0.018, "sine", 0.04);
      break;
    case "thinking":
      tone(392, 415, 0.08, 0.034, "sine");
      tone(587, 622, 0.11, 0.028, "sine", 0.065);
      break;
    case "voice":
    case "speaking":
      tone(360, 520, 0.08, 0.034, "triangle");
      tone(520, 440, 0.09, 0.024, "sine", 0.05);
      break;
    case "research":
    case "review":
    case "analyse":
      noiseBurst(0.035, 0.022, 2600, 0, 1.8);
      tone(520, 680, 0.08, 0.03, "sine", 0.015);
      break;
    case "reading":
      noiseBurst(0.045, 0.024, 1900, 0, 1.5);
      tone(420, 480, 0.075, 0.022, "triangle", 0.02);
      break;
    case "streaming":
    case "executing":
      noiseBurst(0.02, 0.028, 3200, 0, 2.2);
      tone(640, 720, 0.035, 0.022, "square", 0.01);
      noiseBurst(0.02, 0.024, 2800, 0.045, 2.0);
      break;
    case "error":
      tone(290, 180, 0.14, 0.042, "sawtooth");
      tone(220, 150, 0.14, 0.032, "square", 0.05);
      break;
    case "asleep":
      tone(392, 246, 0.18, 0.028, "sine");
      break;
    case "greeting":
      tone(494, 659, 0.09, 0.034, "sine");
      tone(659, 784, 0.11, 0.03, "sine", 0.06);
      break;
    case "excited":
      tone(523, 784, 0.08, 0.038, "triangle");
      tone(784, 1046, 0.12, 0.034, "sine", 0.05);
      break;
    case "success":
      tone(523, 523, 0.07, 0.036, "sine");
      tone(659, 659, 0.07, 0.036, "sine", 0.045);
      tone(784, 1046, 0.14, 0.04, "sine", 0.09);
      break;
    case "uploading":
      tone(340, 760, 0.14, 0.036, "sine");
      tone(680, 1120, 0.12, 0.022, "triangle", 0.05);
      break;
    case "downloading":
      tone(780, 360, 0.14, 0.036, "sine");
      tone(440, 290, 0.1, 0.024, "triangle", 0.06);
      break;
    case "connecting":
      tone(440, 660, 0.07, 0.03, "sine");
      tone(660, 880, 0.09, 0.028, "sine", 0.06);
      tone(880, 660, 0.08, 0.022, "sine", 0.12);
      break;
    case "waking":
      tone(294, 440, 0.16, 0.03, "sine");
      tone(440, 659, 0.16, 0.028, "sine", 0.09);
      break;
    case "working":
      tone(340, 680, 0.09, 0.042, "triangle");
      tone(680, 920, 0.08, 0.024, "sine", 0.045);
      break;
    case "idle":
    default:
      tone(420, 310, 0.09, 0.032, "sine");
      break;
  }
}

/** Laminated card deck slide for IsometricCardStack navigation. */
export function playCardSlide(delta = 1): void {
  noiseBurst(0.042, 0.026, delta >= 0 ? 2400 : 1700, 0, 1.4);
  if (delta >= 0) {
    tone(310, 480, 0.075, 0.034, "sine", 0.01);
  } else {
    tone(460, 290, 0.075, 0.034, "sine", 0.01);
  }
}

/** Expanding open / settling close tones for Project and Resume modals. */
export function playModal(open: boolean): void {
  if (open) {
    tone(330, 494, 0.1, 0.038, "sine");
    tone(494, 659, 0.13, 0.034, "sine", 0.04);
  } else {
    tone(523, 330, 0.09, 0.034, "sine");
    tone(330, 220, 0.11, 0.026, "triangle", 0.035);
  }
}

/** Tuned pentatonic signal pulse for Math-to-Code SignalPathDiagram nodes. */
export function playSignalNote(index: number): void {
  const notes = [523.25, 587.33, 659.25, 783.99];
  const f = notes[Math.abs(index) % notes.length];
  tone(f * 0.75, f, 0.08, 0.038, "sine");
  tone(f, f * 1.25, 0.13, 0.026, "sine", 0.045);
}

/** Distinct audio signatures matching each of the 15 Tech Visualizations. */
export function playTechSim(vizId: string): void {
  switch (vizId) {
    case "computer-vision":
      // Camera shutter double-snap
      noiseBurst(0.024, 0.048, 3400, 0, 2.0);
      tone(1100, 480, 0.025, 0.03, "triangle", 0);
      noiseBurst(0.028, 0.052, 2600, 0.055, 1.8);
      tone(920, 380, 0.03, 0.03, "triangle", 0.055);
      break;
    case "robotics":
      // Mechanical servo sweep
      tone(240, 480, 0.085, 0.042, "sawtooth");
      tone(480, 340, 0.095, 0.032, "triangle", 0.075);
      break;
    case "quantum-computing":
      // Interfering detuned superposition bell
      tone(880, 876, 0.18, 0.032, "sine");
      tone(887, 882, 0.18, 0.028, "sine", 0.01);
      break;
    case "blockchain":
      // Cryptographic hash block lock clunk
      tone(170, 96, 0.06, 0.055, "triangle");
      tone(520, 520, 0.09, 0.03, "sine", 0.04);
      break;
    case "gpu-computing":
      // Parallel SIMD 3-burst compute chirp
      tone(580, 620, 0.04, 0.028, "triangle", 0);
      tone(760, 820, 0.04, 0.028, "triangle", 0.028);
      tone(980, 1080, 0.055, 0.03, "sine", 0.056);
      break;
    case "cybersecurity":
      // Zero-trust firewall shield ping
      tone(310, 620, 0.07, 0.04, "triangle");
      noiseBurst(0.03, 0.03, 2900, 0.045, 2.2);
      break;
    case "reinforcement-learning":
      // Positive reward feedback jump
      tone(659, 659, 0.065, 0.038, "sine");
      tone(988, 1046, 0.12, 0.038, "sine", 0.055);
      break;
    case "generative-ai":
      // Crystalline denoising bloom chord
      noiseBurst(0.05, 0.02, 4200, 0, 1.5);
      tone(392, 587, 0.12, 0.032, "sine", 0.02);
      tone(587, 880, 0.14, 0.028, "sine", 0.05);
      break;
    case "database-indexing":
      // 3-hop B-Tree traversal seek
      tone(780, 740, 0.035, 0.03, "sine", 0);
      tone(620, 580, 0.035, 0.03, "sine", 0.045);
      tone(880, 920, 0.06, 0.036, "sine", 0.09);
      break;
    case "neural-networks":
    case "transformer":
    case "rag-architecture":
      // Synaptic network harmonic ping
      tone(440, 660, 0.08, 0.036, "sine");
      tone(660, 990, 0.11, 0.028, "sine", 0.035);
      break;
    case "data-pipelines":
    case "distributed-computing":
    case "cloud-computing":
    default:
      // Smooth streaming packet pop
      tone(390, 720, 0.075, 0.036, "sine");
      noiseBurst(0.025, 0.022, 2200, 0.02, 1.8);
      break;
  }
}

/** Staggered pneumatic slab separation / collapse for ExplodedProductStack. */
export function playExplodeStack(exploded: boolean): void {
  if (exploded) {
    noiseBurst(0.05, 0.025, 2100, 0, 1.4);
    tone(260, 390, 0.06, 0.03, "sine", 0);
    tone(330, 494, 0.06, 0.028, "sine", 0.04);
    tone(440, 659, 0.07, 0.026, "sine", 0.08);
    tone(587, 880, 0.09, 0.024, "sine", 0.12);
  } else {
    tone(660, 440, 0.05, 0.026, "triangle", 0);
    tone(440, 290, 0.05, 0.028, "triangle", 0.04);
    tone(260, 140, 0.065, 0.04, "triangle", 0.08);
  }
}

/** Soft toggle tick with paper rustle for expanding/collapsing folders. */
export function playFolder(open: boolean): void {
  if (open) {
    tone(320, 560, 0.065, 0.038, "triangle");
    noiseBurst(0.04, 0.02, 2200);
  } else {
    tone(520, 290, 0.065, 0.032, "triangle");
  }
}

/** Crisp mechanical keyboard keycap tap when opening code files in Explorer. */
export function playCodeFile(): void {
  noiseBurst(0.018, 0.032, 2800, 0, 2.2);
  tone(165, 85, 0.035, 0.042, "triangle");
}

/** Tactile 1/4" cable jack snap for Patch Bay Integrations. */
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

/** Iconic Spider-Man web-shot "THWIP!" + paper tear when shooting a web in the footer. */
export function playWebThwip(): void {
  // Pressurized nozzle snap + elastic silk zip
  noiseBurst(0.055, 0.065, 3600, 0, 2.4);
  tone(520, 1560, 0.075, 0.038, "triangle", 0);
  tone(220, 90, 0.06, 0.045, "sine", 0.01);
  // Crisp paper rip rustle as the fresh edge tears open
  noiseBurst(0.11, 0.035, 1900, 0.12, 1.3);
}

/** Rising sweep blip when replaying animations. */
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

/** Mechanical lock unlatch + pressurized airlock vent when spacecraft doors part open. */
export function playAirlockOpen(): void {
  // Heavy bolt disengagement clunk
  tone(150, 74, 0.075, 0.048, "triangle", 0);
  tone(420, 260, 0.055, 0.025, "square", 0.02);
  // Hydraulic hiss & seal release as left/right doors part
  noiseBurst(0.24, 0.032, 1650, 0.1, 1.15);
  tone(210, 118, 0.22, 0.028, "sine", 0.11);
}

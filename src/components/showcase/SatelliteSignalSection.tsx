import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Pause,
  Play,
  Radar,
  Radio,
  Satellite,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { playSelect, playSignalNote } from '../../lib/sfx';
import DottedSpinGlobe, { type GlobeMarker } from '../ui/dotted-spin-globe';

interface ExtractionStep {
  title: string;
  detail: string;
}

interface SatelliteMode {
  id: string;
  label: string;
  band: string;
  orbit: string;
  icon: LucideIcon;
  accent: string;
  initialLon: number;
  headline: string;
  summary: string;
  metrics: { value: string; label: string }[];
  steps: [ExtractionStep, ExtractionStep, ExtractionStep];
  markers: (GlobeMarker & { region: string })[];
  arcs: [number, number][];
}

const SATELLITE_MODES: SatelliteMode[] = [
  {
    id: 'sar',
    label: 'Earth Radar (SAR)',
    band: 'X / C-Band · 5.4–9.6 GHz',
    orbit: 'LEO · 540 km',
    icon: Radar,
    accent: '#1e6bff',
    initialLon: 15,
    headline: 'Piercing clouds to map terrain & water',
    summary:
      'Low-Earth orbit satellites beam short microwave pulses toward Earth and listen for the returning echoes—rebuilding flood lines, soil moisture, and city movement day or night.',
    metrics: [
      { value: '540 km', label: 'orbit altitude' },
      { value: '8 min', label: 'pass window' },
      { value: '0.5 m', label: 'ground resolution' },
    ],
    steps: [
      {
        title: '01 · Sweep & Bounce',
        detail:
          'Active radar sweeps across a 250 km ground swath, bouncing microwaves through thick storm clouds and darkness.',
      },
      {
        title: '02 · Polar Dish Downlink',
        detail:
          'Compressed I/Q radar bursts beam down at gigabit speeds whenever the orbit crosses high-latitude dishes like Svalbard.',
      },
      {
        title: '03 · Doppler De-Speckle',
        detail:
          'Ground pipelines compensate for 7.5 km/s satellite motion and filter speckle noise so AI models read clean surface height.',
      },
    ],
    markers: [
      { lat: 78.23, lon: 15.41, label: 'Svalbard', region: 'Polar Dish', size: 1.35 },
      { lat: 13.03, lon: 77.57, label: 'Bengaluru', region: 'ISRO Track', size: 1.3 },
      { lat: 40.71, lon: -74.0, label: 'New York', region: 'Urban Scan', size: 1.15 },
      { lat: -3.1, lon: -60.02, label: 'Manaus', region: 'Canopy Radar', size: 1.15 },
      { lat: 35.68, lon: 139.69, label: 'Tokyo', region: 'Quake Array', size: 1.2 },
      { lat: -1.29, lon: 36.82, label: 'Nairobi', region: 'Rift Monitor', size: 1.1 },
      { lat: -33.87, lon: 151.21, label: 'Sydney', region: 'Coast Guard', size: 1.1 },
    ],
    arcs: [
      [0, 1],
      [1, 4],
      [4, 6],
      [0, 2],
      [2, 3],
      [5, 1],
      [0, 5],
    ],
  },
  {
    id: 'gnss',
    label: 'GPS & Timing',
    band: 'L-Band · 1.575 GHz',
    orbit: 'MEO · 20,200 km',
    icon: Satellite,
    accent: '#e62429',
    initialLon: -45,
    headline: 'Triangulating nanosecond radio ticks',
    summary:
      'Medium-Earth orbit constellations continuously broadcast atomic-clock timestamps. Receivers extract weak spread-spectrum signals from beneath thermal noise by correlating exact PRN codes.',
    metrics: [
      { value: '31+', label: 'active satellites' },
      { value: '14 ns', label: 'clock precision' },
      { value: '< 30 cm', label: 'RTK lock' },
    ],
    steps: [
      {
        title: '01 · Atomic Time Stamps',
        detail:
          'Rubidium clocks onboard imprint exact emission time onto pseudorandom binary carrier waves across the globe.',
      },
      {
        title: '02 · Correlator Lock',
        detail:
          'Your receiver shifts local code copies in microsecond steps until four satellite signals spike cleanly above static.',
      },
      {
        title: '03 · Ionosphere Cancel',
        detail:
          'Dual-frequency ground stations measure how the upper atmosphere bends the wave and subtract timing drift automatically.',
      },
    ],
    markers: [
      { lat: 38.83, lon: -104.82, label: 'Colorado', region: 'Master Ctrl', size: 1.35 },
      { lat: 51.5, lon: -0.12, label: 'London', region: 'Timing Hub', size: 1.2 },
      { lat: 48.14, lon: 11.58, label: 'Munich', region: 'Galileo Ops', size: 1.25 },
      { lat: 1.35, lon: 103.82, label: 'Singapore', region: 'Port RTK', size: 1.2 },
      { lat: -33.92, lon: 18.42, label: 'Cape Town', region: 'South Ref', size: 1.1 },
      { lat: -15.79, lon: -47.88, label: 'Brasília', region: 'Augment', size: 1.1 },
      { lat: 35.68, lon: 139.69, label: 'Tokyo', region: 'Michibiki', size: 1.25 },
    ],
    arcs: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 6],
      [0, 5],
      [5, 4],
      [4, 2],
    ],
  },
  {
    id: 'relay',
    label: 'Global Telemetry Relay',
    band: 'Optical Laser + Ka-Band',
    orbit: 'Mesh + GEO · 35,786 km',
    icon: Radio,
    accent: '#1e6bff',
    initialLon: 55,
    headline: 'Pulling whisper-quiet packets from deep noise',
    summary:
      'When remote ocean ships, aircraft, or deep-space probes transmit tiny milliwatt signals, phased-array antennas amplify the beam and laser cross-links route packets around the planet.',
    metrics: [
      { value: '-132 dBm', label: 'noise floor lock' },
      { value: '100 Gbps', label: 'laser crosslink' },
      { value: '99.98%', label: 'LDPC recovery' },
    ],
    steps: [
      {
        title: '01 · Beamforming Gain',
        detail:
          'Steered phased arrays align hundreds of tiny receiver elements in phase to boost faint ground beacons while rejecting interference.',
      },
      {
        title: '02 · Parity Reconstruction',
        detail:
          'Low-density parity check decoders repair packets corrupted by rain fade or solar bursts without needing re-transmission.',
      },
      {
        title: '03 · Optical Cross-Link',
        detail:
          'Satellites shoot infrared laser links between neighbors over empty oceans until reaching a coastal fiber gateway.',
      },
    ],
    markers: [
      { lat: 40.42, lon: -3.7, label: 'Madrid', region: 'DSN Hub', size: 1.3 },
      { lat: 35.42, lon: -116.89, label: 'Goldstone', region: 'Deep Dish', size: 1.3 },
      { lat: -35.4, lon: 148.98, label: 'Canberra', region: 'South Dish', size: 1.3 },
      { lat: 19.07, lon: 72.87, label: 'Mumbai', region: 'Fiber Gate', size: 1.2 },
      { lat: -20.16, lon: 57.5, label: 'Mauritius', region: 'Ocean Relay', size: 1.1 },
      { lat: -33.45, lon: -70.66, label: 'Santiago', region: 'Andes Array', size: 1.15 },
      { lat: 51.5, lon: -0.12, label: 'London', region: 'Core Trunk', size: 1.15 },
    ],
    arcs: [
      [1, 0],
      [0, 6],
      [0, 3],
      [3, 4],
      [4, 2],
      [1, 5],
      [5, 0],
    ],
  },
  {
    id: 'climate',
    label: 'Weather & Ocean Buoys',
    band: 'IR + UHF Argos · 16 Bands',
    orbit: 'Sun-Sync · 830 km',
    icon: Waves,
    accent: '#e62429',
    initialLon: -95,
    headline: 'Fusing infrared heat maps with drifting ocean sensors',
    summary:
      'Polar-orbiting weather craft capture 16 thermal light channels while listening for thousands of floating ocean buoys—extracting barometric pressure, sea heat, and cyclone shear.',
    metrics: [
      { value: '16 ch', label: 'spectral IR' },
      { value: '4,000+', label: 'ocean floats' },
      { value: '15 min', label: 'grid refresh' },
    ],
    steps: [
      {
        title: '01 · Thermal Radiometry',
        detail:
          'Split mirrors direct Earth heat onto cooled infrared detectors that separate water vapor, CO₂, and surface ocean temperature.',
      },
      {
        title: '02 · Buoy Uplink Harvest',
        detail:
          'As each craft crosses the equator and poles, it scoops burst telemetry packets from battery-powered drifting buoys below.',
      },
      {
        title: '03 · Blackbody Calibration',
        detail:
          'Every scan compares raw counts against onboard cold-space and warm targets so neural weather models ingest calibrated truth.',
      },
    ],
    markers: [
      { lat: 25.76, lon: -80.19, label: 'Miami', region: 'Hurricane Center', size: 1.3 },
      { lat: 50.72, lon: -3.53, label: 'Exeter', region: 'Met Supercomp', size: 1.2 },
      { lat: 43.6, lon: 1.44, label: 'Toulouse', region: 'Buoy Assimilation', size: 1.25 },
      { lat: 28.61, lon: 77.21, label: 'New Delhi', region: 'Monsoon Net', size: 1.25 },
      { lat: -37.81, lon: 144.96, label: 'Melbourne', region: 'Southern Ocean', size: 1.15 },
      { lat: 21.31, lon: -157.86, label: 'Honolulu', region: 'Pacific Array', size: 1.2 },
      { lat: 69.65, lon: 18.96, label: 'Tromsø', region: 'Arctic Swath', size: 1.2 },
    ],
    arcs: [
      [0, 5],
      [0, 1],
      [1, 2],
      [2, 6],
      [2, 3],
      [3, 4],
      [5, 4],
    ],
  },
];

export function SatelliteSignalSection() {
  const reduced = useReducedMotion();
  const [modeIndex, setModeIndex] = useState(0);
  const [spinSpeed, setSpinSpeed] = useState<number>(8);

  const mode = SATELLITE_MODES[modeIndex];

  const cycleSpin = () => {
    playSelect();
    setSpinSpeed((s) => (s === 8 ? 3 : s === 3 ? 0 : 8));
  };

  const spinLabel =
    spinSpeed === 8 ? 'Normal Orbit' : spinSpeed === 3 ? 'Slow Inspect' : 'Orbit Paused';

  return (
    <section
      id="satellites"
      className="relative overflow-x-clip border-b border-black/[0.08] bg-[#f4f6fb] bg-city-grid py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#07090f]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header + Constellation Mode Selector */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="font-mono-tech mb-3 text-xs tracking-[0.16em] text-[#1e6bff]">
              ORBITAL TELEMETRY &amp; SIGNAL EXTRACTION
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0c1220] sm:text-5xl dark:text-[#f5f7ff]">
              HOW SATELLITES EXTRACT SIGNALS AROUND THE WORLD
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#58657a] sm:text-base dark:text-[#9299aa]">
              Switch orbital networks below to trace how satellites capture raw radio, radar, and thermal energy across continents, clean out atmospheric noise, and route telemetry to Earth.
            </p>
          </div>

          <button
            type="button"
            data-sfx-custom
            onClick={cycleSpin}
            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-black/[0.1] bg-white px-4 py-2 text-xs font-semibold text-[#0c1220] transition-colors hover:border-[#1e6bff] dark:border-white/[0.12] dark:bg-[#10131d] dark:text-[#f5f7ff] dark:hover:border-[#1e6bff] whitespace-nowrap shrink-0"
          >
            {spinSpeed === 0 ? (
              <Play className="size-3.5 text-[#e62429]" />
            ) : (
              <Pause className="size-3.5 text-[#1e6bff]" />
            )}
            <span>{spinLabel}</span>
          </button>
        </motion.div>

        {/* 4 Signal Network Tabs */}
        <div
          role="tablist"
          aria-label="Satellite signal extraction modes"
          className="mb-8 grid grid-cols-2 gap-2.5 lg:grid-cols-4"
        >
          {SATELLITE_MODES.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === modeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-sfx-custom
                aria-selected={active}
                onClick={() => {
                  playSignalNote(idx);
                  setModeIndex(idx);
                }}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-all ${
                  active
                    ? 'border-[#1e6bff]/75 bg-white shadow-xs dark:border-[#1e6bff]/75 dark:bg-[#10131d] dark:shadow-none'
                    : 'border-black/[0.08] bg-white/60 text-[#58657a] hover:border-black/20 hover:bg-white dark:border-white/[0.08] dark:bg-[#10131d]/55 dark:text-[#9299aa] dark:hover:border-white/20 dark:hover:bg-[#10131d]'
                }`}
              >
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-lg border border-black/[0.07] bg-[#f4f6fb] dark:border-white/[0.08] dark:bg-[#07090f]"
                  style={{ color: active ? item.accent : undefined }}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="font-display block truncate text-xs font-bold text-[#0c1220] sm:text-sm dark:text-[#f5f7ff]">
                    {item.label}
                  </span>
                  <span className="font-mono-tech block truncate text-[10px] text-[#58657a] dark:text-[#9299aa]">
                    {item.orbit}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Interactive Stage */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Signal Extraction Breakdown */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode.id}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-black/[0.09] bg-white p-6 shadow-xs sm:p-7 dark:border-white/[0.09] dark:bg-[#10131d] dark:shadow-none"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase"
                    style={{ color: mode.accent }}
                  >
                    {mode.band}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#58657a] dark:text-[#9299aa]">
                    {mode.orbit}
                  </span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#0c1220] sm:text-3xl dark:text-[#f5f7ff]">
                  {mode.headline}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#334155] dark:text-[#c5cbe0]">
                  {mode.summary}
                </p>

                {/* Key Telemetry Metrics */}
                <dl className="mt-6 grid grid-cols-3 gap-3">
                  {mode.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-black/[0.07] bg-[#f4f6fb] p-3 dark:border-white/[0.08] dark:bg-[#0c101b]"
                    >
                      <dt className="font-mono-tech text-[10px] tracking-[0.08em] uppercase text-[#58657a] dark:text-[#9299aa]">
                        {m.label}
                      </dt>
                      <dd className="font-display mt-1 text-base font-extrabold tabular-nums text-[#0c1220] sm:text-lg dark:text-[#f5f7ff]">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* 3-Step Signal Extraction Pipeline */}
                <div className="mt-6 space-y-3 border-t border-black/[0.08] pt-5 dark:border-white/[0.08]">
                  {mode.steps.map((step, i) => (
                    <div key={step.title} className="flex items-start gap-3">
                      <ArrowRight
                        className="mt-1 size-3.5 shrink-0"
                        style={{ color: i === 1 ? '#e62429' : mode.accent }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-[#0c1220] dark:text-[#f5f7ff]">
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Interactive Dotted Spin Globe with Spider-Verse Dual Rim */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-black/[0.09] bg-white/85 p-5 shadow-xs sm:p-7 dark:border-white/[0.09] dark:bg-[#10131d]/90 dark:shadow-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(52% 58% at 18% 45%, rgba(230, 36, 41, 0.14) 0%, transparent 72%), radial-gradient(52% 58% at 84% 52%, rgba(30, 107, 255, 0.14) 0%, transparent 72%)',
                }}
              />

              <div className="relative z-10 mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono-tech text-[#58657a] dark:text-[#9299aa]">
                  <Compass className="size-3.5 text-[#e62429]" />
                  <span>{mode.markers.length} Active Ground Stations</span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#e62429] dark:text-[#ff595e]">
                  Drag or Arrow Keys to Rotate
                </span>
              </div>

              <div className="relative z-10 mx-auto max-w-[440px]">
                <DottedSpinGlobe
                  key={mode.id}
                  markers={mode.markers}
                  arcs={mode.arcs}
                  markerColor={mode.accent}
                  secondaryColor={mode.accent === '#e62429' ? '#1e6bff' : '#e62429'}
                  speed={spinSpeed}
                  initialLon={mode.initialLon}
                  tilt={18}
                  aria-label={`${mode.label} global satellite signal network showing ${mode.markers
                    .map((m) => m.label)
                    .join(', ')}`}
                />
              </div>

              {/* Ground Station Relay Index */}
              <div className="relative z-10 mt-4 border-t border-black/[0.07] pt-3.5 dark:border-white/[0.07]">
                <div className="flex flex-wrap gap-1.5">
                  {mode.markers.map((station, i) => {
                    const dotHue =
                      i % 2 === 1
                        ? mode.accent === '#e62429'
                          ? '#1e6bff'
                          : '#e62429'
                        : mode.accent;
                    return (
                      <span
                        key={station.label}
                        className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.08] bg-[#f4f6fb] px-2.5 py-1 text-[11px] font-mono-tech text-[#334155] dark:border-white/[0.08] dark:bg-[#0c101b] dark:text-[#c5cbe0]"
                      >
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: dotHue }}
                          aria-hidden="true"
                        />
                        <strong className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">
                          {station.label}
                        </strong>
                        <span className="text-[#58657a] dark:text-[#9299aa]">
                          · {station.region}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

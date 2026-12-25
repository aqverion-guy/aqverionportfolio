import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useSpring } from 'framer-motion';
import { Layers, Play } from 'lucide-react';
import {
  TECH_VISUALIZATIONS,
  type TechVizDomain,
} from '../../data/techVisualizations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { playExplodeStack, playSelect, playTechSim } from '../../lib/sfx';
import { ExplodedProductStack } from '../ui/exploded-layers-landing';
import { MovingTechLogo } from './MovingTechLogo';
import { TechVizCanvas } from './TechVizCanvas';

const DOMAIN_FILTERS: { id: TechVizDomain; label: string }[] = [
  { id: 'all', label: 'All 15 Systems' },
  { id: 'ai', label: 'AI & Models' },
  { id: 'data', label: 'Data & Cloud' },
  { id: 'systems', label: 'Compute & Systems' },
];

export function TechVisualizationsSection() {
  const reduced = useReducedMotion();
  const [domain, setDomain] = useState<TechVizDomain>('all');
  const [selectedId, setSelectedId] = useState<string>(TECH_VISUALIZATIONS[0].id);
  const [pulseKey, setPulseKey] = useState(0);
  const [exploded, setExploded] = useState(true);
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null);

  const stackGap = useSpring(exploded ? 34 : 0, { stiffness: 120, damping: 20 });
  const stackTurn = useSpring(-40, { stiffness: 80, damping: 18 });

  const filtered = useMemo(() => {
    if (domain === 'all') return TECH_VISUALIZATIONS;
    return TECH_VISUALIZATIONS.filter((item) => item.domain === domain);
  }, [domain]);

  const active =
    TECH_VISUALIZATIONS.find((item) => item.id === selectedId) ??
    TECH_VISUALIZATIONS[0];

  const accentHex = active.accent === 'crimson' ? '#e62429' : '#1e6bff';

  const handleSelectViz = (id: string) => {
    playTechSim(id);
    setSelectedId(id);
    setHoveredLayer(null);
    setPulseKey((k) => k + 1);
  };

  const handleToggleExplode = () => {
    const next = !exploded;
    playExplodeStack(next);
    setExploded(next);
    stackGap.set(next ? 34 : 0);
  };

  return (
    <section
      id="visualizations"
      className="relative overflow-x-clip border-b border-black/[0.08] bg-[#f4f6fb] bg-halftone py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#07090f]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10"
        >
          <div className="max-w-2xl">
            <p className="font-mono-tech mb-3 text-xs tracking-[0.16em] text-[#e62429]">
              ARCHITECTURE &amp; EXPLODED SYSTEMS
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0c1220] sm:text-5xl dark:text-[#f5f7ff]">
              15 INCREDIBLE TECH VISUALIZATIONS
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#58657a] sm:text-base dark:text-[#9299aa]">
              Select any technology below to watch its real-time mechanics in action, read a plain-language breakdown, and peel open its 3D internal layers.
            </p>
          </div>

          {/* Domain Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter tech visualizations by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-black/[0.08] bg-white p-1 self-start dark:border-white/[0.08] dark:bg-[#10131d]"
          >
            {DOMAIN_FILTERS.map((f) => {
              const activeTab = domain === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  data-sfx-custom
                  aria-selected={activeTab}
                  onClick={() => {
                    playSelect();
                    setDomain(f.id);
                    if (
                      f.id !== 'all' &&
                      active.domain !== f.id
                    ) {
                      const firstMatch = TECH_VISUALIZATIONS.find(
                        (v) => v.domain === f.id,
                      );
                      if (firstMatch) setSelectedId(firstMatch.id);
                    }
                  }}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activeTab
                      ? 'bg-[#0c1220] text-[#f5f7ff] dark:bg-[#e62429] dark:text-[#f5f7ff]'
                      : 'text-[#58657a] hover:text-[#0c1220] dark:text-[#9299aa] dark:hover:text-[#f5f7ff]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Main Interactive Stage: Left Simulation + Explanation | Right 3D Exploded Layer Stack */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch mb-10"
        >
          {/* Left: Live Visualization & Plain-Language Explanation */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-black/[0.09] bg-white p-5 sm:p-7 dark:border-white/[0.09] dark:bg-[#10131d]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5 text-xs font-mono-tech text-[#58657a] dark:text-[#9299aa]">
                  <span style={{ color: accentHex }} className="font-bold tabular-nums">
                    {active.index} / 15
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{active.domainLabel}</span>
                </div>

                <button
                  type="button"
                  data-sfx-custom
                  onClick={() => {
                    playTechSim(active.id);
                    setPulseKey((k) => k + 1);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-black/[0.1] bg-[#f4f6fb] px-3 py-1.5 text-xs font-semibold text-[#0c1220] transition-colors hover:border-[#1e6bff] dark:border-white/[0.12] dark:bg-[#0c101b] dark:text-[#f5f7ff] dark:hover:border-[#1e6bff] whitespace-nowrap shrink-0"
                >
                  <Play className="size-3.5 text-[#e62429]" />
                  Step Simulation
                </button>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="shrink-0 text-[#0c1220] dark:text-[#f5f7ff]">
                  <MovingTechLogo
                    vizId={active.id}
                    size={42}
                    accentColor={accentHex}
                    active
                  />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#0c1220] sm:text-3xl dark:text-[#f5f7ff]">
                    {active.title}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-[#334155] dark:text-[#c5cbe0]">
                    {active.tagline}
                  </p>
                </div>
              </div>

              {/* Animated Canvas Stage */}
              <div className="mt-5 h-[230px] sm:h-[260px] w-full rounded-xl border border-black/[0.07] bg-[#f8fafe] p-3 text-[#0c1220] dark:border-white/[0.07] dark:bg-[#07090f] dark:text-[#f5f7ff]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={reduced ? false : { opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="size-full"
                  >
                    <TechVizCanvas
                      vizId={active.id}
                      accent={active.accent}
                      pulseKey={pulseKey}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Plain-English Explanation Footer inside Panel */}
            <div className="mt-6 space-y-4 border-t border-black/[0.08] pt-5 dark:border-white/[0.08]">
              <div>
                <p className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: accentHex }}>
                  How It Works
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155] dark:text-[#c5cbe0]">
                  {active.howItWorks}
                </p>
              </div>

              <div className="space-y-3 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.06]">
                <p className="text-xs leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                  <strong className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">
                    Real-World Use:
                  </strong>{' '}
                  {active.realWorld}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-tech text-[11px] tabular-nums text-[#58657a] dark:text-[#9299aa]">
                  {active.specs.map((sp, idx) => (
                    <span key={sp.label} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{sp.label}:</span>
                      <strong className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">
                        {sp.value}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 3D Exploded Layer Stack powered by ExplodedLayersLanding's 3D Slab Engine */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-black/[0.09] bg-white p-5 sm:p-6 dark:border-white/[0.09] dark:bg-[#10131d]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase text-[#1e6bff]">
                  Exploded 3D Architecture
                </p>
                <p className="mt-0.5 text-xs text-[#58657a] dark:text-[#9299aa]">
                  Hover any layer row to isolate its 3D slab
                </p>
              </div>

              <button
                type="button"
                data-sfx-custom
                onClick={handleToggleExplode}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-black/[0.1] bg-[#f4f6fb] px-3 py-1.5 text-xs font-semibold text-[#0c1220] transition-colors hover:border-[#e62429] dark:border-white/[0.12] dark:bg-[#0c101b] dark:text-[#f5f7ff] dark:hover:border-[#e62429] whitespace-nowrap shrink-0"
              >
                <Layers className="size-3.5 text-[#1e6bff]" />
                {exploded ? 'Collapse Stack' : 'Explode Layers'}
              </button>
            </div>

            {/* 3D Slab Viewport */}
            <div
              onPointerMove={(e) => {
                if (reduced || e.pointerType !== 'mouse') return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = (e.clientX - rect.left) / rect.width - 0.5;
                stackTurn.set(-40 + ratio * 28);
              }}
              onPointerLeave={() => stackTurn.set(-40)}
              className="relative my-5 grid h-[270px] sm:h-[310px] place-items-center overflow-hidden rounded-xl border border-black/[0.06] bg-[#edf1f8] dark:border-white/[0.06] dark:bg-[#07090f]"
            >
              <div
                className={`transition-transform duration-300 ${
                  exploded
                    ? '-translate-y-4 scale-[0.68] sm:scale-[0.74]'
                    : 'translate-y-2 scale-[0.76] sm:scale-[0.82]'
                }`}
              >
                <ExplodedProductStack
                  layers={active.layers}
                  gap={stackGap}
                  at={hoveredLayer}
                  turn={stackTurn}
                  size={210}
                />
              </div>
            </div>

            {/* 4 Layer Inspection Rows */}
            <ol className="divide-y divide-black/[0.07] dark:divide-white/[0.07]">
              {active.layers.map((layer, idx) => {
                const isLit = hoveredLayer === idx;
                return (
                  <li
                    key={`${active.id}-${layer.name}`}
                    onMouseEnter={() => setHoveredLayer(idx)}
                    onMouseLeave={() => setHoveredLayer(null)}
                    onFocus={() => setHoveredLayer(idx)}
                    onBlur={() => setHoveredLayer(null)}
                    tabIndex={0}
                    className={`group flex items-start gap-3 py-2.5 transition-opacity cursor-default outline-none ${
                      hoveredLayer !== null && !isLit ? 'opacity-45' : 'opacity-100'
                    }`}
                  >
                    <span
                      className="mt-1.5 size-2.5 rounded-xs ring-1 ring-black/15 dark:ring-white/20 shrink-0"
                      style={{ backgroundColor: layer.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#0c1220] dark:text-[#f5f7ff]">
                        {idx + 1}. {layer.name}
                      </p>
                      <p className="text-xs leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                        {layer.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </motion.div>

        {/* Animated Tech Logos Directory for all 15 systems */}
        <div className="mt-12">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0c1220] dark:text-[#f5f7ff]">
                Complete Visualization Directory
              </h3>
              <p className="mt-0.5 text-xs text-[#58657a] dark:text-[#9299aa]">
                Tap any moving tech logo to inspect its live simulation and 3D internal layers above
              </p>
            </div>
            <span className="font-mono-tech text-xs tabular-nums text-[#58657a] dark:text-[#9299aa] shrink-0">
              Showing {filtered.length} of {TECH_VISUALIZATIONS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-2xl border border-black/[0.08] bg-white/85 px-6 py-8 sm:grid-cols-3 lg:grid-cols-5 dark:border-white/[0.08] dark:bg-[#10131d]/90">
            {filtered.map((item) => {
              const isSelected = item.id === active.id;
              const logoColor =
                item.accent === 'crimson' ? '#e62429' : '#1e6bff';
              return (
                <button
                  key={item.id}
                  type="button"
                  data-sfx-custom
                  onClick={() => handleSelectViz(item.id)}
                  aria-pressed={isSelected}
                  className={`group flex cursor-pointer flex-col items-center rounded-xl p-3.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff] ${
                    isSelected
                      ? 'bg-[#edf1f8] ring-1 ring-black/12 dark:bg-[#151a28] dark:ring-white/15'
                      : 'hover:bg-[#f4f6fb] dark:hover:bg-[#151a28]/60'
                  }`}
                >
                  <div className="mb-3 text-[#0c1220] transition-transform duration-200 group-hover:scale-105 dark:text-[#f5f7ff]">
                    <MovingTechLogo
                      vizId={item.id}
                      size={50}
                      accentColor={logoColor}
                      active={isSelected}
                    />
                  </div>

                  <span
                    className="font-mono-tech text-[10px] font-bold tabular-nums"
                    style={{ color: logoColor }}
                  >
                    {item.index} · {item.domainLabel}
                  </span>

                  <span className="font-display mt-1 text-sm font-bold leading-snug text-[#0c1220] dark:text-[#f5f7ff]">
                    {item.title}
                  </span>

                  <span className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                    {item.tagline}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

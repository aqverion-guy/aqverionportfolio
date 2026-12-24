import { useState } from 'react';
import { motion } from 'framer-motion';
import { TECH_GROUPS, type TechItem } from '../../data/skills';
import { useReducedMotion } from '../../hooks/useReducedMotion';

function TechTile({ item }: { item: TechItem }) {
  const [hovered, setHovered] = useState(false);

  const glowColor =
    item.shadowTint === 'crimson'
      ? 'rgba(230, 36, 41, 0.28)'
      : 'rgba(30, 107, 255, 0.28)';

  return (
    <button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group relative rounded-xl border border-white/[0.09] bg-[#10131d] px-4 py-4 flex items-center gap-3.5 text-left transition-all duration-200 hover:-translate-y-1 cursor-default"
      style={{
        borderColor: hovered ? `${item.brandColor}66` : 'rgba(245, 247, 255, 0.09)',
        boxShadow: hovered ? `0 12px 26px -10px ${glowColor}` : 'none',
      }}
    >
      <span
        className="w-10 h-10 rounded-lg border flex items-center justify-center font-mono-tech text-xs font-bold shrink-0 transition-all duration-200"
        style={{
          color: hovered ? item.brandColor : '#9299aa',
          borderColor: hovered ? `${item.brandColor}80` : 'rgba(245,247,255,0.12)',
          backgroundColor: hovered ? `${item.brandColor}14` : '#07090f',
        }}
      >
        {item.monogram}
      </span>

      <span
        className="text-sm font-medium transition-colors duration-200 truncate"
        style={{ color: hovered ? '#f5f7ff' : '#c5cbe0' }}
      >
        {item.name}
      </span>
    </button>
  );
}

export function TechStack() {
  const reduced = useReducedMotion();

  return (
    <section
      id="stack"
      className="relative py-24 sm:py-28 border-b border-white/[0.08] bg-[#07090f] bg-halftone"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14"
        >
          <p className="font-mono-tech text-xs tracking-[0.16em] text-[#e62429] mb-3">
            TECHNOLOGY STACK
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#f5f7ff] mb-3">
            POWERING THE SYSTEM
          </h2>
          <p className="text-base text-[#9299aa] max-w-xl">
            Hover any technology to reveal its native color profile and core stack footprint.
          </p>
        </motion.div>

        <div className="space-y-12">
          {TECH_GROUPS.map((group) => (
            <div
              key={group.id}
              className="border-t border-white/[0.08] pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
            >
              <div className="lg:col-span-4">
                <p className="font-mono-tech text-xs text-[#1e6bff] mb-2">
                  Group {group.index}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f5f7ff] mb-2">
                  {group.title}
                </h3>
                <p className="text-sm text-[#9299aa] leading-relaxed">
                  {group.subtitle}
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {group.items.map((item) => (
                  <TechTile key={item.name} item={item} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

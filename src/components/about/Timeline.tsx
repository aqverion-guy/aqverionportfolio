import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { TIMELINE } from '../../data/experience';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function Timeline() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 60%'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div ref={containerRef} className="pt-8 border-t border-white/[0.08]">
      <div className="mb-10">
        <p className="font-mono-tech text-xs tracking-[0.16em] text-[#1e6bff] mb-2">
          EXPERIENCE &amp; JOURNEY
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f7ff]">
          Along the Thread
        </h3>
      </div>

      <div className="relative pl-8 sm:pl-10">
        {/* Static faint guide web thread */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[11px] sm:left-[15px] w-px bg-white/10"
        />

        {/* Animated scroll-linked crimson-to-blue web thread */}
        <motion.div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[11px] sm:left-[15px] w-[1.5px] origin-top"
          style={{
            scaleY: reduced ? 1 : scaleY,
            background: 'linear-gradient(180deg, #e62429 0%, #1e6bff 100%)',
          }}
        />

        <div className="space-y-10">
          {TIMELINE.map((entry) => {
            const accentHex = entry.accent === 'crimson' ? '#e62429' : '#1e6bff';
            return (
              <motion.article
                key={entry.id}
                initial={reduced ? false : { opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                {/* Web anchor node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[26px] sm:-left-[30px] top-1.5 w-3 h-3 rounded-full border-2 bg-[#07090f]"
                  style={{ borderColor: accentHex }}
                />

                <div className="rounded-2xl border border-white/[0.08] bg-[#10131d] p-6 sm:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h4 className="font-display text-xl font-bold text-[#f5f7ff]">
                      {entry.organization}
                    </h4>
                    <span
                      className="font-mono-tech text-xs font-medium"
                      style={{ color: accentHex }}
                    >
                      {entry.date}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-[#c5cbe0] mb-3">
                    {entry.role} · <span className="text-[#9299aa] font-normal">{entry.location}</span>
                  </p>

                  <p className="text-sm text-[#9299aa] leading-relaxed mb-4">
                    {entry.description}
                  </p>

                  <ul className="space-y-1.5 text-sm text-[#c5cbe0] list-disc list-inside">
                    {entry.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { INTERESTS } from '../../data/skills';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Timeline } from './Timeline';

export function About() {
  const reduced = useReducedMotion();

  return (
    <section
      id="about"
      className="relative py-24 sm:py-28 border-b border-white/[0.08] bg-[#07090f] overflow-hidden"
    >
      {/* Subtle spider-web diagonal motif */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-0 w-[300px] h-[300px] opacity-[0.06]"
      >
        <path d="M360 60 Q 240 80 180 0" stroke="#f5f7ff" strokeWidth="1" />
        <path d="M360 150 Q 210 150 90 0" stroke="#f5f7ff" strokeWidth="1" />
        <path d="M360 250 Q 170 230 10 0" stroke="#f5f7ff" strokeWidth="1" />
        <line x1="360" y1="0" x2="60" y2="300" stroke="#e62429" strokeWidth="0.9" />
      </svg>

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12"
        >
          <p className="font-mono-tech text-xs tracking-[0.16em] text-[#e62429] mb-3">
            BEHIND THE MASK
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#f5f7ff]">
            THE PERSON BEHIND THE CODE
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20">
          {/* Narrative panel */}
          <div className="lg:col-span-7 rounded-2xl border border-white/[0.09] bg-[#10131d] p-7 sm:p-9 space-y-5">
            <p className="text-base sm:text-lg leading-relaxed text-[#f5f7ff]">
              I&apos;m Akash Singh, a Computer Science graduate interested in building
              intelligent systems through AI, Machine Learning and Data Engineering.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[#9299aa]">
              I enjoy exploring how data, algorithms and software engineering can solve
              practical problems — moving from raw datasets and transformer models to
              containerized APIs and polished web interfaces.
            </p>

            {/* Professional interests as clean unboxed typographic list */}
            <div className="pt-6 border-t border-white/[0.08]">
              <h3 className="font-mono-tech text-xs tracking-[0.14em] text-[#1e6bff] mb-4">
                PROFESSIONAL INTERESTS
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#c5cbe0]">
                {INTERESTS.map((interest, idx) => (
                  <li key={interest} className="flex items-baseline gap-3">
                    <span className="font-mono-tech text-[11px] text-[#9299aa]">
                      0{idx + 1}
                    </span>
                    <span>{interest}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Education panel connected via subtle web thread */}
          <div className="lg:col-span-5 rounded-2xl border border-white/[0.09] bg-[#10131d] p-7 sm:p-9 relative">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg border border-[#1e6bff]/35 bg-[#1e6bff]/10 flex items-center justify-center text-[#1e6bff]">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9299aa]">
                  EDUCATION
                </p>
                <p className="font-mono-tech text-xs text-[#1e6bff]">2023 – 2026</p>
              </div>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f5f7ff] mb-1.5">
              B.Sc. Computer Science
            </h3>
            <p className="text-sm font-medium text-[#c5cbe0] mb-5">
              JVM Mehta Degree College
            </p>

            <div className="pt-5 border-t border-white/[0.08] flex items-baseline justify-between gap-4">
              <span className="text-xs text-[#9299aa]">Academic Performance</span>
              <span className="font-mono-tech text-lg font-semibold text-[#f5f7ff]">
                CGPA: 8.50
              </span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#9299aa]">
              Airoli, Mumbai · Grade A · Coding Club member, Placement Cell volunteer,
              and Tech Fest organizer.
            </p>
          </div>
        </div>

        {/* Experience & Journey Vertical Web Timeline */}
        <Timeline />
      </div>
    </section>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import RedPenText from '../ui/red-pen-text';
import { playAgentState, playPulse } from '../../lib/sfx';
import {
  PARTICLE_AGENT_STATES,
  ParticleAgent,
  type ParticleAgentState,
} from '../ui/particle-agent';

export function RedPenAgentSection() {
  const reduced = useReducedMotion();
  const [agentState, setAgentState] = useState<ParticleAgentState>('idle');

  return (
    <section
      id="manifesto"
      className="relative py-20 sm:py-24 border-b border-black/[0.08] bg-[#f4f6fb] dark:border-white/[0.08] dark:bg-[#07090f] bg-halftone overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Half — Red Pen Text (1st prompt) */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#e62429] mb-5">
              ENGINEERING MINDSET
            </p>

            <RedPenText
              again="Correct it again"
              pen="#e62429"
              pace={1.05}
              className="text-[#0c1220] dark:text-[#f5f7ff] font-display text-3xl sm:text-4xl lg:text-5xl pt-4"
              parts={[
                'I',
                { was: 'leverage', now: 'build' },
                'AI systems that',
                { was: 'demo', now: 'ship' },
                'and solve',
                { was: 'toy', now: 'real' },
                'problems.',
              ]}
            />

            <p className="mt-6 text-sm sm:text-base leading-relaxed text-[#58657a] dark:text-[#9299aa] max-w-lg">
              Focused on Python, machine learning, NLP, and data pipelines designed for production reliability instead of tutorial clones.
            </p>
          </motion.div>

          {/* Right Half — Interactive Particle Agent (2nd prompt) */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col"
          >
            <div
              onClick={() => playPulse()}
              className="relative rounded-2xl border border-black/12 bg-[#07090f] shadow-lg overflow-hidden h-[360px] sm:h-[430px] lg:h-[490px] dark:border-white/[0.1] dark:shadow-none"
            >
              {/* Dual Spider-Verse rim ambient glow behind WebGL particle bust */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(52% 60% at 22% 48%, rgba(230, 36, 41, 0.22) 0%, transparent 72%), radial-gradient(52% 60% at 78% 46%, rgba(30, 107, 255, 0.22) 0%, transparent 72%), radial-gradient(70% 50% at 50% 100%, rgba(16, 19, 29, 0.9) 0%, transparent 70%)',
                }}
              />

              {/* Subtle radial spider-web geometry behind particles */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 500"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07]"
                fill="none"
                stroke="#f5f7ff"
                strokeWidth="0.8"
              >
                <g transform="translate(300 220)">
                  <line x1="0" y1="0" x2="0" y2="-320" />
                  <line x1="0" y1="0" x2="260" y2="-220" />
                  <line x1="0" y1="0" x2="340" y2="40" />
                  <line x1="0" y1="0" x2="220" y2="300" />
                  <line x1="0" y1="0" x2="-220" y2="300" />
                  <line x1="0" y1="0" x2="-340" y2="40" />
                  <line x1="0" y1="0" x2="-260" y2="-220" />
                  <circle r="70" />
                  <circle r="140" />
                  <circle r="215" />
                  <circle r="290" />
                </g>
              </svg>

              <ParticleAgent
                state={agentState}
                className="absolute inset-0"
              />
            </div>

            {/* Compact state switcher below the WebGL canvas */}
            <div
              role="radiogroup"
              aria-label="Particle agent state"
              className="mt-3 flex flex-wrap items-center gap-1.5"
            >
              {PARTICLE_AGENT_STATES.map((item) => {
                const active = agentState === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    data-sfx-custom
                    aria-checked={active}
                    title={item.note}
                    onClick={() => {
                      playAgentState(item.id);
                      setAgentState(item.id);
                    }}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-mono-tech transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#e62429]/12 border-[#e62429]/80 text-[#0c1220] dark:bg-[#e62429]/20 dark:text-[#f5f7ff]'
                        : 'bg-white border-black/[0.09] text-[#58657a] hover:border-[#1e6bff]/70 hover:text-[#0c1220] dark:bg-[#10131d] dark:border-white/[0.08] dark:text-[#9299aa] dark:hover:border-[#1e6bff]/70 dark:hover:text-[#f5f7ff]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-xs text-[#58657a] dark:text-[#9299aa]">
              Move cursor to guide gaze · Click figure for pulse
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

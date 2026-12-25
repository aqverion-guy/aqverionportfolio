import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Download, Mail, Square, Volume2 } from 'lucide-react';
import { PROFILE, triggerResumeDownload } from '../../data/experience';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useSpideyVoice } from '../../hooks/useSpideyVoice';
import { ParallaxSkyline } from '../effects/ParallaxSkyline';
import { GithubIcon, LinkedinIcon } from '../layout/Icons';
import {
  PARTICLE_AGENT_STATES,
  ParticleAgent,
  type ParticleAgentState,
} from '../ui/particle-agent';

interface HeroProps {
  onOpenResume: () => void;
}

const HEADLINE_LINE_1 = 'Building Intelligence.';
const HEADLINE_LINE_2 = 'Engineering the Future.';

function AnimatedLine({ text, delayBase, reduced }: { text: string; delayBase: number; reduced: boolean }) {
  if (reduced) return <>{text}</>;
  const words = text.split(' ');
  return (
    <>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block mr-[0.26em] last:mr-0 overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: delayBase + wIdx * 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </>
  );
}

export function Hero({ onOpenResume }: HeroProps) {
  const reduced = useReducedMotion();
  const [agentState, setAgentState] = useState<ParticleAgentState>('idle');
  const { isSpeaking, speechLevel, speakTopic, stop } = useSpideyVoice();
  const effectiveAgentState: ParticleAgentState = isSpeaking ? 'speaking' : agentState;

  return (
    <section
      id="top"
      className="relative min-h-[calc(100vh-4rem)] flex items-center border-b border-white/[0.08] bg-[#07090f] bg-halftone overflow-hidden"
    >
      <ParallaxSkyline variant="hero" />

      <div className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Side — Personal Introduction */}
          <div className="lg:col-span-6 flex flex-col">
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono-tech text-xs tracking-[0.16em] text-[#e62429] mb-5"
            >
              {PROFILE.eyebrow}
            </motion.p>

            <h1
              className="font-display font-extrabold tracking-tight leading-[1.06] text-[#f5f7ff] spider-title-edge mb-6"
              style={{ fontSize: 'clamp(2.45rem, 4.9vw, 4.1rem)' }}
            >
              <span className="block">
                <AnimatedLine text={HEADLINE_LINE_1} delayBase={0.08} reduced={reduced} />
              </span>
              <span className="block text-[#e5ecff]">
                <AnimatedLine text={HEADLINE_LINE_2} delayBase={0.32} reduced={reduced} />
              </span>
            </h1>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2.5 text-base sm:text-lg leading-relaxed text-[#c5cbe0] max-w-xl mb-8"
            >
              <p className="font-medium text-[#f5f7ff]">Hi, I&apos;m {PROFILE.fullName}.</p>
              <p className="text-[#9299aa]">
                A Computer Science graduate passionate about Artificial Intelligence, Machine
                Learning, Data Engineering and building intelligent software systems.
              </p>
            </motion.div>

            {/* Primary Actions */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5 mb-8"
            >
              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-[#e62429] text-[#f5f7ff] hover:bg-[#c81e22] transition-colors whitespace-nowrap shrink-0"
              >
                View My Work
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={triggerResumeDownload}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg border border-white/15 bg-[#10131d] text-[#f5f7ff] hover:border-[#1e6bff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Resume
              </button>
            </motion.div>

            {/* Social Links Row */}
            <motion.div
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.68 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm pt-6 border-t border-white/[0.08]"
            >
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[#9299aa] hover:text-[#f5f7ff] transition-colors whitespace-nowrap shrink-0"
              >
                <GithubIcon className="w-4 h-4" />
                GitHub
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[#9299aa] hover:text-[#1e6bff] transition-colors whitespace-nowrap shrink-0"
              >
                <LinkedinIcon className="w-4 h-4" />
                LinkedIn
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 text-[#9299aa] hover:text-[#e62429] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" />
                Email
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[#9299aa] hover:text-[#f5f7ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Preview CV
              </button>
            </motion.div>
          </div>

          {/* Right Side — Spider-Man Themed Particle Agent */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative rounded-2xl border border-white/[0.1] bg-[#07090f] overflow-hidden h-[420px] sm:h-[480px] lg:h-[520px]">
              {/* Dual Spider-Verse rim ambient glow behind the WebGL particle bust */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(52% 60% at 22% 48%, rgba(230, 36, 41, 0.22) 0%, transparent 72%), radial-gradient(52% 60% at 78% 46%, rgba(30, 107, 255, 0.22) 0%, transparent 72%), radial-gradient(70% 50% at 50% 100%, rgba(16, 19, 29, 0.9) 0%, transparent 70%)',
                }}
              />
              {/* Subtle faint spider-web geometry behind particles */}
              <svg
                aria-hidden
                viewBox="0 0 600 520"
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
                state={effectiveAgentState}
                level={isSpeaking ? speechLevel : undefined}
                className="absolute inset-0"
              />
            </div>

            {/* Compact Spider-Man themed state selector placed cleanly below the WebGL canvas */}
            <div
              role="radiogroup"
              aria-label="Particle agent state"
              className="mt-3 flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => (isSpeaking ? stop() : speakTopic('intro', false))}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-mono-tech font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSpeaking
                    ? 'bg-[#e62429] border-[#e62429] text-[#f5f7ff]'
                    : 'bg-[#1e6bff]/20 border-[#1e6bff]/75 text-[#f5f7ff] hover:bg-[#e62429]/25 hover:border-[#e62429]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-2.5 h-2.5 fill-current" />
                    Stop Voice
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3" />
                    SPIDEY AI
                  </>
                )}
              </button>

              {PARTICLE_AGENT_STATES.map((item) => {
                const active = effectiveAgentState === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={item.note}
                    onClick={() => {
                      if (isSpeaking) stop();
                      setAgentState(item.id);
                    }}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-mono-tech transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#e62429]/20 border-[#e62429]/80 text-[#f5f7ff]'
                        : 'bg-[#10131d] border-white/[0.08] text-[#9299aa] hover:border-[#1e6bff]/70 hover:text-[#f5f7ff]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-4 text-xs text-[#9299aa]">
              <span>Move cursor to guide gaze · Click figure for pulse · Tap SPIDEY AI to hear guide</span>
              <a
                href="#projects"
                className="hidden sm:inline-flex items-center gap-1 hover:text-[#f5f7ff] transition-colors whitespace-nowrap shrink-0"
              >
                Explore Lab
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

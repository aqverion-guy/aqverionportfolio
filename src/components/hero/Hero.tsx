import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Download, Mail } from 'lucide-react';
import { PROFILE, triggerResumeDownload } from '../../data/experience';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ParallaxSkyline } from '../effects/ParallaxSkyline';
import { GithubIcon, LinkedinIcon } from '../layout/Icons';

const LazyCityEnvironment = lazy(() => import('./CityEnvironment'));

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

          {/* Right Side — Lazy-loaded 3D Rooftop & Spider-Verse Developer Character */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative rounded-2xl border border-white/[0.1] bg-[#07090f] overflow-hidden min-h-[420px] sm:min-h-[480px] lg:min-h-[560px]">
              <Suspense
                fallback={
                  <div className="w-full h-[460px] lg:h-[560px] flex flex-col items-center justify-center bg-[#0a0d16] text-center p-6">
                    <span className="font-display text-2xl font-bold text-[#f5f7ff] mb-2">AS/</span>
                    <span className="font-mono-tech text-xs text-[#9299aa]">
                      Loading Spider City rooftop…
                    </span>
                  </div>
                }
              >
                <LazyCityEnvironment />
              </Suspense>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4 text-xs text-[#9299aa]">
              <span>Move cursor to guide gaze · Hover or click to wave</span>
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

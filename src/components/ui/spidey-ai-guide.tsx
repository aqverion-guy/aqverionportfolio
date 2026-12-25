import { motion } from 'framer-motion';
import { Square, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { SPIDEY_GUIDE_TOPICS, useSpideyVoice } from '../../hooks/useSpideyVoice';

function SpideyCoreAvatar({
  isSpeaking,
  speechLevel,
  reduced,
}: {
  isSpeaking: boolean;
  speechLevel: number;
  reduced: boolean;
}) {
  const barScales = [0.42, 0.78, 1, 0.72, 0.48];
  return (
    <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-[#e62429]/45 bg-[#07090f] flex items-center justify-center shrink-0 overflow-hidden">
      {/* Animated dual crimson / electric-blue aura when speaking */}
      <motion.div
        aria-hidden="true"
        animate={
          reduced || !isSpeaking
            ? { opacity: 0.35, scale: 1 }
            : { opacity: [0.45, 0.85, 0.45], scale: [0.96, 1.08, 0.96] }
        }
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 60% at 30% 35%, rgba(230,36,41,0.48) 0%, transparent 72%), radial-gradient(60% 60% at 75% 70%, rgba(30,107,255,0.45) 0%, transparent 72%)',
        }}
      />

      {/* Minimalist Spider-Man eye + voice waveform mask */}
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="relative z-10 w-11 h-11"
        fill="none"
      >
        {/* Subtle mask contour */}
        <path
          d="M32 7C19 7 12 17 12 31C12 45 21 57 32 57C43 57 52 45 52 31C52 17 45 7 32 7Z"
          fill="#10131d"
          stroke={isSpeaking ? '#e62429' : 'rgba(245,247,255,0.22)'}
          strokeWidth="1.8"
        />
        {/* Faint web center crease */}
        <path
          d="M32 7V57M13 28H51"
          stroke="rgba(245,247,255,0.08)"
          strokeWidth="1"
        />
        {/* Expressive white Spider-Verse eyes */}
        <path
          d="M16 26C19.5 23.5 25.5 24 28.5 28.5C25.5 31 19 30.8 16 26Z"
          fill="#f5f7ff"
          stroke="#e62429"
          strokeWidth="1.2"
        />
        <path
          d="M48 26C44.5 23.5 38.5 24 35.5 28.5C38.5 31 45 30.8 48 26Z"
          fill="#f5f7ff"
          stroke="#1e6bff"
          strokeWidth="1.2"
        />
        {/* Animated mouth voice bars */}
        <g transform="translate(21 42)">
          {barScales.map((base, idx) => {
            const h = isSpeaking
              ? Math.max(2.5, (3 + speechLevel * 9) * base)
              : 2.2;
            return (
              <rect
                key={idx}
                x={idx * 5}
                y={5 - h / 2}
                width="3"
                height={h}
                rx="1.5"
                fill={idx % 2 === 0 ? '#e62429' : '#f5f7ff'}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

interface SpideyAIGuideProps {
  className?: string;
}

export function SpideyAIGuide({ className = '' }: SpideyAIGuideProps) {
  const reduced = useReducedMotion();
  const {
    isSpeaking,
    activeTopic,
    currentScript,
    revealedChars,
    speechLevel,
    muted,
    speakTopic,
    stop,
    toggleMute,
  } = useSpideyVoice();

  const spokenPart = currentScript.slice(0, revealedChars);
  const remainingPart = currentScript.slice(revealedChars);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl border border-white/[0.1] bg-[#10131d] p-5 sm:p-6 ${className}`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Left: Animated SPIDEY AI avatar + speech readout */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <SpideyCoreAvatar
            isSpeaking={isSpeaking}
            speechLevel={speechLevel}
            reduced={reduced}
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-display text-base font-bold tracking-tight text-[#f5f7ff]">
                SPIDEY AI
              </span>
              <span className="font-mono-tech text-[11px] text-[#e62429]">
                Personal Guide
              </span>
              {isSpeaking && (
                <span className="font-mono-tech text-[11px] text-[#1e6bff]">
                  · Speaking
                </span>
              )}
            </div>

            <p
              aria-live="polite"
              className="text-sm leading-relaxed text-[#c5cbe0]"
            >
              <span className="text-[#f5f7ff]">{spokenPart}</span>
              <span className="text-[#9299aa]/55">{remainingPart}</span>
            </p>
          </div>
        </div>

        {/* Right: Audio playback controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => (isSpeaking ? stop() : speakTopic(activeTopic, false))}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSpeaking
                ? 'bg-[#161b29] border border-[#e62429]/70 text-[#f5f7ff] hover:bg-[#e62429]/20'
                : 'bg-[#e62429] text-[#f5f7ff] hover:bg-[#c81e22]'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                Speak
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute SPIDEY AI voice' : 'Mute SPIDEY AI voice'}
            title={muted ? 'Unmute voice' : 'Mute voice'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/[0.12] bg-[#07090f] text-[#c5cbe0] hover:border-[#1e6bff] hover:text-[#f5f7ff] transition-colors cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Quick guided tour buttons */}
      <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-mono-tech text-[#9299aa] mr-1">
          Guide me to:
        </span>
        {SPIDEY_GUIDE_TOPICS.map((topic) => {
          const isActive = activeTopic === topic.id;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => speakTopic(topic.id, Boolean(topic.targetId))}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-[#e62429]/70 bg-[#e62429]/15 text-[#f5f7ff]'
                  : 'border-white/[0.08] bg-[#07090f] text-[#9299aa] hover:border-[#1e6bff]/70 hover:text-[#f5f7ff]'
              }`}
            >
              {topic.label}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}

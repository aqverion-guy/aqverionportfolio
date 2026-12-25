import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type GuideTopicId = 'intro' | 'projects' | 'about' | 'stack' | 'contact';

export interface GuideTopic {
  id: GuideTopicId;
  label: string;
  targetId?: string;
  script: string;
}

export const SPIDEY_GUIDE_TOPICS: GuideTopic[] = [
  {
    id: 'intro',
    label: 'Intro',
    script:
      "I’m SPIDEY AI, your personal guide to Akash Singh’s portfolio. I can walk you through his AI systems, machine learning projects, technical stack, and how to connect with him.",
  },
  {
    id: 'projects',
    label: 'Projects',
    targetId: 'projects',
    script:
      "Here in the Technology Lab, explore Stock Talks for real-time AI market analysis, the BERT NLP intent classifier, the containerized ETL pipeline, and multi-class sentiment analytics.",
  },
  {
    id: 'about',
    label: 'About',
    targetId: 'about',
    script:
      "Akash Singh is a B.Sc. Computer Science graduate from Mumbai with an 8.50 CGPA. He builds production-minded machine learning and full-stack software — not just tutorial demos.",
  },
  {
    id: 'stack',
    label: 'Skills',
    targetId: 'stack',
    script:
      "Akash works across Python, TensorFlow, PyTorch, HuggingFace, scikit-learn, FastAPI, PostgreSQL, Docker, Next.js, and React.",
  },
  {
    id: 'contact',
    label: 'Contact',
    targetId: 'contact',
    script:
      "Ready to collaborate or hire Akash for a Data Science or ML role? You can copy his email or jump straight to GitHub and LinkedIn in the Contact section.",
  },
];

interface SpideyVoiceContextValue {
  isSpeaking: boolean;
  activeTopic: GuideTopicId;
  currentScript: string;
  revealedChars: number;
  speechLevel: number;
  hasInteracted: boolean;
  speechSupported: boolean;
  muted: boolean;
  speakTopic: (topicId: GuideTopicId, shouldScroll?: boolean) => void;
  toggleIntro: () => void;
  stop: () => void;
  toggleMute: () => void;
}

const SpideyVoiceContext = createContext<SpideyVoiceContextValue | null>(null);

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => /en[-_]US/i.test(v.lang) && /natural|google|samantha|aria|guy|daniel/i.test(v.name)) ||
    voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    voices[0]
  );
}

export function SpideyVoiceProvider({ children }: { children: ReactNode }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeTopic, setActiveTopic] = useState<GuideTopicId>('intro');
  const [currentScript, setCurrentScript] = useState(SPIDEY_GUIDE_TOPICS[0].script);
  const [revealedChars, setRevealedChars] = useState(SPIDEY_GUIDE_TOPICS[0].script.length);
  const [speechLevel, setSpeechLevel] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [muted, setMuted] = useState(false);

  const fallbackTimerRef = useRef<number | null>(null);
  const levelRafRef = useRef<number | null>(null);
  const runIdRef = useRef(0);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  const clearTimers = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (levelRafRef.current !== null) {
      window.cancelAnimationFrame(levelRafRef.current);
      levelRafRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    clearTimers();
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech cancel errors
      }
    }
    setIsSpeaking(false);
    setSpeechLevel(0);
  }, [clearTimers, speechSupported]);

  const startLevelAnimation = useCallback(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const phrase = Math.max(0.15, Math.sin(t * 2.1) * 0.5 + 0.5);
      const syllable = 0.45 + 0.55 * Math.abs(Math.sin(t * 14.5 + Math.sin(t * 4.7) * 1.4));
      setSpeechLevel(Math.min(1, 0.16 + 0.78 * phrase * syllable));
      levelRafRef.current = window.requestAnimationFrame(tick);
    };
    levelRafRef.current = window.requestAnimationFrame(tick);
  }, []);

  const startCaptionReveal = useCallback(
    (text: string, runId: number, durationMs: number, finishWhenDone: boolean) => {
      const start = performance.now();
      fallbackTimerRef.current = window.setInterval(() => {
        if (runIdRef.current !== runId) {
          clearTimers();
          return;
        }
        const elapsed = performance.now() - start;
        const pct = Math.min(1, elapsed / durationMs);
        setRevealedChars(Math.max(1, Math.round(pct * text.length)));
        if (pct >= 1) {
          if (fallbackTimerRef.current !== null) {
            window.clearInterval(fallbackTimerRef.current);
            fallbackTimerRef.current = null;
          }
          if (finishWhenDone) {
            stop();
          }
        }
      }, 45);
    },
    [clearTimers, stop],
  );

  const speakTopic = useCallback(
    (topicId: GuideTopicId, shouldScroll = false) => {
      const topic =
        SPIDEY_GUIDE_TOPICS.find((t) => t.id === topicId) ?? SPIDEY_GUIDE_TOPICS[0];

      stop();
      const thisRun = runIdRef.current;

      setHasInteracted(true);
      setActiveTopic(topic.id);
      setCurrentScript(topic.script);
      setRevealedChars(0);
      setIsSpeaking(true);
      startLevelAnimation();

      if (shouldScroll && topic.targetId && typeof document !== 'undefined') {
        const el = document.getElementById(topic.targetId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      // Rough natural speaking pace (~14 chars/sec)
      const estimatedMs = Math.max(2800, topic.script.length * 64);

      if (speechSupported && !muted) {
        try {
          const utterance = new SpeechSynthesisUtterance(topic.script);
          const voice = pickEnglishVoice();
          if (voice) utterance.voice = voice;
          utterance.rate = 1.02;
          utterance.pitch = 0.96;

          let sawBoundary = false;

          utterance.onboundary = (event) => {
            if (runIdRef.current !== thisRun) return;
            sawBoundary = true;
            if (fallbackTimerRef.current !== null) {
              window.clearInterval(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            const charIdx = event.charIndex + (event.charLength || 6);
            setRevealedChars((prev) => Math.max(prev, Math.min(topic.script.length, charIdx)));
          };

          utterance.onend = () => {
            if (runIdRef.current !== thisRun) return;
            setRevealedChars(topic.script.length);
            clearTimers();
            setIsSpeaking(false);
            setSpeechLevel(0);
          };

          utterance.onerror = () => {
            if (runIdRef.current !== thisRun) return;
            if (!sawBoundary) {
              startCaptionReveal(topic.script, thisRun, estimatedMs, true);
            } else {
              clearTimers();
              setIsSpeaking(false);
              setSpeechLevel(0);
            }
          };

          // Parallel caption fallback in case the browser never fires onboundary
          startCaptionReveal(topic.script, thisRun, estimatedMs, false);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Fall through to caption-only animation
        }
      }

      // Silent / muted / unsupported speech fallback: animated transcript + waveform
      startCaptionReveal(topic.script, thisRun, estimatedMs, true);
    },
    [clearTimers, muted, speechSupported, startCaptionReveal, startLevelAnimation, stop],
  );

  const toggleIntro = useCallback(() => {
    if (isSpeaking) {
      stop();
    } else {
      speakTopic(activeTopic, false);
    }
  }, [activeTopic, isSpeaking, speakTopic, stop]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (next && speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, [speechSupported]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [clearTimers, speechSupported]);

  return (
    <SpideyVoiceContext.Provider
      value={{
        isSpeaking,
        activeTopic,
        currentScript,
        revealedChars,
        speechLevel,
        hasInteracted,
        speechSupported,
        muted,
        speakTopic,
        toggleIntro,
        stop,
        toggleMute,
      }}
    >
      {children}
    </SpideyVoiceContext.Provider>
  );
}

export function useSpideyVoice() {
  const ctx = useContext(SpideyVoiceContext);
  if (!ctx) {
    throw new Error('useSpideyVoice must be used inside SpideyVoiceProvider');
  }
  return ctx;
}

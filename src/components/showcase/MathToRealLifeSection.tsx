import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Code2,
  Grid3X3,
  LineChart,
  MessageSquareText,
  ShieldCheck,
  Sigma,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { playSignalNote } from '../../lib/sfx';
import {
  SignalPathDiagram,
  type SignalNode,
} from '../ui/signal-path-diagram';

interface FlowStory {
  id: string;
  label: string;
  color: string;
  mathTitle: string;
  formula: string;
  mathSimple: string;
  codeLang: string;
  codeSnippet: string;
  codeSimple: string;
  realLifeTitle: string;
  realLifeSimple: string;
  connectsTo: string;
}

const MATH_SOURCES: SignalNode[] = [
  { id: 'algebra', label: 'Linear Algebra', icon: <Grid3X3 />, color: '#e62429' },
  { id: 'calculus', label: 'Calculus', icon: <TrendingUp />, color: '#1e6bff' },
  { id: 'probability', label: 'Probability', icon: <BarChart3 />, color: '#e62429' },
  { id: 'stats', label: 'Statistics', icon: <Sigma />, color: '#1e6bff' },
];

const REAL_LIFE_OUTPUTS: SignalNode[] = [
  { id: 'feeds', label: 'Smart Feeds', icon: <Sparkles />, color: '#e62429' },
  { id: 'stocks', label: 'Stock Signals', icon: <LineChart />, color: '#1e6bff' },
  { id: 'chat', label: 'Chat & Voice AI', icon: <MessageSquareText />, color: '#e62429' },
  { id: 'fraud', label: 'Fraud Shields', icon: <ShieldCheck />, color: '#1e6bff' },
];

const FLOW_ROUTES: Record<string, string[]> = {
  algebra: ['feeds', 'chat'],
  calculus: ['feeds', 'stocks'],
  probability: ['chat', 'fraud'],
  stats: ['stocks', 'fraud'],
};

const STORIES: FlowStory[] = [
  {
    id: 'algebra',
    label: 'Linear Algebra',
    color: '#e62429',
    mathTitle: 'Vectors & Dot Product',
    formula: 'score = u · v = Σ (uᵢ × vᵢ)',
    mathSimple:
      'Every song, word, or photo becomes a list of numbers called a vector. Comparing two lists tells you how similar they are.',
    codeLang: 'Python · NumPy',
    codeSnippet: 'score = user_vec @ item_vec',
    codeSimple:
      'One line of Python multiplies thousands of taste numbers together in microseconds to rank the best match.',
    realLifeTitle: 'Smart Feeds & AI Search',
    realLifeSimple:
      'How YouTube, Spotify, or semantic search instantly knows which video, song, or answer matches what you want next.',
    connectsTo: 'Smart Feeds · Chat & Voice AI',
  },
  {
    id: 'calculus',
    label: 'Calculus',
    color: '#1e6bff',
    mathTitle: 'Gradient Descent',
    formula: 'θₙ₊₁ = θₙ − α · ∇L(θ)',
    mathSimple:
      'Think of walking downhill blindfolded. The slope tells the model which small step reduces its prediction mistakes fastest.',
    codeLang: 'Python · PyTorch',
    codeSnippet: 'loss.backward(); optimizer.step()',
    codeSimple:
      'Two lines compute the exact error slope across millions of weights and nudge every parameter closer to the truth.',
    realLifeTitle: 'Self-Improving Predictions',
    realLifeSimple:
      'How recommendation engines and forecasting models learn from yesterday’s errors to make sharper decisions tomorrow.',
    connectsTo: 'Smart Feeds · Stock Signals',
  },
  {
    id: 'probability',
    label: 'Probability',
    color: '#e62429',
    mathTitle: 'Bayes & Likelihood',
    formula: 'P(A | B) = P(B | A) · P(A) / P(B)',
    mathSimple:
      'Instead of guessing yes or no, probability measures how confident the system should be given every clue it just saw.',
    codeLang: 'Python · Transformers',
    codeSnippet: 'probs = torch.softmax(logits, dim=-1)',
    codeSimple:
      'Code converts raw model scores into clean percentages from 0% to 100% so your app knows which choice is safest.',
    realLifeTitle: 'Chat AI & Instant Risk Checks',
    realLifeSimple:
      'How chatbots pick the next natural word in a sentence and how banks decide whether a login looks trustworthy.',
    connectsTo: 'Chat & Voice AI · Fraud Shields',
  },
  {
    id: 'stats',
    label: 'Statistics',
    color: '#1e6bff',
    mathTitle: 'Outlier & Trend Signals',
    formula: 'z = (x − μ) / σ',
    mathSimple:
      'By learning what “normal” looks like using averages and spread, math immediately flags anything unusual.',
    codeLang: 'SQL · Pandas',
    codeSnippet: 'df[df["z_score"].abs() > 3]',
    codeSimple:
      'A simple filter scans millions of live rows to isolate sudden spikes, drops, or suspicious activity in real time.',
    realLifeTitle: 'Stock Alerts & Fraud Shields',
    realLifeSimple:
      'How trading platforms catch abnormal volume swings and how payment apps freeze a stolen card within seconds.',
    connectsTo: 'Stock Signals · Fraud Shields',
  },
];

export function MathToRealLifeSection() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('algebra');
  const active = STORIES.find((s) => s.id === activeId) ?? STORIES[0];

  return (
    <section
      id="theory"
      className="relative overflow-x-clip border-b border-black/[0.08] bg-[#f4f6fb] bg-halftone py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#07090f]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 max-w-3xl"
        >
          <p className="font-mono-tech mb-3 text-xs tracking-[0.16em] text-[#e62429]">
            MATH → CODE → REALITY
          </p>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0c1220] sm:text-5xl dark:text-[#f5f7ff]">
            HOW MATH BECOMES REAL-LIFE AI
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#58657a] sm:text-base dark:text-[#9299aa]">
            Tap any math concept on the left to watch it travel through code and power a real product people use every day.
          </p>
        </motion.div>

        {/* Column lane headers aligned cleanly on desktop */}
        <div className="hidden grid-cols-3 px-4 pb-2 font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[#58657a] sm:grid dark:text-[#9299aa]">
          <span>01 · Math Language</span>
          <span className="text-center">02 · Programming Engine</span>
          <span className="text-right">03 · Real-Life Example</span>
        </div>

        {/* Interactive Signal Path Diagram */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-black/[0.09] bg-white/85 px-3 py-6 shadow-xs backdrop-blur-xs sm:px-6 sm:py-8 dark:border-white/[0.09] dark:bg-[#10131d]/90 dark:shadow-none"
        >
          <SignalPathDiagram
            hub={{ label: 'Python & Code', icon: <Code2 /> }}
            sources={MATH_SOURCES}
            outputs={REAL_LIFE_OUTPUTS}
            routes={FLOW_ROUTES}
            activeSourceId={activeId}
            onSourceClick={(s) => setActiveId(s.id)}
          />
        </motion.div>

        {/* Compact selector tabs matching the 4 math languages */}
        <div
          role="tablist"
          aria-label="Choose a math-to-code example"
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-black/[0.08] dark:border-white/[0.08]"
        >
          {STORIES.map((story, idx) => {
            const selected = story.id === active.id;
            return (
              <button
                key={story.id}
                type="button"
                role="tab"
                data-sfx-custom
                aria-selected={selected}
                onClick={() => {
                  playSignalNote(idx);
                  setActiveId(story.id);
                }}
                className={`relative cursor-pointer pb-3 font-display text-sm font-bold tracking-tight transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'text-[#0c1220] dark:text-[#f5f7ff]'
                    : 'text-[#58657a] hover:text-[#0c1220] dark:text-[#9299aa] dark:hover:text-[#f5f7ff]'
                }`}
              >
                {story.label}
                {selected && (
                  <motion.span
                    layoutId="theory-tab-line"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px]"
                    style={{ backgroundColor: story.color }}
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Simple 3-step explanation chain (unboxed editorial layout) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10"
          >
            {/* Step 1: Math */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase"
                  style={{ color: active.color }}
                >
                  01 · Math Rule
                </span>
                <ArrowRight
                  className="hidden size-4 text-[#8a97ab] md:block dark:text-[#5a637a]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-display mt-2 text-xl font-bold text-[#0c1220] dark:text-[#f5f7ff]">
                {active.mathTitle}
              </h3>
              <p className="font-mono-tech mt-3 rounded-lg border border-black/[0.08] bg-white px-3.5 py-2.5 text-xs font-medium text-[#0c1220] sm:text-[13px] dark:border-white/[0.08] dark:bg-[#0c101b] dark:text-[#f5f7ff]">
                {active.formula}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                {active.mathSimple}
              </p>
            </div>

            {/* Step 2: Code */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase text-[#1e6bff]">
                  02 · {active.codeLang}
                </span>
                <ArrowRight
                  className="hidden size-4 text-[#8a97ab] md:block dark:text-[#5a637a]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-display mt-2 text-xl font-bold text-[#0c1220] dark:text-[#f5f7ff]">
                Written as Code
              </h3>
              <code className="font-mono-tech mt-3 block overflow-x-auto rounded-lg border border-black/[0.08] bg-white px-3.5 py-2.5 text-xs font-medium text-[#0c1220] sm:text-[13px] dark:border-white/[0.08] dark:bg-[#0c101b] dark:text-[#5aa2ff]">
                {active.codeSnippet}
              </code>
              <p className="mt-3 text-sm leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                {active.codeSimple}
              </p>
            </div>

            {/* Step 3: Real-Life Example */}
            <div className="flex flex-col">
              <span
                className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: active.color }}
              >
                03 · Real Life
              </span>
              <h3 className="font-display mt-2 text-xl font-bold text-[#0c1220] dark:text-[#f5f7ff]">
                {active.realLifeTitle}
              </h3>
              <p className="font-mono-tech mt-3 text-xs font-medium text-[#334155] dark:text-[#c5cbe0]">
                {active.connectsTo}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#58657a] dark:text-[#9299aa]">
                {active.realLifeSimple}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

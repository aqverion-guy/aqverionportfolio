"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Download, RotateCcw } from "lucide-react";
import { playDownload, playDraftingSweep } from "../../lib/sfx";
import { cn } from "../../lib/utils";

export interface BlueprintSheet {
  project: string;
  sheet: string;
  stack: string;
  location: string;
}

export interface BlueprintHeroProps {
  word?: string;
  eyebrow?: string;
  tagline?: string;
  description?: string;
  /** Contents of the architectural title block in the corner. */
  sheet?: BlueprintSheet;
  /** Horizontal dimension label below the wordmark. */
  widthLabel?: string;
  /** Vertical dimension label beside the wordmark. */
  heightLabel?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  onSecondaryClick?: () => void;
  /** Render the internal header (false when the app provides its own top Navbar). */
  showHeader?: boolean;
  company?: string;
  className?: string;
}

/**
 * Spider-Verse themed architectural blueprint hero: display letters drop into
 * place, crimson and electric-blue dimension lines draw themselves, and a live
 * coordinate crosshair tracks the pointer over a layered midnight grid.
 */
export function BlueprintHero({
  word = "AQVERION",
  eyebrow = "Aqverion · Data Science, AI & ML Engineering",
  tagline = "Building intelligent AI systems.",
  description = "Python, SQL, automated data pipelines, and agentic AI workflows — engineered to ship beyond the notebook.",
  sheet = {
    project: "Aqverion",
    sheet: "AQ-101",
    stack: "AI / ML / Data",
    location: "Mumbai, IN",
  },
  widthLabel = "100% PRODUCTION",
  heightLabel = "BUILD 2026",
  ctaLabel = "View my work",
  ctaHref = "#projects",
  secondaryLabel = "Download CV",
  onSecondaryClick,
  showHeader = false,
  company = "AQVERION",
  className,
}: BlueprintHeroProps) {
  const [run, setRun] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const centerY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const centerOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const blockY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const letters = word.split("");
  const settle = 240 + letters.length * 115 + 420;

  return (
    <section
      ref={heroRef}
      id="top"
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        setCursor({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerLeave={() => setCursor(null)}
      className={cn(
        "relative flex h-[calc(100svh-4rem)] min-h-[600px] w-full flex-col overflow-hidden border-b border-black/[0.08] bg-[#f4f6fb] bg-blueprint font-mono-tech text-[#0c1220] dark:border-white/[0.08] dark:bg-[#07090f] dark:text-[#f5f7ff]",
        className,
      )}
    >
      <style>{`
        @keyframes bp-drop {
          0% { transform: translateY(-105vh) rotate(var(--r)); opacity: 0.9; }
          68% { transform: translateY(3.5%) rotate(0deg); opacity: 1; }
          84% { transform: translateY(-2.5%) rotate(0deg); opacity: 1; }
          100% { transform: none; opacity: 1; }
        }
        @keyframes bp-draw { to { stroke-dashoffset: 0; } }
        @keyframes bp-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          .bp-a { animation: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* Subtle comic-blueprint corner registration marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-5 hidden h-5 w-5 border-t border-l border-[#e62429]/60 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-5 hidden h-5 w-5 border-t border-r border-[#1e6bff]/60 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-5 hidden h-5 w-5 border-b border-l border-[#1e6bff]/60 sm:block"
      />

      {/* Pointer coordinate crosshair */}
      {cursor && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <div
            className="absolute inset-y-0 w-px bg-[#1e6bff]/40"
            style={{ left: cursor.x }}
          />
          <div
            className="absolute inset-x-0 h-px bg-[#e62429]/40"
            style={{ top: cursor.y }}
          />
          <div
            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0c1220]/60 dark:border-[#f5f7ff]/70"
            style={{ left: cursor.x, top: cursor.y }}
          />
          <span
            className="absolute border border-black/15 bg-white/95 px-2 py-0.5 text-[10px] tracking-[0.08em] text-[#0c1220] tabular-nums shadow-sm dark:border-white/15 dark:bg-[#10131d]/95 dark:text-[#f5f7ff]"
            style={{
              left: Math.min(cursor.x + 12, (typeof window !== "undefined" ? window.innerWidth : 1200) - 140),
              top: cursor.y + 12,
            }}
          >
            <span className="text-[#1e6bff]">X</span>{" "}
            {String(Math.round(cursor.x)).padStart(4, "0")} ·{" "}
            <span className="text-[#e62429]">Y</span>{" "}
            {String(Math.round(cursor.y)).padStart(4, "0")}
          </span>
        </div>
      )}

      {showHeader && (
        <header className="relative z-10 flex items-center justify-between border-b border-black/12 px-6 py-4 text-xs tracking-widest uppercase dark:border-white/15 md:px-10">
          <span className="font-display text-base font-bold">{company}</span>
          <nav className="hidden gap-8 md:flex">
            {["Projects", "Stack", "Contact"].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="text-[#334155] transition-colors hover:text-[#0c1220] dark:text-[#c5cbe0] dark:hover:text-[#f5f7ff]"
              >
                {l}
              </a>
            ))}
          </nav>
          <a
            href="#contact"
            className="border border-[#e62429] px-3 py-1.5 text-[#0c1220] transition-colors hover:bg-[#e62429] hover:text-white dark:text-[#f5f7ff]"
          >
            Contact
          </a>
        </header>
      )}

      {/* Main animated blueprint centerpiece */}
      <motion.div
        key={run}
        style={reduce ? undefined : { y: centerY, opacity: centerOpacity }}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-6 will-change-transform"
      >
        <p
          className="bp-a mb-6 text-center text-[11px] tracking-[0.22em] text-[#e62429] uppercase sm:mb-8"
          style={{ animation: `bp-fade 0.5s 120ms both` }}
        >
          {eyebrow}
        </p>

        <div className="relative">
          <h1
            aria-label={word}
            className={cn(
              "font-display flex select-none leading-[0.84] font-black tracking-[-0.035em] text-[#0c1220] dark:text-[#f5f7ff] spider-title-edge",
              letters.length > 6
                ? "text-[clamp(2.55rem,11.6vw,9.4rem)]"
                : "text-[clamp(3.9rem,17.5vw,13.5rem)]",
            )}
          >
            {letters.map((l, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="bp-a inline-block"
                style={{
                  ["--r" as string]: `${(i % 2 ? 1 : -1) * (7 + i * 3.5)}deg`,
                  animation: `bp-drop 0.85s cubic-bezier(0.5, 0, 0.38, 1) ${240 + i * 115}ms both`,
                }}
              >
                {l}
              </span>
            ))}
          </h1>

          {/* Horizontal crimson dimension line */}
          <svg
            aria-hidden="true"
            className="absolute -bottom-9 left-0 h-7 w-full overflow-visible sm:-bottom-10"
            preserveAspectRatio="none"
          >
            <line x1="0" y1="6" x2="0" y2="22" stroke="#e62429" strokeWidth="1.2" />
            <line
              x1="100%"
              y1="6"
              x2="100%"
              y2="22"
              stroke="#e62429"
              strokeWidth="1.2"
            />
            <line
              x1="0"
              y1="14"
              x2="100%"
              y2="14"
              stroke="#e62429"
              strokeWidth="1.2"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              className="bp-a"
              style={{ animation: `bp-draw 1s ease-out ${settle}ms forwards` }}
            />
          </svg>
          <span
            className="bp-a absolute -bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#f4f6fb] px-2.5 text-[10px] tracking-[0.14em] text-[#0c1220]/85 dark:bg-[#07090f] dark:text-[#f5f7ff]/90 sm:-bottom-12 sm:text-[11px]"
            style={{ animation: `bp-fade 0.4s ${settle + 700}ms both` }}
          >
            {widthLabel}
          </span>

          {/* Vertical electric-blue dimension line */}
          <svg
            aria-hidden="true"
            className="absolute top-0 -right-9 hidden h-full w-7 overflow-visible sm:block lg:-right-11"
          >
            <line x1="6" y1="0" x2="22" y2="0" stroke="#1e6bff" strokeWidth="1.2" />
            <line
              x1="6"
              y1="100%"
              x2="22"
              y2="100%"
              stroke="#1e6bff"
              strokeWidth="1.2"
            />
            <line
              x1="14"
              y1="0"
              x2="14"
              y2="100%"
              stroke="#1e6bff"
              strokeWidth="1.2"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              className="bp-a"
              style={{
                animation: `bp-draw 0.9s ease-out ${settle + 220}ms forwards`,
              }}
            />
          </svg>
          <span
            className="bp-a absolute top-1/2 -right-16 hidden origin-center -translate-y-1/2 rotate-90 whitespace-nowrap bg-[#f4f6fb] px-2 text-[10px] tracking-[0.14em] text-[#334155] dark:bg-[#07090f] dark:text-[#c5cbe0] sm:block lg:-right-[74px]"
            style={{ animation: `bp-fade 0.4s ${settle + 850}ms both` }}
          >
            {heightLabel}
          </span>
        </div>

        <p
          className="bp-a font-display mt-16 text-center text-xl font-bold tracking-tight text-[#0c1220] dark:text-[#f5f7ff] sm:mt-20 sm:text-2xl md:text-3xl"
          style={{ animation: `bp-fade 0.55s ${settle}ms both` }}
        >
          {tagline}
        </p>

        <p
          className="bp-a mt-3 max-w-lg text-center font-sans text-sm leading-relaxed text-[#58657a] dark:text-[#9299aa] sm:text-base"
          style={{ animation: `bp-fade 0.55s ${settle + 140}ms both` }}
        >
          {description}
        </p>

        <div
          className="bp-a mt-7 flex flex-wrap items-center justify-center gap-3 font-sans"
          style={{ animation: `bp-fade 0.55s ${settle + 280}ms both` }}
        >
          <a
            href={ctaHref}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e62429] px-6 text-sm font-semibold text-[#f5f7ff] transition-colors hover:bg-[#c81e22] whitespace-nowrap shrink-0"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="size-4" />
          </a>

          {onSecondaryClick && (
            <button
              type="button"
              data-sfx-custom
              onClick={() => {
                playDownload();
                onSecondaryClick();
              }}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white/95 px-5 text-sm font-medium text-[#0c1220] transition-colors hover:border-[#1e6bff] dark:border-white/20 dark:bg-[#10131d]/90 dark:text-[#f5f7ff] dark:hover:border-[#1e6bff] dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <Download className="size-4" />
              <span>{secondaryLabel}</span>
            </button>
          )}

          <button
            type="button"
            data-sfx-custom
            onClick={() => {
              playDraftingSweep();
              setRun((r) => r + 1);
            }}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-black/12 bg-transparent px-4 text-sm font-medium text-[#334155] transition-colors hover:border-black/35 hover:text-[#0c1220] dark:border-white/15 dark:text-[#c5cbe0] dark:hover:border-white/40 dark:hover:text-[#f5f7ff] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="size-4" />
            <span>Replay</span>
          </button>
        </div>
      </motion.div>

      {/* Architectural title block in the corner */}
      <motion.dl
        style={reduce ? undefined : { y: blockY }}
        className="relative z-10 m-4 ml-auto hidden grid-cols-2 border border-black/15 bg-white/92 text-[10px] tracking-[0.12em] uppercase shadow-sm dark:border-white/20 dark:bg-[#10131d]/90 dark:shadow-none sm:grid md:m-6 md:ml-auto will-change-transform"
      >
        {Object.entries(sheet).map(([k, v], idx) => (
          <div
            key={k}
            className="border border-black/[0.08] px-3.5 py-2 dark:border-white/10"
          >
            <dt
              className={
                idx % 2 === 0 ? "text-[#e62429]/90" : "text-[#1e6bff]/90"
              }
            >
              {k}
            </dt>
            <dd className="mt-0.5 text-xs font-semibold text-[#0c1220] dark:text-[#f5f7ff] tabular-nums">
              {v}
            </dd>
          </div>
        ))}
      </motion.dl>
    </section>
  );
}

export default BlueprintHero;

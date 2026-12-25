"use client";

import * as React from "react";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { playCardSlide, playModal, playSelect } from "../../lib/sfx";
import { cn } from "../../lib/utils";

export { cn };

/**
 * Default placeholder URL used when no external destination is supplied.
 */
export const TWENTY_FIRST_REFERRAL_URL = "#";

/**
 * Supported visual layer presets for each card in the isometric stack.
 */
export type IsometricCardKind =
  | "project"
  | "frosted"
  | "paper"
  | "window"
  | "mesh"
  | "cta"
  | "metric"
  | "illustration";

/**
 * Data shape describing one layer card in the 3D stack.
 */
export interface IsometricCardItem {
  /** Unique layer identifier. */
  id: string;
  /** Primary visible title on the card and metadata bar. */
  title: string;
  /** Short sentence describing the project or surface layer. */
  subtitle: string;
  /** Category label shown inside the active metadata bar. */
  category: string;
  /** Visual surface preset rendered for this layer. */
  kind: IsometricCardKind;
  /** Optional editorial index (e.g., "01"). */
  indexLabel?: string;
  /** Optional stack tags displayed cleanly on project layers. */
  stackLine?: string;
  /** Optional Spider City accent tint. */
  accent?: "crimson" | "blue";
  /** Percentage value displayed when kind is metric. */
  metricValue?: number;
  /** Action label displayed when kind is cta. */
  ctaLabel?: string;
  /** Destination link used by the cta button. */
  ctaHref?: string;
  /** Two short caption lines rendered in the bottom footer strip. */
  captionLines?: [string, string];
}

/**
 * Configuration props for IsometricCardStack.
 */
export interface IsometricCardStackProps {
  /** Custom array of layered cards to render along the diagonal axis. */
  cards?: IsometricCardItem[];
  /** Resting label displayed inside the centered bottom bar. */
  pillLabel?: string;
  /** Optional link URL attached to the resting bottom bar. */
  pillHref?: string;
  /** Label for the bottom-right link. */
  exploreLabel?: string;
  /** Destination URL for the bottom-right link. */
  exploreHref?: string;
  /** Overrides the displayed percentage on the metric card from 0 to 100. */
  metricValue?: number;
  /** Horizontal offset step in pixels between consecutive cards. */
  cardSpread?: number;
  /** Pointer parallax tilt strength in degrees. */
  tiltIntensity?: number;
  /** Enables pointer-driven 3D stage parallax tilt. */
  enableParallax?: boolean;
  /** Automatically cycles focus through the card layers. */
  autoCycle?: boolean;
  /** Duration in milliseconds between auto-cycle steps. */
  cycleIntervalMs?: number;
  /** Toggles visibility of the compact layer navigation controls. */
  showControls?: boolean;
  /** Initial focused card index for uncontrolled usage. */
  defaultActiveIndex?: number | null;
  /** Controlled active card index. */
  activeIndex?: number | null;
  /** Callback fired when the active card index changes. */
  onActiveIndexChange?: (index: number | null) => void;
  /** Callback fired when the CTA button inside a cta card is clicked. */
  onSignUpClick?: (card: IsometricCardItem) => void;
  /** Callback fired when clicking the Inspect action on the active card bar. */
  onInspectCard?: (card: IsometricCardItem) => void;
  /** Label for the optional inspect button on the active card bar. */
  inspectLabel?: string;
  /** Optional class names merged onto the outer showcase container. */
  className?: string;
}

export const DEFAULT_CARDS: IsometricCardItem[] = [
  {
    id: "marketing-scripts",
    title: "Marketing scripts",
    subtitle: "Frosted glass surface with soft light diffusion",
    category: "Surface",
    kind: "frosted",
  },
  {
    id: "paper",
    title: "Paper",
    subtitle: "Warm matte paper band over translucent glass",
    category: "Texture",
    kind: "paper",
  },
  {
    id: "windows",
    title: "Windows",
    subtitle: "Crisp translucent window frame with hairline edge",
    category: "Frame",
    kind: "window",
  },
  {
    id: "stage-blurs",
    title: "Stage blurs",
    subtitle: "Radial atmospheric blur over frosted backing",
    category: "Atmosphere",
    kind: "mesh",
    captionLines: ["Stage blur", "City mesh"],
  },
  {
    id: "sign-up",
    title: "Explore",
    subtitle: "Frosted panel with raised interactive button",
    category: "Action",
    kind: "cta",
    ctaLabel: "Open",
    ctaHref: TWENTY_FIRST_REFERRAL_URL,
    captionLines: ["Tactile button", "Frosted surface"],
  },
  {
    id: "metric-progress",
    title: "48%",
    subtitle: "High-contrast metric panel with tabular progress bar",
    category: "Data",
    kind: "metric",
    metricValue: 48,
  },
  {
    id: "metaphors",
    title: "Metaphors",
    subtitle: "Botanical monolith illustration in warm daylight",
    category: "Artwork",
    kind: "illustration",
  },
];

function BotanicalMonolithArtwork({ title }: { title: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-white/15 bg-stone-900 shadow-xl shadow-black/60">
      <svg
        viewBox="0 0 200 228"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="200" height="228" className="fill-stone-800" />
        <polygon points="0,0 155,0 85,182 0,182" className="fill-stone-700/35" />
        <polygon points="0,174 200,188 200,228 0,228" className="fill-stone-950/90" />
        <polygon points="0,184 200,198 200,220 0,206" className="fill-stone-800" />
        <polygon points="0,206 200,220 200,228 0,228" className="fill-black/60" />
        <polygon points="24,195 134,202 114,214 6,206" className="fill-stone-700" />
        <polygon points="56,197 156,206 186,198 94,189" className="fill-black/65" />
        <polygon points="154,62 184,70 184,198 154,206" className="fill-emerald-950" />
        <polygon points="56,52 92,48 184,70 154,62" className="fill-emerald-800" />
        <polygon points="56,52 154,62 154,206 56,195" className="fill-emerald-900" />
        <polygon points="56,52 154,62 154,96 56,88" className="fill-emerald-700/25" />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-4 pt-3">
        <span className="text-[11px] font-medium tracking-tight text-white drop-shadow-sm">
          {title}
        </span>
      </div>
    </div>
  );
}

interface CardFaceProps {
  card: IsometricCardItem;
  metricOverride?: number;
  isFocused?: boolean;
  onSignUpClick?: (card: IsometricCardItem) => void;
}

function IsometricCardFace({
  card,
  metricOverride,
  isFocused = false,
  onSignUpClick,
}: CardFaceProps) {
  const uid = React.useId().replace(/:/g, "");
  const paperFilterId = `paper-grain-${uid}`;

  switch (card.kind) {
    case "project": {
      const isCrimson = (card.accent ?? "crimson") === "crimson";
      const accentColor = isCrimson ? "#e62429" : "#1e6bff";
      const glowBg = isCrimson
        ? "from-[#e62429]/12 via-transparent to-transparent dark:from-[#e62429]/22 dark:to-[#07090f]/75"
        : "from-[#1e6bff]/14 via-transparent to-transparent dark:from-[#1e6bff]/24 dark:to-[#07090f]/75";

      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border bg-white p-4 shadow-xl shadow-slate-900/10 transition-colors duration-200 dark:bg-[#10131d] dark:shadow-2xl dark:shadow-black/70"
          style={{
            borderColor: isFocused ? accentColor : "var(--border-strong)",
          }}
        >
          {/* Directional Spider-Verse sheen */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-br",
              glowBg
            )}
          />

          {/* Faint corner web arc */}
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 h-20 w-20 opacity-20"
          >
            <path d="M120 34 Q 76 38 62 0" stroke={accentColor} strokeWidth="1" />
            <path d="M120 68 Q 58 64 32 0" stroke="var(--web-stroke)" strokeWidth="0.9" />
            <line x1="120" y1="0" x2="36" y2="84" stroke="var(--web-stroke)" strokeWidth="0.8" />
          </svg>

          {/* Top index + category */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-[10px]">
            <span
              className="font-mono-tech font-semibold tracking-wider"
              style={{ color: accentColor }}
            >
              {card.indexLabel ?? "00"}
            </span>
            <span className="truncate text-[#58657a] dark:text-[#9299aa]">{card.category.split("/")[0].trim()}</span>
          </div>

          {/* Primary title */}
          <div className="relative z-10 my-auto py-2">
            <h3 className="font-display text-[17px] font-bold leading-tight tracking-tight text-[#0c1220] dark:text-[#f5f7ff]">
              {card.title}
            </h3>
            <p className="mt-2 line-clamp-3 text-[10px] leading-relaxed text-[#334155] dark:text-[#c5cbe0]/85">
              {card.subtitle}
            </p>
          </div>

          {/* Bottom hairline stack strip */}
          <div className="relative z-10 border-t border-black/[0.08] pt-2 dark:border-white/[0.1]">
            <p className="truncate font-mono-tech text-[9px] text-[#58657a] dark:text-[#9299aa]">
              {card.stackLine ?? card.category}
            </p>
          </div>
        </div>
      );
    }

    case "frosted":
      return (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-zinc-900/55 p-5 shadow-xl shadow-black/50 ring-1 ring-inset ring-white/10 backdrop-blur-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/30"
          />
          <span className="relative z-10 text-center font-display text-xs font-semibold tracking-tight text-[#f5f7ff]">
            {card.title}
          </span>
        </div>
      );

    case "paper":
      return (
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/15 bg-zinc-900/40 shadow-xl shadow-black/50 ring-1 ring-inset ring-white/10 backdrop-blur-sm">
          <div className="relative flex h-[45%] w-full items-center justify-center border-b border-white/10 bg-[#181d2c]/95 pl-5 pr-3">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
            >
              <filter id={paperFilterId}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.85"
                  numOctaves="3"
                  stitchTiles="stitch"
                />
              </filter>
              <rect width="100%" height="100%" filter={`url(#${paperFilterId})`} />
            </svg>
            <span className="relative z-10 text-[11px] font-medium tracking-tight text-[#f5f7ff]">
              {card.title}
            </span>
          </div>
          <div className="relative flex flex-1 items-center justify-center bg-gradient-to-b from-white/[0.04] to-black/30 px-3 text-center">
            <span className="font-mono-tech text-[9px] text-[#9299aa]">
              {card.subtitle}
            </span>
          </div>
        </div>
      );

    case "window":
      return (
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-black/12 bg-white shadow-xl shadow-slate-900/10 ring-1 ring-inset ring-black/[0.04] dark:border-white/15 dark:bg-[#10131d] dark:shadow-black/55 dark:ring-white/10">
          <div
            aria-hidden="true"
            className="flex h-7 items-center justify-between border-b border-black/[0.08] bg-slate-100/80 px-3 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <span className="font-mono-tech text-[8px] text-[#58657a] dark:text-[#9299aa]">API</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e62429]/75" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#1e6bff]/75" />
              <span className="h-1.5 w-1.5 rounded-full bg-black/20 dark:bg-white/30" />
            </span>
          </div>
          <div className="relative flex flex-1 flex-col items-center justify-center px-4 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-3 bottom-3 rounded-lg border border-black/[0.08] dark:border-white/10"
            />
            <span className="relative z-10 font-display text-sm font-bold tracking-tight text-[#0c1220] dark:text-[#f5f7ff]">
              {card.title}
            </span>
            <span className="relative z-10 mt-1.5 font-mono-tech text-[9px] text-[#58657a] dark:text-[#9299aa]">
              {card.stackLine ?? card.category}
            </span>
          </div>
        </div>
      );

    case "mesh":
      return (
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#1e6bff]/35 bg-[#0a1020] shadow-xl shadow-black/60 ring-1 ring-inset ring-white/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 left-2 h-32 w-32 rounded-full bg-[#e62429]/45 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 -right-4 h-36 w-36 rounded-full bg-[#1e6bff]/50 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 right-4 h-28 w-28 rounded-full bg-[#07090f]/80 blur-xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/35"
          />

          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 text-center">
            <span className="font-display text-sm font-bold tracking-tight text-[#f5f7ff] drop-shadow-sm">
              {card.title}
            </span>
            <span className="mt-1 font-mono-tech text-[9px] text-[#c5cbe0]/85">
              {card.stackLine ?? card.category}
            </span>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 bg-black/45 px-3 py-2 text-[9px] font-medium text-[#f5f7ff]/85">
            <span>{card.captionLines?.[0] ?? "Stage blur"}</span>
            <span className="text-[#c5cbe0]/75">
              {card.captionLines?.[1] ?? "Dual rim"}
            </span>
          </div>
        </div>
      );

    case "cta": {
      const ctaText = card.ctaLabel ?? card.title;
      const href = card.ctaHref ?? TWENTY_FIRST_REFERRAL_URL;
      return (
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#e62429]/40 bg-white shadow-xl shadow-slate-900/12 ring-1 ring-inset ring-black/[0.04] dark:bg-[#10131d] dark:shadow-black/65 dark:ring-white/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#e62429]/10 via-transparent to-transparent dark:from-[#e62429]/12 dark:to-[#07090f]/75"
          />
          <div className="relative flex flex-1 flex-col items-center justify-center gap-3 px-4 pt-2 text-center">
            <span className="font-display text-xs font-semibold text-[#334155] dark:text-[#c5cbe0]">
              {card.title}
            </span>
            <a
              href={href}
              target={/^https?:\/\//i.test(href) ? "_blank" : undefined}
              rel={/^https?:\/\//i.test(href) ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                e.stopPropagation();
                if (onSignUpClick) {
                  e.preventDefault();
                  onSignUpClick(card);
                }
              }}
              className="relative z-20 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#e62429] px-4 py-2 text-[11px] font-semibold tracking-tight text-[#f5f7ff] shadow-md shadow-[#e62429]/25 transition-[transform,filter] duration-150 hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff]"
            >
              <span>{ctaText}</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <div className="relative z-10 border-t border-black/[0.08] bg-slate-100/80 px-3.5 py-2 text-right text-[9px] leading-snug text-[#58657a] dark:border-white/10 dark:bg-black/35 dark:text-[#9299aa]">
            <div className="font-medium text-[#0c1220] dark:text-[#f5f7ff]">
              {card.captionLines?.[0] ?? "Source Code"}
            </div>
            <div>{card.captionLines?.[1] ?? "GitHub Profile"}</div>
          </div>
        </div>
      );
    }

    case "metric": {
      const rawMetric = metricOverride ?? card.metricValue ?? 48;
      const clampedMetric = Math.max(0, Math.min(100, Math.round(rawMetric)));
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-[#10131d]/95 py-4 pl-6 pr-4 shadow-xl shadow-black/60 ring-1 ring-inset ring-white/10">
          <div className="pt-1">
            <span className="block font-display text-[40px] font-semibold leading-none tracking-tight text-[#f5f7ff] tabular-nums">
              {clampedMetric}%
            </span>
            <span className="mt-1.5 block font-mono-tech text-[9px] text-[#9299aa]">
              {card.title}
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between pl-12 text-[9px] font-medium text-[#9299aa] tabular-nums">
              <span>50</span>
              <span>100</span>
            </div>
            <div className="h-5 w-full overflow-hidden rounded-md border border-white/10 bg-[#07090f]">
              <div
                className="h-full bg-gradient-to-r from-[#e62429] to-[#1e6bff] transition-[width] duration-300"
                style={{ width: `${clampedMetric}%` }}
              />
            </div>
          </div>
        </div>
      );
    }

    case "illustration":
      return <BotanicalMonolithArtwork title={card.title} />;
  }
}

/**
 * Interactive 3D perspective stack of layered project and surface cards.
 */
export function IsometricCardStack({
  cards = DEFAULT_CARDS,
  pillLabel = "Explore layers",
  pillHref,
  exploreLabel = "Explore on GitHub",
  exploreHref = TWENTY_FIRST_REFERRAL_URL,
  metricValue,
  cardSpread = 82,
  tiltIntensity = 12,
  enableParallax = true,
  autoCycle = false,
  cycleIntervalMs = 2800,
  showControls = true,
  defaultActiveIndex = null,
  activeIndex: controlledActiveIndex,
  onActiveIndexChange,
  onSignUpClick,
  onInspectCard,
  inspectLabel = "Inspect",
  className,
}: IsometricCardStackProps) {
  const [uncontrolledLockedIndex, setUncontrolledLockedIndex] = React.useState<
    number | null
  >(defaultActiveIndex);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [isCyclePlaying, setIsCyclePlaying] = React.useState(autoCycle);
  const hoverTimerRef = React.useRef<number | null>(null);

  const scheduleHover = React.useCallback((idx: number | null) => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (idx === null) {
      setHoveredIndex(null);
      return;
    }
    hoverTimerRef.current = window.setTimeout(() => {
      setHoveredIndex(idx);
      hoverTimerRef.current = null;
    }, 55);
  }, []);

  React.useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    setIsCyclePlaying(autoCycle);
  }, [autoCycle]);

  const isControlled = controlledActiveIndex !== undefined;
  const lockedIndex = isControlled
    ? controlledActiveIndex
    : uncontrolledLockedIndex;

  const setLockedIndex = React.useCallback(
    (next: number | null) => {
      if (!isControlled) {
        setUncontrolledLockedIndex(next);
      }
      onActiveIndexChange?.(next);
    },
    [isControlled, onActiveIndexChange]
  );

  const activeIndex = hoveredIndex ?? lockedIndex;
  const cardCount = cards.length;

  React.useEffect(() => {
    if (!isCyclePlaying || cardCount === 0 || hoveredIndex !== null) return;
    const id = window.setInterval(() => {
      const current = lockedIndex;
      const next = current === null ? 0 : (current + 1) % cardCount;
      setLockedIndex(next);
    }, cycleIntervalMs);
    return () => window.clearInterval(id);
  }, [isCyclePlaying, cardCount, hoveredIndex, lockedIndex, cycleIntervalMs, setLockedIndex]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 150, damping: 24, mass: 0.7 });
  const smoothY = useSpring(pointerY, { stiffness: 150, damping: 24, mass: 0.7 });

  const clampedTilt = Math.max(0, Math.min(24, tiltIntensity));
  const stageRotateY = useTransform(
    smoothX,
    [-1, 1],
    [-clampedTilt * 0.45, clampedTilt * 0.45]
  );
  const stageRotateX = useTransform(
    smoothY,
    [-1, 1],
    [clampedTilt * 0.35, -clampedTilt * 0.35]
  );
  const glowOffsetX = useTransform(smoothX, [-1, 1], [-28, 28]);
  const glowOffsetY = useTransform(smoothY, [-1, 1], [-18, 18]);

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enableParallax || clampedTilt === 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerX.set(Math.max(-1, Math.min(1, nx)));
      pointerY.set(Math.max(-1, Math.min(1, ny)));
    },
    [enableParallax, clampedTilt, pointerX, pointerY]
  );

  const handlePointerLeave = React.useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const stepCard = React.useCallback(
    (delta: number) => {
      if (cardCount === 0) return;
      playCardSlide(delta);
      setIsCyclePlaying(false);
      if (lockedIndex === null) {
        setLockedIndex(delta > 0 ? 0 : cardCount - 1);
      } else {
        setLockedIndex((lockedIndex + delta + cardCount) % cardCount);
      }
    },
    [cardCount, lockedIndex, setLockedIndex]
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepCard(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepCard(-1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setIsCyclePlaying(false);
        setHoveredIndex(null);
        setLockedIndex(null);
      }
    },
    [stepCard, setLockedIndex]
  );

  const activeCard =
    activeIndex !== null && cards[activeIndex] ? cards[activeIndex] : null;
  const displayActiveTitle =
    activeCard?.kind === "metric" && metricValue !== undefined
      ? `${Math.max(0, Math.min(100, Math.round(metricValue)))}%`
      : activeCard?.title;

  const spreadX = Math.max(24, Math.min(112, cardSpread));
  const spreadY = Math.round(spreadX * 0.27);
  const centerIndex = (cardCount - 1) / 2;

  return (
    <MotionConfig reducedMotion="user">
      <div
        tabIndex={0}
        role="region"
        aria-label="Interactive 3D project card stack"
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn(
          "relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-black/[0.09] bg-[#eaeff7] text-[#0c1220] shadow-xl shadow-slate-900/8 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff] dark:border-white/[0.1] dark:bg-[#0b0e17] dark:text-[#f5f7ff] dark:shadow-2xl dark:shadow-black/50",
          "min-h-[430px] sm:min-h-[520px] lg:min-h-[560px]",
          className
        )}
      >
        {/* Spider City ambient stage lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-[#eef2f8]/40 to-[#e3eaf4] dark:from-[#10131d]/70 dark:via-[#07090f]/40 dark:to-[#07090f]"
        />
        <motion.div
          aria-hidden="true"
          style={enableParallax ? { x: glowOffsetX, y: glowOffsetY } : undefined}
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-3/4 max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#e62429]/12 via-transparent to-[#1e6bff]/14 blur-3xl dark:from-[#e62429]/15 dark:via-[#10131d]/30 dark:to-[#1e6bff]/18"
        />

        {/* Interactive 3D card stack stage */}
        <div
          className="relative flex flex-1 items-center justify-center px-4 pt-10 pb-4"
          onMouseLeave={() => scheduleHover(null)}
        >
          <motion.div
            style={{
              transformPerspective: 1200,
              rotateX: enableParallax ? stageRotateX : 0,
              rotateY: enableParallax ? stageRotateY : 0,
              transformStyle: "preserve-3d",
            }}
            className="relative flex h-80 w-full max-w-4xl origin-center scale-[0.52] items-center justify-center sm:scale-[0.76] md:scale-[0.9] lg:scale-100"
          >
            {cards.map((card, index) => {
              const offsetFromCenter = index - centerIndex;
              const baseX = offsetFromCenter * spreadX;
              const baseY = -offsetFromCenter * spreadY;
              const baseZIndex = (cardCount - index) * 10;
              const isActive = activeIndex === index;
              const hasSelection = activeIndex !== null;

              let targetX = baseX;
              let targetY = baseY;
              let targetScale = 1;
              let targetRotateY = 42;
              let targetSkewY = 5;
              let targetOpacity = 1;
              let targetZIndex = baseZIndex;

              if (hasSelection) {
                if (isActive) {
                  targetX = baseX;
                  targetY = baseY - 18;
                  targetScale = 1.09;
                  targetRotateY = 12;
                  targetSkewY = 1.5;
                  targetOpacity = 1;
                  targetZIndex = 100;
                } else if (index < activeIndex) {
                  targetX = baseX - 24;
                  targetY = baseY + 8;
                  targetScale = 0.95;
                  targetOpacity = 0.48;
                } else {
                  targetX = baseX + 24;
                  targetY = baseY - 8;
                  targetScale = 0.96;
                  targetOpacity = 0.7;
                }
              }

              return (
                <div
                  key={card.id}
                  onMouseEnter={() => scheduleHover(index)}
                  style={{
                    zIndex: targetZIndex,
                    transform: `translate3d(${baseX}px, ${baseY}px, 0)`,
                  }}
                  className="absolute h-[240px] w-[196px]"
                >
                  <motion.div
                    initial={false}
                    animate={{
                      x: targetX - baseX,
                      y: targetY - baseY,
                      scale: targetScale,
                      rotateY: targetRotateY,
                      skewY: targetSkewY,
                      opacity: targetOpacity,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 26,
                      mass: 0.85,
                    }}
                    style={{
                      transformPerspective: 1100,
                      transformStyle: "preserve-3d",
                    }}
                    className="relative h-full w-full"
                  >
                    <IsometricCardFace
                      card={card}
                      metricOverride={metricValue}
                      isFocused={isActive}
                      onSignUpClick={onSignUpClick}
                    />
                    <button
                      type="button"
                      data-sfx-custom
                      aria-pressed={lockedIndex === index}
                      aria-label={`Inspect ${card.title}`}
                      onClick={() => {
                        playCardSlide(lockedIndex === index ? -1 : 1);
                        setIsCyclePlaying(false);
                        setLockedIndex(lockedIndex === index ? null : index);
                      }}
                      className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff]"
                    />
                  </motion.div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Bottom metadata bar & compact navigation controls */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] bg-white px-5 py-4 dark:border-white/[0.08] dark:bg-[#0b0e17] sm:px-7">
          {/* Left navigation controls */}
          <div className="flex min-w-[140px] items-center gap-1.5">
            {showControls && (
              <>
                <button
                  type="button"
                  data-sfx-custom
                  onClick={() => stepCard(-1)}
                  aria-label="Previous project layer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white text-[#334155] transition-colors hover:border-[#e62429] hover:text-[#0c1220] dark:border-white/15 dark:bg-[#10131d] dark:text-[#c5cbe0] dark:hover:border-[#e62429] dark:hover:text-[#f5f7ff] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <div
                  className="hidden items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-2 dark:border-white/10 dark:bg-[#10131d] sm:flex"
                  role="tablist"
                  aria-label="Project layer selector"
                >
                  {cards.map((card, index) => {
                    const selected = activeIndex === index;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        role="tab"
                        data-sfx-custom
                        aria-selected={selected}
                        aria-label={`Select ${card.title}`}
                        onClick={() => {
                          playCardSlide(lockedIndex === index ? -1 : 1);
                          setIsCyclePlaying(false);
                          setLockedIndex(lockedIndex === index ? null : index);
                        }}
                        className={cn(
                          "h-1.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer",
                          selected
                            ? "w-4 bg-[#e62429]"
                            : "w-1.5 bg-black/20 hover:bg-black/45 dark:bg-white/25 dark:hover:bg-white/60"
                        )}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  data-sfx-custom
                  onClick={() => stepCard(1)}
                  aria-label="Next project layer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white text-[#334155] transition-colors hover:border-[#1e6bff] hover:text-[#0c1220] dark:border-white/15 dark:bg-[#10131d] dark:text-[#c5cbe0] dark:hover:border-[#1e6bff] dark:hover:text-[#f5f7ff] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-sfx-custom
                  aria-pressed={isCyclePlaying}
                  aria-label={isCyclePlaying ? "Pause auto-cycle" : "Start auto-cycle"}
                  onClick={() => {
                    playSelect();
                    setIsCyclePlaying((prev) => !prev);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white text-[#334155] transition-colors hover:border-black/35 hover:text-[#0c1220] dark:border-white/15 dark:bg-[#10131d] dark:text-[#c5cbe0] dark:hover:border-white/35 dark:hover:text-[#f5f7ff] cursor-pointer"
                >
                  {isCyclePlaying ? (
                    <Pause className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Play className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
                {lockedIndex !== null && (
                  <button
                    type="button"
                    data-sfx-custom
                    aria-label="Reset card focus"
                    onClick={() => {
                      playCardSlide(-1);
                      setIsCyclePlaying(false);
                      setHoveredIndex(null);
                      setLockedIndex(null);
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white text-[#334155] transition-colors hover:border-black/35 hover:text-[#0c1220] dark:border-white/15 dark:bg-[#10131d] dark:text-[#c5cbe0] dark:hover:border-white/35 dark:hover:text-[#f5f7ff] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Center active layer info bar (fixed min-height prevents height jump/flicker) */}
          <div className="flex min-h-[28px] flex-1 items-center justify-center">
            {activeCard ? (
              <div className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs">
                <span className="font-mono-tech text-[#58657a] dark:text-[#9299aa]">
                  {activeCard.category}
                </span>
                <span className="text-black/25 dark:text-white/25" aria-hidden="true">·</span>
                <span className="font-semibold text-[#0c1220] dark:text-[#f5f7ff]">
                  {displayActiveTitle}
                </span>
                <span className="font-mono-tech tabular-nums text-[11px] text-[#58657a] dark:text-[#9299aa]">
                  {(activeIndex ?? 0) + 1}/{cardCount}
                </span>
                {onInspectCard && activeCard.kind === "project" && (
                  <button
                    type="button"
                    data-sfx-custom
                    onClick={() => {
                      playModal(true);
                      onInspectCard(activeCard);
                    }}
                    className="ml-1 inline-flex items-center gap-1 font-semibold text-[#e62429] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {inspectLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : pillHref ? (
              <a
                href={pillHref}
                target={/^https?:\/\//i.test(pillHref) ? "_blank" : undefined}
                rel={/^https?:\/\//i.test(pillHref) ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#58657a] transition-colors hover:text-[#0c1220] dark:text-[#9299aa] dark:hover:text-[#f5f7ff]"
              >
                <span>{pillLabel}</span>
              </a>
            ) : (
              <button
                type="button"
                data-sfx-custom
                onClick={() => stepCard(1)}
                className="inline-flex items-center text-xs font-medium text-[#58657a] transition-colors hover:text-[#0c1220] dark:text-[#9299aa] dark:hover:text-[#f5f7ff] cursor-pointer"
              >
                {pillLabel}
              </button>
            )}
          </div>

          {/* Right link */}
          <div className="flex min-w-[140px] justify-end">
            <a
              href={exploreHref}
              target={/^https?:\/\//i.test(exploreHref) ? "_blank" : undefined}
              rel={/^https?:\/\//i.test(exploreHref) ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#334155] transition-colors hover:text-[#0c1220] dark:text-[#c5cbe0] dark:hover:text-[#f5f7ff] whitespace-nowrap shrink-0"
            >
              <span>{exploreLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default IsometricCardStack;

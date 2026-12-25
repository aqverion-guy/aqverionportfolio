"use client";

import { useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "../../lib/utils";

export interface ProductLayer {
  name: string;
  text: string;
  /** Colour of the slab. */
  color: string;
  /** Thickness in pixels. */
  height?: number;
  /** What lies on top of it. */
  face?: ReactNode;
}

export interface ExplodedLayersLandingProps {
  brand: string;
  links: { label: string; href: string }[];
  title: string;
  text: string;
  action: { label: string; href: string };
  second?: { label: string; href: string };
  /** From top to bottom. */
  layers: ProductLayer[];
  facts: { value: string; label: string }[];
  closing: { title: string; text: string };
  footer: string;
  className?: string;
}

const SIZE = 250;

/** One slab of the product: a lid and two visible sides, pushed apart by `gap`. */
function Slab({
  layer,
  from,
  up,
  gap,
  lit,
}: {
  layer: ProductLayer;
  from: number;
  up: number;
  gap: MotionValue<number>;
  lit: boolean | null;
}) {
  const h = layer.height ?? 22;
  const z = useTransform(gap, (g) => from + up * g);
  const side = (dark: number) => `color-mix(in oklab, ${layer.color}, black ${dark}%)`;
  return (
    <motion.div style={{ translateZ: z }} className="absolute inset-0 [transform-style:preserve-3d]">
      {/* The sides fade one by one: fading the group would press it flat. */}
      <div
        className={cn(
          "absolute inset-0 [transform-style:preserve-3d] [&>div]:transition-opacity [&>div]:duration-300",
          lit === false && "[&>div]:opacity-20",
        )}
      >
        <div
          className="absolute inset-x-0 bottom-0 origin-bottom"
          style={{ height: h, transform: "rotateX(-90deg)", background: side(20) }}
        />
        <div
          className="absolute inset-y-0 left-0 origin-left"
          style={{ width: h, transform: "rotateY(-90deg)", background: side(40) }}
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ transform: `translateZ(${h}px)`, background: layer.color }}
        >
          {layer.face}
        </div>
      </div>
    </motion.div>
  );
}

/** The whole object, seen from above at an angle. */
export function ExplodedProductStack({
  layers,
  gap,
  at,
  turn,
  size = SIZE,
}: {
  layers: ProductLayer[];
  gap: MotionValue<number>;
  at: number | null;
  turn?: MotionValue<number>;
  size?: number;
}) {
  // Heights add up from the lowest slab.
  const stack = layers.map((_, i) =>
    layers.slice(i + 1).reduce((n, l) => n + (l.height ?? 22) + 1, 0),
  );
  // Half of the height on screen, so that it stays in the middle however far it is pulled apart.
  const lift = useTransform(gap, (g) => (stack[0] + g * (layers.length - 1)) * 0.42);
  return (
    <div aria-hidden="true" className="relative [perspective:2400px]" style={{ width: size, height: size }}>
      <motion.div style={{ y: lift }} className="size-full [transform-style:preserve-3d]">
        <motion.div
          style={{ rotateX: 57, rotateZ: turn ?? -42 }}
          className="relative size-full [transform-style:preserve-3d]"
        >
          <div className="absolute inset-3 bg-black/35 blur-2xl [transform:translateZ(-14px)]" />
          {layers
            .map((l, i) => (
              <Slab
                key={l.name}
                layer={l}
                from={stack[i]}
                up={layers.length - 1 - i}
                gap={gap}
                lit={at === null ? null : at === i}
              />
            ))
            .reverse()}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * A landing page for a thing with an inside. The product stands closed in the hero, comes apart
 * layer by layer while you scroll, and every layer says what it is there for.
 */
export default function ExplodedLayersLanding({
  brand,
  links,
  title,
  text,
  action,
  second,
  layers,
  facts,
  closing,
  footer,
  className,
}: ExplodedLayersLandingProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const story = useRef<HTMLElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: story, offset: ["start start", "end end"] });
  const apart = useSpring(useTransform(scrollYProgress, [0, 0.2, 0.92, 1], [0, 74, 74, 0]), {
    stiffness: 120,
    damping: 24,
  });
  const spin = useTransform(scrollYProgress, [0, 1], [-52, -28]);
  const peek = useSpring(0, { stiffness: 120, damping: 14 });
  const turn = useSpring(-42, { stiffness: 70, damping: 16 });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const n =
      v < 0.16 || v > 0.95
        ? null
        : Math.min(layers.length - 1, Math.floor(((v - 0.16) / 0.79) * layers.length));
    setAt(n);
  });
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    turn.set(-42 + (e.clientX / window.innerWidth - 0.5) * 34);
  };
  const button =
    "inline-grid h-12 place-items-center rounded-full px-6 font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-ring/40";

  return (
    <div className={cn("relative w-full overflow-x-clip bg-background text-foreground", className)}>
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="text-xl font-bold tracking-tight outline-none focus-visible:underline">
          {brand}
        </a>
        <nav aria-label="Main" className="hidden gap-7 text-sm font-medium sm:flex">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="outline-none hover:underline hover:underline-offset-4 focus-visible:underline"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href={action.href}
          className="text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {action.label}
        </a>
      </header>
      <main>
        <section
          aria-labelledby={`${id}-title`}
          onPointerMove={lean}
          className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-4 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[1.1fr_1fr]"
        >
          <div>
            <h1
              id={`${id}-title`}
              className="text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] font-semibold leading-[0.96] tracking-[-0.035em]"
            >
              {title}
            </h1>
            <p className="mt-6 max-w-md text-pretty text-lg text-muted-foreground">{text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={action.href} className={cn(button, "bg-foreground text-background hover:opacity-85")}>
                {action.label}
              </a>
              {second && (
                <a href={second.href} className={cn(button, "bg-muted hover:bg-foreground/10")}>
                  {second.label}
                </a>
              )}
            </div>
          </div>
          <div
            onPointerEnter={() => !reduce && peek.set(22)}
            onPointerLeave={() => peek.set(0)}
            className="grid h-[400px] place-items-center max-sm:scale-[0.82] sm:h-[480px] lg:scale-[1.18]"
          >
            <ExplodedProductStack layers={layers} gap={peek} at={null} turn={turn} />
          </div>
        </section>

        <section
          ref={story}
          aria-label="What is inside"
          style={{ height: `${(layers.length + 1.4) * 70}vh` }}
          className="relative bg-muted"
        >
          <div className="sticky top-0 mx-auto grid h-[100svh] max-w-6xl items-center gap-2 overflow-hidden px-5 max-lg:content-center sm:px-8 lg:grid-cols-[1.1fr_1fr]">
            <div className="grid h-[52svh] place-items-center max-lg:scale-[0.7] lg:h-auto">
              <ExplodedProductStack layers={layers} gap={apart} at={at} turn={spin} />
            </div>
            <ol className="relative max-lg:h-36">
              {layers.map((l, i) => (
                <li
                  key={l.name}
                  className={cn(
                    "transition-opacity duration-300 max-lg:absolute max-lg:inset-x-0 max-lg:top-0 lg:border-t lg:border-foreground/10 lg:py-4",
                    at === i ? "opacity-100" : "max-lg:opacity-0 lg:opacity-40",
                  )}
                >
                  <h2 className="text-2xl font-semibold tracking-tight">{l.name}</h2>
                  <p
                    className={cn(
                      "max-w-md text-pretty text-muted-foreground transition-[max-height,opacity] duration-300 max-lg:mt-1 lg:overflow-hidden",
                      at === i ? "lg:max-h-24 lg:opacity-100" : "lg:max-h-0 lg:opacity-0",
                    )}
                  >
                    {l.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-label="In numbers" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <dl className="grid gap-10 sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 max-w-56 text-pretty text-muted-foreground">{f.label}</dt>
                <dd className="text-5xl font-semibold tracking-tight tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby={`${id}-end`} className="px-5 pb-6 sm:px-6">
          <div className="mx-auto max-w-[1400px] rounded-[32px] bg-foreground px-6 py-20 text-background sm:px-14 sm:py-28">
            <h2 id={`${id}-end`} className="max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
              {closing.title}
            </h2>
            <p className="mt-5 max-w-lg text-pretty text-lg opacity-75">{closing.text}</p>
            <a href={action.href} className={cn(button, "mt-9 bg-background text-foreground hover:opacity-85")}>
              {action.label}
            </a>
          </div>
        </section>
      </main>
      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted-foreground sm:px-8">
        {footer}
      </footer>
    </div>
  );
}

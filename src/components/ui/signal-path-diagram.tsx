"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { playSignalNote } from "../../lib/sfx";
import { cn } from "../../lib/utils";

export interface SignalNode {
  id: string;
  label: string;
  icon: ReactNode;
  color: string;
}

export interface SignalPathDiagramProps {
  /** Where signals start. Press one to send it through the hub. */
  sources: SignalNode[];
  hub: { label: string; icon: ReactNode };
  /** Where signals end up. */
  outputs: SignalNode[];
  /** Which outputs a source reaches; all of them when omitted. */
  routes?: Record<string, string[]>;
  /** Milliseconds between automatic signals. 0 turns auto-play off. */
  every?: number;
  /** Optional active source id for subtle highlight ring. */
  activeSourceId?: string;
  /** Called whenever a user clicks a source node. */
  onSourceClick?: (source: SignalNode) => void;
  className?: string;
}

interface Signal {
  key: number;
  from: number;
  /** 0 on the way in, 1 on the way out. */
  leg: 0 | 1;
}

const IN = 0.85;
const OUT = 0.95;

/**
 * Interactive signal-flow diagram: a signal leaves a source node, lights up
 * the central hub, and splits out to every routed destination. Automatically
 * flips to a top-to-bottom layout on narrow screens.
 */
export function SignalPathDiagram({
  sources,
  hub,
  outputs,
  routes = {},
  every = 1900,
  activeSourceId,
  onSourceClick,
  className,
}: SignalPathDiagramProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { amount: 0.25 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [signals, setSignals] = useState<Signal[]>([]);
  const [counts, setCounts] = useState<number[]>(() => outputs.map(() => 0));
  const key = useRef(0);
  const turn = useRef(0);
  const upright = size.w > 0 && size.w < 560;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new ResizeObserver(() =>
      setSize({ w: el.clientWidth, h: el.clientHeight }),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const send = (from: number) => {
    key.current += 1;
    setSignals((s) => [...s.slice(-8), { key: key.current, from, leg: 0 }]);
  };

  useEffect(() => {
    if (!every || reduce || !seen || sources.length === 0) return;
    const t = window.setInterval(() => {
      turn.current += 1;
      key.current += 1;
      const next = {
        key: key.current,
        from:
          (turn.current * 2 + Math.floor(turn.current / sources.length)) %
          sources.length,
        leg: 0 as const,
      };
      setSignals((s) => [...s.slice(-8), next]);
    }, every);
    return () => window.clearInterval(t);
  }, [every, reduce, seen, sources.length]);

  const goes = (from: number) =>
    outputs
      .map((o, i) =>
        (routes[sources[from].id] ?? outputs.map((x) => x.id)).includes(o.id)
          ? i
          : -1,
      )
      .filter((i) => i >= 0);

  const arrive = (s: Signal) => {
    if (s.leg === 0) {
      return setSignals((all) =>
        all.map((x) => (x.key === s.key ? { ...x, leg: 1 } : x)),
      );
    }
    setSignals((all) => all.filter((x) => x.key !== s.key));
    setCounts((c) => c.map((n, i) => (goes(s.from).includes(i) ? n + 1 : n)));
  };

  const spot = (side: "in" | "hub" | "out", i: number, n: number) => {
    const along = side === "hub" ? 0.5 : (i + 0.5) / n;
    const across = side === "in" ? 0.12 : side === "hub" ? 0.5 : 0.88;
    return upright ? { x: along, y: across } : { x: across, y: along };
  };

  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const [x0, y0, x1, y1] = [
      a.x * size.w,
      a.y * size.h,
      b.x * size.w,
      b.y * size.h,
    ];
    return upright
      ? `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`
      : `M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
  };

  const mid = spot("hub", 0, 1);
  const wayIn = sources.map((_, i) =>
    curve(spot("in", i, sources.length), mid),
  );
  const wayOut = outputs.map((_, i) =>
    curve(mid, spot("out", i, outputs.length)),
  );
  const lit = signals.find((s) => s.leg === 1);

  const node =
    "grid size-13 place-items-center rounded-2xl border border-black/[0.12] bg-white shadow-md shadow-slate-900/6 dark:border-white/[0.14] dark:bg-[#10131d] dark:shadow-black/50 sm:size-15 [&_svg]:size-5 sm:[&_svg]:size-6";
  const under =
    "absolute left-1/2 top-full mt-2 block w-22 -translate-x-1/2 text-balance text-center text-[11px] font-semibold leading-tight text-[#0c1220] dark:text-[#f5f7ff] sm:w-max sm:text-xs";
  const at = (p: { x: number; y: number }) => ({
    left: `${p.x * 100}%`,
    top: `${p.y * 100}%`,
  });

  return (
    <div
      ref={root}
      className={cn("relative h-[540px] w-full sm:h-[440px]", className)}
    >
      {size.w > 0 && (
        <svg
          aria-hidden="true"
          width={size.w}
          height={size.h}
          className="absolute inset-0"
          fill="none"
        >
          {[...wayIn, ...wayOut].map((d, i) => (
            <path
              key={i}
              d={d}
              strokeWidth="1.75"
              className="stroke-black/[0.12] dark:stroke-white/[0.14]"
            />
          ))}
          {!reduce &&
            signals.flatMap((s) =>
              (s.leg === 0
                ? [wayIn[s.from]]
                : goes(s.from).map((i) => wayOut[i])
              ).map((d, n) => (
                <motion.path
                  key={`${s.key}-${s.leg}-${n}`}
                  d={d}
                  stroke={sources[s.from].color}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.001, pathOffset: 0, opacity: 1 }}
                  animate={{
                    pathLength: [0.001, 0.22, 0.22, 0.001],
                    pathOffset: [0, 0.18, 0.7, 1],
                  }}
                  transition={{
                    duration: s.leg ? OUT : IN,
                    ease: "linear",
                    times: [0, 0.25, 0.78, 1],
                  }}
                  onAnimationComplete={n === 0 ? () => arrive(s) : undefined}
                />
              )),
            )}
        </svg>
      )}

      {sources.map((s, i) => {
        const isActive = activeSourceId === s.id;
        return (
          <div
            key={s.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={at(spot("in", i, sources.length))}
          >
            <button
              type="button"
              data-sfx-custom
              onClick={() => {
                playSignalNote(i);
                onSourceClick?.(s);
                if (reduce) {
                  setCounts((c) =>
                    c.map((n, o) => (goes(i).includes(o) ? n + 1 : n)),
                  );
                } else {
                  send(i);
                }
              }}
              aria-label={`Send a signal from ${s.label}`}
              className="group relative block cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                className={cn(
                  node,
                  "mx-auto transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95 motion-reduce:transform-none",
                )}
                style={{
                  color: s.color,
                  borderColor: isActive ? s.color : undefined,
                  boxShadow: isActive ? `0 0 0 1px ${s.color}, 0 8px 24px -10px ${s.color}` : undefined,
                }}
              >
                {s.icon}
              </span>
              <span className={under}>{s.label}</span>
            </button>
          </div>
        );
      })}

      {/* Center hub */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={at(mid)}
      >
        <div className="relative grid size-24 place-items-center rounded-[1.75rem] border border-black/15 bg-[#0c1220] text-[#f5f7ff] shadow-xl shadow-black/25 dark:border-white/20 dark:bg-[#f5f7ff] dark:text-[#07090f] dark:shadow-black/60 sm:size-28 [&_svg]:size-9">
          <AnimatePresence>
            {lit && !reduce && (
              <motion.span
                key={lit.key}
                aria-hidden="true"
                className="absolute inset-0 rounded-[1.75rem]"
                style={{ border: `3px solid ${sources[lit.from].color}` }}
                initial={{ opacity: 0.9, scale: 1 }}
                animate={{ opacity: 0, scale: 1.45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>
          {hub.icon}
        </div>
        <p className={cn(under, "mt-2.5 font-display text-xs font-extrabold sm:text-sm")}>
          {hub.label}
        </p>
      </div>

      {/* Output destinations */}
      {outputs.map((o, i) => (
        <div
          key={o.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
          style={at(spot("out", i, outputs.length))}
        >
          <motion.div
            key={counts[i]}
            initial={counts[i] && !reduce ? { scale: 1.14 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 16 }}
            className={cn(node, "relative mx-auto")}
            style={{ color: o.color }}
          >
            {o.icon}
            {counts[i] > 0 && (
              <span
                className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-mono-tech text-[10px] font-bold tabular-nums text-white"
                style={{ background: o.color }}
                aria-label={`${counts[i]} received`}
              >
                {counts[i]}
              </span>
            )}
          </motion.div>
          <p className={under}>{o.label}</p>
        </div>
      ))}
    </div>
  );
}

export default SignalPathDiagram;

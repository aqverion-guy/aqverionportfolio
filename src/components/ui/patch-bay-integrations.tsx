"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { playPlug } from "../../lib/sfx";
import { cn } from "../../lib/utils";

export interface PatchApp {
  id: string;
  name: string;
  icon: LucideIcon;
  /** Colour of the cable and plug. */
  color: string;
  /** Short outcome shown on the target socket once connected. */
  gives: string;
  on?: boolean;
}

export interface PatchBayIntegrationsProps {
  apps: PatchApp[];
  /** Order of sockets from top to bottom, by app id. Different order crosses cables. */
  sockets?: string[];
  /** Name displayed above the target panel the cables plug into. */
  panel: string;
  onChange?: (connected: string[]) => void;
  className?: string;
}

const ROW = 56;

function Cable({
  app,
  from,
  to,
  width,
  on,
  onToggle,
}: {
  app: PatchApp;
  from: number;
  to: number;
  width: number;
  on: boolean;
  onToggle: (on: boolean) => void;
}) {
  const reduce = useReducedMotion();
  const x1 = 0;
  const y1 = from * ROW + ROW / 2;
  const y2 = to * ROW + ROW / 2;
  const home = { x: Math.min(62, width * 0.42), y: y1 + 12 };
  const x = useMotionValue(on ? width : home.x);
  const y = useMotionValue(on ? y2 : home.y);
  const drag = useRef<{
    px: number;
    py: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const { x: hx, y: hy } = home;

  useEffect(() => {
    if (drag.current) return;
    const go = reduce
      ? { duration: 0 }
      : {
          type: "spring" as const,
          stiffness: on ? 190 : 120,
          damping: on ? 21 : 12,
        };
    const a = animate(x, on ? width : hx, go);
    const b = animate(y, on ? y2 : hy, go);
    return () => {
      a.stop();
      b.stop();
    };
  }, [on, width, y2, hx, hy, reduce, x, y]);

  const d = useTransform([x, y], ([ex, ey]: number[]) => {
    const slack = Math.max(12, 58 - Math.hypot(ex - x1, ey - y1) * 0.14);
    return `M${x1} ${y1} C${x1 + ex * 0.36} ${y1 + slack} ${ex - Math.max(22, ex * 0.36)} ${ey + slack} ${ex - 18} ${ey}`;
  });

  const move = (e: PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.px;
    const dy = e.clientY - g.py;
    if (!g.moved && Math.hypot(dx, dy) < 5) return;
    g.moved = true;
    x.set(Math.min(width + 8, Math.max(20, g.x + dx)));
    y.set(g.y + dy);
  };

  const up = () => {
    const g = drag.current;
    drag.current = null;
    if (!g?.moved) return;
    const near = Math.hypot(x.get() - width, y.get() - y2) < 42;
    onToggle(near);
    if (near === on) {
      const spring = { type: "spring" as const, stiffness: 200, damping: 18 };
      animate(x, on ? width : hx, spring);
      animate(y, on ? y2 : hy, spring);
    }
  };

  return (
    <g>
      <motion.path
        d={d}
        fill="none"
        stroke="var(--cable-shadow)"
        strokeWidth="6"
        strokeLinecap="round"
        transform="translate(0 4)"
      />
      <motion.path
        d={d}
        fill="none"
        stroke={app.color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity={on ? 0.95 : 0.6}
      />
      {on && !reduce && (
        <motion.path
          d={d}
          fill="none"
          stroke="#f5f7ff"
          strokeOpacity="0.9"
          strokeWidth="2.2"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="0.1 24.9"
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: -25 }}
          transition={{ duration: 0.95, ease: "linear", repeat: Infinity }}
        />
      )}
      <motion.g
        style={{ x, y }}
        onPointerDown={(e) => {
          drag.current = {
            px: e.clientX,
            py: e.clientY,
            x: x.get(),
            y: y.get(),
            moved: false,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="cursor-grab touch-none active:cursor-grabbing"
      >
        <rect x="-36" y="-20" width="48" height="40" fill="transparent" />
        <rect x="-21" y="-8" width="19" height="16" rx="4" fill={app.color} />
        <rect x="-21" y="-8" width="19" height="6" rx="3" fill="#fff" opacity="0.22" />
        <rect x="-2" y="-4" width="10" height="8" rx="1.5" fill="#aeb6c8" />
      </motion.g>
    </g>
  );
}

/**
 * Spider-Verse styled interactive patch bay: each capability has a draggable
 * cable plugging directly into the active skill module. Light runs along live cables.
 */
export function PatchBayIntegrations({
  apps,
  sockets,
  panel,
  onChange,
  className,
}: PatchBayIntegrationsProps) {
  const id = useId();
  const gap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [live, setLive] = useState(() =>
    apps.filter((a) => a.on).map((a) => a.id),
  );
  const order = sockets ?? apps.map((a) => a.id);

  useEffect(() => {
    if (!gap.current) return;
    const see = new ResizeObserver(([e]) =>
      setWidth(Math.round(e.contentRect.width)),
    );
    see.observe(gap.current);
    return () => see.disconnect();
  }, []);

  const toggle = (app: string, on: boolean) => {
    const next = on
      ? [...live.filter((l) => l !== app), app]
      : live.filter((l) => l !== app);
    if (next.length === live.length && on === live.includes(app)) return;
    setLive(next);
    playPlug(on);
    onChange?.(next);
  };

  return (
    <div className={cn("flex w-full select-none items-start", className)}>
      {/* Source switches */}
      <ul className="relative z-10 shrink-0">
        {apps.map((a) => {
          const on = live.includes(a.id);
          return (
            <li key={a.id} style={{ height: ROW }} className="flex items-center">
              <button
                type="button"
                role="switch"
                data-sfx-custom
                aria-checked={on}
                aria-describedby={`${id}-${a.id}`}
                onClick={() => toggle(a.id, !on)}
                className={cn(
                  "flex cursor-pointer items-center rounded-xl border bg-white outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#1e6bff] dark:bg-[#0c101b] max-sm:h-[48px] max-sm:w-[74px] max-sm:flex-col max-sm:justify-center max-sm:gap-0.5 sm:h-11 sm:w-40 sm:gap-2.5 sm:pl-1.5 sm:pr-3",
                  on
                    ? "border-black/[0.16] text-[#0c1220] dark:border-white/[0.16] dark:text-[#f5f7ff]"
                    : "border-black/[0.08] text-[#58657a] hover:border-black/[0.18] hover:text-[#0c1220] dark:border-white/[0.07] dark:text-[#9299aa] dark:hover:border-white/[0.14] dark:hover:text-[#f5f7ff]",
                )}
              >
                <span
                  className="grid size-6 shrink-0 place-items-center rounded-md text-white sm:size-7"
                  style={{
                    background: a.color,
                    opacity: on ? 1 : 0.65,
                  }}
                >
                  <a.icon className="size-3.5" aria-hidden="true" />
                </span>
                <span className="truncate text-[10px] font-medium leading-tight sm:text-xs">
                  {a.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Interactive SVG cable gap */}
      <div ref={gap} className="relative min-w-[44px] flex-1">
        {width > 0 && (
          <svg
            width={width}
            height={apps.length * ROW}
            aria-hidden="true"
            className="absolute left-0 top-0 z-20 overflow-visible [pointer-events:none] [&_g]:[pointer-events:auto]"
          >
            {apps.map((a, i) => (
              <Cable
                key={a.id}
                app={a}
                from={i}
                to={order.indexOf(a.id)}
                width={width + 12}
                on={live.includes(a.id)}
                onToggle={(on) => toggle(a.id, on)}
              />
            ))}
          </svg>
        )}
      </div>

      {/* Target skill socket panel */}
      <div
        role="group"
        aria-label={panel}
        className="relative w-[138px] shrink-0 rounded-xl border border-black/[0.09] bg-white text-[#0c1220] dark:border-white/[0.08] dark:bg-[#07090f] dark:text-[#f5f7ff] sm:w-[205px]"
      >
        <p className="absolute inset-x-0 -top-6 truncate text-center font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#58657a] dark:text-[#9299aa]">
          {panel}
        </p>
        <ul>
          {order.map((s) => {
            const a = apps.find((o) => o.id === s);
            if (!a) return null;
            const on = live.includes(s);
            return (
              <li
                key={s}
                id={`${id}-${s}`}
                style={{ height: ROW }}
                className="flex items-center gap-2 pl-2 pr-2.5 sm:gap-3 sm:pr-3.5"
              >
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full border border-black/[0.1] bg-[#e9eef6] shadow-[inset_0_2px_4px_rgb(12_18_32/0.18)] dark:border-white/[0.08] dark:bg-[#161b29] dark:shadow-[inset_0_2px_4px_rgb(0_0_0/0.7)]"
                >
                  <span className="size-2.5 rounded-full bg-[#1e293b] dark:bg-black" />
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 text-[10px] leading-tight transition-colors sm:text-xs",
                    on ? "text-[#0c1220] dark:text-[#f5f7ff]" : "text-[#64748b] dark:text-[#69738c]",
                  )}
                >
                  {a.gives}
                </span>
                <span
                  className="size-2 shrink-0 rounded-full transition-all"
                  style={
                    on
                      ? {
                          background: a.color,
                          boxShadow: `0 0 8px ${a.color}`,
                        }
                      : { background: "var(--scrollbar-thumb)" }
                  }
                >
                  <span className="sr-only">
                    {on ? ", connected" : ", not connected"}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default PatchBayIntegrations;

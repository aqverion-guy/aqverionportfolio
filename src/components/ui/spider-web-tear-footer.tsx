"use client";

import * as React from "react";
import { useLenis } from "lenis/react";
import { playCopy, playReplay, playSelect, playWebThwip } from "../../lib/sfx";

// #region procedural tear geometry
export type Flap = {
  at: number;
  span: number;
  len: number;
  skew: number;
  dir: number;
  jag: number[];
};

export type Tear = {
  ys: number[];
  rim: number[];
  lag: number[];
  flaps: Flap[];
};

export const RIDGE_N = 84;
export const START = 1.06;
export const FLAPS = 6;

const clamp01 = (v: number) =>
  Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0;

export function rng(seed: number) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const XS: number[] = (() => {
  const r = rng(911);
  const out: number[] = [];
  for (let i = 0; i < RIDGE_N; i++) {
    const u = i / (RIDGE_N - 1);
    const j = i > 0 && i < RIDGE_N - 1 ? (r() - 0.5) * (0.8 / RIDGE_N) : 0;
    out.push(-0.02 + u * 1.04 + j);
  }
  return out;
})();

export function ridgeFloor(x: number) {
  const d = Math.abs(x - 0.5);
  if (d < 0.13) return 0.39;
  if (d < 0.25) return 0.43;
  return 0.5;
}

export function makeTear(seed: number, n = RIDGE_N): Tear {
  const r = rng(seed);
  const ph = [r() * 6.283, r() * 6.283, r() * 6.283];
  const ys: number[] = [];
  const rim: number[] = [];
  const lag: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = XS[Math.min(i, XS.length - 1)];
    const d = Math.min(1, Math.abs(x - 0.5) * 2);
    const base = 0.43 + 0.3 * Math.pow(d, 1.35);
    const wander =
      (0.022 * Math.sin(x * 7 + ph[0]) +
        0.016 * Math.sin(x * 13 + ph[1]) +
        0.01 * Math.sin(x * 29 + ph[2])) *
      (0.45 + 0.55 * d);
    const spike = r() < 0.16 ? 2.3 : 1;
    const jag = (r() - 0.5) * 0.022 * spike;
    ys.push(Math.min(0.8, Math.max(ridgeFloor(x), base + wander + jag)));
    rim.push(1.2 + r() * 3.6);
    lag.push(
      Math.min(
        0.48,
        d * 0.4 + 0.04 + 0.03 * Math.sin(x * 23 + ph[1]) + r() * 0.012,
      ),
    );
  }
  const slots = [0.05, 0.19, 0.33, 0.67, 0.81, 0.95];
  const up = r() < 0.5 ? [2, 4] : [1, 3];
  const flaps: Flap[] = slots.map((slot, k) => {
    const x = slot + (r() - 0.5) * 0.05;
    const span = 3 + Math.floor(r() * 5);
    const at = Math.max(0, Math.min(n - 1 - span, Math.round(x * (n - 1))));
    const dir = up.includes(k) ? -1 : 1;
    const outer = k === 0 || k === slots.length - 1;
    const len =
      dir < 0
        ? 0.022 + r() * 0.022
        : outer
          ? 0.085 + r() * 0.04
          : 0.045 + r() * 0.05;
    return {
      at,
      span,
      len,
      skew: (r() - 0.5) * 1.1,
      dir,
      jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5],
    };
  });
  return { ys, rim, lag, flaps };
}

export function easeTear(t: number) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  const c1 = 0.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export function introYs(tear: Tear, t: number) {
  return tear.ys.map(
    (y, i) => START + (y - START) * easeTear((t - tear.lag[i]) / 0.5),
  );
}

export function morphYs(from: number[], to: Tear, t: number) {
  return to.ys.map((y, i) => {
    const a = from[i] ?? y;
    return a + (y - a) * easeInOut((t - to.lag[i] * 0.6) / 0.6);
  });
}

export function flapOpen(tear: Tear, f: Flap, t: number) {
  return easeTear((t - tear.lag[f.at] - 0.18) / 0.32);
}

export function flapPoly(
  ys: number[],
  f: Flap,
  W: number,
  H: number,
  open: number,
) {
  const b = Math.min(ys.length - 1, f.at + f.span);
  const top: number[][] = [];
  for (let k = f.at; k <= b; k++) top.push([XS[k] * W, ys[k] * H]);
  const A = top[0];
  const B = top[top.length - 1];
  const mx = (A[0] + B[0]) / 2;
  const my = (A[1] + B[1]) / 2;
  const L = f.len * H * Math.max(0, open);
  const tip = [mx + f.skew * L, my + f.dir * L];
  const side = (P: number[], Q: number[], j0: number, j1: number) => {
    const dx = Q[0] - P[0];
    const dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    return [
      [P[0] + dx / 3 + nx * j0 * 0.22 * L, P[1] + dy / 3 + ny * j0 * 0.22 * L],
      [
        P[0] + (dx * 2) / 3 + nx * j1 * 0.22 * L,
        P[1] + (dy * 2) / 3 + ny * j1 * 0.22 * L,
      ],
    ];
  };
  return [
    ...top,
    ...side(B, tip, f.jag[0], f.jag[1]),
    tip,
    ...side(tip, A, f.jag[2], f.jag[3]),
  ];
}

const n1 = (v: number) => Math.round(v * 10) / 10;

export function polyD(pts: number[][]) {
  return pts.length
    ? "M" + pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L") + "Z"
    : "";
}

export function sheetD(ys: number[], W: number, H: number, off?: number[]) {
  let d = "M-20 -20L" + (W + 20) + " -20";
  for (let i = ys.length - 1; i >= 0; i--) {
    d += "L" + n1(XS[i] * W) + " " + n1(ys[i] * H - (off ? off[i] : 0));
  }
  return d + "Z";
}

export function mixHex(a: string, b: string, t: number) {
  const p = (h: string) => {
    const s = h.replace("#", "");
    const f =
      s.length === 3
        ? s
            .split("")
            .map((c) => c + c)
            .join("")
        : s.padEnd(6, "0").slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0);
  };
  const x = p(a);
  const y = p(b);
  const k = clamp01(t);
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
// #endregion

export type IconName =
  | "github"
  | "x"
  | "ig"
  | "linkedin"
  | "chat"
  | "globe"
  | "mail"
  | "link"
  | "shield"
  | "doc";

export type TearLink = {
  label: string;
  href?: string;
  onClick?: () => void;
};
export type IconLink = {
  icon: IconName;
  label: string;
  href?: string;
  onClick?: () => void;
};
export type FooterColumn = {
  title: string;
  links: TearLink[];
  cta?: TearLink;
};

export type SpiderWebTearFooterProps = {
  brand?: string;
  name?: string;
  logo?: React.ReactNode;
  logoHref?: string;
  socials?: IconLink[];
  email?: string;
  newsletter?: { label: string; placeholder?: string } | null;
  status?: { label: string; href?: string } | null;
  mark?: string;
  timeZone?: string;
  timeLabel?: string;
  columns?: FooterColumn[];
  chat?: TearLink | null;
  sideLinks?: IconLink[];
  copyright?: string;
  credit?: string;
  handle?: TearLink;
  sheet?: string;
  paper?: string;
  sheetInk?: string;
  paperInk?: string;
  flapColor?: string;
  accent?: string;
  seed?: number;
  height?: number | string;
  fontSans?: string;
  onSubscribe?: (email: string) => void;
  onRepin?: (seed: number) => void;
  id?: string;
  className?: string;
};

const P = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Icon({
  name,
}: {
  name: IconName | "chevL" | "copy" | "squiggle" | "arrow" | "check";
}) {
  const svg = (children: React.ReactNode, filled?: boolean) => (
    <svg
      viewBox="0 0 24 24"
      className="tpf-ico"
      aria-hidden="true"
      {...(filled ? { fill: "currentColor" } : P)}
    >
      {children}
    </svg>
  );
  switch (name) {
    case "chevL":
      return svg(<path d="M14.5 5.5 8 12l6.5 6.5" />);
    case "arrow":
      return svg(<path d="M5 12h13M13 6.5 18.5 12 13 17.5" />);
    case "check":
      return svg(<path d="m5.5 12.5 4 4 9-9.5" />);
    case "copy":
      return svg(
        <>
          <path d="M13.5 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-6.5" />
          <circle cx="18.5" cy="5.5" r="2.3" />
        </>,
      );
    case "squiggle":
      return svg(
        <path d="M3.5 15c1.8-3.2 3.6-3.2 5.4 0s3.6 3.2 5.4 0 3.6-3.2 5.4 0" />,
      );
    case "github":
      return svg(
        <path
          fillRule="evenodd"
          d="M12 2.8a9.3 9.3 0 0 0-2.9 18.1c.5.1.6-.2.6-.5v-1.7c-2.6.6-3.1-1.1-3.1-1.1-.4-1.1-1-1.4-1-1.4-.9-.6.1-.6.1-.6.9.1 1.4 1 1.4 1 .8 1.4 2.2 1 2.7.8.1-.6.3-1 .6-1.2-2.1-.2-4.2-1-4.2-4.6 0-1 .4-1.8 1-2.5-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a8.8 8.8 0 0 1 4.6 0c1.8-1.2 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.5 1 2.5 0 3.6-2.2 4.4-4.2 4.6.3.3.6.8.6 1.6v2.4c0 .3.2.6.7.5A9.3 9.3 0 0 0 12 2.8z"
        />,
        true,
      );
    case "linkedin":
      return svg(
        <path
          fillRule="evenodd"
          d="M7 3.5h10A3.5 3.5 0 0 1 20.5 7v10a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5zm.2 6.6v7h2.2v-7zm1.1-3.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm2.6 3.4v7h2.2v-3.7c0-1 .4-1.6 1.2-1.6s1.1.6 1.1 1.6v3.7h2.2v-4.3c0-2-1-2.9-2.5-2.9-.9 0-1.6.4-2 1v-.8z"
        />,
        true,
      );
    case "doc":
      return svg(
        <>
          <path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z" />
          <path d="M14 3.5V8h4.5M8.8 12.5h6.4M8.8 16h4.2" />
        </>,
      );
    case "chat":
      return svg(
        <path
          fillRule="evenodd"
          d="M12 3C7 3 3.2 6.6 3.2 11.2c0 2.5 1.1 4.6 2.9 6.1v3.4l3.2-1.8c.8.2 1.8.4 2.7.4 5 0 8.8-3.6 8.8-8.1S17 3 12 3zm-4 9.4a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"
        />,
        true,
      );
    case "x":
      return svg(
        <path d="M5 4.5h3.6l10.4 15H15.4zM18.6 4.5 13.4 10.4M5.4 19.5l5.4-6.2" />,
      );
    case "ig":
      return svg(
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="17.1" cy="6.9" r=".6" fill="currentColor" />
        </>,
      );
    case "globe":
      return svg(
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z" />
        </>,
      );
    case "mail":
      return svg(
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="m4.5 7 7.5 6 7.5-6" />
        </>,
      );
    case "link":
      return svg(
        <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M13.5 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" />,
      );
    case "shield":
      return svg(
        <path
          fillRule="evenodd"
          d="M6.5 2.5h11a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-11a4 4 0 0 1 4-4zM12 6.2 7.6 7.8v3.6c0 2.9 1.9 5.2 4.4 6.2 2.5-1 4.4-3.3 4.4-6.2V7.8zm-2 5.8 1.4 1.4 2.8-2.9"
        />,
        true,
      );
  }
}

function Seal() {
  let d = "";
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 8.6 : 10;
    d +=
      (i ? "L" : "M") +
      (12 + Math.cos(a) * r).toFixed(2) +
      " " +
      (12 + Math.sin(a) * r).toFixed(2);
  }
  return (
    <svg viewBox="0 0 24 24" className="tpf-seal" aria-hidden="true">
      <path
        d={d + "Z"}
        fill="currentColor"
        strokeLinejoin="round"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="m8.3 12.2 2.5 2.5 5-5.2"
        fill="none"
        stroke="var(--tpf-sheet)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Geometric AQVERION stroke wordmark with glowing crimson spider dot. */
function AqverionMark() {
  return (
    <svg
      viewBox="0 0 120 28"
      className="tpf-mark"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* A */}
      <path d="M4 22 10 6 16 22" />
      <path d="M6.4 17h7.2" />
      {/* Q */}
      <path d="M26 6.2a7.8 7.8 0 1 1-.1 0Z" />
      <path d="M28 18.2 33.5 23.6" />
      {/* V */}
      <path d="M36.5 6 42.5 22 48.5 6" />
      {/* E */}
      <path d="M52.5 6h8.5" />
      <path d="M52.5 6v16h8.5" />
      <path d="M52.5 14h6.8" />
      {/* R */}
      <path d="M65.5 22V6h5.8c2.6 0 4.2 1.5 4.2 3.9 0 2.4-1.6 3.9-4.2 3.9h-5.8" />
      <path d="M70.2 13.8 75.8 22" />
      {/* I */}
      <path d="M80 6v16" />
      {/* O */}
      <path d="M90.5 6.2a7.8 7.8 0 1 1-.1 0Z" />
      {/* N */}
      <path d="M101 22V6l10 16V6" />
      {/* Crimson Spider-Verse accent dot */}
      <circle
        cx="115.5"
        cy="7"
        r="2.5"
        fill="#e62429"
        stroke="none"
        className="tpf-mark-dot"
      />
    </svg>
  );
}

function Clock({ zone, label }: { zone: string; label: string }) {
  const [t, setT] = React.useState(["--", "--"]);
  React.useEffect(() => {
    let f: Intl.DateTimeFormat;
    try {
      f = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: zone,
      });
    } catch {
      f = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    }
    const tick = () => setT(f.format(new Date()).split(":"));
    tick();
    const id = window.setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [zone]);
  return (
    <span className="tpf-clock">
      {label} {t[0]}
      <i aria-hidden="true">:</i>
      {t[1]}
    </span>
  );
}

/**
 * Small comic-ink Spider-Man hanging/crouching above the tear ridge and shooting
 * white silk web lines that anchor and rip the sheet apart.
 */
function SpiderWebShooter({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 160 210" className="tpf-pin-svg" aria-hidden="true">
      <defs>
        <radialGradient id={id + "glow"} cx="50%" cy="62%" r="48%">
          <stop offset="0%" stopColor="#e62429" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#1e6bff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#07090f" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle dual-rim Spider-Verse halo */}
      <circle cx="80" cy="128" r="56" fill={`url(#${id}glow)`} />

      {/* Hanging silk thread from top of poster */}
      <line
        x1="80"
        y1="-140"
        x2="80"
        y2="46"
        stroke="#f5f7ff"
        strokeWidth="2"
        strokeOpacity="0.88"
        strokeDasharray="none"
      />

      {/* Radiating anchor web strands shot down into the tear ridge */}
      <g
        className="tpf-web-burst"
        stroke="#f5f7ff"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M53 136 Q 32 168 6 194" strokeWidth="2.1" />
        <path d="M53 136 Q 48 172 34 202" strokeWidth="1.6" strokeOpacity="0.85" />
        <path d="M53 136 Q 66 172 80 205" strokeWidth="2.2" />
        <path d="M53 136 Q 94 168 124 201" strokeWidth="1.6" strokeOpacity="0.85" />
        <path d="M53 136 Q 108 160 154 192" strokeWidth="2.1" />

        {/* Cross-web concentric rings between strands */}
        <path
          d="M25 174 Q 55 162 80 176 Q 106 164 134 176"
          strokeWidth="1.25"
          strokeOpacity="0.72"
        />
        <path
          d="M14 188 Q 52 176 80 191 Q 112 178 146 188"
          strokeWidth="1.15"
          strokeOpacity="0.6"
        />

        {/* Thwip impact star at wrist-web point */}
        <circle cx="53" cy="136" r="5" fill="#f5f7ff" stroke="none" />
        <circle cx="53" cy="136" r="9.5" stroke="#1e6bff" strokeWidth="1.4" strokeOpacity="0.85" />
      </g>

      {/* Stylized crouching / leaping Spider-Man figure */}
      <g stroke="#07090f" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        {/* Back raised leg (crimson & electric blue suit) */}
        <path
          d="M88 94 L116 74 L126 106 L112 110 L108 89 L88 104 Z"
          fill="#1e6bff"
        />
        <path
          d="M116 74 L126 106 L114 109 L111 91 Z"
          fill="#e62429"
        />

        {/* Front planted leg */}
        <path
          d="M78 104 L98 118 L92 146 L81 146 L86 123 L71 112 Z"
          fill="#1e6bff"
        />
        <path
          d="M86 123 L95 123 L92 146 L81 146 Z"
          fill="#e62429"
        />

        {/* Raised back arm gripping silk line */}
        <path
          d="M84 68 L97 46 L84 40 L76 58 Z"
          fill="#1e6bff"
        />
        <circle cx="80" cy="43" r="4.5" fill="#e62429" />

        {/* Torso */}
        <path
          d="M66 64 Q82 58 92 70 L88 104 Q74 109 64 96 Z"
          fill="#e62429"
        />
        {/* Blue side torso panels */}
        <path
          d="M82 72 Q90 78 88 100 L80 102 Q81 84 77 74 Z"
          fill="#1e6bff"
        />

        {/* Extended web-shooting arm */}
        <path
          d="M68 74 L56 104 L48 130 L57 133 L66 105 L75 80 Z"
          fill="#1e6bff"
        />
        {/* Red glove + classic "thwip" hand */}
        <path
          d="M48 124 L57 127 L55 137 L46 134 Z"
          fill="#e62429"
        />

        {/* Mask / Head */}
        <ellipse cx="66" cy="54" rx="12.5" ry="14" transform="rotate(-12 66 54)" fill="#e62429" />
        {/* Faint mask webbing */}
        <path
          d="M66 40 L63 67 M54 52 L78 56"
          stroke="#07090f"
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />

        {/* Expressive angular white Spider-Verse eyes */}
        <path
          d="M55 51 L62 55 L56 59 Z"
          fill="#f5f7ff"
          stroke="#07090f"
          strokeWidth="1.5"
        />
        <path
          d="M66 54 L75 50 L72 58 Z"
          fill="#f5f7ff"
          stroke="#07090f"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => setReduced(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);
  return reduced;
}

const CSS =
  ".tpf{position:relative;overflow:hidden;container-type:size;min-height:610px;background:var(--tpf-sheet);color:var(--tpf-on-sheet);font-family:var(--tpf-sans);isolation:isolate;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;--ease:cubic-bezier(.22,1,.36,1);--fs:max(12px,1.85cqmin)}" +
  ".tpf *,.tpf *::before,.tpf *::after{box-sizing:border-box}" +
  ":where(.tpf) a{color:inherit;text-decoration:none}" +
  ":where(.tpf) button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}" +
  ":where(.tpf) input{font:inherit;color:inherit;background:none;border:0;margin:0;outline:none}" +
  ":where(.tpf) :focus-visible{outline:1.5px solid #1e6bff;outline-offset:4px;border-radius:4px}" +
  ".tpf .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
  ".tpf-stage{position:absolute;left:0;top:0;max-width:none;display:block;pointer-events:none;z-index:0}" +
  ".tpf.is-hit .tpf-sheet-g{animation:tpf-hit .32s cubic-bezier(.3,.7,.4,1)}" +
  ".tpf-sheet{fill:var(--tpf-sheet)}.tpf-paper{fill:var(--tpf-paper)}.tpf-rim{fill:var(--tpf-rim)}" +
  ".tpf-ico{width:1.35em;height:1.35em;display:block;max-width:none;flex:none}" +
  ".tpf-mark{width:8.6em;height:2.05em;display:block;max-width:none;overflow:visible}" +
  ".tpf-seal{width:100%;height:100%;display:block;max-width:none}" +
  ".tpf-z{position:absolute;z-index:2}" +
  ".tpf-ink{color:var(--tpf-on-paper)}" +
  ".tpf-h{transition:opacity .7s var(--ease),translate .8s var(--ease),filter .7s var(--ease);transition-delay:calc(var(--i,0)*45ms)}" +
  ".tpf:not(.s1) .tpf-h{opacity:0;translate:0 10px;filter:blur(6px)}" +
  ".tpf-p{transition:opacity .8s var(--ease),translate .9s var(--ease),filter .8s var(--ease);transition-delay:calc(480ms + var(--i,0)*70ms)}" +
  ".tpf:not(.s3) .tpf-p{opacity:0;translate:0 18px;filter:blur(8px);transition-delay:0s}" +
  ".tpf-top{left:0;right:0;top:10.8%;transform:translateY(-50%);display:flex;align-items:center;justify-content:space-between;padding:0 11%;font-size:max(15px,2.4cqmin)}" +
  ".tpf-row{display:flex;align-items:center;gap:.55em}" +
  ".tpf-ib{display:grid;place-items:center;width:1.9em;height:1.9em;margin:-.3em;border-radius:50%;transition:transform .35s var(--ease),background-color .25s}" +
  ".tpf-ib:hover{transform:translateY(-2px);background:color-mix(in srgb,currentColor 14%,transparent)}" +
  ".tpf-ib:active{transform:scale(.9)}" +
  ".tpf-up .tpf-ico{transform:rotate(90deg)}" +
  ".tpf-logo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center}" +
  ".tpf-logo .tpf-mark path{stroke-dasharray:70;stroke-dashoffset:0;transition:stroke-dashoffset 1.3s var(--ease) .15s}" +
  ".tpf:not(.s1) .tpf-logo .tpf-mark path{stroke-dashoffset:70}" +
  ".tpf-mark-dot{transform-box:fill-box;transform-origin:50% 50%;transition:transform .6s cubic-bezier(.5,1.8,.4,1) .9s}" +
  ".tpf:not(.s1) .tpf-mark-dot{transform:scale(0)}" +
  ".tpf-logo:hover .tpf-mark-dot{animation:tpf-bob .7s var(--ease)}" +
  ".tpf-mail{display:flex;align-items:center;gap:.6em;font-size:var(--fs);letter-spacing:.01em;padding:.35em .2em;transition:transform .35s var(--ease)}" +
  ".tpf-mail:hover{transform:translateY(-2px)}" +
  ".tpf-mail span{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .4s var(--ease)}" +
  ".tpf-mail:hover span{background-size:100% 1px}" +
  ".tpf-mail .tpf-ico{width:1.45em;height:1.45em}" +
  ".tpf-toast{position:absolute;top:calc(100% + .5em);right:0;font-size:max(11px,1.5cqmin);letter-spacing:.04em;white-space:nowrap;padding:.35em .8em;border-radius:99px;background:#e62429;color:#ffffff;opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .35s var(--ease);pointer-events:none}" +
  ".tpf-toast.on{opacity:1;transform:none}" +
  ".tpf-news{left:50%;top:15%;width:max-content;transform:translateX(-50%);display:grid;justify-items:center;gap:max(10px,1.6cqmin);font-size:var(--fs)}" +
  ".tpf-pill{position:relative;display:flex;align-items:center;width:max(260px,40cqmin);height:max(40px,5.6cqmin);padding:0 .35em 0 1.2em;border-radius:99px;background:var(--tpf-on-sheet);color:var(--tpf-sheet);transition:box-shadow .3s var(--ease)}" +
  ".tpf-pill:focus-within{box-shadow:0 0 0 3px color-mix(in srgb,#e62429 45%,transparent)}" +
  ".tpf-pill input{flex:1;min-width:0;height:100%;font-size:max(13px,1.95cqmin);transition:opacity .3s}" +
  ".tpf-pill input::placeholder{color:currentColor;opacity:.55}" +
  ".tpf-knob{display:grid;place-items:center;flex:none;height:calc(100% - .6em);aspect-ratio:1;border-radius:50%;background:#e62429;color:#ffffff;transition:transform .45s cubic-bezier(.5,1.7,.4,1)}" +
  ".tpf-knob:hover{transform:translateX(2px) scale(1.06)}" +
  ".tpf-knob .tpf-ico{width:52%;height:52%}" +
  ".tpf-pill[data-sent=true] input{opacity:0}" +
  ".tpf-sent{position:absolute;left:1.2em;right:3em;top:0;bottom:0;display:flex;align-items:center;gap:.4em;font-size:max(13px,1.95cqmin);pointer-events:none;opacity:0;transition:opacity .4s}" +
  ".tpf-pill[data-sent=true] .tpf-sent{opacity:1}" +
  ".tpf-flank{top:22.4%;transform:translate(-50%,-50%);font-size:var(--fs);letter-spacing:.06em;white-space:nowrap;text-transform:uppercase;opacity:.82}" +
  ".tpf-clock{font-variant-numeric:tabular-nums}.tpf-clock i{font-style:normal;animation:tpf-blink 2s steps(1) infinite}" +
  ".tpf-status{left:50%;top:30.6%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:.6em;font-size:max(14px,2.15cqmin);white-space:nowrap;letter-spacing:.01em}" +
  ".tpf-live{position:relative;width:.5em;height:.5em;border-radius:50%;background:#e62429}" +
  ".tpf-live::after{content:'';position:absolute;inset:0;border-radius:50%;border:1.5px solid #e62429;animation:tpf-ping 2.2s var(--ease) infinite}" +
  ".tpf a.tpf-status:hover span{text-decoration:underline;text-underline-offset:.2em}" +
  ".tpf-badge{left:50%;top:35.4%;transform:translate(-50%,-50%);width:max(15px,2.2cqmin);height:max(15px,2.2cqmin);color:#1e6bff}" +
  ".tpf-col{top:27.5%;display:grid;gap:max(5px,.9cqmin);font-size:var(--fs)}" +
  ".tpf-col.l{left:14%;justify-items:start}.tpf-col.r{right:14%;justify-items:end;text-align:right}" +
  ".tpf-col h3{all:unset;display:flex;align-items:center;gap:1em;margin-bottom:max(4px,.6cqmin);opacity:.78;text-transform:uppercase;letter-spacing:.1em;font-size:.82em}" +
  ".tpf-col.r h3{flex-direction:row-reverse}" +
  ".tpf-col h3 .tpf-ico{width:1.1em;height:1.1em;color:#e62429}" +
  ".tpf-col ul{all:unset;display:grid;gap:max(4px,.7cqmin);justify-items:inherit}" +
  ".tpf-col li{list-style:none}" +
  ".tpf-col li a{display:inline-block;transition:transform .35s var(--ease),opacity .25s}" +
  ".tpf-col.l li a:hover{transform:translateX(4px)}.tpf-col.r li a:hover{transform:translateX(-4px)}" +
  ".tpf-big{margin-top:max(6px,1cqmin);font-size:max(26px,4.5cqmin);font-weight:700;letter-spacing:-.025em;line-height:1;text-decoration:underline;text-decoration-color:#e62429;text-decoration-thickness:max(1.5px,.04em);text-underline-offset:.12em;transition:text-underline-offset .35s var(--ease)}" +
  ".tpf .tpf-big:hover{text-underline-offset:.22em}" +
  // Spider-Man web shooter anchor replacing pushpin
  ".tpf-pin{position:absolute;z-index:3;left:50%;top:64%;width:max(82px,15cqmin);height:max(108px,19.5cqmin);transform:translate(-50%,-100%);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
  ".tpf-pin:focus-visible{outline-offset:6px}" +
  ".tpf-tilt{position:absolute;inset:0;transform-origin:50% 90%;transform:rotate(var(--tilt,0deg));transition:transform .6s var(--ease)}" +
  ".tpf-drop,.tpf-body{position:absolute;inset:0;transform-origin:50% 90%}" +
  ".tpf-body{transition:transform .32s var(--ease)}" +
  ".tpf-pin-svg{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block;overflow:visible}" +
  ".tpf-shadow{position:absolute;left:50%;bottom:2%;width:72%;height:14%;transform:translateX(-50%);border-radius:999px;background:radial-gradient(closest-side,rgba(7,9,15,.46),transparent);filter:blur(4px);transition:transform .45s var(--ease),opacity .45s}" +
  ".tpf:not(.s2) .tpf-pin{opacity:0;pointer-events:none}" +
  ".tpf.s2 .tpf-drop{animation:tpf-drop .62s cubic-bezier(.5,0,.75,0) both}" +
  ".tpf.s2 .tpf-shadow{animation:tpf-shade .62s cubic-bezier(.5,0,.75,0) both}" +
  ".tpf-pin:hover .tpf-body{transform:translateY(-4%) scale(1.03)}" +
  ".tpf-pin:hover .tpf-shadow{transform:translateX(-50%) scale(1.1);opacity:.65}" +
  ".tpf-pin[data-pin=lift] .tpf-body{transform:translateY(-24%) rotate(-6deg) scale(1.06);transition-duration:.28s}" +
  ".tpf-pin[data-pin=lift] .tpf-shadow{transform:translateX(-50%) scale(1.3);opacity:.38}" +
  ".tpf-pin[data-pin=stab] .tpf-body{animation:tpf-stab .42s cubic-bezier(.55,0,.8,.2) both}" +
  ".tpf-pin[data-pin=stab] .tpf-web-burst{animation:tpf-thwip .48s var(--ease) both}" +
  // printed on the torn paper below
  ".tpf-brand{left:50%;top:67%;width:max-content;transform:translateX(-50%);display:grid;justify-items:stretch}" +
  ".tpf-brand-top{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:0 .2em 0 .5em}" +
  ".tpf-eye{font-size:max(15px,2.5cqmin);letter-spacing:-.02em;background:linear-gradient(90deg,var(--tpf-on-paper),color-mix(in srgb,var(--tpf-on-paper) 45%,var(--tpf-paper)));-webkit-background-clip:text;background-clip:text;color:transparent}" +
  ".tpf-bub{display:inline-flex;align-items:center;gap:.5em;height:1.7em;padding:0 .55em;border-radius:99px;background:color-mix(in srgb,var(--tpf-on-paper) 11%,var(--tpf-paper));font-size:max(11px,1.55cqmin);overflow:hidden;transition:padding .45s var(--ease)}" +
  ".tpf-dots{display:flex;gap:.22em}" +
  ".tpf-dots i{width:.38em;height:.38em;border-radius:50%;background:var(--tpf-accent);animation:tpf-dot 1.2s ease-in-out infinite}" +
  ".tpf-dots i:nth-child(2){animation-delay:.15s}.tpf-dots i:nth-child(3){animation-delay:.3s}" +
  ".tpf-bub b{font-weight:600;max-width:0;opacity:0;white-space:nowrap;transition:max-width .5s var(--ease),opacity .3s}" +
  ".tpf-bub:hover,.tpf-bub:focus-visible{padding:0 .85em}" +
  ".tpf-bub:hover b,.tpf-bub:focus-visible b{max-width:8em;opacity:1}" +
  ".tpf-word{display:block;overflow:hidden;padding:0 .04em .14em;font-size:max(44px,min(12.2cqmin,15.5cqw));font-weight:800;letter-spacing:-.05em;line-height:.98;white-space:nowrap}" +
  ".tpf-word span{display:block;position:relative;transition:transform 1s var(--ease) .5s}" +
  ".tpf-word span::after{content:'';position:absolute;left:.02em;right:.04em;bottom:-.02em;height:max(2.5px,.045em);background:linear-gradient(90deg,#e62429,#1e6bff);transform-origin:0 50%;transition:transform .9s var(--ease) 1.05s,height .3s var(--ease)}" +
  ".tpf:not(.s3) .tpf-word span{transform:translateY(125%);transition-delay:0s}" +
  ".tpf:not(.s3) .tpf-word span::after{transform:scaleX(0);transition-delay:0s}" +
  ".tpf-word:hover span::after{height:max(4px,.075em)}" +
  ".tpf-side{top:76%;display:grid;justify-items:center;gap:max(10px,1.9cqmin);font-size:max(13px,2cqmin);transform:translateX(-50%)}" +
  ".tpf-side .tpf-ico{width:1.35em;height:1.35em;transition:transform .35s var(--ease)}" +
  ".tpf-side:hover .tpf-ico{transform:translateY(-2px) rotate(-8deg)}" +
  ".tpf-side span{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .4s var(--ease)}" +
  ".tpf-side:hover span{background-size:100% 1px}" +
  ".tpf-foot{left:0;right:0;bottom:5%;display:flex;align-items:center;justify-content:space-between;gap:1.5em;padding:0 15%;font-size:max(12px,1.8cqmin)}" +
  ".tpf-credit{position:absolute;left:50%;transform:translateX(-50%);font-size:max(10px,1.35cqmin);letter-spacing:.08em;text-transform:uppercase;opacity:.65;white-space:nowrap}" +
  ".tpf-handle:hover{text-decoration:underline;text-underline-offset:.2em}" +
  "@container (max-width: 620px){" +
  ".tpf-top{padding:0 7%}.tpf-flank,.tpf-mail span{display:none}" +
  ".tpf-news{top:16%}.tpf-pill{width:min(80cqw,320px)}" +
  ".tpf-status{top:29%}.tpf-badge{top:33%}" +
  ".tpf-col{top:36.5%}.tpf-col.l{left:7%}.tpf-col.r{right:7%}.tpf-col li:nth-child(n+3){display:none}" +
  ".tpf-side{top:86%}.tpf-side.l{left:14%!important}.tpf-side.r{left:86%!important}" +
  ".tpf-foot{padding:0 7%;bottom:3.5%}.tpf-credit{bottom:2.4em}" +
  "}" +
  "@keyframes tpf-hit{0%{transform:translateY(0)}30%{transform:translateY(2.5px)}60%{transform:translateY(-.5px)}100%{transform:translateY(0)}}" +
  "@keyframes tpf-drop{0%{transform:translateY(-64cqh) scale(1.25);opacity:0}25%{opacity:1}80%{transform:translateY(0) scale(1)}90%{transform:scale(1.04,.95)}100%{transform:none;opacity:1}}" +
  "@keyframes tpf-shade{0%{transform:translateX(-50%) scale(2);opacity:0}80%{transform:translateX(-50%) scale(1);opacity:1}100%{transform:translateX(-50%) scale(1);opacity:1}}" +
  "@keyframes tpf-stab{0%{transform:translateY(-24%) rotate(-6deg) scale(1.06)}65%{transform:translateY(2%) scale(.96)}100%{transform:none}}" +
  "@keyframes tpf-thwip{0%{transform:scale(.85);opacity:.4}60%{transform:scale(1.1);opacity:1}100%{transform:scale(1);opacity:1}}" +
  "@keyframes tpf-dot{0%,60%,100%{transform:translateY(0);opacity:.55}30%{transform:translateY(-2.5px);opacity:1}}" +
  "@keyframes tpf-bob{0%{transform:none}40%{transform:translateY(-3px) scale(1.15)}100%{transform:none}}" +
  "@keyframes tpf-blink{0%{opacity:1}50%{opacity:.25}}" +
  "@keyframes tpf-ping{0%{transform:scale(1);opacity:.9}80%,100%{transform:scale(2.6);opacity:0}}" +
  "@media (prefers-reduced-motion: reduce){.tpf *,.tpf *::before,.tpf *::after{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}}";

function ActionLink({
  href,
  onClickAction,
  className,
  label,
  children,
  style,
}: {
  href?: string;
  onClickAction?: () => void;
  className?: string;
  label?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  if (onClickAction) {
    return (
      <button
        type="button"
        data-sfx-custom
        onClick={onClickAction}
        className={className}
        aria-label={label}
        title={label}
        style={style}
      >
        {children}
      </button>
    );
  }
  const onClick = (e: React.MouseEvent) => {
    if (!href || href === "#") e.preventDefault();
  };
  const out = !!href && /^https?:/.test(href);
  return (
    <a
      href={href || "#"}
      className={className}
      aria-label={label}
      title={label}
      onClick={onClick}
      style={style}
      {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

export function SpiderWebTearFooter({
  brand = "AQVERION.",
  name = "Aqverion",
  logo,
  logoHref = "#top",
  socials = [],
  email = "rajputakash1656@gmail.com",
  newsletter = {
    label: "drop your email for project notes & releases",
    placeholder: "your@email",
  },
  status = { label: "available for AI & ML roles", href: "#contact" },
  mark = "AQ / 2026",
  timeZone = "Asia/Kolkata",
  timeLabel = "MUM",
  columns = [],
  chat = { label: "say hi" },
  sideLinks = [],
  copyright = "© 2026 Akash Singh",
  credit = "engineered in mumbai",
  handle = { label: "@Rajputakash10-ux", href: "#top" },
  sheet = "#11182c",
  paper = "#07090f",
  sheetInk = "#f5f7ff",
  paperInk = "#f5f7ff",
  flapColor = "#dce4f5",
  accent = "#e62429",
  seed = 7,
  height = "clamp(610px, 84svh, 790px)",
  fontSans = '"Outfit", "DM Sans", system-ui, sans-serif',
  onSubscribe,
  onRepin,
  id,
  className = "",
}: SpiderWebTearFooterProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = React.useRef<HTMLElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const sheetRef = React.useRef<SVGPathElement>(null);
  const rimRef = React.useRef<SVGPathElement>(null);
  const flapRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const gradRefs = React.useRef<(SVGLinearGradientElement | null)[]>([]);
  const pinRef = React.useRef<HTMLButtonElement>(null);
  const timers = React.useRef<number[]>([]);

  const still = useReducedMotion();
  const lenis = useLenis();
  const [stage, setStage] = React.useState(0);
  const [hit, setHit] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [pin, setPin] = React.useState<"idle" | "lift" | "stab">("idle");
  const [sent, setSent] = React.useState(false);
  const [address, setAddress] = React.useState("");
  const [toast, setToast] = React.useState("");
  const [grain, setGrain] = React.useState("");

  const s = React.useRef({
    W: 0,
    H: 0,
    tear: makeTear(seed),
    prev: null as Tear | null,
    from: [] as number[],
    ys: [] as number[],
    mode: "wait" as "wait" | "intro" | "morph" | "rest",
    t0: 0,
    dur: 1,
    raf: 0,
    px: -1e4,
    py: -1e4,
    lift: new Array(FLAPS).fill(0) as number[],
    still: false,
    busy: false,
    seed,
  }).current;
  s.still = still;

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const frame = React.useCallback(
    (now: number) => {
      s.raf = 0;
      const { W, H, tear } = s;
      if (!W || !H) return;
      let busy = false;
      let ys: number[];
      const open = new Array(FLAPS).fill(1);
      const openOld = new Array(FLAPS).fill(0);
      if (s.mode === "wait") {
        ys = tear.ys.map(() => START);
        open.fill(0);
      } else if (s.mode === "intro") {
        const p = (now - s.t0) / s.dur;
        ys = introYs(tear, Math.min(1, p));
        tear.flaps.forEach(
          (f, k) => (open[k] = flapOpen(tear, f, Math.min(1, p))),
        );
        if (p >= 1) s.mode = "rest";
        else busy = true;
      } else if (s.mode === "morph") {
        const p = (now - s.t0) / s.dur;
        ys = morphYs(s.from, tear, Math.min(1, p));
        open.fill(easeTear((p - 0.5) / 0.5));
        openOld.fill(1 - easeInOut(p / 0.35));
        if (p >= 1) s.mode = "rest";
        else busy = true;
      } else ys = tear.ys;
      s.ys = ys;

      tear.flaps.forEach((f, k) => {
        const b = Math.min(ys.length - 1, f.at + f.span);
        const mx = ((XS[f.at] + XS[b]) / 2) * W;
        const my = ((ys[f.at] + ys[b]) / 2) * H;
        const target = s.still
          ? 0
          : clamp01(1 - Math.hypot(s.px - mx, s.py - my) / (0.2 * Math.max(W, 520)));
        s.lift[k] += (target - s.lift[k]) * 0.14;
        if (Math.abs(target - s.lift[k]) > 0.003) busy = true;
        open[k] *= 1 + 0.32 * s.lift[k];
      });

      sheetRef.current?.setAttribute("d", sheetD(ys, W, H, tear.rim));
      rimRef.current?.setAttribute("d", sheetD(ys, W, H));
      const draw = (k: number, f: Flap | undefined, o: number) => {
        const el = flapRefs.current[k];
        const g = gradRefs.current[k];
        if (!el || !g) return;
        if (!f || o < 0.01) return el.setAttribute("d", "");
        const pts = flapPoly(ys, f, W, H, o);
        el.setAttribute("d", polyD(pts));
        const b = Math.min(ys.length - 1, f.at + f.span);
        const tip = pts[f.span + 3];
        g.setAttribute("x1", String(((XS[f.at] + XS[b]) / 2) * W));
        g.setAttribute("y1", String(((ys[f.at] + ys[b]) / 2) * H));
        g.setAttribute("x2", String(tip[0]));
        g.setAttribute("y2", String(tip[1]));
      };
      for (let k = 0; k < FLAPS; k++) {
        draw(k, tear.flaps[k], open[k]);
        draw(FLAPS + k, s.prev?.flaps[k], openOld[k]);
      }
      if (busy) s.raf = requestAnimationFrame(frame);
    },
    [s],
  );

  const kick = React.useCallback(() => {
    if (!s.raf && typeof requestAnimationFrame !== "undefined") {
      s.raf = requestAnimationFrame(frame);
    }
  }, [s, frame]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      s.W = el.clientWidth;
      s.H = el.clientHeight;
      const svg = svgRef.current;
      if (svg) {
        svg.setAttribute("width", String(s.W));
        svg.setAttribute("height", String(s.H));
        svg.setAttribute("viewBox", "0 0 " + s.W + " " + s.H);
      }
      kick();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [s, kick]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return setVisible(true);
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const g = c.getContext("2d");
    if (!g) return;
    const img = g.createImageData(160, 160);
    const r = rng(42);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() < 0.5 ? 0 : 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(r() * 40);
    }
    g.putImageData(img, 0, 0);
    setGrain(c.toDataURL());
  }, []);

  React.useEffect(() => {
    if (!visible || stage > 0) return;
    if (still) {
      setStage(3);
      s.mode = "rest";
      kick();
      return;
    }
    setStage(1);
    later(() => setStage(2), 550);
    later(() => {
      setHit(true);
      setStage(3);
      s.mode = "intro";
      s.t0 = performance.now();
      s.dur = 1450;
      kick();
    }, 1020);
    later(() => setHit(false), 1380);
  }, [visible, stage, still, s, kick]);

  React.useEffect(
    () => () => {
      timers.current.forEach((id) => clearTimeout(id));
    },
    [],
  );

  React.useEffect(() => {
    if (seed === s.seed) return;
    s.seed = seed;
    s.prev = s.tear;
    s.from = s.ys.length ? s.ys : s.tear.ys;
    s.tear = makeTear(seed);
    if (s.mode !== "wait") {
      s.mode = still ? "rest" : "morph";
      s.t0 = performance.now();
      s.dur = 1100;
    }
    kick();
  }, [seed, still, s, kick]);

  const onPointerMove = (e: React.PointerEvent) => {
    const el = rootRef.current;
    if (!el || s.still) return;
    const r = el.getBoundingClientRect();
    s.px = e.clientX - r.left;
    s.py = e.clientY - r.top;
    const tilt = Math.max(-9, Math.min(9, (s.px / r.width - 0.5) * 18));
    pinRef.current?.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
    kick();
  };

  const onPointerLeave = () => {
    s.px = s.py = -1e4;
    pinRef.current?.style.setProperty("--tilt", "0deg");
    kick();
  };

  const shootWeb = () => {
    if (s.busy || stage < 3) return;
    playWebThwip();
    const next = s.seed + 1;
    const swap = () => {
      s.seed = next;
      s.prev = s.tear;
      s.from = s.ys.length ? s.ys : s.tear.ys;
      s.tear = makeTear(next);
    };
    if (still) {
      swap();
      s.prev = null;
      s.mode = "rest";
      kick();
      onRepin?.(next);
      return;
    }
    s.busy = true;
    setPin("lift");
    later(() => {
      swap();
      s.mode = "morph";
      s.t0 = performance.now();
      s.dur = 1100;
      kick();
    }, 280);
    later(() => setPin("stab"), 1200);
    later(() => {
      setPin("idle");
      s.busy = false;
      onRepin?.(next);
    }, 1650);
  };

  const flash = (msg: string) => {
    setToast(msg);
    later(() => setToast(""), 1700);
  };

  const copyEmail = () => {
    playCopy();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(
        () => flash("email copied"),
        () => flash(email),
      );
    } else {
      flash(email);
    }
  };

  const toTop = () => {
    playReplay();
    if (lenis && !still) {
      lenis.scrollTo(0, { duration: 1.25 });
    } else {
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = address.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return flash("check that email");
    playSelect();
    setSent(true);
    onSubscribe?.(v);
  };

  const validFlap = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(flapColor)
    ? flapColor
    : "#dce4f5";
  const flapBase = mixHex(validFlap, "#ffffff", 0.2);

  const vars = {
    height: typeof height === "number" ? height + "px" : height,
    "--tpf-sheet": sheet,
    "--tpf-paper": paper,
    "--tpf-on-sheet": sheetInk,
    "--tpf-on-paper": paperInk,
    "--tpf-accent": accent,
    "--tpf-rim": mixHex(flapBase, "#ffffff", 0.48),
    "--tpf-sans": fontSans,
  } as React.CSSProperties;

  const mailto = "mailto:" + email;
  const cols = columns.slice(0, 2);
  const H = (i: number) => ({ "--i": i }) as React.CSSProperties;

  const cls = [
    "tpf",
    stage >= 1 && "s1",
    stage >= 2 && "s2",
    stage >= 3 && "s3",
    hit && "is-hit",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <footer
      id={id}
      ref={rootRef}
      className={cls}
      style={vars}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <style>{CSS}</style>

      <svg ref={svgRef} className="tpf-stage" aria-hidden="true">
        <defs>
          <radialGradient id={uid + "v"} cx=".5" cy=".78" r=".75">
            <stop offset=".45" stopColor="#07090f" stopOpacity="0" />
            <stop offset="1" stopColor="#07090f" stopOpacity=".14" />
          </radialGradient>
          <linearGradient id={uid + "l"} x1="0" y1="0" x2=".38" y2="1">
            <stop offset="0" stopColor="#e62429" stopOpacity=".14" />
            <stop offset=".48" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#1e6bff" stopOpacity=".16" />
          </linearGradient>
          {grain && (
            <pattern
              id={uid + "g"}
              width="160"
              height="160"
              patternUnits="userSpaceOnUse"
            >
              <image href={grain} width="160" height="160" />
            </pattern>
          )}
          <filter id={uid + "d"} x="-5%" y="-5%" width="110%" height="120%">
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="4.5"
              floodColor="#050811"
              floodOpacity=".36"
            />
          </filter>
          <filter id={uid + "f"} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow
              dx="-2"
              dy="4"
              stdDeviation="4"
              floodColor="#050811"
              floodOpacity=".32"
            />
          </filter>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <linearGradient
              key={k}
              id={uid + "fg" + k}
              ref={(el) => {
                gradRefs.current[k] = el;
              }}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor={mixHex(flapBase, "#131b30", 0.36)} />
              <stop offset=".5" stopColor={mixHex(flapBase, "#131b30", 0.08)} />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
          ))}
          <path id={uid + "s"} ref={sheetRef} />
        </defs>

        <rect className="tpf-paper" width="100%" height="100%" />
        <rect width="100%" height="100%" fill={"url(#" + uid + "v)"} />
        {grain && (
          <rect
            width="100%"
            height="100%"
            fill={"url(#" + uid + "g)"}
            opacity=".28"
          />
        )}
        <g className="tpf-sheet-g" filter={"url(#" + uid + "d)"}>
          <path ref={rimRef} className="tpf-rim" />
          <use href={"#" + uid + "s"} className="tpf-sheet" />
        </g>
        <use href={"#" + uid + "s"} fill={"url(#" + uid + "l)"} />
        {grain && (
          <use
            href={"#" + uid + "s"}
            fill={"url(#" + uid + "g)"}
            opacity=".45"
          />
        )}
        <g filter={"url(#" + uid + "f)"}>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <path
              key={k}
              ref={(el) => {
                flapRefs.current[k] = el;
              }}
              fill={"url(#" + uid + "fg" + k + ")"}
            />
          ))}
        </g>
      </svg>

      {/* Top navigation & email bar on the upper sheet */}
      <div className="tpf-z tpf-top">
        <div className="tpf-row tpf-h" style={H(0)}>
          <button
            type="button"
            data-sfx-custom
            className="tpf-ib tpf-up"
            onClick={toTop}
            aria-label="Back to top"
            title="Back to top"
          >
            <Icon name="chevL" />
          </button>
          <span style={{ width: ".6em" }} />
          {socials.map((l, i) => (
            <ActionLink
              key={i}
              href={l.href}
              onClickAction={l.onClick}
              className="tpf-ib"
              label={l.label}
            >
              <Icon name={l.icon} />
            </ActionLink>
          ))}
        </div>

        <ActionLink
          href={logoHref}
          className="tpf-logo tpf-h"
          label={name + ", home"}
          style={H(1)}
        >
          {logo ?? <AqverionMark />}
        </ActionLink>

        <div className="tpf-h" style={{ ...H(2), position: "relative" }}>
          <button
            type="button"
            data-sfx-custom
            className="tpf-mail"
            onClick={copyEmail}
            aria-label={"Copy " + email}
            title="Copy email"
          >
            <span>{email}</span>
            <Icon name="copy" />
          </button>
          <span
            className={"tpf-toast" + (toast ? " on" : "")}
            role="status"
            aria-live="polite"
          >
            {toast}
          </span>
        </div>
      </div>

      {/* Newsletter / ping input */}
      {newsletter && (
        <form className="tpf-z tpf-news tpf-h" style={H(3)} onSubmit={submit}>
          <label htmlFor={uid + "e"}>{newsletter.label}</label>
          <div className="tpf-pill" data-sent={sent}>
            <input
              id={uid + "e"}
              type="email"
              placeholder={newsletter.placeholder ?? "your@email"}
              autoComplete="email"
              value={address}
              disabled={sent}
              onChange={(e) => setAddress(e.target.value)}
            />
            <span className="tpf-sent" aria-live="polite">
              {sent ? (
                <>
                  <Icon name="check" /> noted — let&apos;s build!
                </>
              ) : null}
            </span>
            <button
              type="submit"
              data-sfx-custom
              className="tpf-knob"
              aria-label="Submit email"
              disabled={sent}
            >
              <Icon name={sent ? "check" : "arrow"} />
            </button>
          </div>
        </form>
      )}

      {mark && (
        <span className="tpf-z tpf-flank tpf-h" style={{ ...H(4), left: "24%" }}>
          {mark}
        </span>
      )}
      {timeZone && (
        <span
          className="tpf-z tpf-flank tpf-h"
          style={{ ...H(4), left: "76%" }}
          title={"Local time · " + timeZone}
        >
          <Clock zone={timeZone} label={timeLabel} />
        </span>
      )}

      {status && (
        <>
          <ActionLink
            href={status.href ?? mailto}
            className="tpf-z tpf-status tpf-h"
            style={H(5)}
          >
            <i className="tpf-live" aria-hidden="true" />
            <span>{status.label}</span>
          </ActionLink>
          <span className="tpf-z tpf-badge" aria-hidden="true">
            <span
              className="tpf-h"
              style={{
                ...H(6),
                display: "block",
                width: "100%",
                height: "100%",
              }}
            >
              <Seal />
            </span>
          </span>
        </>
      )}

      {cols.map((c, i) => (
        <nav
          key={i}
          className={"tpf-z tpf-col tpf-h " + (i ? "r" : "l")}
          style={H(6 + i)}
          aria-label={c.title}
        >
          <h3>
            {c.title}
            <Icon name="squiggle" />
          </h3>
          <ul>
            {c.links.map((l, j) => (
              <li key={j}>
                <ActionLink href={l.href} onClickAction={l.onClick}>
                  {l.label}
                </ActionLink>
              </li>
            ))}
          </ul>
          {(() => {
            const cta = c.cta ?? (i ? { label: "talk.", href: mailto } : null);
            return cta ? (
              <ActionLink
                href={cta.href}
                onClickAction={cta.onClick}
                className="tpf-big"
              >
                {cta.label}
              </ActionLink>
            ) : null;
          })()}
        </nav>
      ))}

      {/* Spider-Man shooting a web at the center tear peak */}
      <button
        ref={pinRef}
        type="button"
        data-sfx-custom
        className="tpf-pin"
        data-pin={pin}
        onClick={shootWeb}
        aria-label="Shoot a new web to tear a fresh edge"
        title="Click Spider-Man to shoot a web & rip a new edge"
      >
        <span className="tpf-shadow" aria-hidden="true" />
        <span className="tpf-tilt">
          <span className="tpf-drop">
            <span className="tpf-body">
              <SpiderWebShooter id={uid + "sp"} />
            </span>
          </span>
        </span>
      </button>

      {/* Torn paper underneath */}
      <div className="tpf-z tpf-brand tpf-ink">
        <div className="tpf-brand-top tpf-p" style={H(0)}>
          <span className="tpf-eye">{name}</span>
          {chat && (
            <ActionLink
              href={chat.href ?? mailto}
              onClickAction={chat.onClick}
              className="tpf-bub"
              label={chat.label}
            >
              <span className="tpf-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <b>{chat.label}</b>
            </ActionLink>
          )}
        </div>
        <ActionLink href={logoHref} className="tpf-word" label={name}>
          <span>{brand}</span>
        </ActionLink>
      </div>

      {sideLinks.slice(0, 2).map((l, i) => (
        <ActionLink
          key={i}
          href={l.href}
          onClickAction={l.onClick}
          className={"tpf-z tpf-side tpf-ink tpf-p " + (i ? "r" : "l")}
          label={l.label}
          style={{ ...H(1 + i), left: i ? "71.5%" : "29.5%" }}
        >
          <span>{l.label}</span>
          <Icon name={l.icon} />
        </ActionLink>
      ))}

      <div className="tpf-z tpf-foot tpf-ink">
        <span className="tpf-p" style={H(3)}>
          {copyright}
        </span>
        {credit && (
          <span className="tpf-credit tpf-p" style={H(4)}>
            {credit}
          </span>
        )}
        <ActionLink
          href={handle.href}
          onClickAction={handle.onClick}
          className="tpf-handle tpf-p"
          style={H(5)}
        >
          {handle.label}
        </ActionLink>
      </div>
    </footer>
  );
}

export default SpiderWebTearFooter;

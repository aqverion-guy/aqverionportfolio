"use client";

import { useEffect, useRef } from "react";
import { cn } from "../../lib/utils";

export interface GlobeMarker {
  /** Latitude in degrees (-90 to 90). */
  lat: number;
  /** Longitude in degrees (-180 to 180). */
  lon: number;
  label?: string;
  /** Relative marker size, 1 is default. */
  size?: number;
}

export interface DottedSpinGlobeProps {
  markers?: GlobeMarker[];
  /** Draw great-circle arcs between consecutive pairs of markers: [fromIndex, toIndex]. */
  arcs?: [number, number][];
  /** CSS color for land dots. Defaults to the current text color (theme foreground). */
  dotColor?: string;
  /** CSS color for markers and arcs. Defaults to the theme's --chart-3 token. */
  markerColor?: string;
  /** Secondary accent color (defaults to crimson #e62429) for dual-rim glow, orbital sweep, and alternating signals. */
  secondaryColor?: string;
  /** Degrees per second of auto rotation. 0 turns it off. */
  speed?: number;
  /** Tilt toward the viewer in degrees. */
  tilt?: number;
  /** Starting longitude facing the viewer. */
  initialLon?: number;
  className?: string;
  "aria-label"?: string;
}

const DEFAULT_MARKERS: GlobeMarker[] = [
  { lat: 40.71, lon: -74.0, label: "New York", size: 1.3 },
  { lat: 51.5, lon: -0.12, label: "London", size: 1.2 },
  { lat: 35.68, lon: 139.69, label: "Tokyo", size: 1.3 },
  { lat: -23.55, lon: -46.63, label: "São Paulo" },
  { lat: 1.35, lon: 103.82, label: "Singapore" },
  { lat: 19.07, lon: 72.87, label: "Mumbai" },
  { lat: -33.87, lon: 151.21, label: "Sydney" },
  { lat: 37.77, lon: -122.42, label: "San Francisco", size: 1.2 },
];

const DEFAULT_ARCS: [number, number][] = [
  [0, 1],
  [1, 5],
  [5, 4],
  [4, 2],
  [2, 7],
  [7, 0],
  [0, 3],
  [4, 6],
];

// Rough continents as ellipses in lat/lon space: [lat, lon, radiusLat, radiusLon].
const LAND: [number, number, number, number][] = [
  [50, -100, 18, 30], [35, -95, 12, 18], [62, -140, 8, 20], [22, -102, 8, 10], [70, -95, 8, 30],
  [72, -40, 10, 14], [13, -86, 6, 6], [-5, -62, 14, 16], [-24, -58, 12, 10], [-42, -68, 10, 5],
  [50, 10, 10, 18], [61, 20, 8, 14], [41, -4, 5, 6], [54, -3, 4, 3], [15, 8, 12, 24],
  [0, 22, 12, 14], [-20, 26, 12, 10], [8, 40, 6, 6], [56, 90, 15, 50], [36, 80, 12, 25],
  [30, 106, 12, 15], [20, 78, 8, 7], [15, 103, 8, 7], [64, 140, 10, 25], [25, 46, 8, 10],
  [37, 138, 5, 3], [-3, 115, 4, 16], [-25, 134, 10, 16], [-42, 172, 4, 3], [-19, 47, 5, 3],
];

function isLand(lat: number, lon: number) {
  for (const [la, lo, rla, rlo] of LAND) {
    let d = lon - lo;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    const a = (lat - la) / rla;
    const b = d / rlo;
    if (a * a + b * b <= 1) return true;
  }
  return false;
}

// Precomputed once: a Fibonacci sphere of dots tagged as land or sea.
const DOTS = (() => {
  const n = 2600;
  const out: { x: number; y: number; z: number; land: boolean }[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const x = Math.cos(th) * r;
    const z = Math.sin(th) * r;
    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = (Math.atan2(x, z) * 180) / Math.PI;
    out.push({ x, y, z, land: isLand(lat, lon) });
  }
  return out;
})();

function toVec(lat: number, lon: number) {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return { x: Math.cos(la) * Math.sin(lo), y: Math.sin(la), z: Math.cos(la) * Math.cos(lo) };
}

function slerp(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
  t: number,
) {
  const dot = Math.min(1, Math.max(-1, a.x * b.x + a.y * b.y + a.z * b.z));
  const om = Math.acos(dot);
  if (om < 1e-4) return a;
  const s = Math.sin(om);
  const k1 = Math.sin((1 - t) * om) / s;
  const k2 = Math.sin(t * om) / s;
  return {
    x: a.x * k1 + b.x * k2,
    y: a.y * k1 + b.y * k2,
    z: a.z * k1 + b.z * k2,
  };
}

export function DottedSpinGlobe({
  markers = DEFAULT_MARKERS,
  arcs = DEFAULT_ARCS,
  dotColor,
  markerColor,
  secondaryColor = "#e62429",
  speed = 8,
  tilt = 18,
  initialLon = -40,
  className,
  "aria-label": ariaLabel,
}: DottedSpinGlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    rot: (-initialLon * Math.PI) / 180,
    tilt: (tilt * Math.PI) / 180,
    vel: 0,
    dragging: false,
    keyPush: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const st = stateRef.current;
    let size = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let frame = 0;
    let fg = "#888";
    let accent = "#3b82f6";
    let redAccent = "#e62429";

    const readColors = () => {
      const cs = getComputedStyle(canvas);
      fg = dotColor ?? cs.color;
      accent = markerColor ?? (cs.getPropertyValue("--chart-3").trim() || "#3b82f6");
      redAccent = secondaryColor || (cs.getPropertyValue("--crimson").trim() || "#e62429");
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      size = Math.max(1, Math.min(rect.width, rect.height || rect.width));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    };

    const markerVecs = markers.map((m) => toVec(m.lat, m.lon));

    const project = (v: { x: number; y: number; z: number }, R: number, c: number) => {
      const ct = Math.cos(st.rot);
      const s = Math.sin(st.rot);
      const x1 = v.x * ct + v.z * s;
      const z1 = -v.x * s + v.z * ct;
      const cp = Math.cos(st.tilt);
      const sp = Math.sin(st.tilt);
      const y2 = v.y * cp - z1 * sp;
      const z2 = v.y * sp + z1 * cp;
      return { sx: c + x1 * R, sy: c - y2 * R, z: z2 };
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (frame++ % 30 === 0) readColors();

      if (!st.dragging) {
        const auto = reduce.matches ? 0 : (speed * Math.PI) / 180;
        st.rot += (auto + st.vel + st.keyPush) * dt;
        st.vel *= Math.pow(0.04, dt);
        st.keyPush *= Math.pow(0.02, dt);
      }

      const W = size * dpr;
      const c = W / 2;
      const R = W * 0.46;
      ctx.clearRect(0, 0, W, W);

      // Dual Spider-Verse rim halo and sphere body.
      const halo = ctx.createRadialGradient(c, c, R * 0.85, c, c, R * 1.08);
      halo.addColorStop(0, "transparent");
      halo.addColorStop(0.6, accent);
      halo.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(c, c, R * 1.08, 0, Math.PI * 2);
      ctx.fill();

      // Crimson red rim highlight on the left edge.
      const redHalo = ctx.createRadialGradient(
        c - R * 0.28,
        c - R * 0.08,
        R * 0.72,
        c - R * 0.14,
        c,
        R * 1.12,
      );
      redHalo.addColorStop(0, "transparent");
      redHalo.addColorStop(0.55, redAccent);
      redHalo.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = redHalo;
      ctx.beginPath();
      ctx.arc(c, c, R * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.05;
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.fill();

      // Dots with crimson left-limb rim tint.
      for (const d of DOTS) {
        const p = project(d, R, c);
        if (p.z <= 0) continue;
        const shade = 0.25 + 0.75 * p.z;
        const leftRim = p.sx < c - R * 0.22 && p.z < 0.52 && d.land;
        ctx.fillStyle = leftRim ? redAccent : fg;
        ctx.globalAlpha = d.land
          ? (leftRim ? 0.92 : 0.85) * shade
          : 0.12 * shade;
        const r = (d.land ? 1.35 : 0.9) * dpr * (0.6 + 0.4 * p.z);
        ctx.fillRect(p.sx - r, p.sy - r, r * 2, r * 2);
      }

      // Inclined crimson orbital satellite track & live satellite pulse.
      const orbitSteps = 64;
      const orbitRadius = 1.12;
      const orbInc = 0.48;
      let prevOrb: { sx: number; sy: number; z: number } | null = null;
      ctx.strokeStyle = redAccent;
      ctx.lineWidth = 1.1 * dpr;
      for (let i = 0; i <= orbitSteps; i++) {
        const ang = (i / orbitSteps) * Math.PI * 2;
        const ov = {
          x: Math.cos(ang) * orbitRadius,
          y: Math.sin(ang) * Math.sin(orbInc) * orbitRadius,
          z: Math.sin(ang) * Math.cos(orbInc) * orbitRadius,
        };
        const op = project(ov, R, c);
        if (prevOrb && (op.z > -0.1 || prevOrb.z > -0.1)) {
          ctx.globalAlpha = op.z > 0 ? 0.34 : 0.1;
          ctx.beginPath();
          ctx.moveTo(prevOrb.sx, prevOrb.sy);
          ctx.lineTo(op.sx, op.sy);
          ctx.stroke();
        }
        prevOrb = op;
      }

      const satAng = reduce.matches ? 0.85 : ((now / 5200) * Math.PI * 2) % (Math.PI * 2);
      const satPos = project(
        {
          x: Math.cos(satAng) * orbitRadius,
          y: Math.sin(satAng) * Math.sin(orbInc) * orbitRadius,
          z: Math.sin(satAng) * Math.cos(orbInc) * orbitRadius,
        },
        R,
        c,
      );
      if (satPos.z > -0.15) {
        const satVis = Math.max(0.25, Math.min(1, satPos.z + 0.5));
        ctx.fillStyle = redAccent;
        ctx.globalAlpha = 0.3 * satVis;
        ctx.beginPath();
        ctx.arc(satPos.sx, satPos.sy, 6.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = satVis;
        ctx.beginPath();
        ctx.arc(satPos.sx, satPos.sy, 2.8 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Arcs: great circles lifted above the surface, alternating primary & crimson pulses.
      ctx.lineWidth = 1.45 * dpr;
      const t = reduce.matches ? 0.5 : (now / 2600) % 1;
      arcs.forEach(([ai, bi], arcIdx) => {
        const a = markerVecs[ai];
        const b = markerVecs[bi];
        if (!a || !b) return;
        const arcTone = arcIdx % 2 === 1 ? redAccent : accent;
        ctx.strokeStyle = arcTone;
        const steps = 40;
        let prev: { sx: number; sy: number; z: number } | null = null;
        let head: { sx: number; sy: number; z: number } | null = null;
        const tOffset = (t + arcIdx * 0.14) % 1;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const v = slerp(a, b, u);
          const lift = 1 + Math.sin(u * Math.PI) * 0.16;
          const p = project(
            { x: v.x * lift, y: v.y * lift, z: v.z * lift },
            R,
            c,
          );
          if (prev && p.z > -0.05 && prev.z > -0.05) {
            ctx.globalAlpha = 0.58 * Math.min(1, (p.z + 0.05) * 3);
            ctx.beginPath();
            ctx.moveTo(prev.sx, prev.sy);
            ctx.lineTo(p.sx, p.sy);
            ctx.stroke();
          }
          if (Math.abs(u - tOffset) < 0.5 / steps) head = p;
          prev = p;
        }
        if (head && head.z > 0) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = arcTone;
          ctx.beginPath();
          ctx.arc(head.sx, head.sy, 2.5 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Markers with a pulse ring alternating between primary & crimson red.
      const pulse = reduce.matches ? 0.5 : (now / 1600) % 1;
      markers.forEach((m, i) => {
        const p = project(markerVecs[i], R, c);
        if (p.z <= 0) return;
        const s = (m.size ?? 1) * dpr;
        ctx.fillStyle = i % 2 === 1 ? redAccent : accent;
        ctx.globalAlpha = (1 - pulse) * 0.55 * p.z;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, (3 + pulse * 9) * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, 0.45 + p.z);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 3 * s, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      if (visible) raf = requestAnimationFrame(draw);
    };

    readColors();
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(wrap);
    raf = requestAnimationFrame(draw);

    // Pointer drag.
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    const onDown = (e: PointerEvent) => {
      st.dragging = true;
      st.vel = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!st.dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const k = Math.PI / Math.max(200, size);
      st.rot += dx * k;
      st.tilt = Math.max(-1.1, Math.min(1.1, st.tilt + dy * k));
      const el = Math.max(1, now - lastT) / 1000;
      st.vel = (dx * k) / el;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    };
    const onUp = (e: PointerEvent) => {
      st.dragging = false;
      st.vel = Math.max(-6, Math.min(6, st.vel));
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [markers, arcs, dotColor, markerColor, secondaryColor, speed]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (e.key === "ArrowLeft") st.keyPush -= 2.5;
    else if (e.key === "ArrowRight") st.keyPush += 2.5;
    else if (e.key === "ArrowUp") st.tilt = Math.max(-1.1, st.tilt - 0.12);
    else if (e.key === "ArrowDown") st.tilt = Math.min(1.1, st.tilt + 0.12);
    else return;
    e.preventDefault();
  };

  const label =
    ariaLabel ??
    `Rotating globe showing ${markers.length} locations${
      markers.some((m) => m.label)
        ? `: ${markers
            .map((m) => m.label)
            .filter(Boolean)
            .join(", ")}`
        : ""
    }. Drag or use arrow keys to rotate.`;

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative mx-auto aspect-square w-full max-w-[560px] text-foreground",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        role="img"
        tabIndex={0}
        aria-label={label}
        onKeyDown={onKeyDown}
        className="absolute inset-0 cursor-grab touch-pan-y rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      />
    </div>
  );
}

export default DottedSpinGlobe;

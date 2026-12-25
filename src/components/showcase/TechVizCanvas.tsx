import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface TechVizCanvasProps {
  vizId: string;
  accent: 'crimson' | 'electric';
  pulseKey: number;
}

const CRIMSON = '#e62429';
const ELECTRIC = '#1e6bff';

export function TechVizCanvas({ vizId, accent, pulseKey }: TechVizCanvasProps) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 120);
    }, 650);
    return () => window.clearInterval(id);
  }, [reduced, vizId]);

  useEffect(() => {
    if (pulseKey > 0) {
      setTick((t) => (t + 1) % 120);
    }
  }, [pulseKey]);

  const primary = accent === 'crimson' ? CRIMSON : ELECTRIC;
  const secondary = accent === 'crimson' ? ELECTRIC : CRIMSON;

  switch (vizId) {
    case 'neural-networks': {
      const cols = [
        [65, 130, 195],
        [45, 100, 155, 210],
        [75, 130, 185],
        [95, 165],
      ];
      const xs = [60, 160, 260, 355];
      const activeLayer = tick % 4;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="AI Neural Networks visualization">
          {cols.slice(0, -1).map((col, cIdx) =>
            col.map((y1, i) =>
              cols[cIdx + 1].map((y2, j) => {
                const hot = cIdx === activeLayer || (cIdx + 1 === activeLayer && (i + j) % 2 === 0);
                return (
                  <g key={`${cIdx}-${i}-${j}`}>
                    <line
                      x1={xs[cIdx]}
                      y1={y1}
                      x2={xs[cIdx + 1]}
                      y2={y2}
                      stroke={hot ? primary : 'currentColor'}
                      strokeOpacity={hot ? 0.85 : 0.14}
                      strokeWidth={hot ? 1.8 : 1}
                    />
                    {hot && !reduced && (
                      <motion.circle
                        r="2.8"
                        fill={secondary}
                        initial={{ cx: xs[cIdx], cy: y1, opacity: 0.95 }}
                        animate={{ cx: xs[cIdx + 1], cy: y2, opacity: 0.25 }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                      />
                    )}
                  </g>
                );
              }),
            ),
          )}
          {cols.map((col, cIdx) =>
            col.map((y, idx) => {
              const lit = cIdx === activeLayer;
              return (
                <g key={`n-${cIdx}-${idx}`}>
                  {lit && (
                    <circle
                      cx={xs[cIdx]}
                      cy={y}
                      r="14"
                      fill={primary}
                      fillOpacity="0.18"
                    />
                  )}
                  <circle
                    cx={xs[cIdx]}
                    cy={y}
                    r="8.5"
                    fill={lit ? primary : 'var(--bg-surface)'}
                    stroke={lit ? primary : secondary}
                    strokeWidth="2"
                  />
                </g>
              );
            }),
          )}
          <text x="60" y="238" textAnchor="middle" className="fill-current opacity-55 text-[10px] font-mono-tech">INPUT</text>
          <text x="210" y="238" textAnchor="middle" className="fill-current opacity-55 text-[10px] font-mono-tech">HIDDEN 3D LAYERS</text>
          <text x="355" y="238" textAnchor="middle" className="fill-current opacity-55 text-[10px] font-mono-tech">OUTPUT</text>
        </svg>
      );
    }

    case 'data-pipelines': {
      const stages = [
        { x: 24, label: 'EXTRACT', sub: 'Raw Stream' },
        { x: 124, label: 'CLEAN', sub: 'Deduplicate' },
        { x: 224, label: 'TRANSFORM', sub: 'Features' },
        { x: 324, label: 'LOAD', sub: 'Warehouse' },
      ];
      const activeStage = tick % 4;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Data Pipelines visualization">
          <line x1="60" y1="120" x2="365" y2="120" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" strokeDasharray="6 6" />
          {!reduced &&
            [0, 1, 2].map((p) => (
              <motion.rect
                key={p}
                y="113"
                width="14"
                height="14"
                rx="4"
                fill={p % 2 === 0 ? ELECTRIC : CRIMSON}
                animate={{ x: [45, 360] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  delay: p * 0.78,
                  ease: 'linear',
                }}
              />
            ))}
          {stages.map((st, idx) => {
            const hot = idx === activeStage;
            return (
              <g key={st.label} transform={`translate(${st.x}, 78)`}>
                <rect
                  width="74"
                  height="84"
                  rx="12"
                  fill="var(--bg-surface)"
                  stroke={hot ? primary : 'currentColor'}
                  strokeOpacity={hot ? 1 : 0.2}
                  strokeWidth={hot ? 2.2 : 1.2}
                />
                <text x="37" y="38" textAnchor="middle" className="fill-current text-[10px] font-bold font-mono-tech">
                  {st.label}
                </text>
                <text x="37" y="56" textAnchor="middle" className="fill-current opacity-60 text-[9px]">
                  {st.sub}
                </text>
                <circle cx="37" cy="14" r="3.5" fill={hot ? primary : secondary} />
              </g>
            );
          })}
          <text x="210" y="218" textAnchor="middle" className="fill-current opacity-60 text-[10px] font-mono-tech">
            CONTINUOUS STREAMING VALIDATION &amp; PARTITIONING
          </text>
        </svg>
      );
    }

    case 'distributed-computing': {
      const nodes = [
        { x: 210, y: 45, label: 'LEADER', h: 38 },
        { x: 85, y: 105, label: 'NODE A', h: 46 },
        { x: 335, y: 105, label: 'NODE B', h: 44 },
        { x: 115, y: 192, label: 'NODE C', h: 34 },
        { x: 305, y: 192, label: 'NODE D', h: 36 },
        { x: 210, y: 132, label: 'MESH', h: 42 },
      ];
      const links = [
        [0, 5], [1, 5], [2, 5], [3, 5], [4, 5],
        [0, 1], [0, 2], [1, 3], [2, 4], [3, 4],
      ];
      const hotLink = tick % links.length;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Distributed Computing visualization">
          {/* City baseline */}
          <path d="M18 228 H402" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
          {links.map(([a, b], idx) => {
            const p1 = nodes[a];
            const p2 = nodes[b];
            const active = idx === hotLink || idx === (hotLink + 3) % links.length;
            return (
              <g key={`${a}-${b}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={active ? primary : 'currentColor'}
                  strokeOpacity={active ? 0.9 : 0.16}
                  strokeWidth={active ? 2 : 1.1}
                />
                {active && !reduced && (
                  <motion.circle
                    r="3.2"
                    fill={secondary}
                    initial={{ cx: p1.x, cy: p1.y }}
                    animate={{ cx: p2.x, cy: p2.y }}
                    transition={{ duration: 0.55 }}
                  />
                )}
              </g>
            );
          })}
          {nodes.map((n, idx) => {
            const isCenter = idx === 5 || idx === 0;
            return (
              <g key={n.label} transform={`translate(${n.x - 16}, ${n.y - 20})`}>
                <rect
                  width="32"
                  height="38"
                  rx="6"
                  fill="var(--bg-surface)"
                  stroke={isCenter ? primary : 'currentColor'}
                  strokeOpacity={isCenter ? 1 : 0.25}
                  strokeWidth={isCenter ? 2 : 1.3}
                />
                <line x1="7" y1="11" x2="25" y2="11" stroke={secondary} strokeWidth="2" />
                <line x1="7" y1="18" x2="25" y2="18" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
                <circle cx="16" cy="28" r="2.6" fill={idx === tick % nodes.length ? CRIMSON : ELECTRIC} />
                <text x="16" y="49" textAnchor="middle" className="fill-current opacity-65 text-[8px] font-mono-tech">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'transformer': {
      const tokens = ['The', 'model', 'learns', 'context'];
      const focusIdx = tick % tokens.length;
      const xs = [68, 162, 258, 352];
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Transformer Architecture visualization">
          {/* Self-attention arcs */}
          {xs.map((x1, i) =>
            xs.map((x2, j) => {
              if (i >= j) return null;
              const hot = i === focusIdx || j === focusIdx;
              const mx = (x1 + x2) / 2;
              const cy = 128 - Math.abs(x2 - x1) * 0.36;
              return (
                <path
                  key={`${i}-${j}`}
                  d={`M ${x1} 128 Q ${mx} ${cy} ${x2} 128`}
                  fill="none"
                  stroke={hot ? (j - i === 1 ? primary : secondary) : 'currentColor'}
                  strokeOpacity={hot ? 0.9 : 0.14}
                  strokeWidth={hot ? 2.4 : 1}
                />
              );
            }),
          )}
          {tokens.map((tok, i) => {
            const lit = i === focusIdx;
            return (
              <g key={tok} transform={`translate(${xs[i] - 32}, 130)`}>
                <rect
                  width="64"
                  height="32"
                  rx="8"
                  fill={lit ? primary : 'var(--bg-surface)'}
                  stroke={lit ? primary : 'currentColor'}
                  strokeOpacity={lit ? 1 : 0.22}
                  strokeWidth="1.5"
                />
                <text
                  x="32"
                  y="20"
                  textAnchor="middle"
                  className={`text-[11px] font-bold ${lit ? 'fill-white' : 'fill-current'}`}
                >
                  {tok}
                </text>
                <text x="32" y="48" textAnchor="middle" className="fill-current opacity-55 text-[9px] font-mono-tech">
                  [{((i + 1) * 0.24).toFixed(2)}, {(0.91 - i * 0.15).toFixed(2)}]
                </text>
              </g>
            );
          })}
          {/* Next token prediction pill at bottom */}
          <rect x="130" y="198" width="160" height="32" rx="8" fill="var(--bg-surface)" stroke={secondary} strokeWidth="1.8" />
          <text x="210" y="218" textAnchor="middle" className="fill-current text-[11px] font-mono-tech font-semibold">
            Next Token → &quot;fast.&quot;
          </text>
        </svg>
      );
    }

    case 'blockchain': {
      const blocks = [
        { n: '#401', prev: '00a3', hash: '8f2c' },
        { n: '#402', prev: '8f2c', hash: '3d91' },
        { n: '#403', prev: '3d91', hash: 'e74b' },
      ];
      const active = tick % 3;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Blockchain visualization">
          {blocks.map((b, i) => {
            const x = 32 + i * 130;
            const hot = i === active;
            return (
              <g key={b.n}>
                {i < blocks.length - 1 && (
                  <g>
                    <line
                      x1={x + 96}
                      y1="122"
                      x2={x + 130}
                      y2="122"
                      stroke={hot ? CRIMSON : ELECTRIC}
                      strokeWidth="2.8"
                    />
                    <circle cx={x + 113} cy="122" r="4.5" fill={hot ? CRIMSON : ELECTRIC} />
                  </g>
                )}
                <rect
                  x={x}
                  y="72"
                  width="96"
                  height="100"
                  rx="12"
                  fill="var(--bg-surface)"
                  stroke={hot ? CRIMSON : 'currentColor'}
                  strokeOpacity={hot ? 1 : 0.25}
                  strokeWidth={hot ? 2.2 : 1.3}
                />
                <text x={x + 12} y="96" className="fill-current text-[11px] font-bold font-mono-tech">
                  BLK {b.n}
                </text>
                <text x={x + 12} y="122" className="fill-current opacity-60 text-[9px] font-mono-tech">
                  PREV: {b.prev}
                </text>
                <text x={x + 12} y="142" fill={ELECTRIC} className="text-[10px] font-bold font-mono-tech">
                  HASH: {b.hash}
                </text>
                <rect x={x + 12} y="152" width="72" height="6" rx="3" fill={hot ? CRIMSON : ELECTRIC} fillOpacity="0.35" />
              </g>
            );
          })}
          <text x="210" y="216" textAnchor="middle" className="fill-current opacity-60 text-[10px] font-mono-tech">
            TAMPER-PROOF SHA-256 LINKED BLOCKS
          </text>
        </svg>
      );
    }

    case 'cloud-computing': {
      const hubs = [
        { x: 90, y: 95, name: 'US-EAST' },
        { x: 195, y: 78, name: 'EU-WEST' },
        { x: 278, y: 148, name: 'MUMBAI' },
        { x: 350, y: 105, name: 'TOKYO' },
        { x: 150, y: 168, name: 'BRAZIL' },
      ];
      const active = tick % hubs.length;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Cloud Computing visualization">
          <ellipse cx="215" cy="122" rx="145" ry="76" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.2" />
          <ellipse cx="215" cy="122" rx="85" ry="76" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.2" />
          <line x1="70" y1="122" x2="360" y2="122" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.2" />
          {hubs.map((h, i) => {
            const next = hubs[(i + 1) % hubs.length];
            const hot = i === active;
            return (
              <g key={h.name}>
                <path
                  d={`M ${h.x} ${h.y} Q ${(h.x + next.x) / 2} ${Math.min(h.y, next.y) - 34} ${next.x} ${next.y}`}
                  fill="none"
                  stroke={hot ? primary : secondary}
                  strokeOpacity={hot ? 0.95 : 0.3}
                  strokeWidth={hot ? 2.2 : 1.2}
                />
                {hot && !reduced && (
                  <motion.circle
                    r="3.5"
                    fill={CRIMSON}
                    initial={{ cx: h.x, cy: h.y }}
                    animate={{ cx: next.x, cy: next.y }}
                    transition={{ duration: 0.6 }}
                  />
                )}
              </g>
            );
          })}
          {hubs.map((h, i) => (
            <g key={`dot-${h.name}`}>
              <circle cx={h.x} cy={h.y} r={i === active ? 13 : 9} fill={i === active ? primary : secondary} fillOpacity="0.18" />
              <circle cx={h.x} cy={h.y} r="5.5" fill={i === active ? CRIMSON : ELECTRIC} />
              <text x={h.x} y={h.y + 18} textAnchor="middle" className="fill-current opacity-75 text-[9px] font-mono-tech font-semibold">
                {h.name}
              </text>
            </g>
          ))}
        </svg>
      );
    }

    case 'quantum-computing': {
      const angle = (tick * 35) % 360;
      const rad = (angle * Math.PI) / 180;
      const px = 140 + Math.cos(rad) * 44;
      const py = 122 + Math.sin(rad) * 26;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Quantum Computing visualization">
          {/* Bloch Sphere on left */}
          <circle cx="140" cy="122" r="58" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.4" />
          <ellipse cx="140" cy="122" rx="58" ry="18" fill="none" stroke={ELECTRIC} strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="4 4" />
          <line x1="140" y1="54" x2="140" y2="190" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
          <line x1="140" y1="122" x2={px} y2={py} stroke={CRIMSON} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx={px} cy={py} r="6" fill={CRIMSON} />
          <text x="140" y="48" textAnchor="middle" className="fill-current text-[11px] font-mono-tech font-bold">|0⟩</text>
          <text x="140" y="206" textAnchor="middle" className="fill-current text-[11px] font-mono-tech font-bold">|1⟩</text>

          {/* Quantum Gate Circuit on right */}
          <line x1="230" y1="92" x2="390" y2="92" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.6" />
          <line x1="230" y1="152" x2="390" y2="152" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.6" />
          <rect x="258" y="76" width="32" height="32" rx="6" fill="var(--bg-surface)" stroke={ELECTRIC} strokeWidth="2" />
          <text x="274" y="97" textAnchor="middle" className="fill-current text-[12px] font-mono-tech font-bold">H</text>
          <line x1="330" y1="92" x2="330" y2="152" stroke={CRIMSON} strokeWidth="2.2" />
          <circle cx="330" cy="92" r="5" fill={CRIMSON} />
          <circle cx="330" cy="152" r="10" fill="none" stroke={CRIMSON} strokeWidth="2" />
          <text x="330" y="156" textAnchor="middle" className="fill-current text-[12px] font-bold">+</text>
          <text x="310" y="202" textAnchor="middle" className="fill-current opacity-65 text-[9.5px] font-mono-tech">
            SUPERPOSITION + ENTANGLEMENT
          </text>
        </svg>
      );
    }

    case 'computer-vision': {
      const scanX = ((tick % 5) / 4) * 320 + 50;
      const boxes = [
        { x: 56, y: 60, w: 120, h: 122, label: 'PERSON · 98.4%', color: CRIMSON },
        { x: 205, y: 92, w: 155, h: 92, label: 'VEHICLE · 95.1%', color: ELECTRIC },
      ];
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Computer Vision visualization">
          <rect x="28" y="24" width="364" height="196" rx="12" fill="var(--bg-surface)" stroke="currentColor" strokeOpacity="0.16" />
          {/* Stylized person & vehicle silhouettes */}
          <circle cx="116" cy="96" r="16" fill="currentColor" fillOpacity="0.18" />
          <path d="M90 178 Q116 116 142 178 Z" fill="currentColor" fillOpacity="0.18" />
          <rect x="225" y="132" width="115" height="36" rx="10" fill="currentColor" fillOpacity="0.16" />
          <circle cx="250" cy="170" r="11" fill="currentColor" fillOpacity="0.28" />
          <circle cx="315" cy="170" r="11" fill="currentColor" fillOpacity="0.28" />
          {/* Bounding boxes */}
          {boxes.map((b) => (
            <g key={b.label}>
              <rect x={b.x} y={b.y + 4} width={b.w} height={b.h} fill={b.color} fillOpacity="0.06" stroke={b.color} strokeWidth="2" />
              <rect x={b.x} y={b.y - 14} width={b.w} height="18" rx="3" fill={b.color} />
              <text x={b.x + 6} y={b.y - 1} className="fill-white text-[9.5px] font-mono-tech font-bold">
                {b.label}
              </text>
            </g>
          ))}
          {/* Scanline */}
          <line x1={scanX} y1="26" x2={scanX} y2="218" stroke={ELECTRIC} strokeOpacity="0.7" strokeWidth="1.8" />
        </svg>
      );
    }

    case 'gpu-computing': {
      const wave = tick % 4;
      const cells = Array.from({ length: 48 }, (_, i) => ({
        col: i % 12,
        row: Math.floor(i / 12),
      }));
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="GPU Computing visualization">
          <text x="210" y="34" textAnchor="middle" className="fill-current opacity-70 text-[10px] font-mono-tech">
            48 TENSOR THREAD CORES EXECUTING IN LOCKSTEP
          </text>
          {cells.map((c) => {
            const active = (c.col + c.row) % 4 === wave;
            const isRed = (c.col + c.row) % 2 === 0;
            return (
              <rect
                key={`${c.col}-${c.row}`}
                x={42 + c.col * 28}
                y={54 + c.row * 36}
                width="22"
                height="28"
                rx="4"
                fill={active ? (isRed ? CRIMSON : ELECTRIC) : 'var(--bg-surface)'}
                fillOpacity={active ? 0.92 : 0.8}
                stroke={active ? (isRed ? CRIMSON : ELECTRIC) : 'currentColor'}
                strokeOpacity={active ? 1 : 0.2}
                strokeWidth="1.2"
              />
            );
          })}
          <text x="210" y="220" textAnchor="middle" className="fill-current opacity-65 text-[10px] font-mono-tech">
            PARALLEL MATRIX WARP · CYCLE #{tick + 1}
          </text>
        </svg>
      );
    }

    case 'cybersecurity': {
      const blocked = tick % 2 === 0;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Cybersecurity visualization">
          {/* Core vault */}
          <circle cx="290" cy="124" r="46" fill={ELECTRIC} fillOpacity="0.1" stroke={ELECTRIC} strokeWidth="2" />
          <path d="M290 92 L316 104 V126 C316 144 302 156 290 162 C278 156 264 144 264 126 V104 Z" fill="var(--bg-surface)" stroke={ELECTRIC} strokeWidth="2.2" />
          <text x="290" y="130" textAnchor="middle" className="fill-current text-[10px] font-mono-tech font-bold">CORE</text>

          {/* Firewall barrier */}
          <line x1="196" y1="42" x2="196" y2="206" stroke={CRIMSON} strokeWidth="2.5" strokeDasharray="6 4" />
          <text x="196" y="224" textAnchor="middle" fill={CRIMSON} className="text-[9.5px] font-mono-tech font-bold">
            ZERO-TRUST FIREWALL
          </text>

          {/* Normal traffic passing */}
          <line x1="65" y1="92" x2="242" y2="92" stroke={ELECTRIC} strokeWidth="2" />
          <circle cx="95" cy="92" r="5" fill={ELECTRIC} />

          {/* Suspicious packet intercepted */}
          <line x1="65" y1="156" x2="190" y2="156" stroke={CRIMSON} strokeWidth="2.2" />
          <polygon
            points={blocked ? '184,146 198,156 184,166' : '150,146 164,156 150,166'}
            fill={CRIMSON}
          />
          <text x="86" y="176" fill={CRIMSON} className="text-[9px] font-mono-tech font-bold">
            ANOMALY DROPPED
          </text>
        </svg>
      );
    }

    case 'robotics': {
      const swing = (tick % 4) * 14 - 20;
      const jointX = 210 + Math.cos(((swing - 45) * Math.PI) / 180) * 68;
      const jointY = 178 + Math.sin(((swing - 45) * Math.PI) / 180) * 68;
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Robotics visualization">
          {/* LiDAR cone */}
          <path
            d={`M ${jointX} ${jointY} L 348 80 L 348 166 Z`}
            fill={ELECTRIC}
            fillOpacity="0.12"
            stroke={ELECTRIC}
            strokeOpacity="0.55"
            strokeDasharray="4 4"
          />
          {/* Target object */}
          <rect x="332" y="102" width="26" height="42" rx="6" fill={CRIMSON} fillOpacity="0.85" />
          <text x="345" y="160" textAnchor="middle" className="fill-current text-[9px] font-mono-tech font-bold">TARGET</text>

          {/* Base + 2-axis arm */}
          <rect x="148" y="178" width="64" height="22" rx="6" fill="var(--bg-surface)" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <line x1="180" y1="178" x2={jointX} y2={jointY} stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <line x1={jointX} y1={jointY} x2={jointX + 58} y2={jointY - 8} stroke={CRIMSON} strokeWidth="6" strokeLinecap="round" />
          <circle cx="180" cy="178" r="8" fill={ELECTRIC} />
          <circle cx={jointX} cy={jointY} r="7" fill={CRIMSON} />
          <text x="210" y="226" textAnchor="middle" className="fill-current opacity-65 text-[9.5px] font-mono-tech">
            LIDAR SENSE → INVERSE KINEMATICS → SERVO ACTUATION
          </text>
        </svg>
      );
    }

    case 'rag-architecture': {
      const activeDoc = tick % 3;
      const docs = [48, 108, 168];
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="RAG Architecture visualization">
          {docs.map((y, idx) => {
            const matched = idx === activeDoc || idx === (activeDoc + 1) % 3;
            return (
              <g key={y}>
                <rect
                  x="30"
                  y={y}
                  width="86"
                  height="40"
                  rx="8"
                  fill="var(--bg-surface)"
                  stroke={matched ? ELECTRIC : 'currentColor'}
                  strokeOpacity={matched ? 1 : 0.2}
                  strokeWidth={matched ? 2 : 1.2}
                />
                <text x="73" y={y + 24} textAnchor="middle" className="fill-current text-[10px] font-mono-tech font-semibold">
                  DOC #{idx + 1}
                </text>
                <path
                  d={`M 116 ${y + 20} C 155 ${y + 20}, 160 125, 198 125`}
                  fill="none"
                  stroke={matched ? ELECTRIC : 'currentColor'}
                  strokeOpacity={matched ? 0.9 : 0.14}
                  strokeWidth={matched ? 2.2 : 1}
                />
              </g>
            );
          })}
          <rect x="198" y="96" width="76" height="58" rx="12" fill={CRIMSON} />
          <text x="236" y="122" textAnchor="middle" className="fill-white text-[10px] font-mono-tech font-bold">VECTOR</text>
          <text x="236" y="137" textAnchor="middle" className="fill-white/85 text-[9px] font-mono-tech">TOP-K</text>
          <line x1="274" y1="125" x2="306" y2="125" stroke={CRIMSON} strokeWidth="2.4" />
          <rect x="306" y="88" width="90" height="74" rx="12" fill="var(--bg-surface)" stroke={ELECTRIC} strokeWidth="2" />
          <text x="351" y="116" textAnchor="middle" className="fill-current text-[10px] font-bold">Grounded AI</text>
          <text x="351" y="134" textAnchor="middle" fill={ELECTRIC} className="text-[9.5px] font-mono-tech font-semibold">
            Answer [1, 2]
          </text>
        </svg>
      );
    }

    case 'database-indexing': {
      const targetBranch = tick % 3;
      const leaves = [52, 130, 210, 290, 368];
      const mids = [110, 210, 310];
      const chosenLeaf = Math.min(leaves.length - 1, targetBranch * 2);
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Database Indexing visualization">
          {/* Root to Mids */}
          {mids.map((mx, i) => (
            <line
              key={mx}
              x1="210"
              y1="56"
              x2={mx}
              y2="120"
              stroke={i === targetBranch ? CRIMSON : 'currentColor'}
              strokeOpacity={i === targetBranch ? 1 : 0.18}
              strokeWidth={i === targetBranch ? 2.5 : 1.2}
            />
          ))}
          {/* Mids to Leaves */}
          {leaves.map((lx, i) => {
            const parent = mids[Math.min(2, Math.floor(i / 2))];
            const hot = i === chosenLeaf;
            return (
              <line
                key={lx}
                x1={parent}
                y1="120"
                x2={lx}
                y2="188"
                stroke={hot ? CRIMSON : 'currentColor'}
                strokeOpacity={hot ? 1 : 0.16}
                strokeWidth={hot ? 2.4 : 1.2}
              />
            );
          })}
          {/* Root node */}
          <rect x="170" y="34" width="80" height="28" rx="7" fill={ELECTRIC} />
          <text x="210" y="52" textAnchor="middle" className="fill-white text-[10px] font-mono-tech font-bold">ROOT [50]</text>
          {/* Mid pivots */}
          {mids.map((mx, i) => (
            <g key={`m-${mx}`}>
              <rect
                x={mx - 32}
                y="108"
                width="64"
                height="26"
                rx="6"
                fill="var(--bg-surface)"
                stroke={i === targetBranch ? CRIMSON : 'currentColor'}
                strokeOpacity={i === targetBranch ? 1 : 0.25}
                strokeWidth="1.6"
              />
              <text x={mx} y="125" textAnchor="middle" className="fill-current text-[9.5px] font-mono-tech">
                {['10..30', '31..65', '66..99'][i]}
              </text>
            </g>
          ))}
          {/* Leaf rows */}
          {leaves.map((lx, i) => {
            const hot = i === chosenLeaf;
            return (
              <g key={`l-${lx}`}>
                <rect
                  x={lx - 28}
                  y="178"
                  width="56"
                  height="28"
                  rx="6"
                  fill={hot ? CRIMSON : 'var(--bg-surface)'}
                  stroke={hot ? CRIMSON : 'currentColor'}
                  strokeOpacity={hot ? 1 : 0.22}
                />
                <text x={lx} y="196" textAnchor="middle" className={`text-[9px] font-mono-tech font-bold ${hot ? 'fill-white' : 'fill-current'}`}>
                  ROW #{(i + 1) * 14}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'reinforcement-learning': {
      const path = [
        [0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 0],
      ];
      const step = tick % path.length;
      const [ax, ay] = path[step];
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Reinforcement Learning visualization">
          {Array.from({ length: 12 }, (_, idx) => {
            const gx = idx % 4;
            const gy = Math.floor(idx / 4);
            const isGoal = gx === 3 && gy === 0;
            const isTrap = (gx === 2 && gy === 2) || (gx === 0 && gy === 0);
            const isAgent = gx === ax && gy === ay;
            return (
              <g key={idx} transform={`translate(${94 + gx * 60}, ${38 + gy * 56})`}>
                <rect
                  width="52"
                  height="48"
                  rx="8"
                  fill={isGoal ? ELECTRIC : isTrap ? CRIMSON : 'var(--bg-surface)'}
                  fillOpacity={isGoal || isTrap ? 0.22 : 1}
                  stroke={isAgent ? CRIMSON : isGoal ? ELECTRIC : 'currentColor'}
                  strokeOpacity={isAgent || isGoal ? 1 : 0.2}
                  strokeWidth={isAgent ? 2.4 : 1.3}
                />
                {isGoal && <text x="26" y="28" textAnchor="middle" fill={ELECTRIC} className="text-[10px] font-mono-tech font-bold">+10</text>}
                {isTrap && <text x="26" y="28" textAnchor="middle" fill={CRIMSON} className="text-[10px] font-mono-tech font-bold">-5</text>}
                {isAgent && <circle cx="26" cy="24" r="10" fill={CRIMSON} />}
              </g>
            );
          })}
          <text x="210" y="226" textAnchor="middle" className="fill-current opacity-65 text-[9.5px] font-mono-tech">
            TRIAL EPISODE · POLICY REWARD STEP {step + 1}/6
          </text>
        </svg>
      );
    }

    case 'generative-ai':
    default: {
      // 4-step denoising crystal forming a crisp emblem out of noise
      const stage = tick % 4;
      const shape = [
        0, 0, 1, 1, 1, 1, 0, 0,
        0, 1, 1, 0, 0, 1, 1, 0,
        1, 1, 0, 1, 1, 0, 1, 1,
        1, 0, 1, 1, 1, 1, 0, 1,
        0, 1, 1, 0, 0, 1, 1, 0,
        0, 0, 1, 1, 1, 1, 0, 0,
      ];
      return (
        <svg viewBox="0 0 420 250" className="w-full h-full select-none" aria-label="Generative AI visualization">
          {shape.map((target, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);
            const jitter = (3 - stage) * (((i * 37) % 14) - 7);
            const isActive = stage === 3 ? target === 1 : target === 1 || (i + tick) % 3 === 0;
            const color = target === 1 ? (row < 3 ? CRIMSON : ELECTRIC) : 'currentColor';
            return (
              <rect
                key={i}
                x={106 + col * 26 + jitter}
                y={40 + row * 26 - jitter * 0.6}
                width="20"
                height="20"
                rx={stage === 3 ? 5 : 2}
                fill={color}
                fillOpacity={stage === 3 ? (target ? 0.95 : 0.08) : isActive ? 0.45 : 0.12}
              />
            );
          })}
          <text x="210" y="222" textAnchor="middle" className="fill-current opacity-65 text-[9.5px] font-mono-tech">
            DIFFUSION DENOISING PASS {stage + 1} / 4 · RANDOM NOISE → STRUCTURED OUTPUT
          </text>
        </svg>
      );
    }
  }
}

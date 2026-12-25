import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface MovingTechLogoProps {
  vizId: string;
  size?: number;
  accentColor?: string;
  active?: boolean;
  className?: string;
}

const CRIMSON = '#e62429';
const ELECTRIC = '#1e6bff';

export function MovingTechLogo({
  vizId,
  size = 48,
  accentColor,
  active = false,
  className = '',
}: MovingTechLogoProps) {
  const reduced = useReducedMotion();
  const primary = accentColor ?? CRIMSON;
  const secondary = primary === CRIMSON ? ELECTRIC : CRIMSON;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      {(() => {
        switch (vizId) {
          case 'neural-networks':
            return (
              <motion.svg
                viewBox="0 0 48 48"
                className="size-full overflow-visible"
                animate={reduced ? undefined : { rotate: [0, 3, -3, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path
                  d="M11 14 L24 9 L37 16 L32 34 L15 36 Z M11 14 L32 34 M24 9 L15 36 M37 16 L15 36"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={active ? 0.55 : 0.35}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {[
                  [11, 14, 0],
                  [24, 9, 0.25],
                  [37, 16, 0.5],
                  [32, 34, 0.75],
                  [15, 36, 1],
                  [24, 23, 1.25],
                ].map(([cx, cy, delay]) => (
                  <motion.circle
                    key={`${cx}-${cy}`}
                    cx={cx}
                    cy={cy}
                    r="3.4"
                    fill={delay === 1.25 || delay === 0.25 ? primary : secondary}
                    animate={
                      reduced
                        ? undefined
                        : { scale: [1, 1.35, 1], opacity: [0.75, 1, 0.75] }
                    }
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      delay,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </motion.svg>
            );

          case 'data-pipelines':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <line
                  x1="6"
                  y1="24"
                  x2="42"
                  y2="24"
                  stroke="currentColor"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                {[0, 1, 2].map((i) => (
                  <motion.g
                    key={i}
                    animate={
                      reduced
                        ? undefined
                        : { x: [-4, 6, -4], opacity: [0.75, 1, 0.75] }
                    }
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      delay: i * 0.28,
                      ease: 'easeInOut',
                    }}
                  >
                    <path
                      d={`M ${9 + i * 11} 15 L ${16 + i * 11} 24 L ${9 + i * 11} 33`}
                      fill="none"
                      stroke={i === 1 ? primary : secondary}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.g>
                ))}
              </svg>
            );

          case 'distributed-computing':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <line
                  x1="12"
                  y1="30"
                  x2="36"
                  y2="30"
                  stroke={secondary}
                  strokeWidth="1.8"
                  strokeOpacity="0.6"
                />
                <line
                  x1="12"
                  y1="28"
                  x2="24"
                  y2="13"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1.6"
                />
                <line
                  x1="36"
                  y1="28"
                  x2="24"
                  y2="13"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1.6"
                />
                {[
                  { x: 19, y: 7, delay: 0, color: primary },
                  { x: 7, y: 24, delay: 0.35, color: secondary },
                  { x: 31, y: 24, delay: 0.7, color: primary },
                ].map((srv, idx) => (
                  <motion.g
                    key={idx}
                    animate={reduced ? undefined : { y: [0, -3.5, 0] }}
                    transition={{
                      duration: 2.1,
                      repeat: Infinity,
                      delay: srv.delay,
                      ease: 'easeInOut',
                    }}
                  >
                    <rect
                      x={srv.x}
                      y={srv.y}
                      width="10"
                      height="13"
                      rx="2.2"
                      fill="var(--bg-surface)"
                      stroke={srv.color}
                      strokeWidth="2"
                    />
                    <line
                      x1={srv.x + 2.5}
                      y1={srv.y + 4.5}
                      x2={srv.x + 7.5}
                      y2={srv.y + 4.5}
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <circle cx={srv.x + 5} cy={srv.y + 9} r="1.2" fill={srv.color} />
                  </motion.g>
                ))}
              </svg>
            );

          case 'transformer':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                {[0, 1, 2].map((i) => {
                  const x = 9 + i * 11;
                  return (
                    <g key={i}>
                      <motion.path
                        d={`M 13 20 Q ${(13 + x + 4) / 2} ${6 + i * 2} ${x + 4} 20`}
                        fill="none"
                        stroke={i % 2 === 0 ? primary : secondary}
                        strokeWidth="1.8"
                        animate={
                          reduced
                            ? undefined
                            : { opacity: [0.25, 1, 0.25] }
                        }
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          delay: i * 0.3,
                        }}
                      />
                      <motion.rect
                        x={x}
                        y="22"
                        width="8"
                        height="16"
                        rx="2.2"
                        fill={i === 1 ? primary : 'var(--bg-surface)'}
                        stroke={i === 1 ? primary : secondary}
                        strokeWidth="1.8"
                        animate={reduced ? undefined : { y: [0, -2.5, 0] }}
                        transition={{
                          duration: 1.6,
                          repeat: Infinity,
                          delay: i * 0.22,
                          ease: 'easeInOut',
                        }}
                      />
                    </g>
                  );
                })}
              </svg>
            );

          case 'blockchain':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <motion.line
                  x1="19"
                  y1="24"
                  x2="29"
                  y2="24"
                  stroke={primary}
                  strokeWidth="2.6"
                  animate={reduced ? undefined : { opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                />
                {[
                  { x: 6, y: 15, delay: 0, stroke: secondary },
                  { x: 26, y: 15, delay: 0.45, stroke: primary },
                ].map((blk, i) => (
                  <motion.g
                    key={i}
                    animate={
                      reduced
                        ? undefined
                        : { x: i === 0 ? [0, 1.5, 0] : [0, -1.5, 0] }
                    }
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: blk.delay,
                      ease: 'easeInOut',
                    }}
                  >
                    <polygon
                      points={`${blk.x + 8},${blk.y - 4} ${blk.x + 16},${blk.y} ${blk.x + 16},${blk.y + 13} ${blk.x + 8},${blk.y + 17} ${blk.x},${blk.y + 13} ${blk.x},${blk.y}`}
                      fill="var(--bg-surface)"
                      stroke={blk.stroke}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M ${blk.x},${blk.y} L ${blk.x + 8},${blk.y + 4} L ${blk.x + 16},${blk.y} M ${blk.x + 8},${blk.y + 4} V ${blk.y + 17}`}
                      fill="none"
                      stroke={blk.stroke}
                      strokeWidth="1.4"
                      strokeOpacity="0.7"
                    />
                  </motion.g>
                ))}
              </svg>
            );

          case 'cloud-computing':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <motion.path
                  d="M14 31 H35 A6.5 6.5 0 0 0 36 18.2 A9 9 0 0 0 18.5 15.5 A7 7 0 0 0 14 31 Z"
                  fill="var(--bg-surface)"
                  stroke={primary}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  animate={reduced ? undefined : { y: [0, -2.5, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M24 38 V26 M20 30 L24 25 L28 30"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={reduced ? undefined : { y: [2, -3, 2], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            );

          case 'quantum-computing':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <motion.ellipse
                  cx="24"
                  cy="24"
                  rx="17"
                  ry="6.5"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="2"
                  animate={reduced ? undefined : { rotate: [28, 208, 388] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '24px', originY: '24px' }}
                />
                <motion.ellipse
                  cx="24"
                  cy="24"
                  rx="17"
                  ry="6.5"
                  fill="none"
                  stroke={primary}
                  strokeWidth="2"
                  animate={reduced ? undefined : { rotate: [-28, -208, -388] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'linear' }}
                  style={{ originX: '24px', originY: '24px' }}
                />
                <motion.rect
                  x="20.5"
                  y="20.5"
                  width="7"
                  height="7"
                  rx="2"
                  fill={primary}
                  animate={reduced ? undefined : { rotate: [0, 90, 180], scale: [1, 1.18, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '24px', originY: '24px' }}
                />
              </svg>
            );

          case 'computer-vision':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <motion.g
                  animate={reduced ? undefined : { scale: [1, 0.9, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '24px', originY: '24px' }}
                >
                  <path
                    d="M8 16 V9 H15 M33 9 H40 V16 M40 32 V39 H33 M15 39 H8 V32"
                    fill="none"
                    stroke={secondary}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.g>
                <rect
                  x="16"
                  y="16"
                  width="16"
                  height="16"
                  rx="3"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.4"
                  strokeWidth="1.6"
                />
                <motion.line
                  x1="10"
                  x2="38"
                  y1="24"
                  y2="24"
                  stroke={primary}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  animate={reduced ? undefined : { y: [-8, 8, -8] }}
                  transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            );

          case 'gpu-computing':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <rect
                  x="10"
                  y="10"
                  width="28"
                  height="28"
                  rx="4"
                  fill="var(--bg-surface)"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="1.8"
                />
                {/* Chip pins */}
                <path
                  d="M17 6 V10 M24 6 V10 M31 6 V10 M17 38 V42 M24 38 V42 M31 38 V42 M6 17 H10 M6 24 H10 M6 31 H10 M38 17 H42 M38 24 H42 M38 31 H42"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                {[0, 1, 2, 3].map((idx) => {
                  const col = idx % 2;
                  const row = Math.floor(idx / 2);
                  return (
                    <motion.rect
                      key={idx}
                      x={15 + col * 10}
                      y={15 + row * 10}
                      width="8"
                      height="8"
                      rx="1.5"
                      fill={(col + row) % 2 === 0 ? primary : secondary}
                      animate={
                        reduced
                          ? undefined
                          : { opacity: [0.35, 1, 0.35], scale: [0.92, 1.05, 0.92] }
                      }
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: idx * 0.22,
                      }}
                    />
                  );
                })}
              </svg>
            );

          case 'cybersecurity':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <path
                  d="M24 7 L38 12.5 V23.5 C38 32 32 38.2 24 41.5 C16 38.2 10 32 10 23.5 V12.5 Z"
                  fill="var(--bg-surface)"
                  stroke={secondary}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <motion.path
                  d="M17.5 24.5 L22 29 L31 19"
                  fill="none"
                  stroke={primary}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={reduced ? undefined : { scale: [0.92, 1.08, 0.92] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '24px', originY: '24px' }}
                />
              </svg>
            );

          case 'robotics':
            return (
              <motion.svg
                viewBox="0 0 48 48"
                className="size-full overflow-visible"
                animate={reduced ? undefined : { rotate: [0, -5, 5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line x1="24" y1="7" x2="24" y2="14" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
                <polygon points="24,4 27,8 21,8" fill={primary} />
                <rect
                  x="10"
                  y="14"
                  width="28"
                  height="22"
                  rx="5"
                  fill="var(--bg-surface)"
                  stroke={secondary}
                  strokeWidth="2.2"
                />
                <motion.rect
                  x="15"
                  y="21"
                  width="18"
                  height="5"
                  rx="2.5"
                  fill={primary}
                  animate={reduced ? undefined : { scaleX: [0.78, 1, 0.78] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '24px' }}
                />
                <line x1="18" y1="31" x2="30" y2="31" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
              </motion.svg>
            );

          case 'rag-architecture':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <motion.rect
                  x="8"
                  y="13"
                  width="18"
                  height="24"
                  rx="3"
                  fill="var(--bg-surface)"
                  stroke="currentColor"
                  strokeOpacity="0.35"
                  strokeWidth="1.8"
                  animate={reduced ? undefined : { x: [0, -2, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.g
                  animate={reduced ? undefined : { x: [0, 2.5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <rect
                    x="16"
                    y="9"
                    width="20"
                    height="26"
                    rx="3"
                    fill="var(--bg-surface)"
                    stroke={secondary}
                    strokeWidth="2"
                  />
                  <line x1="21" y1="16" x2="31" y2="16" stroke={primary} strokeWidth="2" strokeLinecap="round" />
                  <line x1="21" y1="22" x2="31" y2="22" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="21" y1="28" x2="27" y2="28" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
                <motion.polygon
                  points="34,34 42,38 34,42"
                  fill={primary}
                  animate={reduced ? undefined : { x: [0, 3, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
            );

          case 'database-indexing':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                {[0, 1, 2].map((i) => (
                  <motion.g
                    key={i}
                    animate={reduced ? undefined : { y: [0, -2, 0] }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      delay: i * 0.24,
                      ease: 'easeInOut',
                    }}
                  >
                    <rect
                      x="10"
                      y={9 + i * 10}
                      width="28"
                      height="8"
                      rx="3"
                      fill="var(--bg-surface)"
                      stroke={i === 1 ? primary : secondary}
                      strokeWidth="2"
                    />
                    <rect
                      x="14"
                      y={12 + i * 10}
                      width="8"
                      height="2"
                      rx="1"
                      fill={i === 1 ? primary : secondary}
                    />
                  </motion.g>
                ))}
              </svg>
            );

          case 'reinforcement-learning':
            return (
              <svg viewBox="0 0 48 48" className="size-full overflow-visible">
                <polygon
                  points="24,6 42,24 24,42 6,24"
                  fill="var(--bg-surface)"
                  stroke={secondary}
                  strokeWidth="2"
                />
                <motion.polygon
                  points="24,13 35,24 24,35 13,24"
                  fill={primary}
                  fillOpacity="0.22"
                  stroke={primary}
                  strokeWidth="2"
                  animate={reduced ? undefined : { scale: [0.85, 1.08, 0.85], rotate: [0, 90, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '24px', originY: '24px' }}
                />
              </svg>
            );

          case 'generative-ai':
          default:
            return (
              <motion.svg
                viewBox="0 0 48 48"
                className="size-full overflow-visible"
                animate={reduced ? undefined : { rotate: [0, 12, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <motion.path
                  d="M24 6 L28.5 19.5 L42 24 L28.5 28.5 L24 42 L19.5 28.5 L6 24 L19.5 19.5 Z"
                  fill="var(--bg-surface)"
                  stroke={primary}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  animate={reduced ? undefined : { scale: [0.92, 1.06, 0.92] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '24px', originY: '24px' }}
                />
                <motion.path
                  d="M36 8 L37.5 11.5 L41 13 L37.5 14.5 L36 18 L34.5 14.5 L31 13 L34.5 11.5 Z"
                  fill={secondary}
                  animate={reduced ? undefined : { opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '36px', originY: '13px' }}
                />
              </motion.svg>
            );
        }
      })()}
    </div>
  );
}

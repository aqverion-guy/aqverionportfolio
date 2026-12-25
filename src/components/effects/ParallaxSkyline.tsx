import { useMousePosition } from '../../hooks/useMousePosition';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ParallaxSkylineProps {
  variant?: 'hero' | 'contact';
}

export function ParallaxSkyline({ variant = 'hero' }: ParallaxSkylineProps) {
  const reduced = useReducedMotion();
  const mouse = useMousePosition(!reduced);

  const farX = reduced ? 0 : mouse.x * -14;
  const midX = reduced ? 0 : mouse.x * -28;
  const nearX = reduced ? 0 : mouse.x * -42;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Distant Spider-Verse midnight atmospheric glows */}
      <div
        className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full blur-[120px] opacity-20"
        style={{ backgroundColor: variant === 'hero' ? '#e62429' : '#1e6bff' }}
      />
      <div
        className="absolute top-12 -right-24 h-[440px] w-[440px] rounded-full blur-[130px] opacity-20"
        style={{ backgroundColor: variant === 'hero' ? '#1e6bff' : '#e62429' }}
      />

      {/* Faint radial web geometry in upper corner */}
      <svg
        viewBox="0 0 420 420"
        className={`absolute ${variant === 'hero' ? 'top-0 left-0 opacity-[0.07]' : 'bottom-0 right-0 opacity-[0.09] rotate-180'} w-[340px] sm:w-[440px] h-auto`}
        fill="none"
      >
        {[60, 120, 185, 255, 330, 410].map((r) => (
          <path
            key={r}
            d={`M0 ${r} Q ${r * 0.48} ${r * 0.48} ${r} 0`}
            stroke="var(--web-stroke)"
            strokeWidth="1"
          />
        ))}
        {[12, 28, 45, 62, 78].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1="0"
              y1="0"
              x2={Math.cos(rad) * 420}
              y2={Math.sin(rad) * 420}
              stroke="var(--web-stroke)"
              strokeWidth="0.9"
            />
          );
        })}
      </svg>

      {/* Distant skyline layer */}
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-[-4%] w-[108%] h-[220px] sm:h-[270px] opacity-35 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${farX}px, 0, 0)` }}
      >
        <path
          d="M0 280V170h58v-42h44v42h38V90h56v80h34V128h64v42h46V64h26V40h8v24h36v106h48v-58h68v58h42V82h72v88h36V120h54v50h46V48h34V24h6v24h32v122h48v-68h62v68h38V96h78v74h44v-54h60v54h54V76h64v94h48v-40h66v150H0z"
          fill="var(--skyline-far)"
        />
      </svg>

      {/* Midground skyline layer */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-[-5%] w-[110%] h-[175px] sm:h-[215px] opacity-55 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${midX}px, 0, 0)` }}
      >
        <path
          d="M0 240V145h74v95h38V98h82v142h46v-76h68v76h52V78h48v162h64v-104h88v104h38V92h64v148h58v-86h72v86h46V68h58v172h54v-94h76v94h48V110h86v130h64v-80h84v80h58V122h82v118H0z"
          fill="var(--skyline-mid)"
        />
      </svg>

      {/* Foreground silhouette rim */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 left-[-6%] w-[112%] h-[96px] sm:h-[130px] opacity-90 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${nearX}px, 0, 0)` }}
      >
        <path
          d="M0 160V92h110v68h70V62h130v98h90V108h140v52h110V84h150v76h85V96h125v64h95V72h150v88h185V160H0z"
          fill="var(--skyline-near)"
        />
      </svg>
    </div>
  );
}

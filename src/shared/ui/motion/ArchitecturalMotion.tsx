import { useState, useRef, type ReactNode, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/shared/utils/cn';

const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Smooth viewport-triggered architectural entrance wrapper.
 * Degrades cleanly in SSR and respects prefers-reduced-motion.
 */
export function RevealSection({
  children,
  className,
  delay = 0,
  y = 18,
}: RevealSectionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay, ease: ARCHITECTURAL_EASE }}
      className={cn('w-full', className)}
    >
      {children}
    </motion.div>
  );
}

export interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glow?: boolean;
  animateIdle?: boolean;
}

/**
 * Interactive 3D perspective card with pointer-tracked rotateX/rotateY,
 * optional idle 3D architectural float, and a crisp solid border emphasis.
 */
export function Tilt3DCard({
  children,
  className,
  maxTilt = 5,
  glow = true,
  animateIdle = false,
}: Tilt3DCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * (maxTilt * 2);
    const rx = (0.5 - py) * (maxTilt * 2);
    setTilt({
      rx: Number(rx.toFixed(2)),
      ry: Number(ry.toFixed(2)),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const shouldFloatIdle = animateIdle && !tilt.active && !prefersReduced;

  return (
    <div className="vt-perspective">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReduced || shouldFloatIdle
            ? undefined
            : {
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${tilt.active ? '1.01, 1.01, 1.01' : '1, 1, 1'})`,
                transition: tilt.active
                  ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
        }
        className={cn(
          'vt-preserve-3d relative will-change-transform',
          shouldFloatIdle && 'vt-animate-stage-3d',
          className,
        )}
      >
        {glow && (
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 rounded-[inherit] border border-brand-500/45 transition-opacity duration-300 z-10',
              tilt.active ? 'opacity-100' : 'opacity-0',
            )}
          />
        )}
        {children}
      </div>
    </div>
  );
}

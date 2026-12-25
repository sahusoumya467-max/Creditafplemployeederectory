import { ReactNode, useEffect, useRef } from 'react';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  role?: string;
  tabIndex?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  intensity = 6,
  onClick,
  onKeyDown,
  role,
  tabIndex,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      const el = cardRef.current;
      const sheen = sheenRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;
      const rx = ((0.5 - py) * intensity).toFixed(2);
      const ry = ((px - 0.5) * intensity).toFixed(2);

      el.style.willChange = 'transform';
      el.style.transform = `perspective(1000px) translate3d(0, -4px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
      if (sheen) {
        sheen.style.opacity = '1';
        sheen.style.background = `radial-gradient(circle 220px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.22), rgba(20,184,166,0.08) 45%, transparent 72%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = cardRef.current;
    const sheen = sheenRef.current;
    if (el) {
      el.style.transform = '';
      el.style.willChange = '';
    }
    if (sheen) {
      sheen.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Dynamic 3D Specular Light Sheen (Direct GPU/DOM update, zero React re-renders) */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-150 opacity-0"
      />
      {children}
    </div>
  );
}

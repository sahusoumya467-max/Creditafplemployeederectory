import { FormEvent, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { LiveDeviceBadge } from './LiveDeviceBadge';

interface LoginScreenProps {
  onAuthenticate: (password: string) => Promise<{ ok: boolean; error?: string }>;
  liveDevices: number;
}

export function LoginScreen({ onAuthenticate, liveDevices }: LoginScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animated 3D perspective wireframe grid & floating glowing particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const particleColors = ['#8b5cf6', '#38bdf8', '#10b981', '#f59e0b', '#ec4899'];
    const particles = Array.from({ length: 75 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 2 + Math.random() * 4,
      vy: -(0.25 + Math.random() * 0.65),
      vx: (Math.random() - 0.5) * 0.25,
      color: particleColors[Math.floor(Math.random() * particleColors.length)],
      alpha: 0.35 + Math.random() * 0.6,
    }));

    let gridOffset = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw 3D perspective floor wireframe grid
      const horizonY = height * 0.56;
      const centerX = width * 0.5;
      const bottomY = height + 40;

      ctx.save();
      ctx.strokeStyle = 'rgba(109, 93, 252, 0.26)';
      ctx.lineWidth = 1;

      // Vertical perspective rays
      const rayCount = 28;
      for (let i = -rayCount; i <= rayCount; i++) {
        const spreadTop = i * 26;
        const spreadBottom = i * 115;
        ctx.beginPath();
        ctx.moveTo(centerX + spreadTop, horizonY);
        ctx.lineTo(centerX + spreadBottom, bottomY);
        ctx.stroke();
      }

      // Horizontal perspective lines moving forward
      gridOffset = (gridOffset + 0.35) % 40;
      for (let z = 0; z < 16; z++) {
        const t = ((z * 40 + gridOffset) / 640);
        const eased = Math.pow(t, 1.85);
        const y = horizonY + eased * (bottomY - horizonY);
        if (y >= horizonY && y <= bottomY) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Floating glowing square particles
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      animId = window.requestAnimationFrame(render);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      render();
    } else {
      // Single static frame when reduced motion is preferred
      render();
      window.cancelAnimationFrame(animId);
    }

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 5, ry: x * 5 });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim() || submitting) return;

    setSubmitting(true);
    setError(null);
    const result = await onAuthenticate(password.trim());
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Invalid password.');
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-[#070d19] via-[#0b1326] to-[#0a0f1f]"
    >
      {/* Ambient Radial Glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(124,58,237,0.22),transparent_58%)]"
        aria-hidden="true"
      />

      {/* 3D Perspective Grid + Floating Particles Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* 3D Glowing Orbital Rings behind Card */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{ perspective: '1000px' }}
        aria-hidden="true"
      >
        <div className="relative w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] flex items-center justify-center">
          <div className="animate-orbit-1 absolute inset-0 rounded-full border-[3px] border-violet-500/75 shadow-[0_0_32px_rgba(139,92,246,0.65),inset_0_0_24px_rgba(139,92,246,0.35)]" />
          <div className="animate-orbit-2 absolute inset-6 rounded-full border-[2px] border-indigo-400/45 shadow-[0_0_24px_rgba(99,102,241,0.45)]" />
        </div>
      </div>

      {/* Centered 3D Glass / Crisp Login Card (no password instructions) */}
      <div
        className="relative z-10 w-full max-w-md rounded-3xl bg-white/93 backdrop-blur-xl border border-white/80 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65),0_0_45px_-12px_rgba(124,58,237,0.45),inset_0_2px_0_rgba(255,255,255,1)] p-7 sm:p-9 transition-transform duration-200 ease-out"
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="flex flex-col items-center text-center space-y-3 mb-7">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-violet-100/90 border border-violet-200 text-violet-700 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Welcome to Credit</span>
          </div>

          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900">
            Dashboard Login
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              id="directory-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter Password"
              autoComplete="current-password"
              autoFocus
              required
              aria-label="Password"
              className="w-full px-4 pr-11 py-3.5 rounded-xl border-2 border-indigo-500/70 bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-base font-medium focus:outline-none focus:border-violet-600 focus:ring-4 focus:ring-violet-500/15 shadow-xs transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700 text-center"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !password.trim()}
            className="w-full py-3.5 px-6 rounded-xl text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#6d5dfc] via-[#7c3aed] to-[#8b5cf6] hover:from-[#5b4ce8] hover:to-[#7c3aed] shadow-[0_12px_28px_-6px_rgba(124,58,237,0.55),inset_0_1px_0_rgba(255,255,255,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-55 disabled:cursor-not-allowed"
          >
            {submitting ? 'Verifying…' : 'Login to System'}
          </button>
        </form>
      </div>

      {/* Live Open Devices Pill */}
      <LiveDeviceBadge count={liveDevices} />
    </div>
  );
}

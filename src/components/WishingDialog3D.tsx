import { useCallback, useEffect, useState } from 'react';
import { Moon, Sparkles, Sun, Sunrise, Sunset, X } from 'lucide-react';
import { getCurrentWish, TimePeriod } from '../utils/wishes';
import { LiveDeviceBadge } from './LiveDeviceBadge';

interface WishingDialog3DProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string | null;
  liveDevices: number;
}

interface FloatingItem {
  id: number;
  kind: 'balloon' | 'lantern';
  leftPct: number;
  durationSec: number;
  delaySec: number;
  color: string;
  scale: number;
}

const BALLOON_COLORS = [
  'from-rose-400 to-rose-600',
  'from-sky-400 to-blue-600',
  'from-violet-400 to-purple-600',
  'from-amber-300 to-orange-500',
  'from-emerald-400 to-teal-600',
];

function createFloatingBatch(count: number, startId: number): FloatingItem[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: startId + idx,
    kind: idx % 3 === 0 ? 'lantern' : 'balloon',
    leftPct: 4 + ((idx * 13 + Math.random() * 14) % 90),
    durationSec: 9 + Math.random() * 7,
    delaySec: Math.random() * 3.5,
    color: BALLOON_COLORS[idx % BALLOON_COLORS.length],
    scale: 0.8 + Math.random() * 0.4,
  }));
}

const PERIOD_THEME: Record<
  TimePeriod,
  {
    cardBg: string;
    border: string;
    accentText: string;
    buttonBg: string;
    icon: typeof Sun;
  }
> = {
  morning: {
    cardBg: 'from-[#1a2e25] via-[#17332b] to-[#0f241d]',
    border: 'border-amber-400/55',
    accentText: 'text-amber-300',
    buttonBg: 'from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400',
    icon: Sunrise,
  },
  afternoon: {
    cardBg: 'from-[#0f2b3c] via-[#123846] to-[#0d2730]',
    border: 'border-sky-400/50',
    accentText: 'text-sky-300',
    buttonBg: 'from-teal-500 to-sky-500 hover:from-teal-400 hover:to-sky-400',
    icon: Sun,
  },
  evening: {
    cardBg: 'from-[#2a1f3d] via-[#2c2246] to-[#1a1834]',
    border: 'border-amber-400/55',
    accentText: 'text-amber-300',
    buttonBg: 'from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400',
    icon: Sunset,
  },
  night: {
    cardBg: 'from-[#0f1733] via-[#142042] to-[#0a1228]',
    border: 'border-indigo-400/45',
    accentText: 'text-indigo-200',
    buttonBg: 'from-indigo-500 to-teal-500 hover:from-indigo-400 hover:to-teal-400',
    icon: Moon,
  },
};

export function WishingDialog3D({
  isOpen,
  onClose,
  userName,
  liveDevices,
}: WishingDialog3DProps) {
  const [now] = useState(() => new Date());
  const wish = getCurrentWish(now);
  const [floatingItems, setFloatingItems] = useState<FloatingItem[]>(() =>
    createFloatingBatch(14, 1)
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleFloatMore = useCallback(() => {
    setFloatingItems((prev) => {
      const nextId = (prev[prev.length - 1]?.id || 0) + 1;
      const burst = createFloatingBatch(10, nextId).map((item) => ({
        ...item,
        delaySec: Math.random() * 0.8,
      }));
      return [...prev.slice(-24), ...burst];
    });
  }, []);

  if (!isOpen) return null;

  const periodTheme = PERIOD_THEME[wish.period];
  const PeriodIcon = wish.isOccasion ? Sparkles : periodTheme.icon;

  // Fairy lights colors along top edge of occasion dialog
  const fairyLights = [
    'bg-amber-400 shadow-amber-400/80',
    'bg-rose-400 shadow-rose-400/80',
    'bg-emerald-400 shadow-emerald-400/80',
    'bg-violet-400 shadow-violet-400/80',
    'bg-sky-400 shadow-sky-400/80',
    'bg-amber-300 shadow-amber-300/80',
    'bg-pink-400 shadow-pink-400/80',
    'bg-teal-400 shadow-teal-400/80',
    'bg-violet-400 shadow-violet-400/80',
    'bg-amber-400 shadow-amber-400/80',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 pb-16 sm:p-6 bg-[#060c1a]/82 backdrop-blur-md overflow-hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishing-dialog-title"
    >
      {/* Floating Balloons & Sky Lanterns Layer (always on occasion days) */}
      {wish.isOccasion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {floatingItems.map((item) =>
            item.kind === 'balloon' ? (
              <div
                key={item.id}
                className="animate-float-up absolute bottom-[-15vh]"
                style={{
                  left: `${item.leftPct}%`,
                  animationDuration: `${item.durationSec}s`,
                  animationDelay: `${item.delaySec}s`,
                  transform: `scale(${item.scale})`,
                }}
              >
                <div
                  className={`w-9 h-11 rounded-full bg-gradient-to-br ${item.color} shadow-[inset_-4px_-6px_12px_rgba(0,0,0,0.28),inset_4px_4px_10px_rgba(255,255,255,0.45),0_10px_24px_rgba(0,0,0,0.35)] relative`}
                >
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-1.5 bg-white/40 rounded-b-sm" />
                  <div className="absolute top-full left-1/2 w-px h-12 bg-white/30" />
                </div>
              </div>
            ) : (
              <div
                key={item.id}
                className="animate-float-up absolute bottom-[-15vh]"
                style={{
                  left: `${item.leftPct}%`,
                  animationDuration: `${item.durationSec + 2}s`,
                  animationDelay: `${item.delaySec}s`,
                  transform: `scale(${item.scale})`,
                }}
              >
                <div className="w-7 h-10 rounded-t-xl rounded-b-md bg-gradient-to-b from-amber-300 via-orange-400 to-amber-600 shadow-[0_0_24px_rgba(251,191,36,0.75)] opacity-90" />
              </div>
            )
          )}
        </div>
      )}

      {/* 3D Dialog Card (Full fit without scroll on Mobile & Desktop) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-dialog-3d relative z-10 w-full max-w-[330px] sm:max-w-[400px] overflow-hidden rounded-2xl border ${
          wish.isOccasion
            ? 'bg-gradient-to-b from-[#251a58] via-[#1d1448] to-[#160f37] border-amber-400/60 shadow-[0_24px_54px_-12px_rgba(0,0,0,0.8),0_0_36px_-10px_rgba(245,158,11,0.3)]'
            : `bg-gradient-to-b ${periodTheme.cardBg} ${periodTheme.border} shadow-[0_24px_54px_-12px_rgba(0,0,0,0.8),0_0_34px_-10px_rgba(20,184,166,0.26)]`
        } text-white`}
      >
        {/* Top Fairy Lights String on Occasion Days */}
        {wish.isOccasion && (
          <div
            className="flex items-start justify-around px-5 pt-0 pb-0.5 border-t border-white/10"
            aria-hidden="true"
          >
            {fairyLights.map((cls, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-px h-1.5 bg-white/30" />
                <div className={`w-1.5 h-2 rounded-full ${cls} shadow-[0_0_8px_currentColor]`} />
              </div>
            ))}
          </div>
        )}

        {/* Close X Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wishing dialog"
          className="absolute top-2.5 right-2.5 z-20 h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/85 hover:text-white transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Content Body */}
        <div className="p-3.5 sm:p-5 flex flex-col items-center text-center space-y-2 sm:space-y-2.5">
          {/* Date Pill */}
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/10 border border-amber-300/35 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <span>{wish.formattedDate}</span>
          </div>

          {/* Atmospheric Framed Image (Compact) */}
          <div className="w-full h-20 sm:h-24 rounded-xl overflow-hidden border border-white/20 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.55)] bg-black/25">
            {!imgFailed ? (
              <img
                src={wish.imageSrc}
                alt={wish.greeting}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-500/20 to-indigo-900/60">
                <PeriodIcon className="h-7 w-7 text-amber-300" />
              </div>
            )}
          </div>

          {/* Greeting + Hindi Subtitle */}
          <div className="space-y-0.5">
            <h2
              id="wishing-dialog-title"
              className={`font-display text-sm sm:text-base font-extrabold tracking-tight leading-snug ${
                wish.isOccasion ? 'text-amber-300' : periodTheme.accentText
              }`}
              style={{ textWrap: 'balance' }}
            >
              {wish.greeting}
              {userName ? `, ${userName}` : ''}
            </h2>
            <p className="text-[11px] sm:text-xs font-semibold text-amber-200/95">
              {wish.hindiSubtitle}
            </p>
          </div>

          {/* Inner Glass Message + Shayari Panel */}
          <div className="w-full rounded-xl bg-white/[0.07] border border-white/15 px-3 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5 shadow-inner">
            <p className="text-[10.5px] sm:text-[11.5px] font-medium text-white/95 leading-snug">
              {wish.wishText}
            </p>
            <div className="border-t border-dashed border-amber-300/35" />
            <p className="text-[10.5px] sm:text-[11.5px] italic font-medium text-amber-200 leading-snug">
              &ldquo;{wish.shayari}&rdquo;
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={onClose}
              className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r ${
                wish.isOccasion
                  ? 'from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-[0_8px_18px_-5px_rgba(249,115,22,0.65)]'
                  : `${periodTheme.buttonBg} shadow-[0_8px_18px_-5px_rgba(20,184,166,0.55)]`
              } hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap`}
            >
              Enter Workspace
            </button>

            {wish.isOccasion && (
              <button
                type="button"
                onClick={handleFloatMore}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/20 transition-all whitespace-nowrap"
              >
                <Sparkles className="h-3 w-3 text-amber-300" />
                <span>Float More Balloons</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom-left Live Open Devices */}
      <LiveDeviceBadge count={liveDevices} />
    </div>
  );
}

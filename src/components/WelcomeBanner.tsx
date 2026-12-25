import { useEffect, useState } from 'react';
import { Sparkles, Sun, Moon, Sunset, Sunrise } from 'lucide-react';
import { getCurrentWish, TimePeriod } from '../utils/wishes';

interface WelcomeBannerProps {
  userName?: string | null;
}

const PERIOD_ICON: Record<TimePeriod, typeof Sun> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
  night: Moon,
};

export function WelcomeBanner({ userName }: WelcomeBannerProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const wish = getCurrentWish(now);
  const PeriodIcon = wish.occasionTitle ? Sparkles : PERIOD_ICON[wish.period];

  return (
    <section
      aria-label="Daily Greeting and Shayari"
      className="rounded-xl overflow-hidden bg-gradient-to-r from-[#0d2720] via-[#133a30] to-[#0c231d] border border-emerald-700/55 shadow-[0_3px_0_#071713,0_8px_16px_-8px_rgba(13,36,30,0.45)] text-white"
    >
      <div className="px-2.5 sm:px-3 py-1 flex items-center gap-2">
        {/* Animated Compact Greeting Pill */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="animate-sparkle-bob h-5 w-5 rounded-md bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-xs shrink-0">
            <PeriodIcon className="h-3 w-3" />
          </div>
          <span className="font-display text-[11px] font-extrabold text-amber-300 whitespace-nowrap">
            {wish.greeting}
            {userName ? `, ${userName}` : ''}
          </span>
        </div>

        <span className="text-emerald-500/70 text-[10px] shrink-0" aria-hidden="true">
          |
        </span>

        {/* Ultra-Small Animated Scrolling Wish + Shayari Strip */}
        <div className="marquee-container flex-1 min-w-0 overflow-hidden">
          <div className="animate-shayari-scroll items-center gap-6 text-[10.5px] leading-none py-0.5">
            <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <span className="text-emerald-100/90 font-medium">{wish.wishText}</span>
              <span className="text-amber-400" aria-hidden="true">
                ✦
              </span>
              <span className="italic font-semibold text-amber-200">
                &ldquo;{wish.shayari}&rdquo;
              </span>
            </div>
            <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0" aria-hidden="true">
              <span className="text-emerald-100/90 font-medium">{wish.wishText}</span>
              <span className="text-amber-400">✦</span>
              <span className="italic font-semibold text-amber-200">
                &ldquo;{wish.shayari}&rdquo;
              </span>
            </div>
          </div>
        </div>

        {/* Compact Date */}
        <span className="hidden md:inline-block text-[10px] font-semibold text-emerald-200/75 whitespace-nowrap shrink-0">
          {wish.formattedDate}
        </span>
      </div>
    </section>
  );
}

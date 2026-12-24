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
    <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#0d2720] via-[#12362c] to-[#0c231d] border border-emerald-800/60 shadow-[0_10px_24px_-8px_rgba(13,36,30,0.34)] text-white">
      <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-lg bg-amber-400/15 border border-amber-300/30 flex items-center justify-center shrink-0">
              <PeriodIcon className="h-3.5 w-3.5 text-amber-300" />
            </div>
            <h2 className="font-display text-sm sm:text-base font-bold text-amber-300 truncate">
              {wish.greeting}
              {userName ? `, ${userName}` : ''}
            </h2>
          </div>
          <span className="text-[11px] font-medium text-emerald-200/75 whitespace-nowrap">
            {wish.formattedDate}
          </span>
        </div>

        <p className="text-xs text-emerald-50/90 leading-snug">
          {wish.wishText}
        </p>

        <p className="text-[11.5px] italic text-amber-200/95 leading-snug">
          &ldquo;{wish.shayari}&rdquo;
        </p>
      </div>
    </section>
  );
}

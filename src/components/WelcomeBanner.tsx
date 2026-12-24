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
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const wish = getCurrentWish(now);
  const PeriodIcon = wish.occasionTitle ? Sparkles : PERIOD_ICON[wish.period];

  return (
    <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#0d2720] via-[#12362c] to-[#0c231d] border border-emerald-800/60 shadow-[0_12px_30px_-8px_rgba(13,36,30,0.38)] text-white">
      <div className="p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center gap-4 sm:gap-5">
        {/* Framed Atmospheric Image */}
        <div className="w-full md:w-44 h-36 md:h-28 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-[#091c17] relative">
          {!imgFailed ? (
            <img
              src={wish.imageSrc}
              alt={wish.occasionTitle || wish.greeting}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-800/60 to-emerald-950">
              <PeriodIcon className="h-8 w-8 text-amber-300" />
            </div>
          )}
        </div>

        {/* Greeting, Wish & Shayari */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <PeriodIcon className="h-4 w-4 text-amber-400 shrink-0" />
              <h2 className="font-display text-base sm:text-lg font-bold text-amber-300 truncate">
                {wish.greeting}
                {userName ? `, ${userName}` : ''}
              </h2>
            </div>
            <span className="text-xs font-medium text-emerald-200/75 whitespace-nowrap">
              {wish.formattedDate}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
            {wish.wishText}
          </p>

          <p className="text-xs sm:text-[13px] italic text-amber-200/95 pt-0.5 leading-relaxed">
            &ldquo;{wish.shayari}&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}

import { useMemo } from 'react';
import { Radio } from 'lucide-react';
import { Employee } from '../types/employee';

interface LiveStateTickerProps {
  employees: Employee[];
  activeState: string;
  onSelectState: (state: string) => void;
}

interface StateMetric {
  state: string;
  scm: number;
  zcm: number;
}

export function LiveStateTicker({
  employees,
  activeState,
  onSelectState,
}: LiveStateTickerProps) {
  const stateItems = useMemo<StateMetric[]>(() => {
    if (!employees.length) return [];
    const map = new Map<string, { scm: number; zcm: number }>();

    for (const emp of employees) {
      const state = emp.state?.trim();
      if (!state) continue;
      const entry = map.get(state) || { scm: 0, zcm: 0 };
      const roleUpper = (emp.role || '').toUpperCase();
      if (roleUpper.includes('SCM')) entry.scm += 1;
      if (roleUpper.includes('ZCM')) entry.zcm += 1;
      map.set(state, entry);
    }

    return Array.from(map.entries())
      .map(([state, counts]) => ({
        state,
        scm: counts.scm,
        zcm: counts.zcm,
      }))
      .filter((item) => item.scm > 0 || item.zcm > 0)
      .sort((a, b) => b.scm + b.zcm - (a.scm + a.zcm) || a.state.localeCompare(b.state));
  }, [employees]);

  if (!stateItems.length) return null;

  // Duplicate list once for seamless continuous marquee loop
  const loopItems = [...stateItems, ...stateItems];

  return (
    <section
      aria-label="Live State-wise SCM and ZCM Stream"
      className="rounded-2xl overflow-hidden bg-[#0c231d] border border-emerald-800/60 shadow-[0_8px_22px_-8px_rgba(13,36,30,0.45)] flex items-stretch"
    >
      {/* Left Fixed Label matching attached dashboard stream */}
      <div className="shrink-0 px-3.5 sm:px-4 py-2.5 bg-[#12352c] border-r border-emerald-700/50 flex items-center gap-2 z-10">
        <Radio className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
        <span className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-50 whitespace-nowrap">
          State SCM &amp; ZCM Live
        </span>
      </div>

      {/* Continuous Running Marquee */}
      <div className="marquee-container flex-1 min-w-0 overflow-x-auto sm:overflow-hidden flex items-center py-2 px-3">
        <div className="animate-marquee-stream items-center gap-3">
          {loopItems.map((item, idx) => {
            const isSelected = activeState === item.state;
            return (
              <button
                key={`${item.state}-${idx}`}
                type="button"
                onClick={() => onSelectState(isSelected ? '' : item.state)}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-teal-600/80 border-amber-300/70 text-white'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] border-emerald-700/45 text-emerald-50'
                }`}
              >
                <span className="font-semibold text-white">{item.state}</span>
                <span className="text-emerald-300/60" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[11px] tabular-nums text-amber-300 font-semibold">
                  SCM: {item.scm}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-emerald-300 font-semibold">
                  ZCM: {item.zcm}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

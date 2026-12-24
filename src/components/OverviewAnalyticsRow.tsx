import { Briefcase, Compass, MapPin } from 'lucide-react';
import { Employee } from '../types/employee';
import { Tilt3DCard } from './Tilt3DCard';

interface OverviewAnalyticsRowProps {
  employees: Employee[];
  activeRole: string;
  activeState: string;
  activeZone: string;
  onFilterRole: (role: string) => void;
  onFilterState: (state: string) => void;
  onFilterZone: (zone: string) => void;
}

function getTopCounts(items: string[], limit = 5) {
  const counts: Record<string, number> = {};
  for (const item of items) {
    if (!item) continue;
    counts[item] = (counts[item] || 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

export function OverviewAnalyticsRow({
  employees,
  activeRole,
  activeState,
  activeZone,
  onFilterRole,
  onFilterState,
  onFilterZone,
}: OverviewAnalyticsRowProps) {
  if (!employees.length) return null;

  const total = employees.length;
  const roleStats = getTopCounts(
    employees.map((e) => e.role),
    5
  );
  const stateStats = getTopCounts(
    employees.map((e) => e.state),
    5
  );
  const zoneStats = getTopCounts(
    employees.map((e) => e.zone),
    5
  );

  const maxState = stateStats[0]?.[1] || 1;
  const maxZone = zoneStats[0]?.[1] || 1;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Role Mix */}
      <Tilt3DCard intensity={6} className="card-3d rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Role Distribution
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-emerald-200/60 tabular-nums">
            {total} Total
          </span>
        </div>

        <div className="space-y-3">
          {roleStats.map(([role, count]) => {
            const pct = Math.round((count / total) * 100);
            const selected = activeRole === role;
            return (
              <button
                key={role}
                onClick={() => onFilterRole(selected ? '' : role)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span
                    className={`font-semibold truncate ${
                      selected
                        ? 'text-teal-700 dark:text-teal-300'
                        : 'text-slate-700 dark:text-emerald-100 group-hover:text-teal-700 dark:group-hover:text-teal-300'
                    }`}
                  >
                    {role}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-emerald-200/70 tabular-nums">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0c1a16] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected
                        ? 'bg-amber-500'
                        : 'bg-teal-600 dark:bg-teal-500 group-hover:bg-teal-500'
                    }`}
                    style={{ width: `${Math.max(pct, 4)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Tilt3DCard>

      {/* Top States */}
      <Tilt3DCard intensity={6} className="card-3d rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Top Operational States
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-emerald-200/60">Click to filter</span>
        </div>

        <div className="space-y-3">
          {stateStats.map(([state, count]) => {
            const pct = Math.round((count / maxState) * 100);
            const selected = activeState === state;
            return (
              <button
                key={state}
                onClick={() => onFilterState(selected ? '' : state)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span
                    className={`font-semibold truncate ${
                      selected
                        ? 'text-teal-700 dark:text-teal-300'
                        : 'text-slate-700 dark:text-emerald-100 group-hover:text-teal-700 dark:group-hover:text-teal-300'
                    }`}
                  >
                    {state}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-emerald-200/70 tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0c1a16] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected
                        ? 'bg-amber-500'
                        : 'bg-emerald-600 dark:bg-emerald-500 group-hover:bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Tilt3DCard>

      {/* Top Zones */}
      <Tilt3DCard intensity={6} className="card-3d rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Leading Zones
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-emerald-200/60">Click to filter</span>
        </div>

        <div className="space-y-3">
          {zoneStats.map(([zone, count]) => {
            const pct = Math.round((count / maxZone) * 100);
            const selected = activeZone === zone;
            return (
              <button
                key={zone}
                onClick={() => onFilterZone(selected ? '' : zone)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span
                    className={`font-semibold truncate ${
                      selected
                        ? 'text-teal-700 dark:text-teal-300'
                        : 'text-slate-700 dark:text-emerald-100 group-hover:text-teal-700 dark:group-hover:text-teal-300'
                    }`}
                  >
                    {zone}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-emerald-200/70 tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0c1a16] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected
                        ? 'bg-teal-600'
                        : 'bg-amber-500 dark:bg-amber-400 group-hover:bg-amber-400'
                    }`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Tilt3DCard>
    </section>
  );
}

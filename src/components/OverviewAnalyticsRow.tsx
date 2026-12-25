import { BarChart3, Briefcase, Compass, MapPin } from 'lucide-react';
import { Employee } from '../types/employee';
import { Tilt3DCard } from './Tilt3DCard';
import { DataGraphMode } from './AllDataGraphDialog';

interface OverviewAnalyticsRowProps {
  employees: Employee[];
  activeRole: string;
  activeState: string;
  activeZone: string;
  onFilterRole: (role: string) => void;
  onFilterState: (state: string) => void;
  onFilterZone: (zone: string) => void;
  onOpenGraph: (mode: DataGraphMode) => void;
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

const ROLE_BAR_GRADIENTS = [
  'bg-gradient-to-r from-teal-500 to-cyan-400',
  'bg-gradient-to-r from-emerald-500 to-teal-400',
  'bg-gradient-to-r from-amber-500 to-orange-400',
  'bg-gradient-to-r from-sky-500 to-indigo-400',
  'bg-gradient-to-r from-violet-500 to-fuchsia-400',
];

const STATE_BAR_GRADIENTS = [
  'bg-gradient-to-r from-emerald-500 to-lime-400',
  'bg-gradient-to-r from-teal-500 to-emerald-400',
  'bg-gradient-to-r from-sky-500 to-cyan-400',
  'bg-gradient-to-r from-violet-500 to-indigo-400',
  'bg-gradient-to-r from-amber-500 to-yellow-400',
];

const ZONE_BAR_GRADIENTS = [
  'bg-gradient-to-r from-amber-500 to-orange-400',
  'bg-gradient-to-r from-rose-500 to-pink-400',
  'bg-gradient-to-r from-violet-500 to-purple-400',
  'bg-gradient-to-r from-sky-500 to-blue-400',
  'bg-gradient-to-r from-emerald-500 to-teal-400',
];

export function OverviewAnalyticsRow({
  employees,
  activeRole,
  activeState,
  activeZone,
  onFilterRole,
  onFilterState,
  onFilterZone,
  onOpenGraph,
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
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 sm:gap-3">
      {/* Role Mix */}
      <Tilt3DCard
        intensity={8}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between group border-t-4 border-t-teal-500"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="icon-3d h-6 w-6 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-600 text-white flex items-center justify-center shrink-0">
              <Briefcase className="h-3.5 w-3.5" />
            </span>
            <h2 className="font-display text-xs font-extrabold text-slate-900 dark:text-white">
              Role Distribution
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-teal-500/15 text-[10px] font-bold text-teal-700 dark:text-teal-300 tabular-nums">
            {total} Total
          </span>
        </div>

        <div className="space-y-1.5">
          {roleStats.map(([role, count], idx) => {
            const pct = Math.round((count / total) * 100);
            const selected = activeRole === role;
            return (
              <button
                key={role}
                onClick={() => onFilterRole(selected ? '' : role)}
                className="w-full text-left group/bar cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-0.5">
                  <span
                    className={`font-bold truncate transition-colors ${
                      selected
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-slate-700 dark:text-emerald-100 group-hover/bar:text-teal-700 dark:group-hover/bar:text-teal-300'
                    }`}
                  >
                    {role}
                  </span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-emerald-200/80 tabular-nums">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-[#0c1a16] overflow-hidden shadow-inner">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected
                        ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                        : ROLE_BAR_GRADIENTS[idx % ROLE_BAR_GRADIENTS.length]
                    }`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Tilt3DCard>

      {/* Top States */}
      <Tilt3DCard
        intensity={8}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between group border-t-4 border-t-emerald-500"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="icon-3d h-6 w-6 rounded-lg bg-gradient-to-br from-emerald-400 to-green-600 text-white flex items-center justify-center shrink-0">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            <h2 className="font-display text-xs font-extrabold text-slate-900 dark:text-white truncate">
              Top Operational States
            </h2>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenGraph('states');
            }}
            className="btn-3d btn-3d-emerald inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <BarChart3 className="h-3 w-3" />
            <span>View Graph</span>
          </button>
        </div>

        <div className="space-y-1.5">
          {stateStats.map(([state, count], idx) => {
            const pct = Math.round((count / maxState) * 100);
            const selected = activeState === state;
            return (
              <button
                key={state}
                onClick={() => onFilterState(selected ? '' : state)}
                className="w-full text-left group/bar cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-0.5">
                  <span
                    className={`font-bold truncate transition-colors ${
                      selected
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-slate-700 dark:text-emerald-100 group-hover/bar:text-emerald-700 dark:group-hover/bar:text-emerald-300'
                    }`}
                  >
                    {state}
                  </span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-emerald-200/80 tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-[#0c1a16] overflow-hidden shadow-inner">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected
                        ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                        : STATE_BAR_GRADIENTS[idx % STATE_BAR_GRADIENTS.length]
                    }`}
                    style={{ width: `${Math.max(pct, 8)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </Tilt3DCard>

      {/* Top Zones */}
      <Tilt3DCard
        intensity={8}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between group border-t-4 border-t-amber-500"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="icon-3d h-6 w-6 rounded-lg bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white flex items-center justify-center shrink-0">
              <Compass className="h-3.5 w-3.5" />
            </span>
            <h2 className="font-display text-xs font-extrabold text-slate-900 dark:text-white truncate">
              Leading Zones
            </h2>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenGraph('zones');
            }}
            className="btn-3d btn-3d-amber inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <BarChart3 className="h-3 w-3" />
            <span>View Graph</span>
          </button>
        </div>

        <div className="space-y-1.5">
          {zoneStats.map(([zone, count], idx) => {
            const pct = Math.round((count / maxZone) * 100);
            const selected = activeZone === zone;
            return (
              <button
                key={zone}
                onClick={() => onFilterZone(selected ? '' : zone)}
                className="w-full text-left group/bar cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-0.5">
                  <span
                    className={`font-bold truncate transition-colors ${
                      selected
                        ? 'text-teal-700 dark:text-teal-300'
                        : 'text-slate-700 dark:text-emerald-100 group-hover/bar:text-amber-600 dark:group-hover/bar:text-amber-300'
                    }`}
                  >
                    {zone}
                  </span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-emerald-200/80 tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-[#0c1a16] overflow-hidden shadow-inner">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selected
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-500'
                        : ZONE_BAR_GRADIENTS[idx % ZONE_BAR_GRADIENTS.length]
                    }`}
                    style={{ width: `${Math.max(pct, 8)}%` }}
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

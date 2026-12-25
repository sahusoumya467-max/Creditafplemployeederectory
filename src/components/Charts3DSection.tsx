import { useMemo, useState } from 'react';
import { BarChart3, Layers } from 'lucide-react';
import { Employee } from '../types/employee';
import { Tilt3DCard } from './Tilt3DCard';

interface Charts3DSectionProps {
  employees: Employee[];
  activeRole: string;
  activeState: string;
  onFilterRole: (role: string) => void;
  onFilterState: (state: string) => void;
}

const ROLE_BAR_THEMES = [
  {
    front: 'from-teal-500 to-teal-700',
    top: 'bg-teal-300',
    side: 'bg-teal-900',
    glow: 'shadow-[0_10px_22px_-6px_rgba(13,148,136,0.5)]',
  },
  {
    front: 'from-emerald-400 to-emerald-600',
    top: 'bg-emerald-200',
    side: 'bg-emerald-800',
    glow: 'shadow-[0_10px_22px_-6px_rgba(16,185,129,0.45)]',
  },
  {
    front: 'from-amber-400 to-orange-600',
    top: 'bg-amber-200',
    side: 'bg-orange-800',
    glow: 'shadow-[0_10px_22px_-6px_rgba(245,158,11,0.45)]',
  },
  {
    front: 'from-sky-400 to-blue-600',
    top: 'bg-sky-200',
    side: 'bg-blue-900',
    glow: 'shadow-[0_10px_22px_-6px_rgba(14,165,233,0.45)]',
  },
  {
    front: 'from-violet-400 to-purple-600',
    top: 'bg-violet-200',
    side: 'bg-purple-900',
    glow: 'shadow-[0_10px_22px_-6px_rgba(139,92,246,0.45)]',
  },
];

export function Charts3DSection({
  employees,
  activeRole,
  activeState,
  onFilterRole,
  onFilterState,
}: Charts3DSectionProps) {
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const { roleBars, maxRoleCount, stateBars, maxStateTotal } = useMemo(() => {
    const roleCounts: Record<string, number> = {};
    const stateMap = new Map<
      string,
      { scm: number; zcm: number; acm: number; other: number; total: number; zones: Set<string> }
    >();

    for (const emp of employees) {
      if (emp.role) {
        roleCounts[emp.role] = (roleCounts[emp.role] || 0) + 1;
      }
      const st = emp.state || 'Unassigned';
      const entry = stateMap.get(st) || {
        scm: 0,
        zcm: 0,
        acm: 0,
        other: 0,
        total: 0,
        zones: new Set<string>(),
      };
      const r = (emp.role || '').toUpperCase();
      if (r.includes('SCM')) entry.scm += 1;
      else if (r.includes('ZCM')) entry.zcm += 1;
      else if (r.includes('ACM')) entry.acm += 1;
      else entry.other += 1;
      entry.total += 1;
      if (emp.zone) entry.zones.add(emp.zone);
      stateMap.set(st, entry);
    }

    const sortedRoles = Object.entries(roleCounts)
      .map(([role, count]) => ({ role, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const sortedStates = Array.from(stateMap.entries())
      .map(([state, d]) => ({
        state,
        scm: d.scm,
        zcm: d.zcm,
        acm: d.acm,
        other: d.other,
        total: d.total,
        zoneCount: d.zones.size,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    return {
      roleBars: sortedRoles,
      maxRoleCount: sortedRoles[0]?.count || 1,
      stateBars: sortedStates,
      maxStateTotal: sortedStates[0]?.total || 1,
    };
  }, [employees]);

  if (!employees.length) return null;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3">
      {/* 3D Isometric Role Column Graph */}
      <Tilt3DCard intensity={4} className="card-3d rounded-2xl p-3 flex flex-col justify-between border-t-4 border-t-teal-500">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="icon-3d h-6 w-6 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-700 text-white flex items-center justify-center">
              <BarChart3 className="h-3.5 w-3.5" />
            </div>
            <div>
              <h2 className="font-display text-xs font-extrabold text-slate-900 dark:text-white">
                3D Role Headcount Graph
              </h2>
              <p className="text-[9.5px] text-slate-500 dark:text-emerald-200/60">
                Click any 3D bar to filter directory
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
            {hoveredRole
              ? `${hoveredRole}: ${roleBars.find((r) => r.role === hoveredRole)?.count ?? 0}`
              : `${employees.length} Staff`}
          </span>
        </div>

        {/* 3D Stage */}
        <div className="relative pt-2.5 pb-1 px-2 rounded-xl bg-slate-50/80 dark:bg-[#0b1915] border border-slate-200/70 dark:border-emerald-900/50">
          {/* Subtle Floor Grid */}
          <div
            aria-hidden="true"
            className="absolute inset-x-3 bottom-6 h-px bg-slate-300/70 dark:bg-emerald-800/60"
          />

          <div className="relative z-10 grid grid-cols-5 gap-2 sm:gap-3 items-end h-28 sm:h-30 pt-2">
            {roleBars.map((item, idx) => {
              const theme = ROLE_BAR_THEMES[idx % ROLE_BAR_THEMES.length];
              const heightPct = Math.max(18, Math.round((item.count / maxRoleCount) * 100));
              const isSelected = activeRole === item.role;
              const pctShare = Math.round((item.count / employees.length) * 100);

              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => onFilterRole(isSelected ? '' : item.role)}
                  onMouseEnter={() => setHoveredRole(item.role)}
                  onMouseLeave={() => setHoveredRole(null)}
                  className="group flex flex-col items-center justify-end h-full focus:outline-none"
                >
                  <span className="font-mono text-[10px] font-bold text-slate-700 dark:text-emerald-100 tabular-nums mb-1.5">
                    {item.count}
                    <span className="hidden sm:inline text-slate-400 dark:text-emerald-300/60 font-normal">
                      {' '}
                      ({pctShare}%)
                    </span>
                  </span>

                  {/* 3D Extruded Column */}
                  <div
                    className={`relative w-7 sm:w-9 transition-transform duration-200 group-hover:-translate-y-1 ${
                      isSelected ? '-translate-y-1 ring-2 ring-amber-400/70 rounded-xs' : ''
                    }`}
                    style={{ height: `${heightPct * 0.72}%` }}
                  >
                    {/* Top 3D Isometric Cap */}
                    <div
                      className={`absolute -top-1.5 left-1 right-[-4px] h-1.5 ${theme.top} skew-x-[-45deg] opacity-95`}
                    />
                    {/* Right 3D Isometric Depth Face */}
                    <div
                      className={`absolute top-[-3px] -right-1.5 bottom-1 w-1.5 ${theme.side} skew-y-[-45deg] opacity-90`}
                    />
                    {/* Front Gradient Face */}
                    <div
                      className={`w-full h-full bg-gradient-to-b ${theme.front} ${theme.glow} rounded-b-xs border-t border-white/30`}
                    />
                  </div>

                  <span
                    className={`mt-2 text-[10px] font-bold truncate max-w-full ${
                      isSelected
                        ? 'text-teal-700 dark:text-amber-300'
                        : 'text-slate-600 dark:text-emerald-200/80 group-hover:text-teal-700 dark:group-hover:text-teal-300'
                    }`}
                    title={item.role}
                  >
                    {item.role}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Tilt3DCard>

      {/* 3D Stacked State Workforce Comparison Graph */}
      <Tilt3DCard intensity={4} className="card-3d rounded-2xl p-3 flex flex-col justify-between border-t-4 border-t-amber-500">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="icon-3d h-6 w-6 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center">
              <Layers className="h-3.5 w-3.5" />
            </div>
            <div>
              <h2 className="font-display text-xs font-extrabold text-slate-900 dark:text-white">
                3D Top States Composition (SCM · ZCM · ACM)
              </h2>
              <p className="text-[9.5px] text-slate-500 dark:text-emerald-200/60">
                Click any state bar to filter directory
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[9.5px] font-semibold shrink-0">
            <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300">
              <span className="h-2 w-2 rounded-xs bg-teal-500" />
              SCM
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-xs bg-emerald-500" />
              ZCM
            </span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <span className="h-2 w-2 rounded-xs bg-amber-500" />
              ACM
            </span>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl bg-slate-50/80 dark:bg-[#0b1915] border border-slate-200/70 dark:border-emerald-900/50 p-2">
          {stateBars.map((st) => {
            const isSelected = activeState === st.state;
            const totalPct = Math.max(10, Math.round((st.total / maxStateTotal) * 100));
            const scmPct = st.total ? (st.scm / st.total) * 100 : 0;
            const zcmPct = st.total ? (st.zcm / st.total) * 100 : 0;
            const acmPct = st.total ? (st.acm / st.total) * 100 : 0;

            return (
              <button
                key={st.state}
                type="button"
                onClick={() => onFilterState(isSelected ? '' : st.state)}
                onMouseEnter={() => setHoveredState(st.state)}
                onMouseLeave={() => setHoveredState(null)}
                className={`w-full text-left group rounded-lg px-1.5 py-1 transition-colors ${
                  isSelected
                    ? 'bg-teal-50/90 dark:bg-teal-950/50'
                    : 'hover:bg-white/70 dark:hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between text-[10.5px] mb-1">
                  <span
                    className={`font-bold truncate ${
                      isSelected
                        ? 'text-teal-700 dark:text-amber-300'
                        : 'text-slate-800 dark:text-emerald-100'
                    }`}
                  >
                    {st.state}
                    <span className="ml-1.5 font-normal text-slate-400 dark:text-emerald-300/60">
                      ({st.zoneCount} zones)
                    </span>
                  </span>
                  <span className="font-mono font-bold text-slate-700 dark:text-emerald-100 tabular-nums">
                    {hoveredState === st.state
                      ? `SCM ${st.scm} · ZCM ${st.zcm} · ACM ${st.acm}`
                      : `${st.total} Staff`}
                  </span>
                </div>

                {/* 3D Layered Segmented Bar */}
                <div className="h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-[#0f241e] p-[1px] shadow-inner overflow-hidden">
                  <div
                    className="h-full rounded-full flex overflow-hidden shadow-[0_2px_0_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-300"
                    style={{ width: `${totalPct}%` }}
                  >
                    {scmPct > 0 && (
                      <div
                        className="h-full bg-gradient-to-b from-teal-400 to-teal-700"
                        style={{ width: `${scmPct}%` }}
                      />
                    )}
                    {zcmPct > 0 && (
                      <div
                        className="h-full bg-gradient-to-b from-emerald-400 to-emerald-600"
                        style={{ width: `${zcmPct}%` }}
                      />
                    )}
                    {acmPct > 0 && (
                      <div
                        className="h-full bg-gradient-to-b from-amber-300 to-orange-500"
                        style={{ width: `${acmPct}%` }}
                      />
                    )}
                    {100 - scmPct - zcmPct - acmPct > 0 && (
                      <div
                        className="h-full bg-gradient-to-b from-sky-400 to-blue-600"
                        style={{ width: `${Math.max(0, 100 - scmPct - zcmPct - acmPct)}%` }}
                      />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </Tilt3DCard>
    </section>
  );
}

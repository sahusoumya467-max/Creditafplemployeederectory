import { ArrowRight, Compass, GitBranch, RefreshCw } from 'lucide-react';
import { Employee } from '../types/employee';
import { getAvatarGradient, getInitials } from '../services/sheetService';
import { Tilt3DCard } from './Tilt3DCard';

interface HierarchyAnalyticsProps {
  employees: Employee[];
  onFilterByManager: (manager: string) => void;
  onFilterByZone: (zone: string) => void;
  onSelectEmployee: (emp: Employee) => void;
}

export function HierarchyAnalytics({
  employees,
  onFilterByManager,
  onFilterByZone,
  onSelectEmployee,
}: HierarchyAnalyticsProps) {
  // Group by Reporting Manager
  const managerMap = new Map<
    string,
    { name: string; id: string; email: string; count: number; zones: Set<string>; states: Set<string> }
  >();

  for (const e of employees) {
    if (!e.reportingName) continue;
    const existing = managerMap.get(e.reportingName) || {
      name: e.reportingName,
      id: e.reportingId,
      email: e.reportingEmail,
      count: 0,
      zones: new Set<string>(),
      states: new Set<string>(),
    };
    existing.count += 1;
    if (e.zone) existing.zones.add(e.zone);
    if (e.state) existing.states.add(e.state);
    managerMap.set(e.reportingName, existing);
  }

  const managers = Array.from(managerMap.values()).sort((a, b) => b.count - a.count);

  // Group by Zone
  const zoneMap = new Map<string, { zone: string; count: number; states: Set<string> }>();
  for (const e of employees) {
    if (!e.zone) continue;
    const item = zoneMap.get(e.zone) || { zone: e.zone, count: 0, states: new Set<string>() };
    item.count += 1;
    if (e.state) item.states.add(e.state);
    zoneMap.set(e.zone, item);
  }
  const zones = Array.from(zoneMap.values()).sort((a, b) => b.count - a.count);

  // Zone transitions / allotments
  const zoneUpdates = employees.filter((e) => e.newZone || e.newDate);

  return (
    <div className="space-y-6">
      {/* Reporting Managers Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Reporting Managers ({managers.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-emerald-200/60">
            Select a manager to inspect direct reports
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {managers.map((m, idx) => {
            const topStripe = [
              'border-t-teal-500',
              'border-t-emerald-500',
              'border-t-sky-500',
              'border-t-amber-500',
              'border-t-violet-500',
            ][idx % 5];
            return (
              <Tilt3DCard
                key={m.name}
                intensity={7}
                onClick={() => onFilterByManager(m.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onFilterByManager(m.name);
                  }
                }}
                className={`card-3d border-t-4 ${topStripe} text-left rounded-2xl p-4 cursor-pointer flex items-center justify-between gap-4 group`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="icon-3d h-11 w-11 rounded-xl flex items-center justify-center font-display font-bold text-xs text-white shrink-0"
                    style={{ background: getAvatarGradient(m.name) }}
                  >
                    {getInitials(m.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                      {m.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-emerald-200/65 mt-0.5 truncate tabular-nums">
                      {m.count} direct report{m.count === 1 ? '' : 's'} · {m.zones.size} zone
                      {m.zones.size === 1 ? '' : 's'}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-teal-600 dark:text-teal-300 group-hover:translate-x-1 transition-transform shrink-0" />
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {/* Zones Coverage */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Zone Coverage ({zones.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {zones.map((z, idx) => {
            const topStripe = [
              'border-t-amber-500',
              'border-t-sky-500',
              'border-t-emerald-500',
              'border-t-violet-500',
              'border-t-rose-500',
            ][idx % 5];
            return (
              <Tilt3DCard
                key={z.zone}
                intensity={7}
                onClick={() => onFilterByZone(z.zone)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onFilterByZone(z.zone);
                  }
                }}
                className={`card-3d border-t-4 ${topStripe} text-left rounded-2xl p-4 cursor-pointer flex items-center justify-between gap-3 group`}
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-300">
                    {z.zone}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-emerald-200/65 mt-0.5 truncate">
                    {Array.from(z.states).join(', ') || 'No state'}
                  </div>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-gradient-to-br from-teal-500/15 to-emerald-500/20 border border-teal-500/25 font-mono text-base font-extrabold text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
                  {z.count}
                </div>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {/* Zone Allotment Transitions */}
      {zoneUpdates.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Zone Allotment Updates ({zoneUpdates.length})
            </h2>
          </div>

          <div className="kpi-3d rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-[#0c1a16] border-b border-slate-200 dark:border-emerald-900/60">
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      Employee
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      Existing Zone
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      Existing Date
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      New Zone
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      New Allotment Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/40">
                  {zoneUpdates.map((emp, idx) => (
                    <tr
                      key={`${emp.empId || emp.name}-${idx}`}
                      onClick={() => onSelectEmployee(emp)}
                      className="cursor-pointer hover:bg-teal-50/50 dark:hover:bg-teal-950/35 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {emp.name}{' '}
                        <span className="font-mono text-xs text-slate-500 dark:text-emerald-200/60">
                          ({emp.empId})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-emerald-200/75 whitespace-nowrap">
                        {emp.existingZone || '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600 dark:text-emerald-200/75 tabular-nums whitespace-nowrap">
                        {emp.existingDate || '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                        {emp.newZone || '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-700 dark:text-emerald-100 tabular-nums whitespace-nowrap">
                        {emp.newDate || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

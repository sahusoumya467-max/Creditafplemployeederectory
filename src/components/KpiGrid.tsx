import { Briefcase, Compass, Map, Users } from 'lucide-react';
import { Tilt3DCard } from './Tilt3DCard';

interface KpiGridProps {
  totalEmployees: number;
  filteredCount: number;
  roleCount: number;
  roleSummary: string;
  stateCount: number;
  zoneCount: number;
  loading: boolean;
}

export function KpiGrid({
  totalEmployees,
  filteredCount,
  roleCount,
  roleSummary,
  stateCount,
  zoneCount,
  loading,
}: KpiGridProps) {
  const isFiltered = filteredCount !== totalEmployees;

  const cards = [
    {
      label: 'Total Employees',
      value: loading ? '—' : totalEmployees.toLocaleString(),
      sub: loading
        ? 'Fetching records…'
        : isFiltered
        ? `${filteredCount.toLocaleString()} matching active filters`
        : 'Showing all active records',
      icon: Users,
      iconBg: 'bg-gradient-to-br from-teal-500 to-teal-700 text-white',
    },
    {
      label: 'Job Roles',
      value: loading ? '—' : roleCount.toLocaleString(),
      sub: loading ? 'Loading roles…' : roleSummary || 'No roles found',
      icon: Briefcase,
      iconBg: 'bg-gradient-to-br from-amber-400 to-orange-600 text-white',
    },
    {
      label: 'States Covered',
      value: loading ? '—' : stateCount.toLocaleString(),
      sub: 'Operational state coverage',
      icon: Map,
      iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white',
    },
    {
      label: 'Active Zones',
      value: loading ? '—' : zoneCount.toLocaleString(),
      sub: 'Regional credit territories',
      icon: Compass,
      iconBg: 'bg-gradient-to-br from-sky-500 to-blue-700 text-white',
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Tilt3DCard
            key={card.label}
            intensity={8}
            className="card-3d rounded-2xl p-5 flex items-start justify-between gap-4"
          >
            <div className="min-w-0 relative z-10">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-emerald-200/60">
                {card.label}
              </div>
              <div className="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1.5 tabular-nums">
                {card.value}
              </div>
              <div
                className="text-xs text-slate-500 dark:text-emerald-200/65 mt-1.5 truncate"
                title={card.sub}
              >
                {card.sub}
              </div>
            </div>
            <div
              className={`icon-3d relative z-10 h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </Tilt3DCard>
        );
      })}
    </section>
  );
}

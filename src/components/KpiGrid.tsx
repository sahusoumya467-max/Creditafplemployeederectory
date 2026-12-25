import {
  Briefcase,
  Compass,
  LayoutGrid,
  Map,
  MousePointerClick,
  Table2,
  Users,
} from 'lucide-react';
import { Tilt3DCard } from './Tilt3DCard';

interface KpiGridProps {
  totalEmployees: number;
  filteredCount: number;
  roleCount: number;
  roleSummary: string;
  stateCount: number;
  zoneCount: number;
  loading: boolean;
  onOpenDirectory: (mode: 'table' | 'cards') => void;
  onOpenStateSummary: () => void;
  onOpenZones: () => void;
}

export function KpiGrid({
  totalEmployees,
  filteredCount,
  roleCount,
  roleSummary,
  stateCount,
  zoneCount,
  loading,
  onOpenDirectory,
  onOpenStateSummary,
  onOpenZones,
}: KpiGridProps) {
  const isFiltered = filteredCount !== totalEmployees;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
      {/* Card 1: Total Employees -> Teal/Cyan Accent + 3D Table & 3D Cards Buttons */}
      <Tilt3DCard
        intensity={9}
        onClick={() => onOpenDirectory('table')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDirectory('table');
          }
        }}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between gap-2 cursor-pointer group border-t-4 border-t-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 relative z-10">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Total Employees
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-gradient-to-r from-teal-500 to-cyan-500 text-[9px] font-bold text-white shadow-xs">
                <MousePointerClick className="h-2.5 w-2.5" />
                <span>Open</span>
              </span>
            </div>
            <div className="font-display text-xl sm:text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-teal-700 via-emerald-700 to-cyan-700 dark:from-teal-300 dark:via-emerald-200 dark:to-cyan-300 bg-clip-text text-transparent mt-0.5 tabular-nums">
              {loading ? '—' : totalEmployees.toLocaleString()}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-emerald-200/70 truncate">
              {loading
                ? 'Fetching records…'
                : isFiltered
                ? `${filteredCount.toLocaleString()} matching active filters`
                : 'Full-screen directory & search'}
            </div>
          </div>
          <div className="icon-3d relative z-10 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-teal-400 via-teal-500 to-cyan-600 text-white">
            <Users className="h-4 w-4" />
          </div>
        </div>

        <div
          className="relative z-10 flex items-center gap-2 pt-1.5 border-t border-teal-200/50 dark:border-emerald-900/60"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenDirectory('table')}
            className="btn-3d btn-3d-teal flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-xl text-[10.5px] font-bold cursor-pointer whitespace-nowrap"
          >
            <Table2 className="h-3 w-3" />
            <span>Table</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDirectory('cards')}
            className="btn-3d btn-3d-amber flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-xl text-[10.5px] font-bold cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="h-3 w-3" />
            <span>3D Cards</span>
          </button>
        </div>
      </Tilt3DCard>

      {/* Card 2: Job Roles -> Amber/Rose Accent */}
      <Tilt3DCard
        intensity={9}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between gap-2 group border-t-4 border-t-amber-500"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 relative z-10">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Job Roles
            </div>
            <div className="font-display text-xl sm:text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 dark:from-amber-300 dark:via-orange-300 dark:to-rose-300 bg-clip-text text-transparent mt-0.5 tabular-nums">
              {loading ? '—' : roleCount.toLocaleString()}
            </div>
            <div
              className="text-[10.5px] text-slate-500 dark:text-emerald-200/70 truncate"
              title={loading ? 'Loading roles…' : roleSummary || 'No roles found'}
            >
              {loading ? 'Loading roles…' : roleSummary || 'No roles found'}
            </div>
          </div>
          <div className="icon-3d relative z-10 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white">
            <Briefcase className="h-4 w-4" />
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-1.5 pt-1.5 border-t border-amber-200/50 dark:border-emerald-900/60">
          <span className="flex-1 text-center py-0.5 rounded-lg bg-teal-500/15 dark:bg-teal-500/20 text-teal-800 dark:text-teal-200 text-[10px] font-extrabold tracking-wide">
            SCM
          </span>
          <span className="flex-1 text-center py-0.5 rounded-lg bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 text-[10px] font-extrabold tracking-wide">
            ZCM
          </span>
          <span className="flex-1 text-center py-0.5 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 text-[10px] font-extrabold tracking-wide">
            ACM
          </span>
        </div>
      </Tilt3DCard>

      {/* Card 3: States Covered -> Emerald Accent + Full-Screen State Summary Button */}
      <Tilt3DCard
        intensity={9}
        onClick={onOpenStateSummary}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenStateSummary();
          }
        }}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between gap-2 cursor-pointer group border-t-4 border-t-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 relative z-10">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                States Covered
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-500 to-teal-500 text-[9px] font-bold text-white shadow-xs">
                <MousePointerClick className="h-2.5 w-2.5" />
                <span>Summary</span>
              </span>
            </div>
            <div className="font-display text-xl sm:text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-emerald-700 via-teal-600 to-lime-600 dark:from-emerald-300 dark:via-teal-200 dark:to-lime-300 bg-clip-text text-transparent mt-0.5 tabular-nums">
              {loading ? '—' : stateCount.toLocaleString()}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-emerald-200/70 truncate">
              State-Wise Headcount &amp; Zone Summary
            </div>
          </div>
          <div className="icon-3d relative z-10 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-700 text-white">
            <Map className="h-4 w-4" />
          </div>
        </div>

        <div className="relative z-10 pt-1.5 border-t border-emerald-200/50 dark:border-emerald-900/60">
          <span className="btn-3d btn-3d-emerald w-full inline-flex items-center justify-center gap-1.5 px-2 py-1 rounded-xl text-[10.5px] font-bold">
            <MousePointerClick className="h-3 w-3" />
            <span>Open State Summary Table</span>
          </span>
        </div>
      </Tilt3DCard>

      {/* Card 4: Active Zones -> Sky/Violet Accent (Opens Full-Screen Zones & Reporting Page) */}
      <Tilt3DCard
        intensity={9}
        onClick={onOpenZones}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenZones();
          }
        }}
        className="card-3d rounded-2xl p-3 flex flex-col justify-between gap-2 cursor-pointer group border-t-4 border-t-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 relative z-10">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                Active Zones
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-gradient-to-r from-sky-500 to-indigo-500 text-[9px] font-bold text-white shadow-xs">
                <MousePointerClick className="h-2.5 w-2.5" />
                <span>Full View</span>
              </span>
            </div>
            <div className="font-display text-xl sm:text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-300 dark:via-blue-300 dark:to-indigo-300 bg-clip-text text-transparent mt-0.5 tabular-nums">
              {loading ? '—' : zoneCount.toLocaleString()}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-emerald-200/70 truncate">
              Regional credit territories
            </div>
          </div>
          <div className="icon-3d relative z-10 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-white">
            <Compass className="h-4 w-4" />
          </div>
        </div>

        <div className="relative z-10 pt-1.5 border-t border-sky-200/50 dark:border-emerald-900/60">
          <span className="btn-3d btn-3d-sky w-full inline-flex items-center justify-center gap-1.5 px-2 py-1 rounded-xl text-[10.5px] font-bold">
            <Compass className="h-3 w-3" />
            <span>Zones &amp; Reporting View</span>
          </span>
        </div>
      </Tilt3DCard>
    </section>
  );
}

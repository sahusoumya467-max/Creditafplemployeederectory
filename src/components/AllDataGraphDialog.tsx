import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Compass, MapPin, Search, Users, X } from 'lucide-react';
import { Employee } from '../types/employee';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export type DataGraphMode = 'states' | 'zones';

interface AllDataGraphDialogProps {
  mode: DataGraphMode | null;
  employees: Employee[];
  onModeChange: (mode: DataGraphMode) => void;
  onClose: () => void;
  onSelectState: (state: string) => void;
  onSelectZone: (zone: string) => void;
}

interface GraphItem {
  label: string;
  subLabel: string;
  scm: number;
  zcm: number;
  acm: number;
  other: number;
  total: number;
}

const COLUMN_THEMES = [
  {
    front: 'from-teal-400 to-teal-700',
    top: 'bg-teal-200',
    side: 'bg-teal-900',
    bar: 'from-teal-500 to-cyan-400',
  },
  {
    front: 'from-emerald-400 to-emerald-700',
    top: 'bg-emerald-200',
    side: 'bg-emerald-900',
    bar: 'from-emerald-500 to-lime-400',
  },
  {
    front: 'from-amber-400 to-orange-600',
    top: 'bg-amber-200',
    side: 'bg-orange-900',
    bar: 'from-amber-500 to-orange-400',
  },
  {
    front: 'from-sky-400 to-blue-700',
    top: 'bg-sky-200',
    side: 'bg-blue-950',
    bar: 'from-sky-500 to-indigo-400',
  },
  {
    front: 'from-violet-400 to-purple-700',
    top: 'bg-violet-200',
    side: 'bg-purple-950',
    bar: 'from-violet-500 to-fuchsia-400',
  },
  {
    front: 'from-rose-400 to-pink-700',
    top: 'bg-rose-200',
    side: 'bg-rose-950',
    bar: 'from-rose-500 to-pink-400',
  },
];

export function AllDataGraphDialog({
  mode,
  employees,
  onModeChange,
  onClose,
  onSelectState,
  onSelectZone,
}: AllDataGraphDialogProps) {
  const [search, setSearch] = useState('');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  useBodyScrollLock(Boolean(mode));

  useEffect(() => {
    if (!mode) {
      setSearch('');
      setHoveredLabel(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, onClose]);

  const { items, maxTotal, totalStaff } = useMemo(() => {
    if (!mode) {
      return { items: [] as GraphItem[], maxTotal: 1, totalStaff: 0 };
    }

    const map = new Map<
      string,
      { subs: Set<string>; scm: number; zcm: number; acm: number; other: number; total: number }
    >();

    for (const emp of employees) {
      const key =
        mode === 'states' ? emp.state || 'Unassigned' : emp.zone || 'Unassigned Zone';
      const sub = mode === 'states' ? emp.zone : emp.state;
      const entry = map.get(key) || {
        subs: new Set<string>(),
        scm: 0,
        zcm: 0,
        acm: 0,
        other: 0,
        total: 0,
      };
      if (sub) entry.subs.add(sub);
      const r = (emp.role || '').toUpperCase();
      if (r.includes('SCM')) entry.scm += 1;
      else if (r.includes('ZCM')) entry.zcm += 1;
      else if (r.includes('ACM')) entry.acm += 1;
      else entry.other += 1;
      entry.total += 1;
      map.set(key, entry);
    }

    const sorted: GraphItem[] = Array.from(map.entries())
      .map(([label, d]) => ({
        label,
        subLabel:
          mode === 'states'
            ? `${d.subs.size} zone${d.subs.size === 1 ? '' : 's'}`
            : Array.from(d.subs).join(', ') || 'No state',
        scm: d.scm,
        zcm: d.zcm,
        acm: d.acm,
        other: d.other,
        total: d.total,
      }))
      .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));

    return {
      items: sorted,
      maxTotal: sorted[0]?.total || 1,
      totalStaff: employees.length,
    };
  }, [employees, mode]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.subLabel.toLowerCase().includes(q)
    );
  }, [items, search]);

  if (!mode) return null;

  const isStates = mode === 'states';
  const top3DBars = filteredItems.slice(0, 10);
  const topMax = top3DBars[0]?.total || 1;

  return (
    <div
      className="fixed inset-0 z-[55] h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#eef3f1] dark:bg-[#07110e] text-slate-900 dark:text-emerald-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-data-graph-title"
    >
      {/* Full-Screen Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0a231d] via-[#0e2d25] to-[#12372d] text-white border-b border-emerald-800/70 px-4 sm:px-6 py-3 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`icon-3d h-10 w-10 rounded-xl text-white flex items-center justify-center shrink-0 ${
                isStates
                  ? 'bg-gradient-to-br from-emerald-400 to-teal-600'
                  : 'bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="all-data-graph-title"
                className="font-display text-base sm:text-xl font-extrabold text-white tracking-tight truncate"
              >
                {isStates
                  ? `All Operational States Data Graph (${items.length})`
                  : `All Leading Zones Data Graph (${items.length})`}
              </h2>
              <p className="text-[11px] text-emerald-200/75 truncate">
                {totalStaff.toLocaleString()} employees · Click any bar to filter &amp; open directory
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Switch between All States and All Zones graphs */}
            <div className="inline-flex rounded-xl p-1 gap-1 bg-black/25 border border-white/10">
              <button
                type="button"
                onClick={() => onModeChange('states')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  isStates
                    ? 'btn-3d btn-3d-emerald'
                    : 'text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>All States</span>
              </button>
              <button
                type="button"
                onClick={() => onModeChange('zones')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  !isStates
                    ? 'btn-3d btn-3d-amber'
                    : 'text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>All Zones</span>
              </button>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-emerald-300/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isStates ? 'Search state…' : 'Search zone or state…'}
                className="w-40 sm:w-52 pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white/10 border border-white/15 text-white placeholder:text-emerald-200/50 focus:outline-none focus:border-teal-400 focus:bg-white/15 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close data graph"
              className="btn-3d btn-3d-rose inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5">
        <div className="max-w-[1440px] mx-auto space-y-4">
          {filteredItems.length === 0 ? (
            <div className="kpi-3d rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-emerald-200/70">
              No {isStates ? 'states' : 'zones'} matched &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <>
              {/* 3D Isometric Top-10 Vertical Column Graph */}
              <section className="card-3d rounded-2xl p-4 border-t-4 border-t-teal-500">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="icon-3d h-7 w-7 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-600 text-white flex items-center justify-center">
                      <BarChart3 className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h3 className="font-display text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                        3D Column Graph — Top {top3DBars.length}{' '}
                        {isStates ? 'Operational States' : 'Leading Zones'}
                      </h3>
                      <p className="text-[10.5px] text-slate-500 dark:text-emerald-200/65">
                        Hover a column for SCM/ZCM/ACM count · Click to inspect employees
                      </p>
                    </div>
                  </div>
                  <div className="text-xs font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums">
                    {hoveredLabel
                      ? (() => {
                          const found = top3DBars.find((b) => b.label === hoveredLabel);
                          return found
                            ? `${found.label}: ${found.total} (SCM ${found.scm} · ZCM ${found.zcm} · ACM ${found.acm})`
                            : '';
                        })()
                      : `${filteredItems.length} ${isStates ? 'States' : 'Zones'} Graphed`}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <div className="min-w-[640px] relative pt-5 pb-2 px-3 rounded-xl bg-slate-50/90 dark:bg-[#0b1915] border border-slate-200/70 dark:border-emerald-900/50">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-4 bottom-8 h-px bg-slate-300/70 dark:bg-emerald-800/60"
                    />
                    <div
                      className="relative z-10 grid gap-3 items-end h-44 pt-3"
                      style={{
                        gridTemplateColumns: `repeat(${top3DBars.length}, minmax(0, 1fr))`,
                      }}
                    >
                      {top3DBars.map((item, idx) => {
                        const theme = COLUMN_THEMES[idx % COLUMN_THEMES.length];
                        const heightPct = Math.max(18, Math.round((item.total / topMax) * 100));
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              onClose();
                              if (isStates) onSelectState(item.label);
                              else onSelectZone(item.label);
                            }}
                            onMouseEnter={() => setHoveredLabel(item.label)}
                            onMouseLeave={() => setHoveredLabel(null)}
                            className="group flex flex-col items-center justify-end h-full cursor-pointer focus:outline-none"
                          >
                            <span className="font-mono text-[10.5px] font-extrabold text-slate-800 dark:text-emerald-100 tabular-nums mb-1.5">
                              {item.total}
                            </span>

                            <div
                              className="relative w-8 sm:w-10 transition-transform duration-200 group-hover:-translate-y-1.5"
                              style={{ height: `${heightPct * 0.72}%` }}
                            >
                              <div
                                className={`absolute -top-1.5 left-1 right-[-4px] h-1.5 ${theme.top} skew-x-[-45deg] opacity-95`}
                              />
                              <div
                                className={`absolute top-[-3px] -right-1.5 bottom-1 w-1.5 ${theme.side} skew-y-[-45deg] opacity-90`}
                              />
                              <div
                                className={`w-full h-full bg-gradient-to-b ${theme.front} rounded-b-xs border-t border-white/35 shadow-md`}
                              />
                            </div>

                            <span
                              className="mt-2 text-[10px] font-bold text-slate-700 dark:text-emerald-200/85 group-hover:text-teal-700 dark:group-hover:text-teal-300 truncate max-w-full"
                              title={item.label}
                            >
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* Complete Ranked All-Items Stacked Composition Graph */}
              <section className="card-3d rounded-2xl p-4 border-t-4 border-t-amber-500">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="icon-3d h-7 w-7 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-white flex items-center justify-center">
                      <Users className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="font-display text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                      Complete {isStates ? 'State-Wise' : 'Zone-Wise'} Headcount Graph (
                      {filteredItems.length})
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 text-[10.5px] font-bold">
                    <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300">
                      <span className="h-2.5 w-2.5 rounded-xs bg-teal-500" />
                      SCM
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                      <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                      ZCM
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                      <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                      ACM
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {filteredItems.map((item, idx) => {
                    const widthPct = Math.max(8, Math.round((item.total / maxTotal) * 100));
                    const scmPct = item.total ? (item.scm / item.total) * 100 : 0;
                    const zcmPct = item.total ? (item.zcm / item.total) * 100 : 0;
                    const acmPct = item.total ? (item.acm / item.total) * 100 : 0;
                    const sharePct = totalStaff ? Math.round((item.total / totalStaff) * 100) : 0;

                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          onClose();
                          if (isStates) onSelectState(item.label);
                          else onSelectZone(item.label);
                        }}
                        className="text-left rounded-xl p-2.5 bg-slate-50/90 dark:bg-[#0d1f1a] border border-slate-200/80 dark:border-emerald-900/60 hover:border-teal-500 hover:bg-white dark:hover:bg-[#122923] transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-emerald-950 font-mono text-[10px] font-bold text-slate-600 dark:text-emerald-300">
                              #{idx + 1}
                            </span>
                            <span className="font-display font-extrabold text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-300">
                              {item.label}
                            </span>
                            <span className="text-[10.5px] text-slate-500 dark:text-emerald-200/60 truncate">
                              · {item.subLabel}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-extrabold text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
                            {item.total} ({sharePct}%)
                          </span>
                        </div>

                        <div className="h-3 w-full rounded-full bg-slate-200/80 dark:bg-[#07110e] p-[1px] shadow-inner overflow-hidden">
                          <div
                            className="h-full rounded-full flex overflow-hidden shadow-[0_2px_0_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-300"
                            style={{ width: `${widthPct}%` }}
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

                        <div className="flex items-center gap-3 mt-1.5 text-[10px] font-mono tabular-nums text-slate-600 dark:text-emerald-200/75">
                          <span>SCM: {item.scm}</span>
                          <span>ZCM: {item.zcm}</span>
                          <span>ACM: {item.acm}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

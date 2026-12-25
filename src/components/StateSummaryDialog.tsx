import { useEffect, useMemo, useState } from 'react';
import { Copy, MapPin, Search, Users, X } from 'lucide-react';
import { Employee } from '../types/employee';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface StateSummaryDialogProps {
  isOpen: boolean;
  employees: Employee[];
  activeState: string;
  onClose: () => void;
  onSelectStateDirectory: (state: string) => void;
  onCopySummary: (text: string) => void;
}

interface StateRow {
  state: string;
  zoneCount: number;
  scmCount: number;
  zcmCount: number;
  acmCount: number;
  totalCount: number;
}

export function StateSummaryDialog({
  isOpen,
  employees,
  activeState,
  onClose,
  onSelectStateDirectory,
  onCopySummary,
}: StateSummaryDialogProps) {
  const [search, setSearch] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const { rows, totalZonesCount, totals } = useMemo(() => {
    const stateMap = new Map<
      string,
      {
        zones: Set<string>;
        scmCount: number;
        zcmCount: number;
        acmCount: number;
        totalCount: number;
      }
    >();

    const allZones = new Set<string>();

    for (const emp of employees) {
      const stateName = emp.state || 'Unassigned';
      const entry = stateMap.get(stateName) || {
        zones: new Set<string>(),
        scmCount: 0,
        zcmCount: 0,
        acmCount: 0,
        totalCount: 0,
      };

      if (emp.zone) {
        entry.zones.add(emp.zone);
        allZones.add(emp.zone);
      }

      const roleUpper = (emp.role || '').toUpperCase();
      if (roleUpper.includes('SCM')) entry.scmCount += 1;
      if (roleUpper.includes('ZCM')) entry.zcmCount += 1;
      if (roleUpper.includes('ACM')) entry.acmCount += 1;
      entry.totalCount += 1;

      stateMap.set(stateName, entry);
    }

    const computedRows: StateRow[] = Array.from(stateMap.entries())
      .map(([state, data]) => ({
        state,
        zoneCount: data.zones.size,
        scmCount: data.scmCount,
        zcmCount: data.zcmCount,
        acmCount: data.acmCount,
        totalCount: data.totalCount,
      }))
      .sort((a, b) => b.totalCount - a.totalCount || a.state.localeCompare(b.state));

    const computedTotals = computedRows.reduce(
      (acc, r) => ({
        scm: acc.scm + r.scmCount,
        zcm: acc.zcm + r.zcmCount,
        acm: acc.acm + r.acmCount,
        total: acc.total + r.totalCount,
      }),
      { scm: 0, zcm: 0, acm: 0, total: 0 }
    );

    return {
      rows: computedRows,
      totalZonesCount: allZones.size,
      totals: computedTotals,
    };
  }, [employees]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.state.toLowerCase().includes(q));
  }, [rows, search]);

  if (!isOpen) return null;

  const handleCopyTable = () => {
    const header = ['State Name', 'Zones', 'SCM', 'ZCM', 'ACM', 'Total Employees'].join('\t');
    const lines = filteredRows.map((r) =>
      [r.state, r.zoneCount, r.scmCount, r.zcmCount, r.acmCount, r.totalCount].join('\t')
    );
    const footer = [
      `Total (${rows.length} States)`,
      totalZonesCount,
      totals.scm,
      totals.zcm,
      totals.acm,
      totals.total,
    ].join('\t');
    onCopySummary([header, ...lines, footer].join('\n'));
  };

  return (
    <div
      className="fixed inset-0 z-[55] h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#eef3f1] dark:bg-[#07110e] text-slate-900 dark:text-emerald-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="state-summary-dialog-title"
    >
      {/* Full-Screen Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0a231d] via-[#0e2d25] to-[#12372d] text-white border-b border-emerald-800/70 px-4 sm:px-6 py-3.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center shadow-[0_4px_0_#0f524c] shrink-0">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="state-summary-dialog-title"
                className="font-display text-base sm:text-xl font-extrabold text-white tracking-tight truncate"
              >
                State-Wise Headcount &amp; Zone Summary
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] tabular-nums">
                <span className="px-2 py-0.5 rounded bg-white/10 text-emerald-100 font-semibold">
                  {rows.length} States
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 font-semibold">
                  Zones: {totalZonesCount}
                </span>
                <span className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 font-semibold">
                  SCM: {totals.scm}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-semibold">
                  ZCM: {totals.zcm}
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-semibold">
                  ACM: {totals.acm}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/15 text-white font-bold">
                  Total: {totals.total}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-emerald-300/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter state name…"
                className="w-40 sm:w-52 pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white/10 border border-white/15 text-white placeholder:text-emerald-200/50 focus:outline-none focus:border-teal-400 focus:bg-white/15 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={handleCopyTable}
              className="btn-3d btn-3d-sky inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Table</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close state headcount summary"
              className="btn-3d btn-3d-rose inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Page Scrollable Table Body */}
      <div className="flex-1 min-h-0 p-3 sm:p-5 flex flex-col">
        <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 kpi-3d rounded-2xl overflow-hidden flex flex-col">
          <div className="flex-1 min-h-0 overflow-auto overscroll-contain">
            <table className="w-full min-w-[720px] border-collapse text-xs sm:text-[13px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-slate-100 dark:bg-[#0c1a16] border-b border-slate-200 dark:border-emerald-900/60">
                  <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    State Name
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    No. of Zones
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    No. of SCM
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    No. of ZCM
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    No. of ACM
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    Total Employees
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                    Directory
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/40">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-slate-500 dark:text-emerald-200/70"
                    >
                      No states matched &ldquo;{search}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => {
                    const isSelected = activeState === row.state;
                    return (
                      <tr
                        key={row.state}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-teal-50/90 dark:bg-teal-950/50'
                            : 'hover:bg-teal-50/45 dark:hover:bg-teal-950/30'
                        }`}
                      >
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          <span className={isSelected ? 'text-teal-700 dark:text-teal-300' : ''}>
                            {row.state}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
                          {row.zoneCount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
                          {row.scmCount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {row.zcmCount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                          {row.acmCount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {row.totalCount}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectStateDirectory(row.state)}
                            className="btn-3d btn-3d-teal inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            <Users className="h-3 w-3" />
                            <span>Open</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="sticky bottom-0 z-10">
                <tr className="bg-slate-100 dark:bg-[#0c1a16] border-t-2 border-slate-200 dark:border-emerald-900/70 font-bold text-slate-900 dark:text-white">
                  <td className="px-4 py-3 text-xs uppercase tracking-wider text-slate-700 dark:text-emerald-200">
                    Total ({rows.length} States)
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {totalZonesCount}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{totals.scm}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{totals.zcm}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{totals.acm}</td>
                  <td className="px-4 py-3 text-right font-mono font-extrabold tabular-nums">
                    {totals.total}
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

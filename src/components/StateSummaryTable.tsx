import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, MapPin, Users } from 'lucide-react';
import { Employee } from '../types/employee';
import { StateEmployeesDialog } from './StateEmployeesDialog';

interface StateSummaryTableProps {
  employees: Employee[];
  activeState: string;
  onSelectState: (state: string) => void;
  onCopySummary: (text: string) => void;
  onCopy: (value: string, label: string) => void;
}

interface StateRow {
  state: string;
  zoneCount: number;
  scmCount: number;
  zcmCount: number;
  acmCount: number;
  totalCount: number;
}

export function StateSummaryTable({
  employees,
  activeState,
  onSelectState,
  onCopySummary,
  onCopy,
}: StateSummaryTableProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dialogState, setDialogState] = useState<string | null>(null);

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

  if (!employees.length) return null;

  const handleCopyTable = () => {
    const header = ['State Name', 'Zones', 'SCM', 'ZCM', 'ACM', 'Total Employees'].join('\t');
    const lines = rows.map((r) =>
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
    <>
      <div className="space-y-4">
        <section className="kpi-3d rounded-2xl overflow-hidden">
          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  State-Wise Headcount &amp; Zone Summary
                </h2>
                <p className="text-xs text-slate-500 dark:text-emerald-200/65 tabular-nums truncate">
                  {rows.length} states · {totalZonesCount} zones · SCM: {totals.scm} · ZCM:{' '}
                  {totals.zcm} · ACM: {totals.acm}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isOpen && (
                <button
                  type="button"
                  onClick={handleCopyTable}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-[#18312a] transition-all whitespace-nowrap"
                >
                  <Copy className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                  <span>Copy Table</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white shadow-xs transition-all whitespace-nowrap"
              >
                <span>{isOpen ? 'Hide State Summary' : 'Show State Summary'}</span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {isOpen && (
            <div className="overflow-x-auto border-t border-slate-100 dark:border-emerald-900/50">
              <table className="w-full min-w-[680px] border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-[#0c1a16] border-b border-slate-200 dark:border-emerald-900/60">
                    <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      State Name
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      No. of Zones
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      No. of SCM
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      No. of ZCM
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      No. of ACM
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                      Total Employees
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/40">
                  {rows.map((row) => {
                    const isSelected = activeState === row.state;
                    return (
                      <tr
                        key={row.state}
                        onClick={() => onSelectState(isSelected ? '' : row.state)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-teal-50/90 dark:bg-teal-950/50'
                            : 'hover:bg-teal-50/45 dark:hover:bg-teal-950/30'
                        }`}
                      >
                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          <span className={isSelected ? 'text-teal-700 dark:text-teal-300' : ''}>
                            {row.state}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
                          {row.zoneCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
                          {row.scmCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {row.zcmCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                          {row.acmCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {row.totalCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50/90 dark:bg-[#0c1a16] border-t border-slate-200 dark:border-emerald-900/60 font-bold text-slate-900 dark:text-white">
                    <td className="px-5 py-3 text-xs uppercase tracking-wider text-slate-600 dark:text-emerald-200/80">
                      Total ({rows.length} States)
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {totalZonesCount}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {totals.scm}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {totals.zcm}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {totals.acm}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      {totals.total}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>

        {/* State Name Buttons Strip (Click any state to open Full Screen Employee Directory) */}
        <section className="kpi-3d rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <h3 className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                State-Wise Employee Directory
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-emerald-200/65">
              Click any state to view Employee Name, ID, Email &amp; Mobile Numbers
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {rows.map((row) => (
              <button
                key={row.state}
                type="button"
                onClick={() => setDialogState(row.state)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200/90 dark:border-emerald-800/70 bg-white dark:bg-[#11241e] hover:bg-teal-700 hover:text-white hover:border-teal-700 dark:hover:bg-teal-600 dark:hover:border-teal-500 text-slate-800 dark:text-emerald-50 shadow-[0_2px_0_#d5e2de] dark:shadow-[0_2px_0_#050d0b] hover:-translate-y-0.5 active:translate-y-0 transition-all group whitespace-nowrap"
              >
                <MapPin className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 group-hover:text-white shrink-0" />
                <span>{row.state}</span>
                <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-emerald-950/80 text-teal-700 dark:text-teal-300 group-hover:bg-white/20 group-hover:text-white tabular-nums">
                  {row.totalCount}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Full Screen State-Wise Employee Directory Dialog */}
      <StateEmployeesDialog
        stateName={dialogState}
        employees={employees}
        onClose={() => setDialogState(null)}
        onCopy={onCopy}
      />
    </>
  );
}

import { useMemo } from 'react';
import { MapPin, MousePointerClick, Users } from 'lucide-react';
import { Employee } from '../types/employee';
import { StateEmployeesDialog } from './StateEmployeesDialog';

interface StateSummaryTableProps {
  employees: Employee[];
  dialogState: string | null;
  onOpenStateDialog: (state: string) => void;
  onCloseStateDialog: () => void;
  onSelectEmployee: (emp: Employee) => void;
  isDetailModalOpen: boolean;
}

const STATE_BTN_VARIANTS = [
  'btn-3d-teal',
  'btn-3d-emerald',
  'btn-3d-sky',
  'btn-3d-amber',
  'btn-3d-violet',
  'btn-3d-rose',
];

export function StateSummaryTable({
  employees,
  dialogState,
  onOpenStateDialog,
  onCloseStateDialog,
  onSelectEmployee,
  isDetailModalOpen,
}: StateSummaryTableProps) {
  const rows = useMemo(() => {
    const stateCounts = new Map<string, number>();
    for (const emp of employees) {
      const stateName = emp.state || 'Unassigned';
      stateCounts.set(stateName, (stateCounts.get(stateName) || 0) + 1);
    }
    return Array.from(stateCounts.entries())
      .map(([state, totalCount]) => ({ state, totalCount }))
      .sort((a, b) => b.totalCount - a.totalCount || a.state.localeCompare(b.state));
  }, [employees]);

  if (!employees.length) return null;

  return (
    <>
      <section className="card-3d rounded-2xl p-3 space-y-2 border-t-4 border-t-teal-500">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="icon-3d h-6 w-6 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-600 text-white flex items-center justify-center shrink-0">
              <Users className="h-3.5 w-3.5" />
            </span>
            <h3 className="font-display text-xs font-extrabold text-slate-900 dark:text-white">
              State-Wise Employee Directory
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gradient-to-r from-teal-500/15 via-emerald-500/15 to-amber-500/15 border border-teal-400/35 text-[10px] font-bold text-teal-800 dark:text-teal-200">
            <MousePointerClick className="h-3 w-3 shrink-0" />
            <span>Click any state for SCM · ZCM · Zone ACM</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {rows.map((row, idx) => {
            const btnTheme = STATE_BTN_VARIANTS[idx % STATE_BTN_VARIANTS.length];
            return (
              <button
                key={row.state}
                type="button"
                onClick={() => onOpenStateDialog(row.state)}
                className={`btn-3d ${btnTheme} inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10.5px] font-bold cursor-pointer whitespace-nowrap`}
              >
                <MapPin className="h-3 w-3 shrink-0 opacity-90" />
                <span>{row.state}</span>
                <span className="font-mono text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md bg-black/20 text-white tabular-nums">
                  {row.totalCount}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <StateEmployeesDialog
        stateName={dialogState}
        employees={employees}
        onClose={onCloseStateDialog}
        onSelectEmployee={onSelectEmployee}
        isDetailModalOpen={isDetailModalOpen}
      />
    </>
  );
}

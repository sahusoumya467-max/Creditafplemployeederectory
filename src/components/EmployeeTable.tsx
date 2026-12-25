import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Star,
} from 'lucide-react';
import { Employee, getEmployeeKey, SortKey } from '../types/employee';
import { getAvatarGradient, getInitials } from '../services/sheetService';

interface EmployeeTableProps {
  employees: Employee[];
  sortKey: SortKey;
  sortAsc: boolean;
  onSort: (key: SortKey) => void;
  onSelectEmployee: (emp: Employee) => void;
  favorites: Set<string>;
  onToggleFavorite: (emp: Employee) => void;
  onCopy: (value: string, label: string) => void;
  compact?: boolean;
}

export function EmployeeTable({
  employees,
  sortKey,
  sortAsc,
  onSort,
  onSelectEmployee,
  favorites,
  onToggleFavorite,
  onCopy,
  compact = false,
}: EmployeeTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(compact ? 50 : 25);

  // Reset to page 1 whenever filtered list shrinks or changes
  useEffect(() => {
    setPage(1);
  }, [employees.length, sortKey, sortAsc]);

  const totalPages = pageSize === 0 ? 1 : Math.max(1, Math.ceil(employees.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const displayed =
    pageSize === 0
      ? employees
      : employees.slice((safePage - 1) * pageSize, safePage * pageSize);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 dark:text-emerald-400/40" />;
    }
    return sortAsc ? (
      <ArrowUp className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
    );
  };

  const thPad = compact ? 'px-2.5 py-2' : 'px-4 py-3.5';
  const tdPad = compact ? 'px-2.5 py-1.5' : 'px-4 py-3';

  const sortableHeader = (label: string, key: SortKey) => (
    <th
      onClick={() => onSort(key)}
      className={`${thPad} text-left ${
        compact ? 'text-[10px]' : 'text-[11px]'
      } font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70 cursor-pointer select-none hover:text-teal-700 dark:hover:text-teal-300 transition-colors whitespace-nowrap`}
    >
      <span className="inline-flex items-center gap-1">
        <span>{label}</span>
        {renderSortIcon(key)}
      </span>
    </th>
  );

  return (
    <section className="kpi-3d rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table
          className={`w-full min-w-[980px] border-collapse ${
            compact ? 'text-[11px]' : 'text-xs sm:text-[13px]'
          }`}
        >
          <thead>
            <tr className="bg-slate-50/95 dark:bg-[#0c1a16] border-b border-slate-200 dark:border-emerald-900/60">
              <th
                className={`w-9 ${compact ? 'px-2 py-2' : 'px-3 py-3.5'} text-center ${
                  compact ? 'text-[10px]' : 'text-[11px]'
                } font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70`}
              >
                <span className="sr-only">Star</span>
              </th>
              {sortableHeader('Emp ID', 'empId')}
              {sortableHeader('Employee Name', 'name')}
              {sortableHeader('Role', 'role')}
              {sortableHeader('State', 'state')}
              {sortableHeader('Zone', 'zone')}
              <th
                className={`${thPad} text-left ${
                  compact ? 'text-[10px]' : 'text-[11px]'
                } font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70 whitespace-nowrap`}
              >
                Home State
              </th>
              <th
                className={`${thPad} text-left ${
                  compact ? 'text-[10px]' : 'text-[11px]'
                } font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70 whitespace-nowrap`}
              >
                CUG Number
              </th>
              <th
                className={`${thPad} text-left ${
                  compact ? 'text-[10px]' : 'text-[11px]'
                } font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70 whitespace-nowrap`}
              >
                Personal
              </th>
              <th
                className={`${thPad} text-left ${
                  compact ? 'text-[10px]' : 'text-[11px]'
                } font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70 whitespace-nowrap`}
              >
                Email ID
              </th>
              {sortableHeader('Reporting Manager', 'reportingName')}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/40">
            {displayed.map((emp, idx) => {
              const isStarred = favorites.has(getEmployeeKey(emp));
              return (
                <tr
                  key={`${emp.empId || emp.name}-${idx}`}
                  onClick={() => onSelectEmployee(emp)}
                  className="cursor-pointer hover:bg-teal-50/50 dark:hover:bg-teal-950/35 transition-colors"
                >
                  <td
                    className={`${compact ? 'px-2 py-1.5' : 'px-3 py-3'} text-center`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(emp);
                    }}
                  >
                    <button
                      type="button"
                      aria-label={isStarred ? 'Unstar employee' : 'Star employee'}
                      className={`p-1 rounded-lg transition-colors ${
                        isStarred
                          ? 'text-amber-500'
                          : 'text-slate-300 dark:text-emerald-800 hover:text-amber-500'
                      }`}
                    >
                      <Star className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} ${isStarred ? 'fill-amber-400' : ''}`} />
                    </button>
                  </td>
                  <td className={`${tdPad} font-mono font-semibold text-slate-700 dark:text-emerald-200 tabular-nums whitespace-nowrap`}>
                    {emp.empId || '—'}
                  </td>
                  <td className={`${tdPad} font-semibold text-slate-900 dark:text-white whitespace-nowrap`}>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`${
                          compact ? 'h-5 w-5 text-[9px]' : 'h-6 w-6 text-[10px]'
                        } rounded-md flex items-center justify-center font-display font-bold text-white shrink-0 shadow-xs`}
                        style={{ background: getAvatarGradient(emp.name || emp.empId) }}
                      >
                        {getInitials(emp.name || emp.empId)}
                      </span>
                      <span>{emp.name || 'Unnamed Employee'}</span>
                    </span>
                  </td>
                  <td className={`${tdPad} font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap`}>
                    {emp.role || '—'}
                  </td>
                  <td className={`${tdPad} text-slate-700 dark:text-emerald-100/90 whitespace-nowrap`}>
                    {emp.state || '—'}
                  </td>
                  <td className={`${tdPad} text-slate-700 dark:text-emerald-100/90 whitespace-nowrap`}>
                    {emp.zone || '—'}
                  </td>
                  <td className={`${tdPad} text-slate-600 dark:text-emerald-200/70 whitespace-nowrap`}>
                    {emp.homeState || '—'}
                  </td>
                  <td
                    className={`${tdPad} font-mono text-slate-700 dark:text-emerald-100 tabular-nums whitespace-nowrap`}
                    onClick={(e) => {
                      if (emp.cug) {
                        e.stopPropagation();
                        onCopy(emp.cug, 'CUG Number');
                      }
                    }}
                  >
                    <span className="inline-flex items-center gap-1 group/copy">
                      <span>{emp.cug || '—'}</span>
                      {emp.cug && (
                        <Copy className="h-3 w-3 opacity-0 group-hover/copy:opacity-100 text-teal-600 dark:text-teal-400 transition-opacity" />
                      )}
                    </span>
                  </td>
                  <td className={`${tdPad} font-mono text-slate-600 dark:text-emerald-200/75 tabular-nums whitespace-nowrap`}>
                    {emp.personal || '—'}
                  </td>
                  <td
                    className={`${tdPad} text-slate-600 dark:text-emerald-200/80 whitespace-nowrap`}
                    onClick={(e) => {
                      if (emp.email) {
                        e.stopPropagation();
                        onCopy(emp.email, 'Email ID');
                      }
                    }}
                  >
                    <span className="inline-flex items-center gap-1 group/copy">
                      <span>{emp.email || '—'}</span>
                      {emp.email && (
                        <Copy className="h-3 w-3 opacity-0 group-hover/copy:opacity-100 text-teal-600 dark:text-teal-400 transition-opacity" />
                      )}
                    </span>
                  </td>
                  <td className={`${tdPad} font-medium text-slate-800 dark:text-emerald-100 whitespace-nowrap`}>
                    {emp.reportingName || '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {employees.length > 0 && (
        <div className="px-4 py-3 bg-slate-50/70 dark:bg-[#0c1a16] border-t border-slate-200/80 dark:border-emerald-900/60 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-emerald-200/75">
            <span>Rows per page:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-800 dark:text-emerald-100 font-semibold focus:outline-none focus:border-teal-600"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={0}>All</option>
            </select>
          </div>

          <div className="flex items-center gap-3 tabular-nums text-slate-600 dark:text-emerald-200/75">
            <span>
              {pageSize === 0
                ? `1–${employees.length} of ${employees.length}`
                : `${(safePage - 1) * pageSize + 1}–${Math.min(
                    safePage * pageSize,
                    employees.length
                  )} of ${employees.length}`}
            </span>

            {totalPages > 1 && (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-700 dark:text-emerald-100 hover:bg-slate-100 dark:hover:bg-[#18312a] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-2 font-semibold text-slate-800 dark:text-emerald-100">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-700 dark:text-emerald-100 hover:bg-slate-100 dark:hover:bg-[#18312a] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Mail, Phone, Star } from 'lucide-react';
import { Employee, getEmployeeKey } from '../types/employee';
import { getAvatarGradient, getInitials, sanitizePhoneHref } from '../services/sheetService';
import { Tilt3DCard } from './Tilt3DCard';

interface EmployeeCardGridProps {
  employees: Employee[];
  loading: boolean;
  onSelectEmployee: (emp: Employee) => void;
  favorites: Set<string>;
  onToggleFavorite: (emp: Employee) => void;
  compact?: boolean;
}

function getRoleAccentText(role: string): string {
  const r = role.toUpperCase();
  if (r.includes('ZCM')) return 'text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200/80 dark:border-emerald-700/60';
  if (r.includes('SCM')) return 'text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/70 border-teal-200/80 dark:border-teal-700/60';
  return 'text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/70 border-amber-200/80 dark:border-amber-700/60';
}

function getRoleTopStripe(role: string): string {
  const r = role.toUpperCase();
  if (r.includes('ZCM')) return 'border-t-4 border-t-emerald-500';
  if (r.includes('SCM')) return 'border-t-4 border-t-teal-500';
  return 'border-t-4 border-t-amber-500';
}

export function EmployeeCardGrid({
  employees,
  loading,
  onSelectEmployee,
  favorites,
  onToggleFavorite,
  compact = false,
}: EmployeeCardGridProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(compact ? 48 : 24);

  useEffect(() => {
    setPage(1);
  }, [employees.length]);

  if (loading) {
    return (
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="card-3d rounded-2xl p-5 space-y-4 animate-pulse"
            aria-hidden="true"
          >
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-emerald-950" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-emerald-950" />
                <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-emerald-950" />
              </div>
            </div>
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-emerald-900/50">
              <div className="h-3 w-full rounded bg-slate-200 dark:bg-emerald-950" />
              <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-emerald-950" />
              <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-emerald-950" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="h-9 rounded-xl bg-slate-200 dark:bg-emerald-950" />
              <div className="h-9 rounded-xl bg-slate-200 dark:bg-emerald-950" />
            </div>
          </div>
        ))}
      </section>
    );
  }

  const totalPages = pageSize === 0 ? 1 : Math.max(1, Math.ceil(employees.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const displayed =
    pageSize === 0
      ? employees
      : employees.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-3">
      <section
        className={
          compact
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3'
            : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'
        }
      >
        {displayed.map((emp, idx) => {
          const phoneHref = sanitizePhoneHref(emp.cug || emp.personal);
          const isStarred = favorites.has(getEmployeeKey(emp));
          return (
            <Tilt3DCard
              key={`${emp.empId || emp.name}-${idx}`}
              intensity={compact ? 5 : 7}
              onClick={() => onSelectEmployee(emp)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectEmployee(emp);
                }
              }}
              className={`card-3d ${getRoleTopStripe(emp.role)} group rounded-xl cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                compact ? 'p-3 gap-2.5' : 'p-5 gap-4 rounded-2xl'
              }`}
            >
              {/* Top Identity Row */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`icon-3d rounded-xl flex items-center justify-center font-display font-bold text-white shrink-0 ${
                      compact ? 'h-9 w-9 text-xs' : 'h-12 w-12 text-sm'
                    }`}
                    style={{ background: getAvatarGradient(emp.name || emp.empId) }}
                  >
                    {getInitials(emp.name)}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`font-display font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors ${
                        compact ? 'text-xs sm:text-[13px]' : 'text-base'
                      }`}
                    >
                      {emp.name || 'Unnamed Employee'}
                    </h3>
                    <div
                      className={`flex items-center gap-1.5 mt-0.5 truncate ${
                        compact ? 'text-[10.5px]' : 'text-xs'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center px-1.5 py-0.2 rounded-md border font-bold ${getRoleAccentText(
                          emp.role
                        )}`}
                      >
                        {emp.role || 'Staff'}
                      </span>
                      {emp.empId && (
                        <>
                          <span className="text-slate-300 dark:text-emerald-700" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-slate-500 dark:text-emerald-200/70 tabular-nums">
                            ID {emp.empId}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(emp)}
                    aria-label={isStarred ? 'Remove from starred contacts' : 'Add to starred contacts'}
                    title={isStarred ? 'Unstar contact' : 'Star contact'}
                    className={`p-1 rounded-lg transition-colors ${
                      isStarred
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                        : 'text-slate-400 dark:text-emerald-300/45 hover:text-amber-500 hover:bg-amber-50/70 dark:hover:bg-amber-950/40'
                    }`}
                  >
                    <Star className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} ${isStarred ? 'fill-amber-400' : ''}`} />
                  </button>
                  <span className="p-1 rounded-lg text-slate-400 dark:text-emerald-300/50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                    <ArrowUpRight className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                  </span>
                </div>
              </div>

              {/* Structured Data Rows */}
              <div
                className={`border-t border-slate-100 dark:border-emerald-900/50 ${
                  compact ? 'space-y-1 pt-2 text-[11px]' : 'space-y-2 pt-3 text-xs sm:text-[13px]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-emerald-200/60 shrink-0">State / Zone</span>
                  <span className="font-semibold text-slate-800 dark:text-emerald-50 text-right truncate">
                    {emp.state || '—'} · {emp.zone || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-emerald-200/60 shrink-0">CUG Number</span>
                  <span className="font-mono font-medium text-slate-800 dark:text-emerald-50 tabular-nums text-right truncate">
                    {emp.cug || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-emerald-200/60 shrink-0">Reporting To</span>
                  <span className="font-medium text-slate-700 dark:text-emerald-100/90 text-right truncate">
                    {emp.reportingName || '—'}
                  </span>
                </div>
              </div>

              {/* Action Footer */}
              <div
                className={`grid grid-cols-2 gap-2 border-t border-slate-100 dark:border-emerald-900/50 ${
                  compact ? 'pt-2' : 'pt-3'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {phoneHref ? (
                  <a
                    href={`tel:${phoneHref}`}
                    className={`btn-3d btn-3d-emerald inline-flex items-center justify-center gap-1 rounded-lg font-bold whitespace-nowrap ${
                      compact ? 'py-1.5 px-2 text-[11px]' : 'py-2 px-3 text-xs rounded-xl'
                    }`}
                  >
                    <Phone className="h-3 w-3" />
                    <span>Call</span>
                  </a>
                ) : (
                  <span
                    className={`inline-flex items-center justify-center gap-1 rounded-lg font-medium bg-slate-50/50 dark:bg-[#11221d]/50 border border-slate-100 dark:border-emerald-950 text-slate-400 dark:text-emerald-700 cursor-not-allowed ${
                      compact ? 'py-1.5 px-2 text-[11px]' : 'py-2 px-3 text-xs rounded-xl'
                    }`}
                  >
                    <Phone className="h-3 w-3" />
                    <span>No Phone</span>
                  </span>
                )}

                {emp.email ? (
                  <a
                    href={`mailto:${emp.email}`}
                    className={`btn-3d btn-3d-sky inline-flex items-center justify-center gap-1 rounded-lg font-bold whitespace-nowrap ${
                      compact ? 'py-1.5 px-2 text-[11px]' : 'py-2 px-3 text-xs rounded-xl'
                    }`}
                  >
                    <Mail className="h-3 w-3" />
                    <span>Email</span>
                  </a>
                ) : (
                  <span
                    className={`inline-flex items-center justify-center gap-1 rounded-lg font-medium bg-slate-50/50 dark:bg-[#11221d]/50 border border-slate-100 dark:border-emerald-950 text-slate-400 dark:text-emerald-700 cursor-not-allowed ${
                      compact ? 'py-1.5 px-2 text-[11px]' : 'py-2 px-3 text-xs rounded-xl'
                    }`}
                  >
                    <Mail className="h-3 w-3" />
                    <span>No Email</span>
                  </span>
                )}
              </div>
            </Tilt3DCard>
          );
        })}
      </section>

      {/* Fast Card Pagination */}
      {employees.length > 0 && (
        <div className="kpi-3d rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-emerald-200/75">
            <span>Cards per page:</span>
            <select
              aria-label="Cards per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-800 dark:text-emerald-100 font-semibold focus:outline-none focus:border-teal-600"
            >
              <option value={24}>24</option>
              <option value={48}>48</option>
              <option value={96}>96</option>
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
                  className="btn-3d btn-3d-teal p-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
                  className="btn-3d btn-3d-teal p-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

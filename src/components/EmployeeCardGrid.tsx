import { ArrowUpRight, Mail, Phone, Star } from 'lucide-react';
import { Employee, getEmployeeKey } from '../types/employee';
import { getAvatarGradient, getInitials, sanitizePhoneHref } from '../services/sheetService';
import { Tilt3DCard } from './Tilt3DCard';

interface EmployeeCardGridProps {
  employees: Employee[];
  loading: boolean;
  onSelectEmployee: (emp: Employee) => void;
  favorites: Set<string>;
  onToggleFavorite: (emp: Employee) => void;
}

function getRoleAccentText(role: string): string {
  const r = role.toUpperCase();
  if (r.includes('ZCM')) return 'text-emerald-700 dark:text-emerald-300';
  if (r.includes('SCM')) return 'text-teal-700 dark:text-teal-300';
  return 'text-amber-700 dark:text-amber-300';
}

export function EmployeeCardGrid({
  employees,
  loading,
  onSelectEmployee,
  favorites,
  onToggleFavorite,
}: EmployeeCardGridProps) {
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

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {employees.map((emp, idx) => {
        const phoneHref = sanitizePhoneHref(emp.cug || emp.personal);
        const isStarred = favorites.has(getEmployeeKey(emp));
        return (
          <Tilt3DCard
            key={`${emp.empId || emp.name}-${idx}`}
            intensity={7}
            onClick={() => onSelectEmployee(emp)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectEmployee(emp);
              }
            }}
            className="card-3d group rounded-2xl p-5 cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            {/* Top Identity Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="icon-3d h-12 w-12 rounded-xl flex items-center justify-center font-display font-bold text-sm text-white shrink-0"
                  style={{ background: getAvatarGradient(emp.name || emp.empId) }}
                >
                  {getInitials(emp.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                    {emp.name || 'Unnamed Employee'}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs mt-0.5 truncate">
                    <span className={`font-semibold ${getRoleAccentText(emp.role)}`}>
                      {emp.role || 'Role Unassigned'}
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

              <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(emp)}
                  aria-label={isStarred ? 'Remove from starred contacts' : 'Add to starred contacts'}
                  title={isStarred ? 'Unstar contact' : 'Star contact'}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isStarred
                      ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                      : 'text-slate-400 dark:text-emerald-300/45 hover:text-amber-500 hover:bg-amber-50/70 dark:hover:bg-amber-950/40'
                  }`}
                >
                  <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400' : ''}`} />
                </button>
                <span className="p-1.5 rounded-lg text-slate-400 dark:text-emerald-300/50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>

            {/* Structured Data Rows */}
            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-emerald-900/50 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-emerald-200/60 shrink-0">State / Zone</span>
                <span className="font-semibold text-slate-800 dark:text-emerald-50 text-right truncate">
                  {emp.state || '—'} · {emp.zone || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-emerald-200/60 shrink-0">CUG Number</span>
                <span className="font-mono font-medium text-slate-800 dark:text-emerald-50 tabular-nums text-right truncate">
                  {emp.cug || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-emerald-200/60 shrink-0">Reporting To</span>
                <span className="font-medium text-slate-700 dark:text-emerald-100/90 text-right truncate">
                  {emp.reportingName || '—'}
                </span>
              </div>
            </div>

            {/* Action Footer */}
            <div
              className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 dark:border-emerald-900/50"
              onClick={(e) => e.stopPropagation()}
            >
              {phoneHref ? (
                <a
                  href={`tel:${phoneHref}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#142a24] border border-slate-200/80 dark:border-emerald-900/70 text-slate-700 dark:text-emerald-100 hover:bg-teal-600 hover:text-white hover:border-teal-600 dark:hover:bg-teal-600 dark:hover:border-teal-500 transition-all whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call</span>
                </a>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium bg-slate-50/50 dark:bg-[#11221d]/50 border border-slate-100 dark:border-emerald-950 text-slate-400 dark:text-emerald-700 cursor-not-allowed">
                  <Phone className="h-3.5 w-3.5" />
                  <span>No Phone</span>
                </span>
              )}

              {emp.email ? (
                <a
                  href={`mailto:${emp.email}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#142a24] border border-slate-200/80 dark:border-emerald-900/70 text-slate-700 dark:text-emerald-100 hover:bg-teal-600 hover:text-white hover:border-teal-600 dark:hover:bg-teal-600 dark:hover:border-teal-500 transition-all whitespace-nowrap"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Email</span>
                </a>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium bg-slate-50/50 dark:bg-[#11221d]/50 border border-slate-100 dark:border-emerald-950 text-slate-400 dark:text-emerald-700 cursor-not-allowed">
                  <Mail className="h-3.5 w-3.5" />
                  <span>No Email</span>
                </span>
              )}
            </div>
          </Tilt3DCard>
        );
      })}
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Copy, Mail, MapPin, Phone, Search, Users, X } from 'lucide-react';
import { Employee } from '../types/employee';
import { sanitizePhoneHref } from '../services/sheetService';

interface StateEmployeesDialogProps {
  stateName: string | null;
  employees: Employee[];
  onClose: () => void;
  onCopy: (value: string, label: string) => void;
}

export function StateEmployeesDialog({
  stateName,
  employees,
  onClose,
  onCopy,
}: StateEmployeesDialogProps) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSearch('');
  }, [stateName]);

  useEffect(() => {
    if (!stateName) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stateName, onClose]);

  const stateEmployees = useMemo(() => {
    if (!stateName) return [];
    return employees
      .filter((e) => (e.state || 'Unassigned') === stateName)
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [employees, stateName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return stateEmployees;
    return stateEmployees.filter((e) =>
      [e.name, e.empId, e.email, e.cug, e.personal, e.role, e.zone]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [stateEmployees, search]);

  const allEmails = useMemo(
    () =>
      Array.from(
        new Set(filtered.map((e) => (e.email || '').trim()).filter(Boolean))
      ),
    [filtered]
  );

  if (!stateName) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#f3f6f5] dark:bg-[#081210] text-slate-900 dark:text-emerald-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="state-dialog-title"
    >
      {/* Top Full-Screen Header */}
      <header className="shrink-0 bg-[#0d241e] text-white border-b border-emerald-900/70 px-4 sm:px-6 lg:px-8 py-3.5 shadow-md">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-teal-600/30 border border-teal-400/35 text-teal-300 flex items-center justify-center shrink-0">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="state-dialog-title"
                className="font-display text-base sm:text-xl font-extrabold text-white truncate"
              >
                {stateName} — Employee Directory
              </h2>
              <p className="text-xs text-emerald-200/75 flex items-center gap-2 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-teal-400" />
                  Showing {filtered.length} of {stateEmployees.length} employees
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="relative">
              <Search className="h-4 w-4 text-emerald-300/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter name, ID, email, mobile…"
                className="w-52 sm:w-64 pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-white/10 border border-white/15 text-white placeholder:text-emerald-200/50 focus:outline-none focus:border-teal-400 focus:bg-white/15 transition-all"
              />
            </div>

            {allEmails.length > 0 && (
              <button
                type="button"
                onClick={() => onCopy(allEmails.join(', '), `${stateName} Emails`)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-emerald-50 transition-colors whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5 text-teal-300" />
                <span>Copy Emails ({allEmails.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close state employee dialog"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-rose-500/90 hover:bg-rose-500 text-white shadow-sm transition-colors whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Full-Screen Directory Body */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-[1440px] mx-auto">
          {filtered.length === 0 ? (
            <div className="kpi-3d rounded-2xl p-12 text-center space-y-2">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                No matching employees in {stateName}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-emerald-200/70">
                Clear the search box to see all employees in this state.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop / Tablet Full-Width Table */}
              <div className="hidden md:block kpi-3d rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-[#0c1a16] border-b border-slate-200 dark:border-emerald-900/60">
                        <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70 w-12">
                          #
                        </th>
                        <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                          Employee Name
                        </th>
                        <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                          Employee ID
                        </th>
                        <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                          Email ID
                        </th>
                        <th className="px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-200/70">
                          Mobile Numbers
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-emerald-900/40">
                      {filtered.map((emp, idx) => {
                        const cugHref = sanitizePhoneHref(emp.cug);
                        const personalHref = sanitizePhoneHref(emp.personal);
                        return (
                          <tr
                            key={`${emp.empId}-${emp.name}-${idx}`}
                            className="hover:bg-teal-50/55 dark:hover:bg-teal-950/35 transition-colors"
                          >
                            <td className="px-4 py-3 font-mono text-slate-400 dark:text-emerald-200/50 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {emp.name || '—'}
                              </div>
                              {(emp.role || emp.zone) && (
                                <div className="text-[11px] text-slate-500 dark:text-emerald-200/65">
                                  {[emp.role, emp.zone].filter(Boolean).join(' · ')}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {emp.empId ? (
                                <button
                                  type="button"
                                  onClick={() => onCopy(emp.empId, 'Employee ID')}
                                  title="Copy Employee ID"
                                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-teal-700 dark:text-teal-300 hover:underline tabular-nums"
                                >
                                  <span>{emp.empId}</span>
                                  <Copy className="h-3 w-3 opacity-60" />
                                </button>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {emp.email ? (
                                <div className="inline-flex items-center gap-2 max-w-xs">
                                  <a
                                    href={`mailto:${emp.email}`}
                                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-emerald-100 hover:text-teal-700 dark:hover:text-teal-300 truncate"
                                  >
                                    <Mail className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                                    <span className="truncate">{emp.email}</span>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => onCopy(emp.email, 'Email ID')}
                                    aria-label={`Copy email ${emp.email}`}
                                    className="p-1 rounded-md text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/60"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex flex-wrap items-center gap-2">
                                {emp.cug && (
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/60">
                                    <Phone className="h-3 w-3 text-teal-700 dark:text-teal-400" />
                                    <span className="text-[10px] font-bold uppercase text-teal-700 dark:text-teal-300">
                                      CUG
                                    </span>
                                    <a
                                      href={cugHref ? `tel:${cugHref}` : undefined}
                                      className="font-mono font-semibold text-slate-800 dark:text-white hover:underline tabular-nums"
                                    >
                                      {emp.cug}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => onCopy(emp.cug, 'CUG Number')}
                                      aria-label="Copy CUG number"
                                      className="text-slate-400 hover:text-teal-700 dark:hover:text-teal-300"
                                    >
                                      <Copy className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                                {emp.personal && (
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#132721] border border-slate-200 dark:border-emerald-900/60">
                                    <Phone className="h-3 w-3 text-slate-500 dark:text-emerald-300" />
                                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-emerald-300/80">
                                      Per
                                    </span>
                                    <a
                                      href={personalHref ? `tel:${personalHref}` : undefined}
                                      className="font-mono font-semibold text-slate-800 dark:text-emerald-50 hover:underline tabular-nums"
                                    >
                                      {emp.personal}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => onCopy(emp.personal, 'Mobile Number')}
                                      aria-label="Copy personal mobile number"
                                      className="text-slate-400 hover:text-teal-700 dark:hover:text-teal-300"
                                    >
                                      <Copy className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                                {!emp.cug && !emp.personal && (
                                  <span className="text-slate-400">—</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Compact Cards */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filtered.map((emp, idx) => {
                  const cugHref = sanitizePhoneHref(emp.cug);
                  const personalHref = sanitizePhoneHref(emp.personal);
                  return (
                    <div
                      key={`${emp.empId}-${emp.name}-${idx}`}
                      className="card-3d rounded-2xl p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                            {emp.name || '—'}
                          </h3>
                          {(emp.role || emp.zone) && (
                            <p className="text-[11px] text-slate-500 dark:text-emerald-200/70 truncate">
                              {[emp.role, emp.zone].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                        {emp.empId && (
                          <button
                            type="button"
                            onClick={() => onCopy(emp.empId, 'Employee ID')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/60 font-mono text-[11px] font-bold text-teal-700 dark:text-teal-300 tabular-nums shrink-0"
                          >
                            <span>ID: {emp.empId}</span>
                            <Copy className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      {emp.email && (
                        <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-[#0d1d18] rounded-xl px-3 py-2 border border-slate-200/70 dark:border-emerald-900/50">
                          <a
                            href={`mailto:${emp.email}`}
                            className="inline-flex items-center gap-1.5 text-slate-700 dark:text-emerald-100 truncate"
                          >
                            <Mail className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                            <span className="truncate">{emp.email}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => onCopy(emp.email, 'Email ID')}
                            aria-label="Copy email"
                            className="p-1 text-slate-400 hover:text-teal-600 shrink-0"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 text-xs">
                        {emp.cug && (
                          <div className="flex-1 min-w-[140px] flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl bg-teal-50/80 dark:bg-teal-950/50 border border-teal-200/70 dark:border-teal-800/50">
                            <a
                              href={cugHref ? `tel:${cugHref}` : undefined}
                              className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-800 dark:text-white tabular-nums"
                            >
                              <Phone className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                              <span>CUG: {emp.cug}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => onCopy(emp.cug, 'CUG Number')}
                              aria-label="Copy CUG number"
                              className="p-1 text-slate-400 hover:text-teal-600"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                        {emp.personal && (
                          <div className="flex-1 min-w-[140px] flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#132721] border border-slate-200 dark:border-emerald-900/50">
                            <a
                              href={personalHref ? `tel:${personalHref}` : undefined}
                              className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-800 dark:text-emerald-50 tabular-nums"
                            >
                              <Phone className="h-3.5 w-3.5 text-slate-500 dark:text-emerald-300" />
                              <span>Mob: {emp.personal}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => onCopy(emp.personal, 'Mobile Number')}
                              aria-label="Copy mobile number"
                              className="p-1 text-slate-400 hover:text-teal-600"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

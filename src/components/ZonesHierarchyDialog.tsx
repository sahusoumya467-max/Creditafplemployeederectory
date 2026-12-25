import { useEffect, useMemo, useState } from 'react';
import { Compass, GitBranch, Search, Users, X } from 'lucide-react';
import { Employee } from '../types/employee';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { HierarchyAnalytics } from './HierarchyAnalytics';

interface ZonesHierarchyDialogProps {
  isOpen: boolean;
  employees: Employee[];
  onClose: () => void;
  onFilterByManager: (manager: string) => void;
  onFilterByZone: (zone: string) => void;
  onSelectEmployee: (emp: Employee) => void;
  isDetailModalOpen: boolean;
}

export function ZonesHierarchyDialog({
  isOpen,
  employees,
  onClose,
  onFilterByManager,
  onFilterByZone,
  onSelectEmployee,
  isDetailModalOpen,
}: ZonesHierarchyDialogProps) {
  const [search, setSearch] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDetailModalOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isDetailModalOpen, onClose]);

  const { managerCount, zoneCount, filteredEmployees } = useMemo(() => {
    const mgrSet = new Set<string>();
    const znSet = new Set<string>();
    for (const e of employees) {
      if (e.reportingName) mgrSet.add(e.reportingName);
      if (e.zone) znSet.add(e.zone);
    }

    const q = search.trim().toLowerCase();
    const filtered = !q
      ? employees
      : employees.filter((e) =>
          [e.reportingName, e.zone, e.state, e.name, e.empId, e.newZone, e.existingZone]
            .join(' ')
            .toLowerCase()
            .includes(q)
        );

    return {
      managerCount: mgrSet.size,
      zoneCount: znSet.size,
      filteredEmployees: filtered,
    };
  }, [employees, search]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[55] h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#eef3f1] dark:bg-[#07110e] text-slate-900 dark:text-emerald-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zones-hierarchy-dialog-title"
    >
      {/* Full-Screen Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0a231d] via-[#0e2d25] to-[#12372d] text-white border-b border-emerald-800/70 px-4 sm:px-6 py-3 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="icon-3d h-10 w-10 rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="zones-hierarchy-dialog-title"
                className="font-display text-base sm:text-xl font-extrabold text-white tracking-tight truncate"
              >
                Zones &amp; Reporting Structure
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 font-semibold">
                  <GitBranch className="h-3 w-3" />
                  <span>{managerCount} Managers</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 font-semibold">
                  <Compass className="h-3 w-3" />
                  <span>{zoneCount} Active Zones</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-semibold">
                  <Users className="h-3 w-3" />
                  <span>{employees.length} Staff</span>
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
                placeholder="Search manager, zone, state…"
                className="w-44 sm:w-60 pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white/10 border border-white/15 text-white placeholder:text-emerald-200/50 focus:outline-none focus:border-sky-400 focus:bg-white/15 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close zones and reporting view"
              className="btn-3d btn-3d-rose inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Full-Page Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5">
        <div className="max-w-[1440px] mx-auto">
          {filteredEmployees.length === 0 ? (
            <div className="kpi-3d rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-emerald-200/70">
              No reporting managers or zones matched &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <HierarchyAnalytics
              employees={filteredEmployees}
              onFilterByManager={(mgr) => {
                onClose();
                onFilterByManager(mgr);
              }}
              onFilterByZone={(zn) => {
                onClose();
                onFilterByZone(zn);
              }}
              onSelectEmployee={onSelectEmployee}
            />
          )}
        </div>
      </div>
    </div>
  );
}

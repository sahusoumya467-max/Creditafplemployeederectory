import { useEffect, useRef } from 'react';
import { LayoutGrid, SearchX, Table2, Users, X } from 'lucide-react';
import { Employee, FilterState, SortKey } from '../types/employee';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { FilterToolbar } from './FilterToolbar';
import { EmployeeTable } from './EmployeeTable';
import { EmployeeCardGrid } from './EmployeeCardGrid';

interface DirectoryDialogProps {
  isOpen: boolean;
  mode: 'table' | 'cards';
  onModeChange: (mode: 'table' | 'cards') => void;
  onClose: () => void;
  employees: Employee[];
  totalCount: number;
  loading: boolean;
  filters: FilterState;
  onFilterChange: (patch: Partial<FilterState>) => void;
  onClearFilters: () => void;
  roles: string[];
  states: string[];
  zones: string[];
  managers: string[];
  starredCount: number;
  filteredEmailCount: number;
  onCopyAllEmails: () => void;
  sortKey: SortKey;
  sortAsc: boolean;
  onSort: (key: SortKey) => void;
  onSelectEmployee: (emp: Employee) => void;
  favorites: Set<string>;
  onToggleFavorite: (emp: Employee) => void;
  onCopy: (value: string, label: string) => void;
  isDetailModalOpen: boolean;
}

export function DirectoryDialog({
  isOpen,
  mode,
  onModeChange,
  onClose,
  employees,
  totalCount,
  loading,
  filters,
  onFilterChange,
  onClearFilters,
  roles,
  states,
  zones,
  managers,
  starredCount,
  filteredEmailCount,
  onCopyAllEmails,
  sortKey,
  sortAsc,
  onSort,
  onSelectEmployee,
  favorites,
  onToggleFavorite,
  onCopy,
  isDetailModalOpen,
}: DirectoryDialogProps) {
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDetailModalOpen) {
        onClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isDetailModalOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[55] h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#eef3f1] dark:bg-[#07110e] text-slate-900 dark:text-emerald-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="directory-dialog-title"
    >
      {/* Compact Full-Screen Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0a231d] via-[#0e2d25] to-[#12372d] text-white border-b border-emerald-800/70 px-3 sm:px-5 py-2.5 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-600 text-white flex items-center justify-center shadow-[0_3px_0_#0f524c] shrink-0">
              <Users className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="directory-dialog-title"
                  className="font-display text-sm sm:text-base font-extrabold text-white tracking-tight truncate"
                >
                  Credit Employee Directory
                </h2>
                <span className="px-2 py-0.5 rounded bg-emerald-400/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 tabular-nums">
                  {employees.length.toLocaleString()} / {totalCount.toLocaleString()}
                </span>
              </div>
              <p className="text-[10px] text-emerald-200/75 truncate">
                {mode === 'table' ? 'Full-Page Table View' : 'Full-Page 3D Cards View'} · Click any
                record to inspect full profile
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl p-1 gap-1 bg-black/25 border border-white/10">
              <button
                type="button"
                onClick={() => onModeChange('table')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  mode === 'table'
                    ? 'btn-3d btn-3d-teal'
                    : 'text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => onModeChange('cards')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  mode === 'cards'
                    ? 'btn-3d btn-3d-amber'
                    : 'text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>3D Cards</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close employee directory dialog"
              className="btn-3d btn-3d-rose inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Page Body with Compact Filter & Scrollable Content */}
      <div className="flex-1 min-h-0 flex flex-col gap-2.5 p-2.5 sm:p-3.5 max-w-[1600px] w-full mx-auto">
        <div className="shrink-0">
          <FilterToolbar
            filters={filters}
            onFilterChange={onFilterChange}
            onClearFilters={onClearFilters}
            roles={roles}
            states={states}
            zones={zones}
            managers={managers}
            resultCount={employees.length}
            starredCount={starredCount}
            filteredEmailCount={filteredEmailCount}
            onCopyAllEmails={onCopyAllEmails}
            viewMode={mode}
            onViewModeChange={onModeChange}
            showViewToggle={false}
            compact={true}
            searchInputRef={searchInputRef}
          />
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5">
          {!loading && employees.length === 0 ? (
            <section className="kpi-3d rounded-2xl p-10 text-center space-y-2.5">
              <div className="mx-auto h-10 w-10 rounded-xl bg-slate-100 dark:bg-emerald-950 text-slate-500 dark:text-emerald-300 flex items-center justify-center">
                <SearchX className="h-5 w-5" />
              </div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                No matching employees found
              </h3>
              <p className="text-xs text-slate-500 dark:text-emerald-200/70">
                Try adjusting your search query or clearing the active filters.
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="btn-3d btn-3d-teal inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
              >
                Reset All Filters
              </button>
            </section>
          ) : mode === 'cards' ? (
            <EmployeeCardGrid
              employees={employees}
              loading={loading}
              onSelectEmployee={onSelectEmployee}
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
              compact={true}
            />
          ) : (
            <EmployeeTable
              employees={employees}
              sortKey={sortKey}
              sortAsc={sortAsc}
              onSort={onSort}
              onSelectEmployee={onSelectEmployee}
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
              onCopy={onCopy}
              compact={true}
            />
          )}
        </div>
      </div>
    </div>
  );
}

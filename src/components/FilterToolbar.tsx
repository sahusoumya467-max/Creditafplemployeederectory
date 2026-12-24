import { LayoutGrid, Mail, RotateCcw, Search, Star, Table2 } from 'lucide-react';
import { FilterState } from '../types/employee';

interface FilterToolbarProps {
  filters: FilterState;
  onFilterChange: (patch: Partial<FilterState>) => void;
  onClearFilters: () => void;
  roles: string[];
  states: string[];
  zones: string[];
  managers: string[];
  resultCount: number;
  starredCount: number;
  filteredEmailCount: number;
  onCopyAllEmails: () => void;
  viewMode: 'cards' | 'table';
  onViewModeChange: (mode: 'cards' | 'table') => void;
  showViewToggle?: boolean;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function FilterToolbar({
  filters,
  onFilterChange,
  onClearFilters,
  roles,
  states,
  zones,
  managers,
  resultCount,
  starredCount,
  filteredEmailCount,
  onCopyAllEmails,
  viewMode,
  onViewModeChange,
  showViewToggle = true,
  searchInputRef,
}: FilterToolbarProps) {
  const hasActiveFilters =
    Boolean(filters.query) ||
    Boolean(filters.role) ||
    Boolean(filters.state) ||
    Boolean(filters.zone) ||
    Boolean(filters.manager) ||
    filters.starredOnly;

  const selectClass =
    'w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50/80 dark:bg-[#0c1a16] text-slate-800 dark:text-emerald-50 text-xs sm:text-sm font-medium focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15 transition-all';

  return (
    <section className="kpi-3d rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* Search Input */}
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-emerald-300/50" />
          <input
            ref={searchInputRef}
            type="search"
            value={filters.query}
            onChange={(e) => onFilterChange({ query: e.target.value })}
            placeholder="Search name, Emp ID, phone, email, zone... (Ctrl+K)"
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50/80 dark:bg-[#0c1a16] text-slate-900 dark:text-emerald-50 placeholder:text-slate-400 dark:placeholder:text-emerald-300/40 text-xs sm:text-sm focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15 transition-all"
          />
        </div>

        <select
          aria-label="Filter by Job Role"
          value={filters.role}
          onChange={(e) => onFilterChange({ role: e.target.value })}
          className={selectClass}
        >
          <option value="">All Job Roles</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by State"
          value={filters.state}
          onChange={(e) => onFilterChange({ state: e.target.value })}
          className={selectClass}
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Zone"
          value={filters.zone}
          onChange={(e) => onFilterChange({ zone: e.target.value })}
          className={selectClass}
        >
          <option value="">All Zones</option>
          {zones.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Reporting Manager"
          value={filters.manager}
          onChange={(e) => onFilterChange({ manager: e.target.value })}
          className={selectClass}
        >
          <option value="">All Managers</option>
          {managers.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Meta, Quick Actions & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-emerald-900/50">
        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-slate-500 dark:text-emerald-200/70">
          <span className="font-semibold text-slate-800 dark:text-emerald-100 tabular-nums">
            {resultCount.toLocaleString()} employee{resultCount === 1 ? '' : 's'}
          </span>

          <button
            type="button"
            onClick={() => onFilterChange({ starredOnly: !filters.starredOnly })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${
              filters.starredOnly
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                : 'bg-slate-50 dark:bg-[#0c1a16] border-slate-200 dark:border-emerald-900/60 text-slate-600 dark:text-emerald-200/75 hover:border-amber-300'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${filters.starredOnly ? 'fill-amber-400 text-amber-500' : ''}`} />
            <span className="tabular-nums">Starred ({starredCount})</span>
          </button>

          {filteredEmailCount > 0 && (
            <button
              type="button"
              onClick={onCopyAllEmails}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-emerald-900/60 bg-slate-50 dark:bg-[#0c1a16] text-slate-700 dark:text-emerald-100 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-300 transition-all whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span className="tabular-nums">Copy Emails ({filteredEmailCount})</span>
            </button>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {showViewToggle && (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0c1a16] border border-slate-200/80 dark:border-emerald-900/60">
            <button
              onClick={() => onViewModeChange('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#17332b] text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-emerald-200/65 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => onViewModeChange('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#17332b] text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-emerald-200/65 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>3D Cards</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

import { PanelLeftOpen, Search } from 'lucide-react';
import { SyncState, WorkspaceTab } from '../types/employee';

interface HeaderProps {
  activeTab: WorkspaceTab;
  syncState: SyncState;
  lastSyncedText: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSlider: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  overview: 'Credit Employee Directory',
  cards: 'Employee Directory Cards',
  table: 'Employee Data Table',
  hierarchy: 'Zones & Reporting Structure',
};

export function Header({
  activeTab,
  syncState,
  lastSyncedText,
  searchQuery,
  onSearchChange,
  onOpenSlider,
}: HeaderProps) {
  const statusColor =
    syncState === 'synced'
      ? 'bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]'
      : syncState === 'error'
      ? 'bg-rose-500 shadow-[0_0_0_3px_rgba(244,63,94,0.18)]'
      : 'bg-amber-500 shadow-[0_0_0_3px_rgba(245,158,11,0.18)]';

  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-[#0d1c18] border-b border-slate-200/80 dark:border-emerald-950/80 shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
      <div className="px-3 sm:px-5 lg:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-3">
        {/* Left: Highlighted Slider Button + Title + Live Sync Status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenSlider}
            className="btn-3d btn-3d-teal inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl shrink-0 cursor-pointer"
            aria-label="Open menu slider"
            title="Open Menu & Options"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
            <span className="text-[11px] font-bold tracking-wide">Menu</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {TAB_TITLES[activeTab]}
              </h1>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-emerald-200/75 tabular-nums whitespace-nowrap shrink-0">
                <span className={`h-2 w-2 rounded-full ${statusColor}`} aria-hidden="true" />
                <span>{lastSyncedText}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Compact Quick Search */}
        <div className="relative hidden sm:block w-48 md:w-60 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 dark:text-emerald-300/50" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Quick search..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50/90 dark:bg-[#11241f] text-slate-900 dark:text-emerald-50 placeholder:text-slate-400 dark:placeholder:text-emerald-300/40 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15 transition-all"
          />
        </div>
      </div>
    </header>
  );
}

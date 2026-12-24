import { Download, LogOut, Menu, Moon, RefreshCw, Search, Sparkles, Sun } from 'lucide-react';
import { SyncState, WorkspaceTab } from '../types/employee';

interface HeaderProps {
  activeTab: WorkspaceTab;
  syncState: SyncState;
  lastSyncedText: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSyncNow: () => void;
  onExportCsv: () => void;
  canExportCsv: boolean;
  onOpenWishes: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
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
  onSyncNow,
  onExportCsv,
  canExportCsv,
  onOpenWishes,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  onLogout,
}: HeaderProps) {
  const isBusy = syncState === 'syncing' || syncState === 'connecting';

  const statusColor =
    syncState === 'synced'
      ? 'bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]'
      : syncState === 'error'
      ? 'bg-rose-500 shadow-[0_0_0_3px_rgba(244,63,94,0.18)]'
      : 'bg-amber-500 shadow-[0_0_0_3px_rgba(245,158,11,0.18)]';

  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-[#0d1c18] border-b border-slate-200/80 dark:border-emerald-950/80 shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Title + Real Sheet Sync Status */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-white dark:bg-[#132721] text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-emerald-950 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {TAB_TITLES[activeTab]}
              </h1>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-emerald-200/80 tabular-nums whitespace-nowrap shrink-0">
                <span className={`h-2 w-2 rounded-full ${statusColor}`} aria-hidden="true" />
                <span>{lastSyncedText}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Search + Action Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="relative hidden xl:block w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-emerald-300/50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Quick search..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-slate-50/90 dark:bg-[#11241f] text-slate-900 dark:text-emerald-50 placeholder:text-slate-400 dark:placeholder:text-emerald-300/40 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15 transition-all"
            />
          </div>

          <button
            onClick={onSyncNow}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white shadow-sm hover:shadow transition-all disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? 'animate-spin' : ''}`} />
            <span>{isBusy ? 'Syncing…' : 'Sync'}</span>
          </button>

          {canExportCsv && (
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-[#18312a] shadow-xs transition-all whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            onClick={onOpenWishes}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-xs transition-all whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Wishes</span>
          </button>

          <button
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-emerald-900/70 bg-white dark:bg-[#132721] text-slate-700 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-[#18312a] shadow-xs transition-all shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 shadow-xs transition-all whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

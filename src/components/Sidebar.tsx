import {
  Download,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Table2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { SyncState, WorkspaceTab } from '../types/employee';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  totalEmployees: number;
  isOpen: boolean;
  onClose: () => void;
  syncState: SyncState;
  onSyncNow: () => void;
  onExportCsv: () => void;
  canExportCsv: boolean;
  onOpenWishes: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  totalEmployees,
  isOpen,
  onClose,
  syncState,
  onSyncNow,
  onExportCsv,
  canExportCsv,
  onOpenWishes,
  isDark,
  onToggleTheme,
  onLogout,
}: SidebarProps) {
  useBodyScrollLock(isOpen);

  if (!isOpen) return null;

  const isBusy = syncState === 'syncing' || syncState === 'connecting';

  const navItems: { id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'cards', label: 'Employee Cards', icon: Users },
    { id: 'table', label: 'Directory Table', icon: Table2 },
    { id: 'hierarchy', label: 'Zones & Reporting', icon: GitBranch },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-slate-950/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-64 flex-col bg-[#0d231d] text-[#d6e5e0] border-r border-emerald-950/80 shadow-2xl select-none">
        {/* Brand Lockup */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="icon-3d flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold tracking-tight text-white truncate">
                Credit Directory
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-300/70 truncate">
                Enterprise Workspace
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close navigation slider"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation + Workspace Controls */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            <div className="px-3 mb-2 text-[10px] font-semibold tracking-wider uppercase text-emerald-200/45">
              Navigation
            </div>
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'btn-3d btn-3d-teal'
                        : 'text-emerald-100/80 hover:text-white hover:bg-white/[0.08] border border-transparent transition-colors'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-amber-300' : 'text-emerald-300/70'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {(item.id === 'cards' || item.id === 'table') && totalEmployees > 0 && (
                      <span className="font-mono text-[11px] tabular-nums text-emerald-200/90">
                        {totalEmployees}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Moved Header Actions: Sync, Export CSV (Master only), Wishes, Dark Mode, Logout */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-semibold tracking-wider uppercase text-emerald-200/45">
              Actions &amp; Settings
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onSyncNow();
                  onClose();
                }}
                disabled={isBusy}
                className="btn-3d btn-3d-teal w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${isBusy ? 'animate-spin' : ''}`} />
                <span>{isBusy ? 'Syncing…' : 'Sync Sheet'}</span>
              </button>

              {canExportCsv && (
                <button
                  type="button"
                  onClick={() => {
                    onExportCsv();
                    onClose();
                  }}
                  className="btn-3d btn-3d-sky w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span>Export CSV</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWishes();
                }}
                className="btn-3d btn-3d-amber w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>Wishes</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                }}
                className="btn-3d btn-3d-violet w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  {isDark ? (
                    <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 shrink-0 text-indigo-100" />
                  )}
                  <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="btn-3d btn-3d-rose w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

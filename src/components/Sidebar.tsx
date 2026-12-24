import {
  LayoutDashboard,
  Users,
  Table2,
  GitBranch,
  Briefcase,
  Star,
  X,
  TrendingUp,
} from 'lucide-react';
import { WorkspaceTab } from '../types/employee';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  roleCounts: { role: string; count: number }[];
  selectedRole: string;
  onQuickRoleFilter: (role: string) => void;
  starredOnly: boolean;
  starredCount: number;
  onToggleStarredFilter: () => void;
  autoSyncMs: number;
  onAutoSyncChange: (ms: number) => void;
  totalEmployees: number;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  roleCounts,
  selectedRole,
  onQuickRoleFilter,
  starredOnly,
  starredCount,
  onToggleStarredFilter,
  autoSyncMs,
  onAutoSyncChange,
  totalEmployees,
  isOpen,
  onClose,
}: SidebarProps) {
  const navItems: { id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'cards', label: 'Employee Cards', icon: Users },
    { id: 'table', label: 'Directory Table', icon: Table2 },
    { id: 'hierarchy', label: 'Zones & Reporting', icon: GitBranch },
  ];

  const sidebarContent = (
    <aside className="flex h-full w-64 flex-col bg-[#0d231d] text-[#d6e5e0] border-r border-emerald-950/80 select-none">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#13352c] border border-amber-400/50 text-amber-400 shadow-inner">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-white truncate">
              Credit Directory
            </div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-emerald-300/70 truncate">
              Enterprise Workspace
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-emerald-200/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Workspace Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <div className="px-3 mb-2.5 text-[11px] font-semibold tracking-wider uppercase text-emerald-200/45">
            Navigation
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-700/75 to-emerald-800/55 text-white border border-teal-400/35 shadow-[0_6px_16px_-4px_rgba(13,148,136,0.45)]'
                      : 'text-emerald-100/75 hover:text-white hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-amber-300' : 'text-emerald-300/70'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {(item.id === 'cards' || item.id === 'table') && totalEmployees > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-emerald-200/80">
                      {totalEmployees}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Starred & Quick Role Filters */}
        <div>
          <div className="px-3 mb-2.5 text-[11px] font-semibold tracking-wider uppercase text-emerald-200/45">
            Quick Filters
          </div>
          <div className="space-y-1">
            <button
              onClick={() => {
                onToggleStarredFilter();
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors whitespace-nowrap ${
                starredOnly
                  ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-400/30'
                  : 'text-emerald-100/75 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Star className={`h-4 w-4 shrink-0 ${starredOnly ? 'fill-amber-400 text-amber-400' : 'text-amber-300/80'}`} />
                <span>Starred Contacts</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-emerald-200/70">
                {starredCount}
              </span>
            </button>

            <button
              onClick={() => {
                onQuickRoleFilter('');
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors whitespace-nowrap ${
                selectedRole === '' && !starredOnly
                  ? 'bg-white/10 text-amber-300 font-semibold'
                  : 'text-emerald-100/70 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Briefcase className="h-4 w-4 shrink-0 text-emerald-300/70" />
                <span>All Job Roles</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-emerald-200/70">
                {totalEmployees}
              </span>
            </button>

            {roleCounts.slice(0, 6).map(({ role, count }) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  onClick={() => {
                    onQuickRoleFilter(active ? '' : role);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-teal-700/60 text-white font-semibold border border-teal-400/30'
                      : 'text-emerald-100/70 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="truncate pl-6">{role}</span>
                  <span className="font-mono text-xs tabular-nums text-emerald-200/70">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Data Source & Auto-Sync Cadence */}
      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-white/[0.05] border border-white/10 px-3.5 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-semibold text-emerald-200/90">Auto-Sync</div>
            <select
              aria-label="Auto-sync interval"
              value={autoSyncMs}
              onChange={(e) => onAutoSyncChange(Number(e.target.value))}
              className="rounded-lg bg-[#0d231d] border border-emerald-700/60 px-2 py-0.5 text-[11px] font-semibold text-amber-300 focus:outline-none focus:border-teal-400"
            >
              <option value={30000}>30s</option>
              <option value={60000}>60s</option>
              <option value={300000}>5m</option>
              <option value={0}>Manual</option>
            </select>
          </div>
          <div className="text-[11px] text-emerald-200/60 truncate">
            Google Sheets · Tab: Data
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

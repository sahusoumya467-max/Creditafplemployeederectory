import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  Employee,
  FilterState,
  getEmployeeKey,
  SortKey,
  SyncState,
  WorkspaceTab,
} from './types/employee';
import {
  DEFAULT_AUTO_SYNC_MS,
  exportEmployeesCsv,
  fetchGoogleSheetEmployees,
  getCachedEmployees,
} from './services/sheetService';
import { copyToClipboardReliable } from './utils/clipboard';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { KpiGrid } from './components/KpiGrid';
import { DirectoryDialog } from './components/DirectoryDialog';
import { OverviewAnalyticsRow } from './components/OverviewAnalyticsRow';
import { Charts3DSection } from './components/Charts3DSection';
import { StateSummaryTable } from './components/StateSummaryTable';
import { StateSummaryDialog } from './components/StateSummaryDialog';
import { ZonesHierarchyDialog } from './components/ZonesHierarchyDialog';
import { AllDataGraphDialog, DataGraphMode } from './components/AllDataGraphDialog';
import { EmployeeModal } from './components/EmployeeModal';
import { LoginScreen } from './components/LoginScreen';
import { WelcomeBanner } from './components/WelcomeBanner';
import { LiveStateTicker } from './components/LiveStateTicker';
import { WishingDialog3D } from './components/WishingDialog3D';
import { LiveDeviceBadge } from './components/LiveDeviceBadge';
import { useLiveDevices } from './hooks/useLiveDevices';

const INITIAL_FILTERS: FilterState = {
  query: '',
  role: '',
  state: '',
  zone: '',
  manager: '',
  starredOnly: false,
};

const FAVORITES_KEY = 'credit-dir-favorites-v1';

export default function App() {
  const initialCache = useMemo(() => getCachedEmployees(), []);
  const [employees, setEmployees] = useState<Employee[]>(
    () => initialCache?.employees || []
  );
  const [syncState, setSyncState] = useState<SyncState>(
    () => (initialCache ? 'syncing' : 'connecting')
  );
  const [lastSyncedText, setLastSyncedText] = useState<string>(() =>
    initialCache ? 'Loaded cached data · Syncing…' : 'Connecting to Google Sheet…'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const autoSyncMs = DEFAULT_AUTO_SYNC_MS;

  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw) as string[]);
    } catch {
      return new Set();
    }
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [directoryDialogMode, setDirectoryDialogMode] = useState<'table' | 'cards' | null>(null);
  const [stateSummaryOpen, setStateSummaryOpen] = useState(false);
  const [zonesDialogOpen, setZonesDialogOpen] = useState(false);
  const [dataGraphMode, setDataGraphMode] = useState<DataGraphMode | null>(null);
  const [stateDirectoryDialog, setStateDirectoryDialog] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const liveDevices = useLiveDevices();
  const [showWishingDialog, setShowWishingDialog] = useState(true);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('credit-dir-auth') === 'true';
    } catch {
      return false;
    }
  });

  const [loggedInUserName, setLoggedInUserName] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('credit-dir-user') || null;
    } catch {
      return null;
    }
  });

  const [isMasterLogin, setIsMasterLogin] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('credit-dir-role') === 'master';
    } catch {
      return false;
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('credit-dir-theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Sync `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('credit-dir-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const handleEnterWorkspace = useCallback(() => {
    setShowWishingDialog(false);
    showToast(
      loggedInUserName
        ? `Entered Workplace · Welcome, ${loggedInUserName}`
        : 'Entered Credit Employee Workplace'
    );
  }, [loggedInUserName, showToast]);

  const syncData = useCallback(async () => {
    setSyncState((prev) => (prev === 'connecting' ? 'connecting' : 'syncing'));
    setLastSyncedText((prev) =>
      prev.startsWith('Loaded cached') ? prev : 'Syncing with Google Sheet…'
    );
    try {
      const data = await fetchGoogleSheetEmployees();
      setEmployees(data);
      setErrorMessage(null);
      setSyncState('synced');
      const now = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastSyncedText(`Live Synced · ${now}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load data. Ensure the Google Sheet is shared as "Anyone with the link can view".';
      setSyncState((prevState) => (employees.length > 0 ? 'synced' : prevState === 'connecting' ? 'error' : 'error'));
      setLastSyncedText(
        employees.length > 0 ? 'Offline · Using cached data' : 'Sync failed'
      );
      setErrorMessage(message);
    }
  }, [employees.length]);

  useEffect(() => {
    syncData();
    if (!autoSyncMs) return;
    const timer = window.setInterval(syncData, autoSyncMs);
    return () => window.clearInterval(timer);
  }, [syncData, autoSyncMs]);

  // Global keyboard shortcut: Ctrl+K / Cmd+K to open directory search dialog
  useEffect(() => {
    if (!isAuthenticated) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDirectoryDialogMode((prev) => prev || viewMode);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthenticated, viewMode]);

  const handleAuthenticate = useCallback(
    async (password: string): Promise<{ ok: boolean; error?: string }> => {
      if (password === 'Credit@123') {
        setIsAuthenticated(true);
        setIsMasterLogin(true);
        setLoggedInUserName(null);
        setShowWishingDialog(true);
        try {
          sessionStorage.setItem('credit-dir-auth', 'true');
          sessionStorage.setItem('credit-dir-role', 'master');
          sessionStorage.removeItem('credit-dir-user');
        } catch {
          // ignore storage errors
        }
        return { ok: true };
      }

      if (password.startsWith('Credit@')) {
        const enteredId = password.slice('Credit@'.length).trim();
        if (enteredId) {
          let list = employees;
          if (!list.length) {
            try {
              list = await fetchGoogleSheetEmployees();
              setEmployees(list);
              setErrorMessage(null);
              setSyncState('synced');
              const now = new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });
              setLastSyncedText(`Live Synced · ${now}`);
            } catch {
              const cached = getCachedEmployees();
              if (cached) {
                list = cached.employees;
                setEmployees(list);
              } else {
                return {
                  ok: false,
                  error: 'Unable to verify credentials right now. Please try again.',
                };
              }
            }
          }

          const matched = list.find(
            (e) => e.empId && e.empId.trim().toLowerCase() === enteredId.toLowerCase()
          );
          if (matched) {
            setIsAuthenticated(true);
            setIsMasterLogin(false);
            setLoggedInUserName(matched.name || null);
            setShowWishingDialog(true);
            try {
              sessionStorage.setItem('credit-dir-auth', 'true');
              sessionStorage.setItem('credit-dir-role', 'employee');
              if (matched.name) {
                sessionStorage.setItem('credit-dir-user', matched.name);
              } else {
                sessionStorage.removeItem('credit-dir-user');
              }
            } catch {
              // ignore storage errors
            }
            return { ok: true };
          }
        }
      }

      return { ok: false, error: 'Invalid password. Please try again.' };
    },
    [employees]
  );

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setIsMasterLogin(false);
    setLoggedInUserName(null);
    setSelectedEmployee(null);
    try {
      sessionStorage.removeItem('credit-dir-auth');
      sessionStorage.removeItem('credit-dir-role');
      sessionStorage.removeItem('credit-dir-user');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleFavorite = useCallback(
    (emp: Employee) => {
      const key = getEmployeeKey(emp);
      if (!key) return;
      setFavorites((prev) => {
        const next = new Set(prev);
        if (next.has(key)) {
          next.delete(key);
          showToast(`Removed ${emp.name || 'contact'} from Starred`);
        } else {
          next.add(key);
          showToast(`Starred ${emp.name || 'contact'}`);
        }
        return next;
      });
    },
    [showToast]
  );

  // Derived filter options
  const filterOptions = useMemo(() => {
    const uniqueSorted = (vals: string[]) =>
      Array.from(new Set(vals.filter(Boolean))).sort((a, b) => a.localeCompare(b));
    return {
      roles: uniqueSorted(employees.map((e) => e.role)),
      states: uniqueSorted(employees.map((e) => e.state)),
      zones: uniqueSorted(employees.map((e) => e.zone)),
      managers: uniqueSorted(employees.map((e) => e.reportingName)),
    };
  }, [employees]);

  // Role counts for KPI + Sidebar
  const roleStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of employees) {
      if (e.role) counts[e.role] = (counts[e.role] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([role, count]) => ({ role, count }))
      .sort((a, b) => b.count - a.count);
  }, [employees]);

  const roleSummary = useMemo(
    () => roleStats.map((r) => `${r.role}: ${r.count}`).join(' · '),
    [roleStats]
  );

  // Filtered + Sorted Employees
  const filteredEmployees = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const filtered = employees.filter((e) => {
      if (filters.starredOnly && !favorites.has(getEmployeeKey(e))) return false;
      if (filters.role && e.role !== filters.role) return false;
      if (filters.state && e.state !== filters.state) return false;
      if (filters.zone && e.zone !== filters.zone) return false;
      if (filters.manager && e.reportingName !== filters.manager) return false;
      if (q) {
        const hay = [
          e.name,
          e.empId,
          e.role,
          e.state,
          e.zone,
          e.homeState,
          e.cug,
          e.personal,
          e.email,
          e.reportingName,
          e.reportingId,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const av = (a[sortKey] || '').toLowerCase();
      const bv = (b[sortKey] || '').toLowerCase();
      if (sortKey === 'empId') {
        const an = parseInt(av, 10) || 0;
        const bn = parseInt(bv, 10) || 0;
        return sortAsc ? an - bn : bn - an;
      }
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [employees, filters, sortKey, sortAsc, favorites]);

  const filteredEmails = useMemo(
    () =>
      Array.from(
        new Set(filteredEmployees.map((e) => e.email.trim()).filter(Boolean))
      ),
    [filteredEmployees]
  );

  const handleFilterChange = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const handleTabSelect = (tab: WorkspaceTab) => {
    if (tab === 'cards' || tab === 'table') {
      setViewMode(tab);
      setDirectoryDialogMode(tab);
      return;
    }
    if (tab === 'hierarchy') {
      setZonesDialogOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const handleExportCsv = () => {
    if (exportEmployeesCsv(filteredEmployees)) {
      showToast(`Exported ${filteredEmployees.length} records to CSV`);
    } else {
      showToast('No employee records to export');
    }
  };

  const handleCopy = useCallback(
    async (value: string, label: string) => {
      const ok = await copyToClipboardReliable(value);
      if (ok) {
        showToast(`${label} copied: ${value}`);
      } else {
        showToast(`Could not copy ${label}`);
      }
    },
    [showToast]
  );

  const handleCopyAllEmails = useCallback(async () => {
    if (!filteredEmails.length) return;
    const ok = await copyToClipboardReliable(filteredEmails.join(', '));
    if (ok) {
      showToast(`Copied ${filteredEmails.length} email addresses`);
    } else {
      showToast('Could not copy emails');
    }
  }, [filteredEmails, showToast]);

  const handleCopyStateSummary = useCallback(
    async (tsv: string) => {
      const ok = await copyToClipboardReliable(tsv);
      if (ok) {
        showToast('State-wise summary copied to clipboard');
      } else {
        showToast('Could not copy summary');
      }
    },
    [showToast]
  );

  const initialLoading = syncState === 'connecting' && employees.length === 0;

  if (!isAuthenticated) {
    return (
      <LoginScreen
        onAuthenticate={handleAuthenticate}
        liveDevices={liveDevices}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f3f6f5] dark:bg-[#081210] text-slate-900 dark:text-emerald-50 transition-colors duration-200">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleTabSelect}
        totalEmployees={employees.length}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        syncState={syncState}
        onSyncNow={syncData}
        onExportCsv={handleExportCsv}
        canExportCsv={isMasterLogin}
        onOpenWishes={() => setShowWishingDialog(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeTab={activeTab}
          syncState={syncState}
          lastSyncedText={lastSyncedText}
          searchQuery={filters.query}
          onSearchChange={(query) => {
            handleFilterChange({ query });
            if (query.trim() && !directoryDialogMode) {
              setDirectoryDialogMode(viewMode);
            }
          }}
          onOpenSlider={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-2.5 sm:px-4 lg:px-5 py-2 sm:py-2.5 max-w-[1440px] w-full mx-auto space-y-2.5">
          {/* Ultra-Compact Animated Greeting & Shayari */}
          <WelcomeBanner userName={loggedInUserName} />

          {/* Live Running State-Wise SCM & ZCM Stream */}
          {!initialLoading && (
            <LiveStateTicker
              employees={employees}
              activeState={filters.state}
              onSelectState={(state) => {
                handleFilterChange({ state });
                if (state) setDirectoryDialogMode(viewMode);
              }}
            />
          )}

          {/* KPI Strip */}
          <KpiGrid
            totalEmployees={employees.length}
            filteredCount={filteredEmployees.length}
            roleCount={roleStats.length}
            roleSummary={roleSummary}
            stateCount={filterOptions.states.length}
            zoneCount={filterOptions.zones.length}
            loading={initialLoading}
            onOpenDirectory={(mode) => {
              setViewMode(mode);
              setDirectoryDialogMode(mode);
            }}
            onOpenStateSummary={() => setStateSummaryOpen(true)}
            onOpenZones={() => setZonesDialogOpen(true)}
          />

          {/* Error Banner when offline and no cached records */}
          {errorMessage && employees.length === 0 ? (
            <section className="kpi-3d rounded-2xl p-10 text-center max-w-xl mx-auto space-y-4">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Unable to Load Google Sheet Data
                </h2>
                <p className="text-sm text-slate-600 dark:text-emerald-200/75">{errorMessage}</p>
              </div>
              <button
                onClick={syncData}
                className="btn-3d btn-3d-teal inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Retry Sync</span>
              </button>
            </section>
          ) : (
            <>
              {/* Overview Analytics, 3D Charts & State-Wise Employee Directory Buttons */}
              {!initialLoading && (
                <>
                  <OverviewAnalyticsRow
                    employees={employees}
                    activeRole={filters.role}
                    activeState={filters.state}
                    activeZone={filters.zone}
                    onFilterRole={(role) => {
                      handleFilterChange({ role });
                      setDirectoryDialogMode(viewMode);
                    }}
                    onFilterState={(state) => {
                      handleFilterChange({ state });
                      setDirectoryDialogMode(viewMode);
                    }}
                    onFilterZone={(zone) => {
                      handleFilterChange({ zone });
                      setDirectoryDialogMode(viewMode);
                    }}
                    onOpenGraph={(mode) => setDataGraphMode(mode)}
                  />
                  <Charts3DSection
                    employees={employees}
                    activeRole={filters.role}
                    activeState={filters.state}
                    onFilterRole={(role) => {
                      handleFilterChange({ role });
                      setDirectoryDialogMode(viewMode);
                    }}
                    onFilterState={(state) => {
                      handleFilterChange({ state });
                      setDirectoryDialogMode(viewMode);
                    }}
                  />
                  <StateSummaryTable
                    employees={employees}
                    dialogState={stateDirectoryDialog}
                    onOpenStateDialog={(state) => setStateDirectoryDialog(state)}
                    onCloseStateDialog={() => setStateDirectoryDialog(null)}
                    onSelectEmployee={setSelectedEmployee}
                    isDetailModalOpen={Boolean(selectedEmployee)}
                  />
                </>
              )}
            </>
          )}
        </main>
      </div>

      {/* Full-Screen Employee Directory Dialog (Table / 3D Cards + Search) */}
      <DirectoryDialog
        isOpen={directoryDialogMode !== null}
        mode={directoryDialogMode || viewMode}
        onModeChange={(mode) => {
          setViewMode(mode);
          setDirectoryDialogMode(mode);
        }}
        onClose={() => setDirectoryDialogMode(null)}
        employees={filteredEmployees}
        totalCount={employees.length}
        loading={initialLoading}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        roles={filterOptions.roles}
        states={filterOptions.states}
        zones={filterOptions.zones}
        managers={filterOptions.managers}
        starredCount={favorites.size}
        filteredEmailCount={filteredEmails.length}
        onCopyAllEmails={handleCopyAllEmails}
        sortKey={sortKey}
        sortAsc={sortAsc}
        onSort={handleSort}
        onSelectEmployee={setSelectedEmployee}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onCopy={handleCopy}
        isDetailModalOpen={Boolean(selectedEmployee)}
      />

      {/* Full-Screen State-Wise Headcount & Zone Summary Dialog */}
      <StateSummaryDialog
        isOpen={stateSummaryOpen}
        employees={employees}
        activeState={filters.state}
        onClose={() => setStateSummaryOpen(false)}
        onSelectStateDirectory={(state) => {
          setStateSummaryOpen(false);
          setStateDirectoryDialog(state);
        }}
        onCopySummary={handleCopyStateSummary}
      />

      {/* Full-Screen Active Zones & Reporting View Dialog */}
      <ZonesHierarchyDialog
        isOpen={zonesDialogOpen}
        employees={employees}
        onClose={() => setZonesDialogOpen(false)}
        onFilterByManager={(manager) => {
          handleFilterChange({ manager });
          setViewMode('table');
          setDirectoryDialogMode('table');
        }}
        onFilterByZone={(zone) => {
          handleFilterChange({ zone });
          setViewMode('table');
          setDirectoryDialogMode('table');
        }}
        onSelectEmployee={setSelectedEmployee}
        isDetailModalOpen={Boolean(selectedEmployee)}
      />

      {/* Full-Screen All States / All Zones Data Graph Dialog */}
      <AllDataGraphDialog
        mode={dataGraphMode}
        employees={employees}
        onModeChange={(nextMode) => setDataGraphMode(nextMode)}
        onClose={() => setDataGraphMode(null)}
        onSelectState={(state) => {
          handleFilterChange({ state });
          setDirectoryDialogMode(viewMode);
        }}
        onSelectZone={(zone) => {
          handleFilterChange({ zone });
          setDirectoryDialogMode(viewMode);
        }}
      />

      {/* Detail Modal */}
      <EmployeeModal
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onCopy={handleCopy}
        isFavorite={
          selectedEmployee ? favorites.has(getEmployeeKey(selectedEmployee)) : false
        }
        onToggleFavorite={handleToggleFavorite}
        onSavedContact={(name) => showToast(`Downloaded contact card for ${name}`)}
      />

      {/* 3D Wishing Dialog (Occasion Day or Time-of-Day) */}
      <WishingDialog3D
        isOpen={showWishingDialog}
        onClose={handleEnterWorkspace}
        userName={loggedInUserName}
        liveDevices={liveDevices}
      />

      {/* Bottom-left Live Open Devices */}
      {!showWishingDialog && <LiveDeviceBadge count={liveDevices} />}

      {/* Popup Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-dialog-3d fixed top-5 left-1/2 -translate-x-1/2 z-[70] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0d231d] dark:bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-[0_16px_36px_-8px_rgba(0,0,0,0.45)] border border-emerald-400/40 whitespace-nowrap"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ChevronRight,
  Eye,
  LayoutGrid,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Employee, getEmployeeKey } from '../types/employee';
import { getAvatarGradient, getInitials } from '../services/sheetService';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface StateEmployeesDialogProps {
  stateName: string | null;
  employees: Employee[];
  onClose: () => void;
  onSelectEmployee: (emp: Employee) => void;
  isDetailModalOpen: boolean;
}

type DialogMode = 'org' | 'all';

function normalizeZone(zone: string): string {
  return (zone || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function getAcmsForZcm(zcm: Employee, acmAllInState: Employee[]): Employee[] {
  const zcmZone = normalizeZone(zcm.zone);
  const zcmId = (zcm.empId || '').trim().toLowerCase();
  const zcmName = (zcm.name || '').trim().toLowerCase();

  if (zcmZone) {
    return acmAllInState.filter((a) => normalizeZone(a.zone) === zcmZone);
  }

  return acmAllInState.filter((a) => {
    const repId = (a.reportingId || '').trim().toLowerCase();
    const repName = (a.reportingName || '').trim().toLowerCase();
    return (zcmId && repId === zcmId) || (zcmName && repName === zcmName);
  });
}

function roleBadgeStyle(role: string): string {
  const r = (role || '').toUpperCase();
  if (r.includes('SCM')) {
    return 'bg-teal-100 dark:bg-teal-900/70 text-teal-800 dark:text-teal-200 border-teal-300/70 dark:border-teal-700/70';
  }
  if (r.includes('ZCM')) {
    return 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 border-emerald-300/70 dark:border-emerald-700/70';
  }
  return 'bg-amber-100 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200 border-amber-300/70 dark:border-amber-700/70';
}

export function StateEmployeesDialog({
  stateName,
  employees,
  onClose,
  onSelectEmployee,
  isDetailModalOpen,
}: StateEmployeesDialogProps) {
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<DialogMode>('org');
  const [selectedScmKey, setSelectedScmKey] = useState<string | null>(null);
  const [selectedZcmKey, setSelectedZcmKey] = useState<string | null>(null);

  useBodyScrollLock(Boolean(stateName));

  useEffect(() => {
    setSearch('');
    setMode('org');
    setSelectedScmKey(null);
    setSelectedZcmKey(null);
  }, [stateName]);

  useEffect(() => {
    if (!stateName) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDetailModalOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stateName, onClose, isDetailModalOpen]);

  const { stateEmployees, scmList, zcmAllInState, acmAllInState, zoneCount } = useMemo(() => {
    if (!stateName) {
      return {
        stateEmployees: [],
        scmList: [],
        zcmAllInState: [],
        acmAllInState: [],
        zoneCount: 0,
      };
    }
    const inState = employees.filter((e) => (e.state || 'Unassigned') === stateName);
    const scms: Employee[] = [];
    const zcms: Employee[] = [];
    const acms: Employee[] = [];
    const zones = new Set<string>();

    for (const emp of inState) {
      if (emp.zone) zones.add(emp.zone);
      const r = (emp.role || '').toUpperCase();
      if (r.includes('SCM')) scms.push(emp);
      else if (r.includes('ZCM')) zcms.push(emp);
      else if (r.includes('ACM')) acms.push(emp);
    }

    const byName = (a: Employee, b: Employee) => (a.name || '').localeCompare(b.name || '');
    const sortedAll = [...inState].sort(byName);
    scms.sort(byName);
    zcms.sort(byName);
    acms.sort(byName);

    return {
      stateEmployees: sortedAll,
      scmList: scms,
      zcmAllInState: zcms,
      acmAllInState: acms,
      zoneCount: zones.size,
    };
  }, [employees, stateName]);

  const matchesSearch = (e: Employee, q: string) =>
    [e.name, e.empId, e.role, e.zone, e.email, e.cug, e.personal]
      .join(' ')
      .toLowerCase()
      .includes(q);

  const filteredScms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return scmList;
    return scmList.filter((e) => matchesSearch(e, q));
  }, [scmList, search]);

  const filteredAllStateEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return stateEmployees;
    return stateEmployees.filter((e) => matchesSearch(e, q));
  }, [stateEmployees, search]);

  const selectedScm = useMemo(
    () => scmList.find((s) => getEmployeeKey(s) === selectedScmKey) || null,
    [scmList, selectedScmKey]
  );

  const hasSearch = search.trim().length > 0;
  const showZcmColumn = Boolean(selectedScm) || scmList.length === 0 || hasSearch;

  // Same state -> ALL ZCM names (filtered by search if active)
  const visibleZcms = useMemo(() => {
    if (!showZcmColumn) return [];
    const q = search.trim().toLowerCase();
    if (!q) return zcmAllInState;
    return zcmAllInState.filter((e) => matchesSearch(e, q));
  }, [showZcmColumn, zcmAllInState, search]);

  const selectedZcm = useMemo(
    () => visibleZcms.find((z) => getEmployeeKey(z) === selectedZcmKey) || null,
    [visibleZcms, selectedZcmKey]
  );

  const showAllStateAcmsFallback =
    zcmAllInState.length === 0 && (Boolean(selectedScm) || scmList.length === 0);
  const showAcmColumn = Boolean(selectedZcm) || showAllStateAcmsFallback || hasSearch;

  // Same zone -> ALL ACM names (or search matches / 0-ZCM state fallback)
  const visibleAcms = useMemo(() => {
    if (!showAcmColumn) return [];
    const q = search.trim().toLowerCase();
    const base = selectedZcm
      ? getAcmsForZcm(selectedZcm, acmAllInState)
      : acmAllInState;
    if (!q) return base;
    return base.filter((e) => matchesSearch(e, q));
  }, [showAcmColumn, selectedZcm, acmAllInState, search]);

  if (!stateName) return null;

  return (
    <div
      className="fixed inset-0 z-[55] h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#eef3f1] dark:bg-[#07110e] text-slate-900 dark:text-emerald-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="state-dialog-title"
    >
      {/* Premium Enterprise Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0a231d] via-[#0e2d25] to-[#12372d] text-white border-b border-emerald-800/70 px-4 sm:px-6 py-3.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-white flex items-center justify-center shadow-[0_4px_0_#0f524c] shrink-0">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="state-dialog-title"
                  className="font-display text-base sm:text-xl font-extrabold text-white tracking-tight truncate"
                >
                  {stateName} — State-Wise Employee Directory
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 uppercase tracking-wider">
                  {stateEmployees.length} Staff
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] tabular-nums">
                <span className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 font-semibold">
                  SCM: {scmList.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-semibold">
                  ZCM: {zcmAllInState.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-semibold">
                  ACM: {acmAllInState.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 font-semibold">
                  Zones: {zoneCount}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            {/* View Mode Toggle */}
            <div className="inline-flex rounded-xl p-1 gap-1 bg-black/25 border border-white/10">
              <button
                type="button"
                onClick={() => setMode('org')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  mode === 'org'
                    ? 'btn-3d btn-3d-teal'
                    : 'text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>SCM → ZCM → ACM</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('all')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  mode === 'all'
                    ? 'btn-3d btn-3d-amber'
                    : 'text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>State-Wise All ({stateEmployees.length})</span>
              </button>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-emerald-300/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  mode === 'org' ? 'Search SCM, ZCM, ACM or Zone…' : 'Search state employee…'
                }
                className="w-44 sm:w-56 pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white/10 border border-white/15 text-white placeholder:text-emerald-200/50 focus:outline-none focus:border-teal-400 focus:bg-white/15 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close state employee dialog"
              className="btn-3d btn-3d-rose inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden overscroll-contain p-3 sm:p-5">
        {mode === 'org' ? (
          <div className="max-w-[1440px] mx-auto lg:h-full flex flex-col gap-3.5 min-h-0">
            {/* Attractive Interactive Breadcrumb Strip */}
            <div className="kpi-3d rounded-xl px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold shadow-xs">
                <UserCheck className="h-3.5 w-3.5" />
                <span>1. {stateName} SCMs ({filteredScms.length})</span>
              </span>

              <ChevronRight className="h-4 w-4 text-slate-400 dark:text-emerald-400/50 shrink-0" />

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-colors ${
                  showZcmColumn
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-[#11241e] text-slate-500 dark:text-emerald-200/60 border border-slate-200/80 dark:border-emerald-900/60'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>
                  {selectedScm
                    ? `2. ${selectedScm.name} → All ${visibleZcms.length} ZCM`
                    : showZcmColumn
                    ? `2. All ${stateName} ZCMs (${visibleZcms.length})`
                    : '2. Click SCM + for All ZCM'}
                </span>
              </span>

              <ChevronRight className="h-4 w-4 text-slate-400 dark:text-emerald-400/50 shrink-0" />

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-colors ${
                  showAcmColumn
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-[#11241e] text-slate-500 dark:text-emerald-200/60 border border-slate-200/80 dark:border-emerald-900/60'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {selectedZcm
                    ? `3. ${selectedZcm.zone || selectedZcm.name} → ${visibleAcms.length} ACM`
                    : showAcmColumn
                    ? `3. ${stateName} ACMs (${visibleAcms.length})`
                    : '3. Click ZCM + for Zone ACM'}
                </span>
              </span>
            </div>

            {/* 3-Column Executive Cards Model */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0 items-stretch">
              {/* COLUMN 1: SCM NAMES ONLY */}
              <section className="kpi-3d rounded-2xl overflow-hidden flex flex-col min-h-[280px] max-h-[65vh] lg:max-h-none lg:h-full border-t-4 border-t-teal-500">
                <div className="px-4 py-3 bg-gradient-to-r from-[#0e2a23] to-[#13382e] text-white flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-7 w-7 rounded-lg bg-teal-500/25 border border-teal-400/40 text-teal-300 flex items-center justify-center shrink-0">
                      <UserCheck className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-xs sm:text-sm font-extrabold truncate">
                        SCM Leadership ({filteredScms.length})
                      </h3>
                      <p className="text-[10px] text-emerald-200/70">State Credit Managers</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/35 text-[10px] font-bold text-amber-200 whitespace-nowrap">
                    + Expand ZCM
                  </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-2.5">
                  {filteredScms.length === 0 ? (
                    <div className="p-6 text-center space-y-2">
                      <p className="text-xs text-slate-500 dark:text-emerald-200/65">
                        No SCM employees found in {stateName}.
                      </p>
                      {stateEmployees.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setMode('all')}
                          className="btn-3d btn-3d-teal inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                          <span>View All {stateEmployees.length} Employees</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredScms.map((scm) => {
                      const key = getEmployeeKey(scm);
                      const isExpanded = selectedScmKey === key;
                      const zcmCount = zcmAllInState.length;
                      return (
                        <div
                          key={key}
                          className={`rounded-xl border p-3 transition-all ${
                            isExpanded
                              ? 'bg-gradient-to-br from-teal-50 to-emerald-50/70 dark:from-teal-950/75 dark:to-[#0f2922] border-teal-500 shadow-[0_6px_16px_-6px_rgba(13,148,136,0.35)]'
                              : 'bg-white dark:bg-[#10221c] border-slate-200/90 dark:border-emerald-900/60 hover:border-teal-400 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedScmKey(isExpanded ? null : key);
                                setSelectedZcmKey(null);
                              }}
                              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <div
                                className="h-10 w-10 rounded-xl flex items-center justify-center font-display text-xs font-extrabold text-white shadow-xs shrink-0"
                                style={{ background: getAvatarGradient(scm.name || scm.empId) }}
                              >
                                {getInitials(scm.name || scm.empId)}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="font-display text-xs sm:text-[13.5px] font-extrabold text-slate-900 dark:text-white truncate">
                                  {scm.name || 'Unnamed SCM'}
                                </div>
                                <div className="flex items-center gap-1.5 flex-wrap mt-0.5 text-[10.5px] font-mono text-slate-500 dark:text-emerald-200/75 tabular-nums">
                                  <span className="font-bold text-teal-700 dark:text-teal-300">
                                    ID {scm.empId || '—'}
                                  </span>
                                  {scm.zone && (
                                    <>
                                      <span>·</span>
                                      <span className="truncate">{scm.zone}</span>
                                    </>
                                  )}
                                </div>
                                {scm.cug && (
                                  <div className="text-[10.5px] text-slate-500 dark:text-emerald-200/60 font-mono mt-0.5 flex items-center gap-1">
                                    <Phone className="h-2.5 w-2.5 text-teal-600 dark:text-teal-400" />
                                    <span>{scm.cug}</span>
                                  </div>
                                )}
                              </div>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedScmKey(isExpanded ? null : key);
                                  setSelectedZcmKey(null);
                                }}
                                title={isExpanded ? 'Collapse ZCMs' : `Show ${zcmCount} ZCMs`}
                                className={`btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                                  isExpanded ? 'btn-3d-emerald' : 'btn-3d-teal'
                                }`}
                              >
                                {isExpanded ? (
                                  <Minus className="h-3.5 w-3.5" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" />
                                )}
                                <span className="tabular-nums">{zcmCount}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onSelectEmployee(scm)}
                                title={`View all records for ${scm.name}`}
                                aria-label={`View all records for ${scm.name}`}
                                className="btn-3d btn-3d-amber p-2 rounded-lg cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* COLUMN 2: ZCM NAMES FOR SELECTED SCM */}
              <section className="kpi-3d rounded-2xl overflow-hidden flex flex-col min-h-[280px] max-h-[65vh] lg:max-h-none lg:h-full border-t-4 border-t-emerald-500">
                <div className="px-4 py-3 bg-gradient-to-r from-[#103329] to-[#154235] text-white flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-7 w-7 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                      <Users className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-xs sm:text-sm font-extrabold truncate">
                        All {stateName} ZCMs {showZcmColumn ? `(${visibleZcms.length})` : ''}
                      </h3>
                      <p className="text-[10px] text-emerald-200/70 truncate">
                        {selectedScm
                          ? `Same state under ${selectedScm.name}`
                          : scmList.length === 0
                          ? `All ZCMs in ${stateName}`
                          : 'Select an SCM on the left'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/35 text-[10px] font-bold text-amber-200 whitespace-nowrap">
                    + Expand ACM
                  </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-2.5">
                  {!showZcmColumn ? (
                    <div className="p-8 text-center space-y-2.5">
                      <div className="mx-auto h-11 w-11 rounded-2xl bg-gradient-to-br from-teal-500/15 to-emerald-500/20 border border-teal-500/25 text-teal-600 dark:text-teal-300 flex items-center justify-center">
                        <Plus className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-800 dark:text-emerald-100">
                        Click the <span className="text-teal-700 dark:text-teal-300">+</span> button beside any SCM
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-emerald-200/65">
                        All {zcmAllInState.length} ZCM names in {stateName} will appear here.
                      </p>
                    </div>
                  ) : visibleZcms.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 dark:text-emerald-200/65">
                      No ZCM employees found in {stateName}.
                    </div>
                  ) : (
                    visibleZcms.map((zcm) => {
                      const key = getEmployeeKey(zcm);
                      const isExpanded = selectedZcmKey === key;
                      const acmCount = getAcmsForZcm(zcm, acmAllInState).length;
                      return (
                        <div
                          key={key}
                          className={`rounded-xl border p-3 transition-all ${
                            isExpanded
                              ? 'bg-gradient-to-br from-emerald-50 to-teal-50/70 dark:from-emerald-950/75 dark:to-[#0f2922] border-emerald-500 shadow-[0_6px_16px_-6px_rgba(16,185,129,0.35)]'
                              : 'bg-white dark:bg-[#10221c] border-slate-200/90 dark:border-emerald-900/60 hover:border-emerald-400 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedZcmKey(isExpanded ? null : key)}
                              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <div
                                className="h-10 w-10 rounded-xl flex items-center justify-center font-display text-xs font-extrabold text-white shadow-xs shrink-0"
                                style={{ background: getAvatarGradient(zcm.name || zcm.empId) }}
                              >
                                {getInitials(zcm.name || zcm.empId)}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="font-display text-xs sm:text-[13.5px] font-extrabold text-slate-900 dark:text-white truncate">
                                  {zcm.name || 'Unnamed ZCM'}
                                </div>
                                <div className="flex items-center gap-1.5 flex-wrap mt-0.5 text-[10.5px] font-mono text-slate-500 dark:text-emerald-200/75 tabular-nums">
                                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                    {zcm.zone || 'No Zone'}
                                  </span>
                                  <span>·</span>
                                  <span>ID {zcm.empId || '—'}</span>
                                </div>
                                {zcm.cug && (
                                  <div className="text-[10.5px] text-slate-500 dark:text-emerald-200/60 font-mono mt-0.5 flex items-center gap-1">
                                    <Phone className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>{zcm.cug}</span>
                                  </div>
                                )}
                              </div>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setSelectedZcmKey(isExpanded ? null : key)}
                                title={isExpanded ? 'Collapse ACMs' : `Show ${acmCount} Zone ACMs`}
                                className={`btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                                  isExpanded ? 'btn-3d-sky' : 'btn-3d-emerald'
                                }`}
                              >
                                {isExpanded ? (
                                  <Minus className="h-3.5 w-3.5" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" />
                                )}
                                <span className="tabular-nums">{acmCount}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onSelectEmployee(zcm)}
                                title={`View all records for ${zcm.name}`}
                                aria-label={`View all records for ${zcm.name}`}
                                className="btn-3d btn-3d-amber p-2 rounded-lg cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* COLUMN 3: SAME-ZONE ACM NAMES */}
              <section className="kpi-3d rounded-2xl overflow-hidden flex flex-col min-h-[280px] max-h-[65vh] lg:max-h-none lg:h-full border-t-4 border-t-amber-500">
                <div className="px-4 py-3 bg-gradient-to-r from-[#143d32] to-[#194b3d] text-white flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-7 w-7 rounded-lg bg-amber-500/25 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-xs sm:text-sm font-extrabold truncate">
                        Same-Zone ACM Team {showAcmColumn ? `(${visibleAcms.length})` : ''}
                      </h3>
                      <p className="text-[10px] text-emerald-200/70 truncate">
                        {selectedZcm
                          ? `${selectedZcm.zone || 'Assigned Zone'}`
                          : showAllStateAcmsFallback
                          ? `All ACMs in ${stateName}`
                          : 'Select a ZCM in middle'}
                      </p>
                    </div>
                  </div>
                  {selectedZcm?.zone && (
                    <span className="px-2 py-0.5 rounded bg-teal-400/20 border border-teal-300/30 text-[10px] font-bold text-teal-100 truncate max-w-[115px]">
                      {selectedZcm.zone}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-2.5">
                  {!showAcmColumn ? (
                    <div className="p-8 text-center space-y-2.5">
                      <div className="mx-auto h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/20 border border-amber-500/25 text-amber-600 dark:text-amber-300 flex items-center justify-center">
                        <Plus className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-800 dark:text-emerald-100">
                        Click the <span className="text-emerald-700 dark:text-emerald-300">+</span> button beside any ZCM
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-emerald-200/65">
                        All ACM employees in that same zone will appear here.
                      </p>
                    </div>
                  ) : visibleAcms.length === 0 ? (
                    <div className="p-6 text-center space-y-2">
                      <p className="text-xs text-slate-500 dark:text-emerald-200/65">
                        No ACM employees found in {selectedZcm?.zone || stateName}.
                      </p>
                      {acmAllInState.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setMode('all')}
                          className="btn-3d btn-3d-amber inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                          <span>View All {stateName} Employees</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    visibleAcms.map((acm) => {
                      const key = getEmployeeKey(acm);
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-slate-200/90 dark:border-emerald-900/60 bg-white dark:bg-[#10221c] hover:border-amber-400 hover:shadow-sm p-3 flex items-center justify-between gap-2.5 transition-all"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div
                              className="h-10 w-10 rounded-xl flex items-center justify-center font-display text-xs font-extrabold text-white shadow-xs shrink-0"
                              style={{ background: getAvatarGradient(acm.name || acm.empId) }}
                            >
                              {getInitials(acm.name || acm.empId)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="font-display text-xs sm:text-[13.5px] font-extrabold text-slate-900 dark:text-white truncate">
                                {acm.name || 'Unnamed ACM'}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap mt-0.5 text-[10.5px] font-mono text-slate-500 dark:text-emerald-200/75 tabular-nums">
                                <span className="font-bold text-amber-700 dark:text-amber-300">
                                  {acm.zone || '—'}
                                </span>
                                <span>·</span>
                                <span>ID {acm.empId || '—'}</span>
                              </div>
                              {(acm.cug || acm.email) && (
                                <div className="text-[10.5px] text-slate-500 dark:text-emerald-200/60 truncate mt-0.5">
                                  {acm.cug ? acm.cug : ''}
                                  {acm.cug && acm.email ? ' · ' : ''}
                                  {acm.email ? acm.email : ''}
                                </div>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectEmployee(acm)}
                            title={`View all records for ${acm.name}`}
                            aria-label={`View all records for ${acm.name}`}
                            className="btn-3d btn-3d-amber p-2 rounded-lg cursor-pointer shrink-0"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        ) : (
          /* ALL EMPLOYEES IN STATE ATTRACTIVE GRID */
          <div className="max-w-[1440px] mx-auto h-full overflow-y-auto overscroll-contain pr-0.5">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 pb-4">
            {filteredAllStateEmployees.length === 0 ? (
              <div className="col-span-full kpi-3d rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-emerald-200/70">
                No employees matched your search in {stateName}.
              </div>
            ) : (
              filteredAllStateEmployees.map((emp, idx) => (
                <div
                  key={`${getEmployeeKey(emp)}-${idx}`}
                  className={`card-3d rounded-2xl p-4 flex flex-col justify-between gap-3 border-t-4 ${
                    (emp.role || '').toUpperCase().includes('SCM')
                      ? 'border-t-teal-500'
                      : (emp.role || '').toUpperCase().includes('ZCM')
                      ? 'border-t-emerald-500'
                      : 'border-t-amber-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="icon-3d h-11 w-11 rounded-xl flex items-center justify-center font-display text-xs font-extrabold text-white shrink-0"
                        style={{ background: getAvatarGradient(emp.name || emp.empId) }}
                      >
                        {getInitials(emp.name || emp.empId)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {emp.name || 'Unnamed Employee'}
                        </h3>
                        <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${roleBadgeStyle(
                              emp.role
                            )}`}
                          >
                            {emp.role || 'Staff'}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-emerald-200/70 tabular-nums">
                            ID {emp.empId || '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectEmployee(emp)}
                      title={`View all records for ${emp.name}`}
                      aria-label={`View all records for ${emp.name}`}
                      className="btn-3d btn-3d-amber inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-emerald-900/50 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-emerald-200/60">Zone</span>
                      <span className="font-semibold text-slate-800 dark:text-emerald-50 truncate">
                        {emp.zone || '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-emerald-200/60 flex items-center gap-1">
                        <Phone className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                        <span>Mobile</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-emerald-50 tabular-nums truncate">
                        {emp.cug || emp.personal || '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-emerald-200/60 flex items-center gap-1">
                        <Mail className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                        <span>Email</span>
                      </span>
                      <span className="text-slate-700 dark:text-emerald-100 truncate">
                        {emp.email || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

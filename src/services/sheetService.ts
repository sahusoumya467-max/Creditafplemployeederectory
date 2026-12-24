import { Employee } from '../types/employee';

export const SHEET_ID = '1IpJ1OH6ASAVritMhcaacPpysmKkilNYi7bmJwWSd_MA';
export const SHEET_NAME = 'Data';
export const DEFAULT_AUTO_SYNC_MS = 60000;

const CACHE_STORAGE_KEY = 'credit-dir-sheet-cache-v1';

interface CachedSheetData {
  employees: Employee[];
  cachedAt: number;
}

interface GvizCell {
  v?: string | number | boolean | null;
  f?: string | null;
}

interface GvizRow {
  c?: (GvizCell | null)[];
}

interface GvizColumn {
  label?: string;
}

interface GvizResponse {
  status?: string;
  table?: {
    cols?: GvizColumn[];
    rows?: GvizRow[];
  };
}

function cleanVal(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

export function sanitizePhoneHref(raw: string): string {
  const first = (raw || '').split(/[,/]/)[0]?.trim() || '';
  return first.replace(/[^\d+]/g, '');
}

export function getCachedEmployees(): CachedSheetData | null {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSheetData;
    if (Array.isArray(parsed?.employees) && parsed.employees.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveCachedEmployees(employees: Employee[]) {
  try {
    const payload: CachedSheetData = {
      employees,
      cachedAt: Date.now(),
    };
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

export function parseGvizResponse(res: GvizResponse): Employee[] {
  const cols = (res.table?.cols || []).map((c) => (c.label || '').toLowerCase().trim());
  const rows = res.table?.rows || [];

  const findIdx = (...patterns: string[]) =>
    cols.findIndex((c) => patterns.some((p) => c.includes(p)));

  const idx = {
    slNo: findIdx('sl') !== -1 ? findIdx('sl') : 0,
    role: findIdx('job role', 'role') !== -1 ? findIdx('job role', 'role') : 1,
    state: findIdx('state name') !== -1 ? findIdx('state name') : 2,
    zone: cols.findIndex((c) => c === 'zone') !== -1 ? cols.findIndex((c) => c === 'zone') : 3,
    homeState: findIdx('home state') !== -1 ? findIdx('home state') : 4,
    empId: findIdx('scm emp id', 'emp id') !== -1 ? findIdx('scm emp id', 'emp id') : 5,
    name: findIdx('employee name', 'name') !== -1 ? findIdx('employee name', 'name') : 6,
    cug: findIdx('cug') !== -1 ? findIdx('cug') : 7,
    personal: findIdx('personal') !== -1 ? findIdx('personal') : 8,
    email: cols.findIndex((c) => c === 'mail id') !== -1 ? cols.findIndex((c) => c === 'mail id') : 9,
    reportingId: findIdx('reporting emp id') !== -1 ? findIdx('reporting emp id') : 10,
    reportingName: findIdx('reporting name') !== -1 ? findIdx('reporting name') : 11,
    reportingEmail: findIdx('reporting mail') !== -1 ? findIdx('reporting mail') : 12,
    existingZone:
      cols.findIndex((c) => c === 'existing zone') !== -1
        ? cols.findIndex((c) => c === 'existing zone')
        : 13,
    existingDate:
      findIdx('existing zone allotment') !== -1 ? findIdx('existing zone allotment') : 14,
    newZone:
      cols.findIndex((c) => c === 'new zone') !== -1
        ? cols.findIndex((c) => c === 'new zone')
        : 15,
    newDate: findIdx('new zone allotment') !== -1 ? findIdx('new zone allotment') : 16,
  };

  const cell = (row: GvizRow, i: number): string => {
    if (i < 0 || !row.c || !row.c[i]) return '';
    const c = row.c[i];
    if (!c) return '';
    return cleanVal(c.f !== undefined && c.f !== null ? c.f : c.v);
  };

  const parsed: Employee[] = [];
  for (const r of rows) {
    const name = cell(r, idx.name);
    const empId = cell(r, idx.empId);
    if (!name && !empId) continue;
    if (name.toLowerCase() === 'employee name') continue;

    parsed.push({
      slNo: cell(r, idx.slNo),
      role: cell(r, idx.role),
      state: cell(r, idx.state),
      zone: cell(r, idx.zone),
      homeState: cell(r, idx.homeState),
      empId,
      name,
      cug: cell(r, idx.cug),
      personal: cell(r, idx.personal),
      email: cell(r, idx.email),
      reportingId: cell(r, idx.reportingId),
      reportingName: cell(r, idx.reportingName),
      reportingEmail: cell(r, idx.reportingEmail),
      existingZone: cell(r, idx.existingZone),
      existingDate: cell(r, idx.existingDate),
      newZone: cell(r, idx.newZone),
      newDate: cell(r, idx.newDate),
    });
  }

  return parsed;
}

function fetchGvizOnce(): Promise<Employee[]> {
  return new Promise((resolve, reject) => {
    const cbName = `__gvizCallback_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const scriptId = `gviz-directory-script-${cbName}`;
    const win = window as unknown as Record<string, unknown>;

    const cleanup = () => {
      delete win[cbName];
      const s = document.getElementById(scriptId);
      if (s) s.remove();
    };

    const timeout = window.setTimeout(() => {
      cleanup();
      reject(
        new Error(
          'Sync timed out. Ensure the Google Sheet is shared as "Anyone with the link can view".'
        )
      );
    }, 12000);

    win[cbName] = (response: GvizResponse) => {
      window.clearTimeout(timeout);
      cleanup();
      try {
        if (!response || response.status !== 'ok') {
          reject(new Error('Google Sheet returned an error status. Verify tab name is "Data".'));
          return;
        }
        const employees = parseGvizResponse(response);
        if (employees.length > 0) {
          saveCachedEmployees(employees);
        }
        resolve(employees);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to parse Google Sheet data.'));
      }
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json;responseHandler:${cbName}&sheet=${encodeURIComponent(
      SHEET_NAME
    )}&_=${Date.now()}`;
    script.onerror = () => {
      window.clearTimeout(timeout);
      cleanup();
      reject(
        new Error(
          'Could not reach Google Sheets. Check internet connectivity and public view sharing.'
        )
      );
    };
    document.head.appendChild(script);
  });
}

let inFlightFetch: Promise<Employee[]> | null = null;

export async function fetchGoogleSheetEmployees(retries = 2): Promise<Employee[]> {
  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = (async () => {
    let lastError: Error = new Error('Unable to sync with Google Sheets.');
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await fetchGvizOnce();
      } catch (err) {
        lastError = err instanceof Error ? err : new Error('Sync failed.');
        if (attempt < retries) {
          await new Promise((r) => window.setTimeout(r, 700 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  })();

  try {
    return await inFlightFetch;
  } finally {
    inFlightFetch = null;
  }
}

export function exportEmployeesCsv(employees: Employee[]): boolean {
  if (!employees.length) return false;
  const headers = [
    'SL. No',
    'Job Role',
    'State Name',
    'Zone',
    'Home State',
    'SCM Emp ID',
    'Employee Name',
    'SCM CUG number',
    'SCM Personal number',
    'Mail id',
    'Reporting Emp ID',
    'Reporting Name',
    'Reporting Mail ID',
    'Existing Zone',
    'Existing zone allotment date',
    'New zone',
    'New zone allotment date',
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = employees.map((e, i) =>
    [
      e.slNo || i + 1,
      e.role,
      e.state,
      e.zone,
      e.homeState,
      e.empId,
      e.name,
      e.cug,
      e.personal,
      e.email,
      e.reportingId,
      e.reportingName,
      e.reportingEmail,
      e.existingZone,
      e.existingDate,
      e.newZone,
      e.newDate,
    ]
      .map(esc)
      .join(',')
  );
  const csv = [headers.map(esc).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Credit_Employee_Directory_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

export function downloadEmployeeVCard(emp: Employee): void {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${emp.name || 'Employee'}`,
    `TITLE:${emp.role || 'Credit Staff'}`,
    `ORG:Credit Directory${emp.zone ? `;${emp.zone}` : ''}${emp.state ? ` (${emp.state})` : ''}`,
    emp.cug ? `TEL;TYPE=WORK,VOICE:${sanitizePhoneHref(emp.cug)}` : '',
    emp.personal ? `TEL;TYPE=CELL,VOICE:${sanitizePhoneHref(emp.personal)}` : '',
    emp.email ? `EMAIL;TYPE=WORK:${emp.email}` : '',
    `NOTE:Emp ID: ${emp.empId || 'N/A'}${emp.reportingName ? ` | Reporting To: ${emp.reportingName}` : ''}`,
    'END:VCARD',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (emp.name || emp.empId || 'contact').replace(/[^a-z0-9_-]+/gi, '_');
  a.href = url;
  a.download = `${safeName}.vcf`;
  a.click();
  URL.revokeObjectURL(url);
}

export function getInitials(name: string): string {
  if (!name) return 'NA';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)',
  'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
  'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)',
  'linear-gradient(135deg, #047857 0%, #10b981 100%)',
  'linear-gradient(135deg, #334155 0%, #64748b 100%)',
  'linear-gradient(135deg, #0f766e 0%, #0284c7 100%)',
];

export function getAvatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < (seed || '').length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

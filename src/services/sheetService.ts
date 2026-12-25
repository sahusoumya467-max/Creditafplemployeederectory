import { Employee } from '../types/employee';

export const SHEET_ID = '1IpJ1OH6ASAVritMhcaacPpysmKkilNYi7bmJwWSd_MA';
export const SHEET_NAME = 'Data';
export const DEFAULT_AUTO_SYNC_MS = 60000;

const CACHE_STORAGE_KEY = 'credit-dir-sheet-cache-v2';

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
    localStorage.removeItem('credit-dir-sheet-cache-v1');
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

  const findIdx = (...patterns: string[]) => {
    for (const p of patterns) {
      const exact = cols.findIndex((c) => c === p);
      if (exact !== -1) return exact;
      const partial = cols.findIndex((c) => c.includes(p));
      if (partial !== -1) return partial;
    }
    return -1;
  };

  const resolveIdx = (fallback: number, ...patterns: string[]) => {
    const found = findIdx(...patterns);
    return found !== -1 ? found : fallback;
  };

  const nameColIdx = (() => {
    const exactOrEmp = findIdx('employee name', 'emp name', 'staff name', 'full name');
    if (exactOrEmp !== -1) return exactOrEmp;
    const genericName = cols.findIndex(
      (c) =>
        (c === 'name' || c.includes('name')) &&
        !c.includes('state') &&
        !c.includes('reporting')
    );
    return genericName !== -1 ? genericName : 6;
  })();

  const idx = {
    slNo: resolveIdx(0, 'sl'),
    role: resolveIdx(1, 'job role', 'role'),
    state: resolveIdx(2, 'state name'),
    zone: resolveIdx(3, 'zone'),
    homeState: resolveIdx(4, 'home state'),
    empId: resolveIdx(5, 'scm emp id', 'emp id'),
    name: nameColIdx,
    cug: resolveIdx(7, 'cug'),
    personal: resolveIdx(8, 'personal'),
    email: resolveIdx(9, 'mail id', 'email'),
    reportingId: resolveIdx(10, 'reporting emp id'),
    reportingName: resolveIdx(11, 'reporting name'),
    reportingEmail: resolveIdx(12, 'reporting mail'),
    existingZone: resolveIdx(13, 'existing zone'),
    existingDate: resolveIdx(14, 'existing zone allotment'),
    newZone: resolveIdx(15, 'new zone'),
    newDate: resolveIdx(16, 'new zone allotment'),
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

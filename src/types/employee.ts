export interface Employee {
  slNo: string;
  role: string;
  state: string;
  zone: string;
  homeState: string;
  empId: string;
  name: string;
  cug: string;
  personal: string;
  email: string;
  reportingId: string;
  reportingName: string;
  reportingEmail: string;
  existingZone: string;
  existingDate: string;
  newZone: string;
  newDate: string;
}

export function getEmployeeKey(emp: Employee): string {
  return (emp.empId || emp.email || emp.name || emp.slNo || '').trim().toLowerCase();
}

export type SyncState = 'connecting' | 'syncing' | 'synced' | 'error';

export type WorkspaceTab = 'overview' | 'cards' | 'table' | 'hierarchy';

export type SortKey = 'empId' | 'name' | 'role' | 'state' | 'zone' | 'reportingName';

export interface FilterState {
  query: string;
  role: string;
  state: string;
  zone: string;
  manager: string;
  starredOnly: boolean;
}

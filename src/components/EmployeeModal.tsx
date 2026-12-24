import { useEffect } from 'react';
import { Copy, Mail, Phone, Star, UserPlus, X } from 'lucide-react';
import { Employee } from '../types/employee';
import {
  downloadEmployeeVCard,
  getAvatarGradient,
  getInitials,
  sanitizePhoneHref,
} from '../services/sheetService';

interface EmployeeModalProps {
  employee: Employee | null;
  onClose: () => void;
  onCopy: (value: string, label: string) => void;
  isFavorite: boolean;
  onToggleFavorite: (emp: Employee) => void;
  onSavedContact: (name: string) => void;
}

export function EmployeeModal({
  employee,
  onClose,
  onCopy,
  isFavorite,
  onToggleFavorite,
  onSavedContact,
}: EmployeeModalProps) {
  useEffect(() => {
    if (!employee) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [employee, onClose]);

  if (!employee) return null;

  const phoneRaw = employee.cug || employee.personal;
  const phoneHref = sanitizePhoneHref(phoneRaw);

  const DetailField = ({
    label,
    value,
    copyable = false,
    mono = false,
  }: {
    label: string;
    value: string;
    copyable?: boolean;
    mono?: boolean;
  }) => (
    <div className="rounded-xl border border-slate-200/80 dark:border-emerald-900/60 bg-slate-50/75 dark:bg-[#0d1d19] p-3.5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-slate-500 dark:text-emerald-200/60">
          {label}
        </div>
        <div
          className={`text-sm font-semibold text-slate-900 dark:text-emerald-50 mt-0.5 break-all ${
            mono ? 'font-mono tabular-nums' : ''
          }`}
        >
          {value || '—'}
        </div>
      </div>
      {copyable && value && (
        <button
          onClick={() => onCopy(value, label)}
          title={`Copy ${label}`}
          aria-label={`Copy ${label}`}
          className="p-2 rounded-lg text-slate-500 dark:text-emerald-300/70 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/60 transition-colors shrink-0"
        >
          <Copy className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#11231e] border border-slate-200 dark:border-emerald-900/70 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-5 bg-white/95 dark:bg-[#11231e]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-emerald-900/60">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="icon-3d h-13 w-13 rounded-2xl flex items-center justify-center font-display font-bold text-base text-white shrink-0"
              style={{ background: getAvatarGradient(employee.name || employee.empId) }}
            >
              {getInitials(employee.name)}
            </div>
            <div className="min-w-0">
              <h2
                id="employee-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate"
              >
                {employee.name || 'Unnamed Employee'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-emerald-200/75 mt-0.5 flex-wrap">
                {employee.role && (
                  <span className="font-semibold text-teal-700 dark:text-teal-300">
                    {employee.role}
                  </span>
                )}
                {employee.empId && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Emp ID: {employee.empId}</span>
                  </>
                )}
                {employee.state && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{employee.state}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(employee)}
              aria-label={isFavorite ? 'Remove from starred contacts' : 'Star contact'}
              className={`p-2 rounded-xl border transition-colors ${
                isFavorite
                  ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/50 dark:border-amber-700 text-amber-500'
                  : 'border-slate-200 dark:border-emerald-900/60 bg-slate-50 dark:bg-[#152c26] text-slate-500 dark:text-emerald-200 hover:text-amber-500'
              }`}
            >
              <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
            </button>
            <button
              onClick={onClose}
              aria-label="Close employee details"
              className="p-2 rounded-xl border border-slate-200 dark:border-emerald-900/60 bg-slate-50 dark:bg-[#152c26] text-slate-600 dark:text-emerald-200 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Quick Direct Actions */}
          <div className="flex flex-wrap gap-2.5">
            {phoneHref && (
              <a
                href={`tel:${phoneHref}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white shadow-xs transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>Call {phoneRaw}</span>
              </a>
            )}
            {employee.email && (
              <a
                href={`mailto:${employee.email}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-emerald-900/70 bg-slate-50 dark:bg-[#152c26] text-slate-800 dark:text-emerald-100 hover:border-teal-600 transition-colors"
              >
                <Mail className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <span>Send Email</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                downloadEmployeeVCard(employee);
                onSavedContact(employee.name || employee.empId || 'Contact');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-emerald-900/70 bg-slate-50 dark:bg-[#152c26] text-slate-800 dark:text-emerald-100 hover:border-teal-600 transition-colors"
            >
              <UserPlus className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Save Contact (.vcf)</span>
            </button>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-3">
              Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField label="CUG Number" value={employee.cug} copyable mono />
              <DetailField label="Personal Number" value={employee.personal} copyable mono />
              <DetailField label="Email ID" value={employee.email} copyable />
              <DetailField label="Home State" value={employee.homeState} />
            </div>
          </div>

          {/* Reporting Hierarchy */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-3">
              Reporting Hierarchy
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField label="Reporting Emp ID" value={employee.reportingId} mono />
              <DetailField label="Reporting Manager" value={employee.reportingName} />
              <div className="sm:col-span-2">
                <DetailField label="Reporting Mail ID" value={employee.reportingEmail} copyable />
              </div>
            </div>
          </div>

          {/* Zone & Allotment Details */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-3">
              Zone &amp; Allotment Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailField label="Current Zone" value={employee.zone} />
              <DetailField label="Existing Zone" value={employee.existingZone} />
              <DetailField
                label="Existing Zone Allotment Date"
                value={employee.existingDate}
                mono
              />
              <DetailField label="New Zone" value={employee.newZone} />
              <div className="sm:col-span-2">
                <DetailField
                  label="New Zone Allotment Date"
                  value={employee.newDate}
                  mono
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

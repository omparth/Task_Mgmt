import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/formatters';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const PRIORITY_STYLES = {
  LOW: 'bg-slate-100 text-slate-700 border-slate-200',
  MEDIUM: 'bg-orange-50 text-orange-700 border-orange-200',
  HIGH: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
      STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
    }`}
  >
    {STATUS_LABELS[status] || status}
  </span>
);

export const PriorityBadge = ({ priority }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
      PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-700 border-slate-200'
    }`}
  >
    {PRIORITY_LABELS[priority] || priority}
  </span>
);

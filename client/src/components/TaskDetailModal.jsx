import { PriorityBadge, StatusBadge } from './StatusBadge';
import { STATUS_OPTIONS, formatDate } from '../utils/formatters';

const TaskDetailModal = ({ task, onClose, onStatusChange, updatingStatus }) => {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div>
            <p className="font-medium text-slate-500">Description</p>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
            <div>
              <p className="font-medium text-slate-500">Assigned To</p>
              <p className="mt-0.5 text-slate-800">
                {task.assignedTo?.name || '—'}
                {task.assignedTo?.email ? (
                  <span className="block text-xs text-slate-500">{task.assignedTo.email}</span>
                ) : null}
              </p>
            </div>
            <div>
              <p className="font-medium text-slate-500">Created By</p>
              <p className="mt-0.5 text-slate-800">{task.createdBy?.name || '—'}</p>
            </div>
            <div>
              <p className="font-medium text-slate-500">Due Date</p>
              <p className="mt-0.5 text-slate-800">{formatDate(task.dueDate)}</p>
            </div>
            <div>
              <p className="font-medium text-slate-500">Created On</p>
              <p className="mt-0.5 text-slate-800">{formatDate(task.createdAt)}</p>
            </div>
          </div>

          {onStatusChange ? (
            <div className="border-t border-slate-100 pt-3">
              <label
                htmlFor="modal-status-select"
                className="block font-medium text-slate-700"
              >
                Update Status
              </label>
              <select
                id="modal-status-select"
                value={task.status}
                disabled={updatingStatus}
                onChange={(e) => onStatusChange(task._id, e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;

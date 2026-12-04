import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { PriorityBadge } from '../components/StatusBadge';
import { getDashboardStats } from '../services/dashboardService';
import { getTasks, updateTaskStatus } from '../services/taskService';
import { STATUS_OPTIONS, formatDate, getErrorMessage } from '../utils/formatters';

const EmployeeDashboard = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, tasksData] = await Promise.all([
        getDashboardStats(),
        getTasks({ page: 1, limit: 5 }),
      ]);
      setStats(statsData.stats);
      setRecentTasks(tasksData.tasks);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingId(taskId);
    setError('');
    try {
      await updateTaskStatus(taskId, newStatus);
      await fetchDashboard();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Employee Dashboard</h2>
            <p className="mt-1 text-sm text-slate-500">
              Summary of tasks currently assigned to you
            </p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View All My Tasks
          </Link>
        </div>

        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Assigned Tasks" value={stats.total} tone="slate" />
            <StatCard label="Pending Tasks" value={stats.pending} tone="amber" />
            <StatCard label="In Progress Tasks" value={stats.inProgress} tone="blue" />
            <StatCard label="Completed Tasks" value={stats.completed} tone="emerald" />
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">Recent Assigned Tasks</h3>
            <Link to="/tasks" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
              See all
            </Link>
          </div>

          {loading ? (
            <div className="p-6 text-center text-sm text-slate-500">Loading tasks...</div>
          ) : recentTasks.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No tasks have been assigned to you yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Due Date</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {recentTasks.map((task) => (
                    <tr key={task._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-medium text-slate-900">{task.title}</td>
                      <td className="px-5 py-3.5">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{formatDate(task.dueDate)}</td>
                      <td className="px-5 py-3.5">
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          disabled={updatingId === task._id}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeDashboard;

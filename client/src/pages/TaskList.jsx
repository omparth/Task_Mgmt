import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import { PriorityBadge } from '../components/StatusBadge';
import TaskDetailModal from '../components/TaskDetailModal';
import { useAuth } from '../context/AuthContext';
import { deleteTask, getTasks, updateTaskStatus } from '../services/taskService';
import { getEmployees } from '../services/userService';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  formatDate,
  getErrorMessage,
} from '../utils/formatters';

const PAGE_LIMIT = 10;

const TaskList = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatusId, setUpdatingStatusId] = useState('');

  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load employees list for Admin filter
  useEffect(() => {
    if (!isAdmin) return;
    getEmployees()
      .then((data) => setEmployees(data.employees || []))
      .catch(() => setEmployees([]));
  }, [isAdmin]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTasks({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        assignedTo: isAdmin ? employeeFilter : undefined,
        page: currentPage,
        limit: PAGE_LIMIT,
      });

      setTasks(data.tasks || []);
      setCurrentPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 0);
      setTotalRecords(data.totalRecords || 0);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch tasks.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, employeeFilter, currentPage, isAdmin]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setEmployeeFilter('');
    setCurrentPage(1);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingStatusId(taskId);
    setError('');
    try {
      const data = await updateTaskStatus(taskId, newStatus);
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(data.task);
      }
      await fetchTasks();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setUpdatingStatusId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    setError('');
    try {
      await deleteTask(taskToDelete._id);
      setTaskToDelete(null);

      if (tasks.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(
    searchInput || statusFilter || priorityFilter || (isAdmin && employeeFilter)
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              {isAdmin ? 'All Tasks' : 'My Tasks'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isAdmin
                ? 'Manage, assign, and track tasks across all employees'
                : 'View your assigned tasks and update their progress'}
            </p>
          </div>

          {isAdmin ? (
            <Link
              to="/tasks/create"
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              + Create Task
            </Link>
          ) : null}
        </div>

        {/* Search & Filters */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div
            className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
              isAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
            }`}
          >
            <div className={isAdmin ? 'lg:col-span-2' : 'lg:col-span-2'}>
              <label htmlFor="task-search" className="sr-only">
                Search by title
              </label>
              <input
                id="task-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search tasks by title..."
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={handleFilterChange(setStatusFilter)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Statuses</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="priority-filter" className="sr-only">
                Filter by priority
              </label>
              <select
                id="priority-filter"
                value={priorityFilter}
                onChange={handleFilterChange(setPriorityFilter)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Priorities</option>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {isAdmin ? (
              <div>
                <label htmlFor="employee-filter" className="sr-only">
                  Filter by employee
                </label>
                <select
                  id="employee-filter"
                  value={employeeFilter}
                  onChange={handleFilterChange(setEmployeeFilter)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {hasActiveFilters ? (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
              >
                Clear all filters
              </button>
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {/* Task Table */}
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No tasks found</p>
              <p className="mt-1 text-sm text-slate-500">
                {hasActiveFilters
                  ? 'Try adjusting your search or filter criteria.'
                  : isAdmin
                    ? 'Get started by creating a new task.'
                    : 'You do not have any assigned tasks yet.'}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset Filters
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Title</th>
                      <th className="px-5 py-3">{isAdmin ? 'Assigned To' : 'Created By'}</th>
                      <th className="px-5 py-3">Priority</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Due Date</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {tasks.map((task) => (
                      <tr key={task._id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => setSelectedTask(task)}
                            className="text-left font-medium text-slate-900 hover:text-indigo-600"
                          >
                            {task.title}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {isAdmin
                            ? task.assignedTo?.name || '—'
                            : task.createdBy?.name || '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            aria-label={`Status for ${task.title}`}
                            value={task.status}
                            disabled={updatingStatusId === task._id}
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
                        <td className="px-5 py-3.5 text-slate-600">
                          {formatDate(task.dueDate)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedTask(task)}
                              className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              View
                            </button>
                            {isAdmin ? (
                              <>
                                <Link
                                  to={`/tasks/edit/${task._id}`}
                                  className="rounded border border-indigo-200 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                                >
                                  Edit
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setTaskToDelete(task)}
                                  className="rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalRecords={totalRecords}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </>
          )}
        </div>
      </div>

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
        updatingStatus={Boolean(selectedTask && updatingStatusId === selectedTask._id)}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </DashboardLayout>
  );
};

export default TaskList;

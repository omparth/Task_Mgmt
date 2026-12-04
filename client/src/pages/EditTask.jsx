import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import TaskForm from '../components/TaskForm';
import { getTaskById, updateTask } from '../services/taskService';
import { getEmployees } from '../services/userService';
import { getErrorMessage } from '../utils/formatters';

const EditTask = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const [taskData, employeesData] = await Promise.all([
          getTaskById(id),
          getEmployees(),
        ]);
        setTask(taskData.task);
        setEmployees(employeesData.employees || []);
      } catch (err) {
        setLoadError(getErrorMessage(err, 'Failed to load task details.'));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleSubmit = async (formValues) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await updateTask(id, formValues);
      navigate('/tasks');
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to update task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Edit Task</h2>
          <p className="mt-1 text-sm text-slate-500">
            Update task details, assignee, priority, status, or due date
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">Loading task...</div>
          ) : loadError ? (
            <div className="space-y-4">
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {loadError}
              </div>
              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Back to Tasks
              </button>
            </div>
          ) : (
            <TaskForm
              initialValues={task}
              employees={employees}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/tasks')}
              submitLabel="Update Task"
              submitting={submitting}
              serverError={submitError}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EditTask;

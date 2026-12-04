import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import TaskForm from '../components/TaskForm';
import { createTask } from '../services/taskService';
import { getEmployees } from '../services/userService';
import { getErrorMessage } from '../utils/formatters';

const CreateTask = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const data = await getEmployees();
        setEmployees(data.employees || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load employees.'));
      } finally {
        setLoadingEmployees(false);
      }
    };

    loadEmployees();
  }, []);

  const handleSubmit = async (formValues) => {
    setSubmitting(true);
    setError('');
    try {
      await createTask(formValues);
      navigate('/tasks');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Create Task</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create a new task and assign it to an employee
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          {loadingEmployees ? (
            <div className="py-8 text-center text-sm text-slate-500">Loading employees...</div>
          ) : (
            <TaskForm
              employees={employees}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/tasks')}
              submitLabel="Create Task"
              submitting={submitting}
              serverError={error}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CreateTask;

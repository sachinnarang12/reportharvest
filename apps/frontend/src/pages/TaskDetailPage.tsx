import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import api from '../lib/api';

interface TaskDetail {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  plainTextInstructions: string;
  structuredSteps: any[];
  timeoutMinutes: number;
  retryAttempts: number;
  portal: { id: string; name: string; url: string };
  runs: Array<{
    id: string;
    status: string;
    startedAt?: string;
    completedAt?: string;
    durationMs?: number;
    errorMessage?: string;
    createdAt: string;
  }>;
  schedules: Array<{
    id: string;
    name: string;
    cronExpression: string;
    isActive: boolean;
    nextRunAt?: string;
  }>;
}

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState('');

  const loadTask = async () => {
    try {
      const [taskRes, runsRes] = await Promise.all([
        api.get(`/tasks/${id}`),
        api.get(`/tasks/${id}/runs`),
      ]);
      setTask(taskRes.data.data);
      setRuns(runsRes.data.data || []);
    } catch {
      setError('Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTask(); }, [id]);

  const handleExecute = async () => {
    setExecuting(true);
    setError('');
    try {
      await api.post(`/tasks/${id}/execute`);
      await loadTask();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to execute');
    } finally {
      setExecuting(false);
    }
  };

  if (loading) {
    return <Layout><p className="text-gray-500">Loading...</p></Layout>;
  }

  if (!task) {
    return <Layout><p className="text-red-500">Task not found</p></Layout>;
  }

  return (
    <Layout>
      <div className="mb-4">
        <Link to="/tasks" className="text-blue-600 hover:underline text-sm">&larr; Back to Tasks</Link>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-3xl font-bold">{task.name}</h2>
          <p className="text-gray-500 mt-1">Portal: {task.portal.name} ({task.portal.url})</p>
          {task.description && <p className="text-gray-400 mt-1">{task.description}</p>}
        </div>
        <button
          onClick={handleExecute}
          disabled={executing}
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
        >
          {executing ? 'Running...' : 'Run Now'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="font-bold mb-3">Instructions</h3>
          <pre className="whitespace-pre-wrap text-sm text-gray-600 bg-gray-50 p-3 rounded">
            {task.plainTextInstructions}
          </pre>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="font-bold mb-3">Settings</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className={task.isActive ? 'text-green-600' : 'text-gray-400'}>
                {task.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Timeout</span>
              <span>{task.timeoutMinutes} minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Retry Attempts</span>
              <span>{task.retryAttempts}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Structured Steps</span>
              <span>{task.structuredSteps?.length || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {task.schedules.length > 0 && (
        <div className="bg-white rounded-lg shadow p-5 mb-6">
          <h3 className="font-bold mb-3">Schedules</h3>
          <div className="space-y-2">
            {task.schedules.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <span className="font-medium">{s.name}</span>
                  <span className="text-gray-500 text-sm ml-2">({s.cronExpression})</span>
                </div>
                <div className="flex items-center gap-3">
                  {s.nextRunAt && (
                    <span className="text-xs text-gray-400">
                      Next: {new Date(s.nextRunAt).toLocaleString()}
                    </span>
                  )}
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {s.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="font-bold mb-3">Execution History</h3>
        {runs.length === 0 ? (
          <p className="text-gray-500 text-sm">No runs yet. Click "Run Now" to execute this task.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 px-3 font-medium text-gray-500">Status</th>
                  <th className="py-2 px-3 font-medium text-gray-500">Started</th>
                  <th className="py-2 px-3 font-medium text-gray-500">Duration</th>
                  <th className="py-2 px-3 font-medium text-gray-500">Error</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} className="border-b last:border-0">
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        run.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                        run.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                        run.status === 'RUNNING' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {run.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-gray-600">
                      {run.startedAt ? new Date(run.startedAt).toLocaleString() : '-'}
                    </td>
                    <td className="py-2 px-3 text-gray-600">
                      {run.durationMs ? `${(run.durationMs / 1000).toFixed(1)}s` : '-'}
                    </td>
                    <td className="py-2 px-3 text-red-500 text-xs max-w-xs truncate">
                      {run.errorMessage || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}

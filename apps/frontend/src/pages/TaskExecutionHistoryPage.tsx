import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';

interface TaskRun {
  id: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
  errorMessage: string | null;
  triggeredBy: string;
  retryCount: number;
  createdAt: string;
  _count?: { files: number };
}

const statusColors = {
  PENDING: 'bg-gray-200 text-gray-800',
  RUNNING: 'bg-blue-200 text-blue-800',
  COMPLETED: 'bg-green-200 text-green-800',
  FAILED: 'bg-red-200 text-red-800',
  CANCELLED: 'bg-yellow-200 text-yellow-800',
};

const statusIcons = {
  PENDING: '⏳',
  RUNNING: '🔄',
  COMPLETED: '✅',
  FAILED: '❌',
  CANCELLED: '⛔',
};

export function TaskExecutionHistoryPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [runs, setRuns] = useState<TaskRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const fetchRuns = async () => {
      try {
        const res = await api.get(`/task-runs?taskId=${taskId}&page=${page}`);
        setRuns(res.data.data);
        setTotalPages(res.data.meta.totalPages);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'Failed to load execution history');
      } finally {
        setLoading(false);
      }
    };

    fetchRuns();

    // Auto-refresh if there are running tasks
    const hasRunning = runs.some((r) => r.status === 'RUNNING' || r.status === 'PENDING');
    if (autoRefresh && hasRunning) {
      const interval = setInterval(fetchRuns, 3000);
      return () => clearInterval(interval);
    }
  }, [taskId, page, autoRefresh]);

  if (loading) {
    return <div className="p-8 text-center">Loading execution history...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
      >
        ← Go Back
      </button>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Task Execution History</h1>
            <p className="text-gray-600">Task ID: {taskId}</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-4 py-2 rounded font-semibold ${
                autoRefresh
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            >
              {autoRefresh ? '🔄 Auto-Refresh' : '⏸ Paused'}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-4 bg-red-100 border-l-4 border-red-500 rounded">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Execution List */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {runs.length === 0 ? (
            <div className="p-8 text-center text-gray-600">
              No task executions yet. Run the task to see results here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 border-b-2">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold">Status</th>
                    <th className="px-6 py-3 text-left font-semibold">Started</th>
                    <th className="px-6 py-3 text-left font-semibold">Duration</th>
                    <th className="px-6 py-3 text-left font-semibold">Triggered By</th>
                    <th className="px-6 py-3 text-left font-semibold">Files</th>
                    <th className="px-6 py-3 text-left font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr
                      key={run.id}
                      className="border-b hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => navigate(`/task-runs/${run.id}`)}
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full font-semibold ${
                            statusColors[run.status]
                          }`}
                        >
                          {statusIcons[run.status]} {run.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {run.startedAt
                          ? new Date(run.startedAt).toLocaleString()
                          : 'Not started'}
                      </td>
                      <td className="px-6 py-4">
                        {run.durationMs ? `${(run.durationMs / 1000).toFixed(2)}s` : '-'}
                      </td>
                      <td className="px-6 py-4">
                        {run.triggeredBy === 'manual' ? '👤 Manual' : '⏰ Scheduled'}
                      </td>
                      <td className="px-6 py-4">
                        {run._count && run._count.files > 0 ? (
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded">
                            📄 {run._count.files}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/task-runs/${run.id}`);
                          }}
                          className="text-blue-600 hover:underline font-semibold"
                        >
                          View Details →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
            >
              ← Previous
            </button>
            <div className="px-4 py-2 bg-gray-100 rounded">
              Page {page} of {totalPages}
            </div>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

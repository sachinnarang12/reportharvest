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
  task: {
    id: string;
    name: string;
  };
  stepResults?: any[];
  screenshots?: any[];
  files?: any[];
}

const statusColors = {
  PENDING: 'bg-gray-100 text-gray-800',
  RUNNING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-yellow-100 text-yellow-800',
};

const statusIcons = {
  PENDING: '⏳',
  RUNNING: '🔄',
  COMPLETED: '✅',
  FAILED: '❌',
  CANCELLED: '⛔',
};

export function TaskRunDetailPage() {
  const { runId } = useParams<{ runId: string }>();
  const navigate = useNavigate();
  const [run, setRun] = useState<TaskRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timer | null>(null);

  useEffect(() => {
    const fetchTaskRun = async () => {
      try {
        const res = await api.get(`/task-runs/${runId}`);
        setRun(res.data.data);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'Failed to load task execution');
      } finally {
        setLoading(false);
      }
    };

    fetchTaskRun();

    // Auto-refresh if task is still running
    const interval = setInterval(() => {
      fetchTaskRun();
    }, 2000); // Refresh every 2 seconds

    setRefreshInterval(interval);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [runId]);

  if (loading) {
    return <div className="p-8 text-center">Loading task execution details...</div>;
  }

  if (error || !run) {
    return (
      <div className="p-8">
        <div className="text-red-600 mb-4">{error || 'Failed to load task execution'}</div>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Go Back
        </button>
      </div>
    );
  }

  const isRunning = run.status === 'RUNNING' || run.status === 'PENDING';
  const duration = run.durationMs ? `${(run.durationMs / 1000).toFixed(2)}s` : '-';
  const startTime = run.startedAt ? new Date(run.startedAt).toLocaleString() : '-';
  const endTime = run.completedAt ? new Date(run.completedAt).toLocaleString() : '-';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
      >
        ← Go Back
      </button>

      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">{run.task.name}</h1>
            <p className="text-gray-600">Execution ID: {run.id}</p>
          </div>
          <div className={`px-6 py-3 rounded-lg text-2xl font-bold ${statusColors[run.status]}`}>
            {statusIcons[run.status]} {run.status}
          </div>
        </div>

        {/* Status Indicator with Animation */}
        {isRunning && (
          <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <div className="flex items-center">
              <div className="animate-spin mr-3">🔄</div>
              <p className="text-blue-700 font-semibold">
                Task is running... Check back for updates
              </p>
            </div>
          </div>
        )}

        {/* Timing Information */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-gray-600 text-sm">Started</p>
            <p className="font-mono text-sm">{startTime}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-gray-600 text-sm">Completed</p>
            <p className="font-mono text-sm">{endTime}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-gray-600 text-sm">Duration</p>
            <p className="font-mono text-sm font-bold">{duration}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded">
            <p className="text-gray-600 text-sm">Retries</p>
            <p className="font-mono text-sm">{run.retryCount}</p>
          </div>
        </div>

        {/* Error Message */}
        {run.errorMessage && (
          <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 rounded">
            <p className="text-red-700 font-semibold mb-2">Error Details:</p>
            <p className="text-red-600 font-mono text-sm whitespace-pre-wrap">
              {run.errorMessage}
            </p>
          </div>
        )}

        {/* Step Results */}
        {run.stepResults && run.stepResults.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Execution Steps</h2>
            <div className="space-y-3">
              {(run.stepResults as any[]).map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start p-4 bg-gray-50 rounded border-l-4 border-blue-500"
                >
                  <span className="text-2xl mr-4">{step.status === 'success' ? '✅' : '❌'}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{step.description}</p>
                    {step.result && <p className="text-gray-600">{step.result}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Screenshots */}
        {run.screenshots && run.screenshots.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Screenshots</h2>
            <div className="grid grid-cols-2 gap-4">
              {(run.screenshots as any[]).map((screenshot, idx) => (
                <div key={idx} className="bg-gray-100 rounded overflow-hidden">
                  <img
                    src={screenshot.url || screenshot.data}
                    alt={`Screenshot ${idx + 1}`}
                    className="w-full h-auto"
                  />
                  <p className="text-center text-sm text-gray-600 p-2">{screenshot.caption}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files Downloaded */}
        {run.files && run.files.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Downloaded Files</h2>
            <div className="space-y-2">
              {(run.files as any[]).map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded border border-gray-200"
                >
                  <div>
                    <p className="font-semibold">{file.name}</p>
                    <p className="text-sm text-gray-600">
                      {(file.sizeBytes / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  {file.downloadUrl && (
                    <a
                      href={file.downloadUrl}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Download
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4 mt-8">
          {run.status === 'FAILED' && (
            <button
              onClick={async () => {
                try {
                  const res = await api.post(`/task-runs/${run.id}/retry`);
                  setRun(res.data.data);
                  alert('Task retry queued!');
                } catch (err: any) {
                  alert('Failed to retry task');
                }
              }}
              className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-semibold"
            >
              🔄 Retry Failed Task
            </button>
          )}
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-gray-300 rounded-lg hover:bg-gray-400 font-semibold"
          >
            Back to Results
          </button>
        </div>
      </div>
    </div>
  );
}

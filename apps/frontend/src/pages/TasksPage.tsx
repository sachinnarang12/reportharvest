import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import api from '../lib/api';

interface Task {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  plainTextInstructions: string;
  portal: { id: string; name: string; url: string };
  _count: { runs: number; schedules: number };
  createdAt: string;
}

interface Portal {
  id: string;
  name: string;
  url: string;
}

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [portals, setPortals] = useState<Portal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [executing, setExecuting] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [portalId, setPortalId] = useState('');
  const [instructions, setInstructions] = useState('');

  const loadData = async () => {
    try {
      const [tasksRes, portalsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/portals'),
      ]);
      setTasks(tasksRes.data.data || []);
      setPortals(portalsRes.data.data || []);
    } catch {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await api.post('/tasks', {
        name,
        description: description || undefined,
        portalId,
        plainTextInstructions: instructions,
      });
      setName(''); setDescription(''); setPortalId(''); setInstructions('');
      setShowForm(false);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleExecute = async (taskId: string) => {
    setExecuting(taskId);
    setError('');
    try {
      const res = await api.post(`/tasks/${taskId}/execute`);
      alert(`Task execution started! Run ID: ${res.data.data.taskRunId}`);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to execute task');
    } finally {
      setExecuting(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      await loadData();
    } catch {
      setError('Failed to delete task');
    }
  };

  if (loading) {
    return <Layout><p className="text-gray-500">Loading tasks...</p></Layout>;
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Tasks</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancel' : '+ Create Task'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
          <button onClick={() => setError('')} className="float-right font-bold">x</button>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-bold mb-4">Create New Task</h3>
          {portals.length === 0 ? (
            <p className="text-gray-500">
              You need to <Link to="/portals" className="text-blue-600 underline">add a portal</Link> first.
            </p>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Task Name</label>
                  <input
                    value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Download Monthly Report"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Portal</label>
                  <select
                    value={portalId} onChange={(e) => setPortalId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="">Select a portal...</option>
                    {portals.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.url})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input
                  value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Optional short description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Instructions (plain English)</label>
                <textarea
                  value={instructions} onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-32"
                  placeholder="Describe what you want the automation to do, step by step. For example:&#10;1. Log in to the portal&#10;2. Navigate to Reports > Monthly Summary&#10;3. Set the date range to last month&#10;4. Click Export as CSV&#10;5. Download the file"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Describe the task in plain English. Claude AI will interpret and execute the steps.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create Task'}
              </button>
            </form>
          )}
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg mb-4">No tasks yet</p>
          <p className="text-gray-400">Create a task to start automating your portal workflows.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {tasks.map((task) => (
            <div key={task.id} className="bg-white rounded-lg shadow p-5">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Link to={`/tasks/${task.id}`} className="font-bold text-lg hover:text-blue-600">
                      {task.name}
                    </Link>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      task.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {task.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm mt-1">Portal: {task.portal.name}</p>
                  {task.description && <p className="text-gray-400 text-sm">{task.description}</p>}
                  <p className="text-gray-400 text-xs mt-2">
                    {task._count.runs} run(s) | {task._count.schedules} schedule(s)
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleExecute(task.id)}
                    disabled={executing === task.id}
                    className="px-3 py-1.5 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 disabled:opacity-50"
                  >
                    {executing === task.id ? 'Running...' : 'Run Now'}
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="mt-3 p-3 bg-gray-50 rounded text-sm text-gray-600 max-h-20 overflow-hidden">
                {task.plainTextInstructions}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

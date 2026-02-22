import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import api from '../lib/api';

interface Schedule {
  id: string;
  name: string;
  cronExpression: string;
  timezone: string;
  isActive: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
  task: { id: string; name: string; portal?: { name: string } };
}

interface Task {
  id: string;
  name: string;
  portal: { name: string };
}

const CRON_PRESETS = [
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Every day at 8am', value: '0 8 * * *' },
  { label: 'Every weekday at 8am', value: '0 8 * * 1-5' },
  { label: 'Every Monday at 9am', value: '0 9 * * 1' },
  { label: 'First of month at 8am', value: '0 8 1 * *' },
  { label: 'Custom', value: '' },
];

export function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [taskId, setTaskId] = useState('');
  const [cronExpression, setCronExpression] = useState('0 8 * * 1-5');
  const [timezone, setTimezone] = useState('UTC');
  const [selectedPreset, setSelectedPreset] = useState('0 8 * * 1-5');

  const loadData = async () => {
    try {
      const [schedRes, tasksRes] = await Promise.all([
        api.get('/schedules'),
        api.get('/tasks'),
      ]);
      setSchedules(schedRes.data.data || []);
      setTasks(tasksRes.data.data || []);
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
      await api.post('/schedules', {
        name,
        taskId,
        cronExpression,
        timezone,
      });
      setName(''); setTaskId(''); setCronExpression('0 8 * * 1-5');
      setShowForm(false);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create schedule');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await api.put(`/schedules/${id}`, { isActive: !isActive });
      await loadData();
    } catch {
      setError('Failed to update schedule');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this schedule?')) return;
    try {
      await api.delete(`/schedules/${id}`);
      await loadData();
    } catch {
      setError('Failed to delete schedule');
    }
  };

  if (loading) {
    return <Layout><p className="text-gray-500">Loading schedules...</p></Layout>;
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Schedules</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancel' : '+ Create Schedule'}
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
          <h3 className="text-lg font-bold mb-4">Create Schedule</h3>
          {tasks.length === 0 ? (
            <p className="text-gray-500">You need to create a task first.</p>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Schedule Name</label>
                  <input
                    value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Weekly Report Download"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Task</label>
                  <select
                    value={taskId} onChange={(e) => setTaskId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  >
                    <option value="">Select a task...</option>
                    {tasks.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Frequency</label>
                  <select
                    value={selectedPreset}
                    onChange={(e) => {
                      setSelectedPreset(e.target.value);
                      if (e.target.value) setCronExpression(e.target.value);
                    }}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {CRON_PRESETS.map((p) => (
                      <option key={p.label} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cron Expression</label>
                  <input
                    value={cronExpression} onChange={(e) => setCronExpression(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                    placeholder="0 8 * * 1-5"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">min hour day month weekday</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Timezone</label>
                  <input
                    value={timezone} onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="UTC"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create Schedule'}
              </button>
            </form>
          )}
        </div>
      )}

      {schedules.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg mb-4">No schedules yet</p>
          <p className="text-gray-400">Schedule tasks to run automatically on a recurring basis.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {schedules.map((schedule) => (
            <div key={schedule.id} className="bg-white rounded-lg shadow p-5 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-bold">{schedule.name}</h3>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    schedule.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {schedule.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-gray-500 text-sm mt-1">
                  Task: {schedule.task.name}
                  {schedule.task.portal && ` | Portal: ${schedule.task.portal.name}`}
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  <span className="font-mono bg-gray-50 px-1 rounded">{schedule.cronExpression}</span>
                  <span className="ml-2">({schedule.timezone})</span>
                </p>
                {schedule.nextRunAt && (
                  <p className="text-gray-400 text-xs mt-1">
                    Next run: {new Date(schedule.nextRunAt).toLocaleString()}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleToggle(schedule.id, schedule.isActive)}
                  className={`px-3 py-1.5 rounded-md text-sm ${
                    schedule.isActive
                      ? 'text-yellow-600 hover:bg-yellow-50'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                >
                  {schedule.isActive ? 'Pause' : 'Resume'}
                </button>
                <button
                  onClick={() => handleDelete(schedule.id)}
                  className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

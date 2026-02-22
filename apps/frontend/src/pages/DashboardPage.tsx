import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import api from '../lib/api';

export function DashboardPage() {
  const [stats, setStats] = useState({ portals: 0, tasks: 0, runs: 0 });
  const [recentRuns, setRecentRuns] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [portalsRes, tasksRes] = await Promise.all([
          api.get('/portals?limit=1'),
          api.get('/tasks?limit=5'),
        ]);
        setStats({
          portals: portalsRes.data.meta?.total || 0,
          tasks: tasksRes.data.meta?.total || 0,
          runs: 0,
        });

        // Collect recent runs from tasks
        const tasks = tasksRes.data.data || [];
        const runs: any[] = [];
        for (const task of tasks) {
          if (task.runs) {
            runs.push(...task.runs.map((r: any) => ({ ...r, taskName: task.name })));
          }
        }
        setRecentRuns(runs.slice(0, 10));
      } catch {
        // Ignore errors on dashboard load
      }
    };
    load();
  }, []);

  return (
    <Layout>
      <h2 className="text-3xl font-bold mb-8">Dashboard</h2>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Total Portals</h3>
          <p className="text-3xl font-bold text-gray-900">{stats.portals}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Active Tasks</h3>
          <p className="text-3xl font-bold text-gray-900">{stats.tasks}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Runs This Month</h3>
          <p className="text-3xl font-bold text-gray-900">{stats.runs}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
        {recentRuns.length === 0 ? (
          <p className="text-gray-500">
            No recent activity. Create a portal and task to get started.
          </p>
        ) : (
          <div className="space-y-3">
            {recentRuns.map((run) => (
              <div key={run.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <span className="font-medium">{run.taskName}</span>
                  <span className="text-gray-500 text-sm ml-2">
                    {new Date(run.createdAt).toLocaleString()}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  run.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                  run.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                  run.status === 'RUNNING' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {run.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

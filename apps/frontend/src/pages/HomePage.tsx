import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            ReportHarvest
          </h1>
          <p className="text-2xl text-gray-700 mb-12">
            AI-Powered Portal Automation Platform
          </p>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Log in once, describe what you need in plain English, and let AI agents
            handle the rest — navigating portals, extracting data, and delivering
            reports on schedule.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold border-2 border-blue-600 hover:bg-blue-50 transition"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="text-xl font-bold mb-3">Zero-Knowledge Encryption</h3>
            <p className="text-gray-600">
              Your credentials are encrypted client-side with AES-256-GCM. We can't
              access your data even if we wanted to.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-lg">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-bold mb-3">AI-Powered Automation</h3>
            <p className="text-gray-600">
              Describe your task in plain English. Claude AI converts it to
              structured steps and executes them via browser automation.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-lg">
            <div className="text-4xl mb-4">⏰</div>
            <h3 className="text-xl font-bold mb-3">Scheduled Execution</h3>
            <p className="text-gray-600">
              Set it and forget it. Schedule tasks to run on a cron schedule and
              get reports delivered automatically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

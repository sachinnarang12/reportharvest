import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import api from '../lib/api';
import { encrypt, generateSalt } from '../lib/crypto';

interface Portal {
  id: string;
  name: string;
  url: string;
  category: string;
  description?: string;
  lastTestedAt?: string;
  lastTestSuccess?: boolean;
  createdAt: string;
  _count?: { tasks: number };
}

const CATEGORIES = ['ANALYTICS', 'ADVERTISING', 'ECOMMERCE', 'FINANCE', 'HR', 'LOGISTICS', 'SOCIAL_MEDIA', 'OTHER'];

export function PortalsPage() {
  const [portals, setPortals] = useState<Portal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  // Form state
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('OTHER');
  const [description, setDescription] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [encryptionPassword, setEncryptionPassword] = useState('');

  const loadPortals = async () => {
    try {
      const res = await api.get('/portals');
      setPortals(res.data.data || []);
    } catch {
      setError('Failed to load portals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortals();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      // Encrypt credentials client-side
      const salt = generateSalt();
      const encUser = await encrypt(username, encryptionPassword, salt);
      const encPass = await encrypt(password, encryptionPassword, salt);

      await api.post('/portals', {
        name,
        url,
        category,
        description: description || undefined,
        encryptedUsername: encUser.ciphertext,
        encryptedPassword: encPass.ciphertext,
        credentialsSalt: salt,
        credentialsIv: encUser.iv,
        credentialsAuthTag: encUser.authTag,
      });

      // Reset form
      setName(''); setUrl(''); setCategory('OTHER'); setDescription('');
      setUsername(''); setPassword(''); setEncryptionPassword('');
      setShowForm(false);
      await loadPortals();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create portal');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this portal? All associated tasks will also be deleted.')) return;
    try {
      await api.delete(`/portals/${id}`);
      await loadPortals();
    } catch {
      setError('Failed to delete portal');
    }
  };

  if (loading) {
    return <Layout><p className="text-gray-500">Loading portals...</p></Layout>;
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Portals</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancel' : '+ Add Portal'}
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
          <h3 className="text-lg font-bold mb-4">Add New Portal</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Portal Name</label>
                <input
                  value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Google Analytics"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">URL</label>
                <input
                  value={url} onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="https://analytics.google.com"
                  type="url"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  value={category} onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input
                  value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Optional description"
                />
              </div>
            </div>

            <hr className="my-4" />
            <h4 className="font-medium text-sm text-gray-700">Portal Credentials (encrypted client-side)</h4>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Portal Username</label>
                <input
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="username@portal.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Portal Password</label>
                <input
                  type="password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Portal password"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Encryption Password</label>
                <input
                  type="password"
                  value={encryptionPassword} onChange={(e) => setEncryptionPassword(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Your master encryption key"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Used to encrypt your credentials locally</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Portal'}
            </button>
          </form>
        </div>
      )}

      {portals.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg mb-4">No portals yet</p>
          <p className="text-gray-400">Add a portal to start automating your tasks.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {portals.map((portal) => (
            <div key={portal.id} className="bg-white rounded-lg shadow p-5 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-lg">{portal.name}</h3>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                    {portal.category.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-gray-500 text-sm mt-1">{portal.url}</p>
                {portal.description && <p className="text-gray-400 text-sm">{portal.description}</p>}
                <p className="text-gray-400 text-xs mt-1">
                  {portal._count?.tasks || 0} task(s) | Created {new Date(portal.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => handleDelete(portal.id)}
                className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md text-sm"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

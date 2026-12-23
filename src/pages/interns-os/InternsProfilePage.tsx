import React, { useState } from 'react';
import { User, ShieldCheck, Save, Check, AlertCircle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useAuthSession } from '../../context/AuthContext';
import { apiClient } from '../../services/apiClient';

export const InternsProfilePage: React.FC = () => {
  const { session } = useAuthSession();
  const [name, setName] = useState(session?.name ?? '');
  const [email, setEmail] = useState(session?.email ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    const result = await apiClient.updateProfile(name, email);
    setSaving(false);

    if (!result.success) {
      setError(result.error || 'Your profile could not be saved.');
      return;
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <User className="w-6 h-6 text-orange-400" aria-hidden="true" />
          <span>Intern Profile & Account Settings</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage your profile information and cohort account details.
        </p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center gap-4 pb-6 border-b border-gray-800">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl font-bold">
              {name.trim().charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{name || session?.name || 'Intern'}</h2>
              <p className="text-xs text-orange-400 font-semibold">{session?.internId || 'Intern ID pending'}</p>
              <p className="text-xs text-gray-400">Active Cohort Member</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="profile-name" className="block text-gray-300 font-semibold mb-1">Full Name</label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-gray-300 font-semibold mb-1">Email Address</label>
              <input
                id="profile-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-950/50 border border-red-800 text-xs text-red-300 flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 bg-blue-950/40 border border-blue-800/40 rounded-xl text-xs text-blue-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <span>Profile updates synchronize with your backend account via the /api/auth/profile contract.</span>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary-orange"
              size="sm"
              disabled={saving}
              leftIcon={saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            >
              {saving ? 'Saving...' : saved ? 'Settings Saved' : 'Save Profile Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

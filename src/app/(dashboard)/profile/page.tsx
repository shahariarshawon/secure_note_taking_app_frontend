'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProfile, updateProfile, deactivateAccount } from '@/lib/auth';
import type { User } from '@/types';
import { Alert } from '@/components/ui/Alert';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function ProfilePage() {
  const router = useRouter();
  const { user: authUser, refreshUser, logout } = useAuth();

  const [profile, setProfile] = useState<User | null>(authUser);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);

  const [name, setName] = useState(authUser?.name || '');
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState<string[]>(authUser?.interests || []);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let ignore = false;
    getProfile()
      .then((res) => {
        if (!ignore) {
          const userData = res.data.user;
          setProfile(userData);
          setName(userData.name);
          setInterests(userData.interests || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to fetch profile');
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleAddInterest = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();

    const trimmed = interestInput.trim();
    if (!trimmed) return;

    if (trimmed.length > 50) {
      setError('Each interest cannot exceed 50 characters');
      return;
    }

    if (interests.length >= 20) {
      setError('You can add at most 20 interests');
      return;
    }

    const isDuplicate = interests.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setError('Duplicate interest is not allowed');
      return;
    }

    setError('');
    setInterests([...interests, trimmed]);
    setInterestInput('');
  };

  const handleRemoveInterest = (indexToRemove: number) => {
    setInterests(interests.filter((_, idx) => idx !== indexToRemove));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError('Name must contain at least 2 characters');
      return;
    }
    if (trimmedName.length > 100) {
      setError('Name cannot exceed 100 characters');
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfile({
        name: trimmedName,
        interests,
      });
      setProfile(res.data.user);
      await refreshUser();
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setDeactivating(true);
    setError('');
    try {
      await deactivateAccount();
      await logout();
      router.push('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account deactivation failed');
      setDeactivating(false);
      setDeactivateDialogOpen(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading your profile..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review your personal details and adjust your profile preferences
        </p>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Account Status and Metadata Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100 mb-4">
          Account Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Email Address
            </span>
            <p className="text-sm font-semibold text-slate-900 mt-1 truncate">
              {profile?.email}
            </p>
            <span className="text-[11px] text-slate-400">Primary identifier</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Assigned Role
            </span>
            <div className="mt-1">
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                  profile?.role === 'admin'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-slate-200 text-slate-800'
                }`}
              >
                {profile?.role}
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Role managed by backend</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Account Status
            </span>
            <div className="mt-1">
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                  profile?.status === 'active'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {profile?.status}
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Current active standing</span>
          </div>
        </div>
      </div>

      {/* Editable Profile Form */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100 mb-5">
          Edit Profile Details
        </h2>

        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full max-w-lg px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Interests &amp; Topics <span className="text-xs text-slate-400 font-normal">({interests.length}/20)</span>
            </label>

            <div className="flex flex-wrap gap-2 mb-3">
              {interests.map((interest, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-800 text-xs font-medium rounded-full border border-slate-200"
                >
                  {interest}
                  <button
                    type="button"
                    onClick={() => handleRemoveInterest(idx)}
                    className="text-slate-400 hover:text-red-600 transition"
                    aria-label={`Remove ${interest}`}
                  >
                    &times;
                  </button>
                </span>
              ))}
              {interests.length === 0 && (
                <span className="text-xs text-slate-400 py-1">No interests added yet.</span>
              )}
            </div>

            <div className="flex gap-2 max-w-lg">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={handleAddInterest}
                placeholder="Add an interest (e.g. Distributed Systems)"
                maxLength={50}
                className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleAddInterest}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
              >
                Add
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Press Enter or click Add to append a topic. Max 20 unique tags.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer transition disabled:opacity-60"
            >
              {saving ? 'Updating...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Danger Zone: Account Deactivation */}
      <div className="bg-red-50/50 rounded-xl border border-red-200 p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-red-900">
            Deactivate Account
          </h2>
          <p className="text-sm text-red-700 mt-1">
            Deactivating your account prevents further logins. Your existing notes and public posts remain stored.
            Note: If you are the last active administrator on the platform, account deactivation is blocked.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDeactivateDialogOpen(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs cursor-pointer transition"
        >
          Deactivate My Account
        </button>
      </div>

      {/* Deactivation Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deactivateDialogOpen}
        onClose={() => setDeactivateDialogOpen(false)}
        onConfirm={handleDeactivateAccount}
        title="Confirm Account Deactivation"
        message="Are you sure you want to deactivate your account? You will be signed out immediately and won't be able to log back in without administrative reactivation."
        confirmLabel="Yes, Deactivate My Account"
        isDestructive={true}
        loading={deactivating}
      />
    </div>
  );
}

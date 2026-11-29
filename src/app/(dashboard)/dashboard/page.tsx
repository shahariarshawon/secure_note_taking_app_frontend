'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getNotes, createNote } from '@/lib/notes';
import type { Note } from '@/types';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function DashboardPage() {
  const { user } = useAuth();

  const [notes, setNotes] = useState<Note[]>([]);
  const [totalNotes, setTotalNotes] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Quick note modal state
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creating, setCreating] = useState(false);

  // View note detail modal
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const fetchDashboardData = async () => {
    try {
      const res = await getNotes(1, 5);
      setNotes(res.data.notes);
      setTotalNotes(res.data.pagination.totalNotes ?? res.data.notes.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getNotes(1, 5)
      .then((res) => {
        if (!ignore) {
          setNotes(res.data.notes);
          setTotalNotes(res.data.pagination.totalNotes ?? res.data.notes.length);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Could not load dashboard data');
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setCreating(true);
    setError('');
    setSuccess('');

    try {
      await createNote({
        title: newTitle.trim(),
        content: newContent.trim(),
      });
      setNewTitle('');
      setNewContent('');
      setQuickCreateOpen(false);
      setSuccess('Note created successfully!');
      await fetchDashboardData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {user?.name}!
            </h1>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                user?.status === 'active'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {user?.status}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {user?.email} &bull; Role:{' '}
            <span className="font-medium capitalize text-slate-700">
              {user?.role}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setQuickCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Quick Create Note
        </button>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Metrics & Quick Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Notes */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Notes</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold text-slate-900">
              {loading ? (
                <span className="text-slate-300">...</span>
              ) : (
                totalNotes ?? 0
              )}
            </div>
            <Link
              href="/notes"
              className="mt-2 inline-block text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Manage all notes &rarr;
            </Link>
          </div>
        </div>

        {/* Community Posts */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Community</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-base font-semibold text-slate-800">
              Public Discussion
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Read community insights and publish your own thoughts.
            </p>
            <Link
              href="/posts"
              className="mt-2 inline-block text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Browse public posts &rarr;
            </Link>
          </div>
        </div>

        {/* Profile Snapshot */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Your Interests</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
            </div>
          </div>
          <div className="mt-3">
            {user?.interests && user.interests.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {user.interests.slice(0, 4).map((interest) => (
                  <span
                    key={interest}
                    className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs"
                  >
                    {interest}
                  </span>
                ))}
                {user.interests.length > 4 && (
                  <span className="text-xs text-slate-400">
                    +{user.interests.length - 4} more
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 mt-1">
                No interests added yet.
              </p>
            )}
            <Link
              href="/profile"
              className="mt-2 inline-block text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Edit profile &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Notes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Notes</h2>
          <Link
            href="/notes"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all &rarr;
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner size="md" message="Loading notes..." />
        ) : notes.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <p className="text-slate-500 text-sm">
              You haven&apos;t created any notes yet.
            </p>
            <button
              type="button"
              onClick={() => setQuickCreateOpen(true)}
              className="mt-3 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              + Create your first note
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note) => (
              <div
                key={note._id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-semibold text-slate-900 line-clamp-1">
                    {note.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-3 whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedNote(note)}
                    className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Read Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Navigation Cards */}
      <div className="pt-4">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Navigation</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/notes"
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition group"
          >
            <div className="font-semibold text-slate-900 group-hover:text-blue-600 flex items-center justify-between">
              <span>My Notes</span>
              <span>&rarr;</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Full notes workspace with pagination and editing.
            </p>
          </Link>

          <Link
            href="/posts"
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition group"
          >
            <div className="font-semibold text-slate-900 group-hover:text-blue-600 flex items-center justify-between">
              <span>Public Posts</span>
              <span>&rarr;</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Read community posts and publish new insights.
            </p>
          </Link>

          <Link
            href="/profile"
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition group"
          >
            <div className="font-semibold text-slate-900 group-hover:text-blue-600 flex items-center justify-between">
              <span>My Profile</span>
              <span>&rarr;</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Update personal info, interests, and account status.
            </p>
          </Link>

          {user?.role === 'admin' && (
            <Link
              href="/admin"
              className="p-4 rounded-xl bg-white border border-blue-200 bg-blue-50/20 hover:border-blue-400 hover:shadow-xs transition group sm:col-span-2 lg:col-span-3"
            >
              <div className="font-semibold text-blue-900 group-hover:text-blue-700 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  Admin Management Console
                </span>
                <span>&rarr;</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Manage all registered users, examine platform-wide notes and posts, and analyze interest groups.
              </p>
            </Link>
          )}
        </div>
      </div>

      {/* Quick Create Note Modal */}
      <Modal
        isOpen={quickCreateOpen}
        onClose={() => setQuickCreateOpen(false)}
        title="Create Note"
      >
        <form onSubmit={handleQuickCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              maxLength={150}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Content
            </label>
            <textarea
              required
              rows={4}
              maxLength={10000}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Write your note content here..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setQuickCreateOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-60"
            >
              {creating ? 'Saving...' : 'Save Note'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Note Modal */}
      <Modal
        isOpen={!!selectedNote}
        onClose={() => setSelectedNote(null)}
        title={selectedNote?.title || 'Note Details'}
        maxWidth="lg"
      >
        {selectedNote && (
          <div className="space-y-4">
            <div className="text-xs text-slate-400">
              Created on {new Date(selectedNote.createdAt).toLocaleString()}
              {selectedNote.updatedAt !== selectedNote.createdAt && (
                <span> &bull; Updated on {new Date(selectedNote.updatedAt).toLocaleString()}</span>
              )}
            </div>
            <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200 max-h-96 overflow-y-auto">
              {selectedNote.content}
            </div>
            <div className="flex justify-between items-center pt-2">
              <Link
                href="/notes"
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Open in My Notes &rarr;
              </Link>
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

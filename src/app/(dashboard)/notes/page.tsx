'use client';

import React, { useEffect, useState, useRef } from 'react';
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  getNoteById,
} from '@/lib/notes';
import type { Note, PaginationMeta } from '@/types';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { LoadingSpinner, SkeletonCard } from '@/components/ui/LoadingSpinner';

export default function NotesPage() {
  const formRef = useRef<HTMLDivElement>(null);

  const [notes, setNotes] = useState<Note[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    currentPage: 1,
    limit: 6,
    totalPages: 1,
    totalNotes: 0,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // View note detail modal state
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [fetchingDetail, setFetchingDetail] = useState(false);

  // Delete confirmation dialog state
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const loadNotes = async (page = pagination.currentPage, showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await getNotes(page, pagination.limit);
      setNotes(res.data.notes);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve notes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getNotes(1, 6)
      .then((res) => {
        if (!ignore) {
          setNotes(res.data.notes);
          setPagination(res.data.pagination);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to retrieve notes');
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setEditingNoteId(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError('Title is required');
      return;
    }
    if (trimmedTitle.length > 150) {
      setError('Title cannot exceed 150 characters');
      return;
    }
    if (!trimmedContent) {
      setError('Content is required');
      return;
    }
    if (trimmedContent.length > 10000) {
      setError('Content cannot exceed 10000 characters');
      return;
    }

    setSubmitting(true);
    try {
      if (editingNoteId) {
        await updateNote(editingNoteId, {
          title: trimmedTitle,
          content: trimmedContent,
        });
        setSuccess('Note updated successfully');
      } else {
        await createNote({
          title: trimmedTitle,
          content: trimmedContent,
        });
        setSuccess('Note created successfully');
      }

      resetForm();
      await loadNotes(editingNoteId ? pagination.currentPage : 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (note: Note) => {
    setEditingNoteId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setError('');
    setSuccess('');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenViewModal = async (note: Note) => {
    try {
      setFetchingDetail(true);
      const res = await getNoteById(note._id);
      setViewingNote(res.data.note);
    } catch {
      setViewingNote(note);
    } finally {
      setFetchingDetail(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    setDeleting(true);
    try {
      await deleteNote(noteToDelete._id);
      setSuccess('Note deleted successfully');
      setNoteToDelete(null);

      const newPage =
        notes.length === 1 && pagination.currentPage > 1
          ? pagination.currentPage - 1
          : pagination.currentPage;
      await loadNotes(newPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete note');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Personal Notes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create, organize, and securely manage your private thoughts
          </p>
        </div>
        <div className="text-sm text-slate-600 bg-white px-3.5 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
          Total notes: <strong className="text-slate-900">{pagination.totalNotes ?? notes.length}</strong>
        </div>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Note Creation / Editing Form */}
      <div
        ref={formRef}
        className="bg-white rounded-xl border border-slate-200 shadow-xs p-6"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            {editingNoteId ? 'Edit Note' : 'Create a New Note'}
          </h2>
          {editingNoteId && (
            <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              Editing Mode
            </span>
          )}
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label
                htmlFor="note-title"
                className="text-sm font-medium text-slate-700"
              >
                Title
              </label>
              <span className="text-xs text-slate-400">
                {title.length}/150
              </span>
            </div>
            <input
              id="note-title"
              type="text"
              required
              maxLength={150}
              placeholder="E.g., Meeting notes, Architecture ideas..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label
                htmlFor="note-content"
                className="text-sm font-medium text-slate-700"
              >
                Content
              </label>
              <span className="text-xs text-slate-400">
                {content.length}/10000
              </span>
            </div>
            <textarea
              id="note-content"
              required
              rows={4}
              maxLength={10000}
              placeholder="Write your note content in detail..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer transition disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : editingNoteId
                ? 'Save Changes'
                : 'Create Note'}
            </button>

            {editingNoteId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Notes List Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Your Saved Notes</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : notes.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              No notes found
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              You haven&apos;t added any notes yet. Use the form above to record your first note.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {notes.map((note) => (
              <div
                key={note._id}
                className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5">
                  <h3 className="font-semibold text-slate-900 line-clamp-2 text-base">
                    {note.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-4 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>
                </div>

                <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenViewModal(note)}
                      className="px-2.5 py-1 text-slate-700 hover:text-blue-600 hover:bg-slate-200/60 rounded-md transition cursor-pointer font-medium"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(note)}
                      className="px-2.5 py-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition cursor-pointer font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoteToDelete(note)}
                      className="px-2.5 py-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition cursor-pointer font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalNotes}
          itemName="notes"
          onPageChange={(page) => loadNotes(page, true)}
        />
      </div>

      {/* View Note Modal */}
      <Modal
        isOpen={!!viewingNote}
        onClose={() => setViewingNote(null)}
        title={viewingNote?.title || 'Note Details'}
        maxWidth="lg"
      >
        {fetchingDetail ? (
          <LoadingSpinner size="md" message="Loading note details..." />
        ) : viewingNote ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pb-3 border-b border-slate-100">
              <div>
                Created:{' '}
                <strong className="text-slate-700">
                  {new Date(viewingNote.createdAt).toLocaleString()}
                </strong>
              </div>
              {viewingNote.updatedAt && (
                <div>
                  Last Updated:{' '}
                  <strong className="text-slate-700">
                    {new Date(viewingNote.updatedAt).toLocaleString()}
                  </strong>
                </div>
              )}
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed max-h-[50vh] overflow-y-auto">
              {viewingNote.content}
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  const toEdit = viewingNote;
                  setViewingNote(null);
                  handleStartEdit(toEdit);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Edit Note
              </button>
              <button
                type="button"
                onClick={() => setViewingNote(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Note"
        message={`Are you sure you want to delete "${noteToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Note"
        isDestructive={true}
        loading={deleting}
      />
    </div>
  );
}

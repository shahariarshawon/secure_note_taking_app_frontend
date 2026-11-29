'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
} from '@/lib/posts';
import type { Post, PaginationMeta } from '@/types';
import { Alert } from '@/components/ui/Alert';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { SkeletonCard } from '@/components/ui/LoadingSpinner';

export default function PostsPage() {
  const { user } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    currentPage: 1,
    limit: 6,
    totalPages: 1,
    totalPosts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  // Delete confirmation dialog
  const [postToDelete, setPostToDelete] = useState<Post | null>(null);

  const loadPosts = async (page = pagination.currentPage, showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const res = await getPosts(page, pagination.limit);
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retrieve public posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getPosts(1, 6)
      .then((res) => {
        if (!ignore) {
          setPosts(res.data.posts);
          setPagination(res.data.pagination);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to retrieve public posts');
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
    setEditingPostId(null);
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
      if (editingPostId) {
        await updatePost(editingPostId, {
          title: trimmedTitle,
          content: trimmedContent,
        });
        setSuccess('Post updated successfully');
      } else {
        await createPost({
          title: trimmedTitle,
          content: trimmedContent,
        });
        setSuccess('Post published successfully');
      }

      resetForm();
      await loadPosts(editingPostId ? pagination.currentPage : 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (post: Post) => {
    setEditingPostId(post._id);
    setTitle(post.title);
    setContent(post.content);
    setError('');
    setSuccess('');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    setDeleting(true);
    try {
      await deletePost(postToDelete._id);
      setSuccess('Post deleted successfully');
      setPostToDelete(null);

      const newPage =
        posts.length === 1 && pagination.currentPage > 1
          ? pagination.currentPage - 1
          : pagination.currentPage;
      await loadPosts(newPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post');
    } finally {
      setDeleting(false);
    }
  };

  // Check if current user is owner of the post
  const isPostOwner = (post: Post) => {
    if (!user) return false;
    const currentUserId = user.id || user._id;
    if (!currentUserId) return false;

    const authorId =
      typeof post.userId === 'object' && post.userId !== null
        ? post.userId._id
        : String(post.userId);

    return (
      authorId === currentUserId ||
      (post.author && post.author._id === currentUserId)
    );
  };

  const getAuthorName = (post: Post) => {
    if (typeof post.userId === 'object' && post.userId?.name) {
      return post.userId.name;
    }
    if (post.author?.name) {
      return post.author.name;
    }
    return 'Anonymous';
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Public Community Posts</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse public thoughts and knowledge shared by registered community members
          </p>
        </div>
        <div className="text-sm text-slate-600 bg-white px-3.5 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
          Total posts: <strong className="text-slate-900">{pagination.totalPosts ?? posts.length}</strong>
        </div>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Post Creation Form (Only for Authenticated Users) */}
      {user ? (
        <div
          ref={formRef}
          className="bg-white rounded-xl border border-slate-200 shadow-xs p-6"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              {editingPostId ? 'Edit Your Post' : 'Publish a Public Post'}
            </h2>
            {editingPostId && (
              <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                Editing Mode
              </span>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label
                  htmlFor="post-title"
                  className="text-sm font-medium text-slate-700"
                >
                  Post Title
                </label>
                <span className="text-xs text-slate-400">
                  {title.length}/150
                </span>
              </div>
              <input
                id="post-title"
                type="text"
                required
                maxLength={150}
                placeholder="Give your post a concise title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label
                  htmlFor="post-content"
                  className="text-sm font-medium text-slate-700"
                >
                  Content
                </label>
                <span className="text-xs text-slate-400">
                  {content.length}/10000
                </span>
              </div>
              <textarea
                id="post-content"
                required
                rows={4}
                maxLength={10000}
                placeholder="Share your ideas with the public community..."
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
                  ? 'Publishing...'
                  : editingPostId
                  ? 'Update Post'
                  : 'Publish Post'}
              </button>

              {editingPostId && (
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
      ) : (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-blue-900">
              Want to publish your own posts?
            </h2>
            <p className="text-sm text-blue-700 mt-1">
              Sign in with your account or register to contribute to the discussion.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-xs transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition"
            >
              Register
            </Link>
          </div>
        </div>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Latest Community Feed</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
                />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              No public posts yet
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Be the first member to share an interesting post with the community!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => {
              const authorName = getAuthorName(post);
              const isOwner = isPostOwner(post);

              return (
                <div
                  key={post._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center">
                        {authorName.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-xs font-medium text-slate-700 truncate">
                        {authorName}
                      </span>
                      {isOwner && (
                        <span className="ml-auto text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                          You
                        </span>
                      )}
                    </div>

                    <h3 className="font-semibold text-slate-900 line-clamp-2 text-base">
                      {post.title}
                    </h3>

                    <p className="text-sm text-slate-600 mt-2 line-clamp-4 whitespace-pre-wrap leading-relaxed">
                      {post.content}
                    </p>
                  </div>

                  <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/posts/${post._id}`}
                        className="px-2.5 py-1 text-slate-700 hover:text-blue-600 hover:bg-slate-200/60 rounded-md transition font-medium"
                      >
                        Details
                      </Link>

                      {isOwner && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(post)}
                            className="px-2.5 py-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition cursor-pointer font-medium"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setPostToDelete(post)}
                            className="px-2.5 py-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition cursor-pointer font-medium"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalPosts}
          itemName="posts"
          onPageChange={(page) => loadPosts(page, true)}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!postToDelete}
        onClose={() => setPostToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Post"
        message={`Are you sure you want to delete "${postToDelete?.title}"? This will remove it permanently for all users.`}
        confirmLabel="Delete Post"
        isDestructive={true}
        loading={deleting}
      />
    </div>
  );
}

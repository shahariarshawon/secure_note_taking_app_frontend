'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getPostById, deletePost } from '@/lib/posts';
import type { Post } from '@/types';
import { Alert } from '@/components/ui/Alert';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

function PostDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const postId = params?.id ? String(params.id) : '';

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!postId) return;
    let ignore = false;

    getPostById(postId)
      .then((res) => {
        if (!ignore) {
          setPost(res.data.post);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to retrieve post details');
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [postId]);

  const authorName = post
    ? typeof post.userId === 'object' && post.userId?.name
      ? post.userId.name
      : post.author?.name || 'Anonymous'
    : 'Anonymous';

  const isOwner = () => {
    if (!user || !post) return false;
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

  const handleDelete = async () => {
    if (!post) return;
    setDeleting(true);
    try {
      await deletePost(post._id);
      router.push('/posts');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post');
      setDeleting(false);
      setDeleteConfirmOpen(false);
    }
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/posts"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition"
        >
          &larr; Back to all public posts
        </Link>

        {isOwner() && post && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer transition"
            >
              Delete Post
            </button>
          </div>
        )}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner size="lg" message="Loading post details..." />
      ) : post ? (
        <article className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="space-y-3 pb-6 border-b border-slate-100">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center">
                  {authorName.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-slate-800">{authorName}</span>
              </div>
              <span>&bull;</span>
              <span>Published on {new Date(post.createdAt).toLocaleDateString()}</span>
              {post.updatedAt && post.updatedAt !== post.createdAt && (
                <>
                  <span>&bull;</span>
                  <span>Updated {new Date(post.updatedAt).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>

          <div className="text-slate-800 text-base leading-relaxed whitespace-pre-wrap font-normal">
            {post.content}
          </div>
        </article>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Post not found or has been removed.
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Post"
        message={`Are you sure you want to permanently delete this post?`}
        confirmLabel="Delete Post"
        isDestructive={true}
        loading={deleting}
      />
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" message="Loading post..." />
        </div>
      }
    >
      <PostDetailContent />
    </Suspense>
  );
}

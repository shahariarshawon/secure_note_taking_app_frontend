'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import {
  getAdminUsers,
  getAdminUserById,
  updateAdminUser,
  getAdminNotes,
  getAdminPosts,
  getAdminInterests,
} from '@/lib/admin';
import type {
  User,
  Note,
  Post,
  InterestGroup,
  PaginationMeta,
  UserRole,
  UserStatus,
} from '@/types';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { LoadingSpinner, SkeletonCard } from '@/components/ui/LoadingSpinner';

type Tab = 'users' | 'notes' | 'posts' | 'interests';

export default function AdminPage() {
  const { user: currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 1. Users state
  const [users, setUsers] = useState<User[]>([]);
  const [usersPagination, setUsersPagination] = useState<PaginationMeta>({
    currentPage: 1,
    limit: 10,
    totalPages: 1,
    totalUsers: 0,
  });
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState<User | null>(null);
  const [fetchingUserDetail, setFetchingUserDetail] = useState(false);

  // User update / role change confirmation
  const [targetUserUpdate, setTargetUserUpdate] = useState<{
    user: User;
    data: { role?: UserRole; status?: UserStatus };
    title: string;
    message: string;
  } | null>(null);
  const [updatingUser, setUpdatingUser] = useState(false);

  // 2. Notes state
  const [notes, setNotes] = useState<Note[]>([]);
  const [notesPagination, setNotesPagination] = useState<PaginationMeta>({
    currentPage: 1,
    limit: 10,
    totalPages: 1,
    totalNotes: 0,
  });
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  // 3. Posts state
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsPagination, setPostsPagination] = useState<PaginationMeta>({
    currentPage: 1,
    limit: 10,
    totalPages: 1,
    totalPosts: 0,
  });
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  // 4. Interests state
  const [interests, setInterests] = useState<InterestGroup[]>([]);
  const [interestsPagination, setInterestsPagination] = useState<PaginationMeta>({
    currentPage: 1,
    limit: 10,
    totalPages: 1,
    totalGroups: 0,
  });
  const [loadingInterests, setLoadingInterests] = useState(false);

  // Fetch functions for manual refresh or page change
  const fetchUsers = async (page = usersPagination.currentPage) => {
    try {
      setLoadingUsers(true);
      setError('');
      const res = await getAdminUsers(page, usersPagination.limit);
      setUsers(res.data.users);
      setUsersPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchNotes = async (page = notesPagination.currentPage) => {
    try {
      setLoadingNotes(true);
      setError('');
      const res = await getAdminNotes(page, notesPagination.limit);
      setNotes(res.data.notes);
      setNotesPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notes');
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchPosts = async (page = postsPagination.currentPage) => {
    try {
      setLoadingPosts(true);
      setError('');
      const res = await getAdminPosts(page, postsPagination.limit);
      setPosts(res.data.posts);
      setPostsPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch posts');
    } finally {
      setLoadingPosts(false);
    }
  };

  const fetchInterests = async (page = interestsPagination.currentPage) => {
    try {
      setLoadingInterests(true);
      setError('');
      const res = await getAdminInterests(page, interestsPagination.limit);
      setInterests(res.data.interests);
      setInterestsPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch interest groups');
    } finally {
      setLoadingInterests(false);
    }
  };

  // Tab switch effect without synchronous setState
  useEffect(() => {
    if (currentUser?.role !== 'admin') return;
    let ignore = false;

    if (activeTab === 'users') {
      getAdminUsers(1, 10)
        .then((res) => {
          if (!ignore) {
            setUsers(res.data.users);
            setUsersPagination(res.data.pagination);
            setLoadingUsers(false);
          }
        })
        .catch((err) => {
          if (!ignore) {
            setError(err instanceof Error ? err.message : 'Failed to fetch users');
            setLoadingUsers(false);
          }
        });
    } else if (activeTab === 'notes') {
      getAdminNotes(1, 10)
        .then((res) => {
          if (!ignore) {
            setNotes(res.data.notes);
            setNotesPagination(res.data.pagination);
            setLoadingNotes(false);
          }
        })
        .catch((err) => {
          if (!ignore) {
            setError(err instanceof Error ? err.message : 'Failed to fetch notes');
            setLoadingNotes(false);
          }
        });
    } else if (activeTab === 'posts') {
      getAdminPosts(1, 10)
        .then((res) => {
          if (!ignore) {
            setPosts(res.data.posts);
            setPostsPagination(res.data.pagination);
            setLoadingPosts(false);
          }
        })
        .catch((err) => {
          if (!ignore) {
            setError(err instanceof Error ? err.message : 'Failed to fetch posts');
            setLoadingPosts(false);
          }
        });
    } else if (activeTab === 'interests') {
      getAdminInterests(1, 10)
        .then((res) => {
          if (!ignore) {
            setInterests(res.data.interests);
            setInterestsPagination(res.data.pagination);
            setLoadingInterests(false);
          }
        })
        .catch((err) => {
          if (!ignore) {
            setError(err instanceof Error ? err.message : 'Failed to fetch interest groups');
            setLoadingInterests(false);
          }
        });
    }

    return () => {
      ignore = true;
    };
  }, [currentUser?.role, activeTab]);

  // View user details
  const handleViewUser = async (user: User) => {
    const userId = user.id || user._id;
    if (!userId) return;
    try {
      setFetchingUserDetail(true);
      const res = await getAdminUserById(userId);
      setSelectedUserDetail(res.data.user);
    } catch {
      setSelectedUserDetail(user);
    } finally {
      setFetchingUserDetail(false);
    }
  };

  // Perform user update (role or status)
  const handleExecuteUserUpdate = async () => {
    if (!targetUserUpdate) return;
    const userId = targetUserUpdate.user.id || targetUserUpdate.user._id;
    if (!userId) return;

    setUpdatingUser(true);
    setError('');
    setSuccess('');

    try {
      await updateAdminUser(userId, targetUserUpdate.data);
      setSuccess('User updated successfully');
      setTargetUserUpdate(null);
      await fetchUsers(usersPagination.currentPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
      setTargetUserUpdate(null);
    } finally {
      setUpdatingUser(false);
    }
  };

  // Access control check
  if (currentUser?.role !== 'admin') {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center max-w-lg mx-auto my-12 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-slate-900">Access Restricted</h1>
        <p className="text-sm text-slate-600 mt-2">
          This area is strictly restricted to administrator accounts.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-block px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Administrator Control Panel
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage system users, oversee platform contents, and view analytics
        </p>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap cursor-pointer transition ${
            activeTab === 'users'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Users Management ({usersPagination.totalUsers ?? 0})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap cursor-pointer transition ${
            activeTab === 'notes'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          All Notes ({notesPagination.totalNotes ?? 0})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap cursor-pointer transition ${
            activeTab === 'posts'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          All Posts ({postsPagination.totalPosts ?? 0})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('interests')}
          className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap cursor-pointer transition ${
            activeTab === 'interests'
              ? 'border-blue-600 text-blue-600 font-semibold'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Users by Interests ({interestsPagination.totalGroups ?? 0})
        </button>
      </div>

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingUsers ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center">
                        <LoadingSpinner size="md" message="Loading users..." />
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No users found
                      </td>
                    </tr>
                  ) : (
                    users.map((item) => {
                      const userId = item.id || item._id || '';
                      const isCurrent =
                        userId === (currentUser.id || currentUser._id);

                      return (
                        <tr key={userId} className="hover:bg-slate-50/60 transition">
                          <td className="px-6 py-4 font-medium text-slate-900">
                            {item.name}
                            {isCurrent && (
                              <span className="ml-2 text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-medium">
                                You
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-slate-500">{item.email}</td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium uppercase ${
                                item.role === 'admin'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {item.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium uppercase ${
                                item.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleViewUser(item)}
                              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition cursor-pointer"
                            >
                              Details
                            </button>

                            {/* Toggle Role */}
                            <button
                              type="button"
                              onClick={() => {
                                const newRole: UserRole =
                                  item.role === 'admin' ? 'user' : 'admin';
                                setTargetUserUpdate({
                                  user: item,
                                  data: { role: newRole },
                                  title: `Change Role to ${newRole.toUpperCase()}`,
                                  message: `Are you sure you want to change ${item.name}'s role from ${item.role} to ${newRole}?`,
                                });
                              }}
                              className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition cursor-pointer"
                            >
                              {item.role === 'admin' ? 'Demote to User' : 'Make Admin'}
                            </button>

                            {/* Toggle Status */}
                            <button
                              type="button"
                              onClick={() => {
                                const newStatus: UserStatus =
                                  item.status === 'active'
                                    ? 'deactivated'
                                    : 'active';
                                setTargetUserUpdate({
                                  user: item,
                                  data: { status: newStatus },
                                  title: `${newStatus === 'active' ? 'Activate' : 'Deactivate'} User`,
                                  message: `Are you sure you want to mark ${item.name} as ${newStatus}?`,
                                });
                              }}
                              className={`px-2.5 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                                item.status === 'active'
                                  ? 'text-red-700 bg-red-50 hover:bg-red-100'
                                  : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                              }`}
                            >
                              {item.status === 'active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={usersPagination.currentPage}
              totalPages={usersPagination.totalPages}
              totalItems={usersPagination.totalUsers}
              itemName="users"
              onPageChange={(page) => fetchUsers(page)}
            />
          </div>
        </div>
      )}

      {/* TAB 2: ALL NOTES */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          {loadingNotes ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : notes.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
              No notes found in the system.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {notes.map((note) => {
                const authorInfo =
                  typeof note.userId === 'object' && note.userId !== null
                    ? note.userId
                    : null;

                return (
                  <div
                    key={note._id}
                    className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
                        <span>
                          Owner:{' '}
                          <strong className="text-slate-700">
                            {authorInfo?.name || 'User'}
                          </strong>
                        </span>
                        {authorInfo?.email && (
                          <span className="text-[11px] text-slate-400 truncate max-w-[120px]">
                            {authorInfo.email}
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-900 line-clamp-1 text-base">
                        {note.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-3 whitespace-pre-wrap">
                        {note.content}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedNote(note)}
                        className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Pagination
            currentPage={notesPagination.currentPage}
            totalPages={notesPagination.totalPages}
            totalItems={notesPagination.totalNotes}
            itemName="notes"
            onPageChange={(page) => fetchNotes(page)}
          />
        </div>
      )}

      {/* TAB 3: ALL POSTS */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {loadingPosts ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
              No posts found in the system.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {posts.map((post) => {
                const authorInfo =
                  typeof post.userId === 'object' && post.userId !== null
                    ? post.userId
                    : post.author || null;

                return (
                  <div
                    key={post._id}
                    className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
                        <span>
                          Author:{' '}
                          <strong className="text-slate-700">
                            {authorInfo?.name || 'User'}
                          </strong>
                        </span>
                        {authorInfo?.email && (
                          <span className="text-[11px] text-slate-400 truncate max-w-[120px]">
                            {authorInfo.email}
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-900 line-clamp-1 text-base">
                        {post.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-3 whitespace-pre-wrap">
                        {post.content}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Pagination
            currentPage={postsPagination.currentPage}
            totalPages={postsPagination.totalPages}
            totalItems={postsPagination.totalPosts}
            itemName="posts"
            onPageChange={(page) => fetchPosts(page)}
          />
        </div>
      )}

      {/* TAB 4: USERS GROUPED BY INTERESTS */}
      {activeTab === 'interests' && (
        <div className="space-y-4">
          {loadingInterests ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : interests.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
              No active users with interests found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {interests.map((group, idx) => (
                <div
                  key={group.interest || idx}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-blue-50 text-blue-800 text-xs font-semibold rounded-full border border-blue-100">
                      #{group.interest}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {group.totalUsers} {group.totalUsers === 1 ? 'user' : 'users'}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                      Members:
                    </div>
                    <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 text-xs">
                      {group.users?.map((u) => (
                        <div
                          key={u._id}
                          className="py-1.5 flex items-center justify-between"
                        >
                          <span className="font-medium text-slate-800">
                            {u.name}
                          </span>
                          <span className="text-slate-400">{u.email}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={interestsPagination.currentPage}
            totalPages={interestsPagination.totalPages}
            totalItems={interestsPagination.totalGroups}
            itemName="interest groups"
            onPageChange={(page) => fetchInterests(page)}
          />
        </div>
      )}

      {/* User Details Modal */}
      <Modal
        isOpen={!!selectedUserDetail}
        onClose={() => setSelectedUserDetail(null)}
        title="User Account Details"
        maxWidth="md"
      >
        {fetchingUserDetail ? (
          <LoadingSpinner size="md" message="Loading user details..." />
        ) : selectedUserDetail ? (
          <div className="space-y-4 text-sm text-slate-700">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div>
                <span className="text-xs text-slate-400 block">User ID</span>
                <span className="font-mono text-xs text-slate-800 break-all">
                  {selectedUserDetail.id || selectedUserDetail._id}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Full Name</span>
                <span className="font-medium text-slate-900">
                  {selectedUserDetail.name}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Email Address</span>
                <span className="text-slate-800">{selectedUserDetail.email}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Role</span>
                <span className="capitalize font-medium text-slate-800">
                  {selectedUserDetail.role}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Status</span>
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                    selectedUserDetail.status === 'active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {selectedUserDetail.status}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Registered On</span>
                <span className="text-xs text-slate-700">
                  {selectedUserDetail.createdAt
                    ? new Date(selectedUserDetail.createdAt).toLocaleString()
                    : 'N/A'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-2">
                Registered Interests ({selectedUserDetail.interests?.length || 0})
              </span>
              {selectedUserDetail.interests && selectedUserDetail.interests.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {selectedUserDetail.interests.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No interests assigned.</p>
              )}
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setSelectedUserDetail(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Note Inspection Modal */}
      <Modal
        isOpen={!!selectedNote}
        onClose={() => setSelectedNote(null)}
        title={selectedNote?.title || 'Note Details'}
        maxWidth="lg"
      >
        {selectedNote && (
          <div className="space-y-4 text-sm">
            <div className="text-xs text-slate-400 pb-2 border-b border-slate-100">
              Note ID: {selectedNote._id} &bull; Created:{' '}
              {new Date(selectedNote.createdAt).toLocaleString()}
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-slate-800 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
              {selectedNote.content}
            </div>
            <div className="flex justify-end pt-2">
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

      {/* Post Inspection Modal */}
      <Modal
        isOpen={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        title={selectedPost?.title || 'Post Details'}
        maxWidth="lg"
      >
        {selectedPost && (
          <div className="space-y-4 text-sm">
            <div className="text-xs text-slate-400 pb-2 border-b border-slate-100">
              Post ID: {selectedPost._id} &bull; Published:{' '}
              {new Date(selectedPost.createdAt).toLocaleString()}
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-slate-800 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
              {selectedPost.content}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Update User Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!targetUserUpdate}
        onClose={() => setTargetUserUpdate(null)}
        onConfirm={handleExecuteUserUpdate}
        title={targetUserUpdate?.title || 'Update User'}
        message={targetUserUpdate?.message || ''}
        confirmLabel="Confirm Action"
        isDestructive={targetUserUpdate?.data.status === 'deactivated'}
        loading={updatingUser}
      />
    </div>
  );
}

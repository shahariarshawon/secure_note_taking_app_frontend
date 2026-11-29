import { apiRequest } from './api';
import type {
  ApiResponse,
  User,
  AdminUsersResponseData,
  AdminNotesResponseData,
  AdminPostsResponseData,
  AdminInterestsResponseData,
  UserRole,
  UserStatus,
} from '@/types';

export interface UpdateAdminUserInput {
  role?: UserRole;
  status?: UserStatus;
}

export const getAdminUsers = (page = 1, limit = 10) =>
  apiRequest<ApiResponse<AdminUsersResponseData>>('/admin/users', {
    params: { page, limit },
  });

export const getAdminUserById = (id: string) =>
  apiRequest<ApiResponse<{ user: User }>>(`/admin/users/${id}`);

export const updateAdminUser = (id: string, data: UpdateAdminUserInput) =>
  apiRequest<ApiResponse<{ user: User }>>(`/admin/users/${id}`, {
    method: 'PATCH',
    body: data,
  });

export const getAdminNotes = (page = 1, limit = 10) =>
  apiRequest<ApiResponse<AdminNotesResponseData>>('/admin/notes', {
    params: { page, limit },
  });

export const getAdminPosts = (page = 1, limit = 10) =>
  apiRequest<ApiResponse<AdminPostsResponseData>>('/admin/posts', {
    params: { page, limit },
  });

export const getAdminInterests = (page = 1, limit = 10) =>
  apiRequest<ApiResponse<AdminInterestsResponseData>>('/admin/users/interests', {
    params: { page, limit },
  });

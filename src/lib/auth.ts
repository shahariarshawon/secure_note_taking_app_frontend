import { apiRequest } from './api';
import type { ApiResponse, User } from '@/types';

export interface AuthInput {
  email: string;
  password: string;
}

export interface RegisterInput extends AuthInput {
  name: string;
  interests?: string[];
}

export interface UpdateProfileInput {
  name?: string;
  interests?: string[];
}

export const registerUser = (data: RegisterInput) =>
  apiRequest<ApiResponse<{ user: User }>>('/auth/register', {
    method: 'POST',
    body: data,
  });

export const loginUser = (data: AuthInput) =>
  apiRequest<ApiResponse<{ user: User }>>('/auth/login', {
    method: 'POST',
    body: data,
  });

export const logoutUser = () =>
  apiRequest<ApiResponse<null>>('/auth/logout', {
    method: 'POST',
  });

export const getCurrentUser = () =>
  apiRequest<ApiResponse<{ user: User }>>('/auth/me');

export const getProfile = () =>
  apiRequest<ApiResponse<{ user: User }>>('/profile');

export const updateProfile = (data: UpdateProfileInput) =>
  apiRequest<ApiResponse<{ user: User }>>('/profile', {
    method: 'PATCH',
    body: data,
  });

export const deactivateAccount = () =>
  apiRequest<ApiResponse<null>>('/profile', {
    method: 'DELETE',
  });

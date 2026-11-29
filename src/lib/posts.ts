import { apiRequest } from './api';
import type { ApiResponse, Post, PostsResponseData } from '@/types';

export interface CreatePostInput {
  title: string;
  content: string;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
}

export const getPosts = (page = 1, limit = 10) =>
  apiRequest<ApiResponse<PostsResponseData>>('/posts', {
    params: { page, limit },
  });

export const getPostById = (id: string) =>
  apiRequest<ApiResponse<{ post: Post }>>(`/posts/${id}`);

export const getUserPosts = (userId: string, page = 1, limit = 10) =>
  apiRequest<ApiResponse<PostsResponseData>>(`/posts/user/${userId}`, {
    params: { page, limit },
  });

export const createPost = (data: CreatePostInput) =>
  apiRequest<ApiResponse<{ post: Post }>>('/posts', {
    method: 'POST',
    body: data,
  });

export const updatePost = (id: string, data: UpdatePostInput) =>
  apiRequest<ApiResponse<{ post: Post }>>(`/posts/${id}`, {
    method: 'PATCH',
    body: data,
  });

export const deletePost = (id: string) =>
  apiRequest<ApiResponse<null>>(`/posts/${id}`, {
    method: 'DELETE',
  });

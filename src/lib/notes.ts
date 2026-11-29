import { apiRequest } from './api';
import type { ApiResponse, Note, NotesResponseData } from '@/types';

export interface CreateNoteInput {
  title: string;
  content: string;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
}

export const getNotes = (page = 1, limit = 10) =>
  apiRequest<ApiResponse<NotesResponseData>>('/notes', {
    params: { page, limit },
  });

export const getNoteById = (id: string) =>
  apiRequest<ApiResponse<{ note: Note }>>(`/notes/${id}`);

export const createNote = (data: CreateNoteInput) =>
  apiRequest<ApiResponse<{ note: Note }>>('/notes', {
    method: 'POST',
    body: data,
  });

export const updateNote = (id: string, data: UpdateNoteInput) =>
  apiRequest<ApiResponse<{ note: Note }>>(`/notes/${id}`, {
    method: 'PATCH',
    body: data,
  });

export const deleteNote = (id: string) =>
  apiRequest<ApiResponse<null>>(`/notes/${id}`, {
    method: 'DELETE',
  });

export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'deactivated';

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  interests: string[];
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Note {
  _id: string;
  userId: string | { _id: string; name: string; email?: string };
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostAuthor {
  _id: string;
  name: string;
  email?: string;
}

export interface Post {
  _id: string;
  userId: string | PostAuthor;
  author?: PostAuthor;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  currentPage: number;
  limit: number;
  totalPages: number;
  totalNotes?: number;
  totalPosts?: number;
  totalUsers?: number;
  totalGroups?: number;
}

export interface InterestGroupUser {
  _id: string;
  name: string;
  email: string;
}

export interface InterestGroup {
  interest: string;
  totalUsers: number;
  users: InterestGroupUser[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors?: Array<{ field: string; message: string }>;
}

export interface NotesResponseData {
  notes: Note[];
  pagination: PaginationMeta;
}

export interface PostsResponseData {
  posts: Post[];
  pagination: PaginationMeta;
}

export interface AdminUsersResponseData {
  users: User[];
  pagination: PaginationMeta;
}

export interface AdminNotesResponseData {
  notes: Note[];
  pagination: PaginationMeta;
}

export interface AdminPostsResponseData {
  posts: Post[];
  pagination: PaginationMeta;
}

export interface AdminInterestsResponseData {
  interests: InterestGroup[];
  pagination: PaginationMeta;
}

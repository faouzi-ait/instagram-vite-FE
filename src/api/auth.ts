import axios from 'axios'
import api from './api'
import { apiPost, apiGet, apiPut, apiDelete, apiPatch } from './apiCalls'
import type {
  UserResponse,
  RegisterRequest,
  LoginRequest,
  PostResponse,
  CommentResponse,
  FollowRequestResponse,
  PostLikesResponse,
} from '../types/api'

export type FollowStatus = {
  user_id: number
  status: 'none' | 'pending' | 'accepted'
  is_self: boolean
}

// USER AUTHENTICATION AND REGISTRATION
export const register = async (
  data: RegisterRequest,
): Promise<UserResponse> => {
  const registration = await api.post('/auth/register', data)
  return registration.data
}

export const login = async (data: LoginRequest): Promise<UserResponse> => {
  await api.post('/auth/login', data)
  const user = await getCurrentUser() // Retrieve the user using the session cookie set by login.

  if (!user)
    throw new Error('Login succeeded, but the session could not be verified.')

  return user
}

export const logout = async (): Promise<void> => {
  try {
    await api.post('/auth/logout')
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return // An expired session already means the user is logged out.

    throw error
  }
}

export const getCurrentUser = async (
  signal?: AbortSignal,
): Promise<UserResponse | null> => {
  try {
    const response = await api.get<UserResponse>('/auth/me', { signal })
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return null // An anonymous visitor is an expected state.
    throw error // Network and server failures remain errors.
  }
}

// POST CREATION AND UPDATE
export const createNewPost = (data: FormData): Promise<PostResponse> =>
  apiPost<PostResponse, FormData>('/posts', data)

export const createComment = ({
  postId,
  content,
}: {
  postId: string
  content: string
}): Promise<CommentResponse> =>
  apiPost<CommentResponse, { content: string }>(
    `/comments/${postId}/comments`,
    { content },
  )

export const deleteComment = ({
  commentId,
}: {
  commentId: number
  postId: string
}): Promise<void> => apiDelete<void>(`/comments/${commentId}`)

export const deletePost = (postId: number): Promise<void> =>
  apiDelete<void>(`/posts/${postId}`)

// FOLLOW AND UNFOLLOW USERS
export const followUser = (userId: number) =>
  apiPut<unknown>(`/users/${userId}/follow`, undefined)

export const unfollowUser = (userId: number) =>
  apiDelete<void>(`/users/${userId}/follow`)

export const getFollowStatus = (userId: number, signal?: AbortSignal) =>
  apiGet<FollowStatus>(`/users/${userId}/follow-status`, { signal })

export const getFollowRequests = (signal?: AbortSignal) =>
  apiGet<FollowRequestResponse[]>('/users/me/follow-requests', { signal })

export const acceptFollowRequest = (followerId: number) =>
  apiPut<void>(`/users/me/follow-requests/${followerId}/accept`, undefined)

export const rejectFollowRequest = (followerId: number) =>
  apiDelete<void>(`/users/me/follow-requests/${followerId}`)

export const removeFollower = (followerId: number): Promise<void> =>
  apiDelete<void>(`/users/me/followers/${followerId}`)

// POST LIKES / UNLIKES
export const getPostLikes = (
  postId: number,
  signal?: AbortSignal,
): Promise<PostLikesResponse> =>
  apiGet<PostLikesResponse>(`/posts/${postId}/likes`, { signal })

export const likePost = (postId: number): Promise<void> =>
  apiPut<void>(`/posts/${postId}/like`, undefined)

export const unlikePost = (postId: number): Promise<void> =>
  apiDelete<void>(`/posts/${postId}/like`)

// POST UPDATE
export const updatePost = ({
  postId,
  data,
}: {
  postId: number
  data: {
    caption: string | null
    visibility: 'public' | 'private'
  }
}): Promise<PostResponse> => apiPatch<PostResponse>(`/posts/${postId}`, data)

export const updateAvatar = (image: File): Promise<UserResponse> => {
  const body = new FormData()
  body.append('image', image)

  return apiPut<UserResponse, FormData>('/auth/me/avatar', body)
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getCurrentUser,
  login,
  logout,
  register,
  createNewPost,
  createComment,
} from '../api/auth'
import type { UserResponse } from '../types/api'
import { commentsReqObject } from '../api/reqObj'

const currentUserKey = ['auth', 'me'] as const

// USER AUTHENTICATION AND REGISTRATION
export const useRegister = () => {
  return useMutation({
    mutationFn: register,
    retry: false,
  })
}

export const useLogin = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: login,
    retry: false,

    onSuccess: async (user) => {
      await queryClient.cancelQueries()

      queryClient.setQueryData<UserResponse | null>(['auth', 'me'], user)

      // Reload application data using the authenticated session.
      await queryClient.resetQueries({
        predicate: (query) => query.queryKey[0] !== 'auth',
      })
    },
  })
}

export const useLogout = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    retry: false,

    onSuccess: async () => {
      await queryClient.cancelQueries()

      queryClient.setQueryData<UserResponse | null>(currentUserKey, null)

      // Remove private results and reload active queries as a guest.
      await queryClient.resetQueries({
        predicate: (query) => query.queryKey[0] !== 'auth',
      })
    },
  })
}

export const useCurrentUser = () => {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: ({ signal }) => getCurrentUser(signal),
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })
}

export const useCreatePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createNewPost,
    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['posts'],
      })
    },
  })
}

export const useCreateComment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createComment,
    retry: false,

    onSuccess: async (_comment, { postId }) => {
      await queryClient.invalidateQueries({
        queryKey: commentsReqObject(postId).queryKey,
      })
    },
  })
}

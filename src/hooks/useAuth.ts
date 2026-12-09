import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getCurrentUser,
  login,
  logout,
  register,
  createNewPost,
  createComment,
  getFollowStatus,
  followUser,
  unfollowUser,
  getFollowRequests,
  acceptFollowRequest,
  rejectFollowRequest,
  removeFollower,
  deleteComment,
  deletePost,
} from '../api/auth'
import type { UserResponse } from '../types/api'

const currentUserKey = ['auth', 'me'] as const

const followStatusKey = (viewerId: number | undefined, userId: number) =>
  ['follow-status', viewerId, userId] as const

// USER AUTHENTICATION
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

// CRUD OPERATIONS FOR POSTS AND COMMENTS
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

export const useDeletePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePost,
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

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['comments'],
      })
    },
  })
}

export const useDeleteComment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteComment,
    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['comments'],
      })
    },
  })
}

// FOLLOWING AND UNFOLLOWING USERS
export const useFollowStatus = (userId: number, viewerId: number | undefined) =>
  useQuery({
    queryKey: followStatusKey(viewerId, userId),
    queryFn: ({ signal }) => getFollowStatus(userId, signal),
    enabled: viewerId !== undefined && viewerId !== userId,
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  })

export const useToggleFollow = (
  userId: number,
  viewerId: number | undefined,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (isCurrentlyFollowing: boolean) =>
      isCurrentlyFollowing ? unfollowUser(userId) : followUser(userId),

    retry: false,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: followStatusKey(viewerId, userId),
        }),
        queryClient.invalidateQueries({
          queryKey: ['follow-requests'],
        }),
      ])
    },
  })
}

export const useFollowRequests = (userId: number | undefined) =>
  useQuery({
    queryKey: ['follow-requests', userId],
    queryFn: ({ signal }) => getFollowRequests(signal),
    enabled: userId !== undefined,
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  })

export const useAcceptFollowRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: acceptFollowRequest,
    retry: false,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['follow-requests'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['followers'],
        }),
        queryClient.invalidateQueries({
          queryKey: ['follow-status'],
        }),
      ])
    },
  })
}

export const useRejectFollowRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: rejectFollowRequest,
    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['follow-requests'],
      })
    },
  })
}

export const useRemoveFollower = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: removeFollower,
    retry: false,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['followers'] }),
        queryClient.invalidateQueries({ queryKey: ['following'] }),
        queryClient.invalidateQueries({ queryKey: ['follow-status'] }),
      ])
    },
  })
}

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
  getPostLikes,
  unlikePost,
  likePost,
  updatePost,
  updateAvatar,
} from '../api/auth'
import type { PostLikesResponse, UserResponse } from '../types/api'
import { singleUserReqObject } from '../api/reqObj'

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

// LIKING AND UNLIKING POSTS
const postLikesKey = (postId: number, viewerId: number | undefined) =>
  ['post-likes', postId, viewerId ?? null] as const

export const usePostLikes = (
  postId: number,
  viewerId: number | undefined,
  enabled = true,
) =>
  useQuery({
    queryKey: postLikesKey(postId, viewerId),
    queryFn: ({ signal }) => getPostLikes(postId, signal),
    enabled,
    retry: false,
    staleTime: 60_000,
  })

export const useToggleLike = (postId: number, viewerId: number | undefined) => {
  const queryClient = useQueryClient()
  const queryKey = postLikesKey(postId, viewerId)

  return useMutation({
    mutationFn: (likedByMe: boolean) =>
      likedByMe ? unlikePost(postId) : likePost(postId),

    retry: false,

    onMutate: async (likedByMe) => {
      // Prevent an existing fetch from overwriting our update.
      await queryClient.cancelQueries({ queryKey })

      const previous = queryClient.getQueryData<PostLikesResponse>(queryKey)

      queryClient.setQueryData<PostLikesResponse>(queryKey, (current) => {
        if (!current) return current

        return {
          ...current,
          liked_by_me: !likedByMe,
          likes_count: Math.max(0, current.likes_count + (likedByMe ? -1 : 1)),
        }
      })

      return { previous }
    },
    onError: (_error, _likedByMe, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous)
      }
    },
    onSettled: async () => {
      // Reconcile with the server after success or failure.
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}

// UPDATE POST
export const useUpdatePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updatePost,
    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['posts'],
      })
    },
  })
}

export const useUpdateAvatar = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateAvatar,
    retry: false,

    onSuccess: async (user) => {
      queryClient.setQueryData<UserResponse | null>(['auth', 'me'], user)

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: singleUserReqObject(user.id).queryKey,
        }),
      ])
    },
  })
}

export const healthReqObject = {
  queryKey: ['health'],
  url: '/health',
} as const

export const postsReqObject = {
  queryKey: ['posts'],
  url: '/posts',
} as const

export const commentsReqObject = (post_id: number | string) => ({
  queryKey: ['comments', post_id] as const,
  url: `/comments/${post_id}/comments`,
})

export const singleUserReqObject = (user_id: number) => ({
  queryKey: ['user', user_id],
  url: `/auth/${user_id}`,
})

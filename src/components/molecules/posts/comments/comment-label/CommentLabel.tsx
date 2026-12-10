type CommentsLabelOptions = {
  count: number
  isPending?: boolean
  isError?: boolean
}

export const getCommentsLabel = ({
  count,
  isPending = false,
  isError = false,
}: CommentsLabelOptions): string => {
  if (isPending) return 'Loading comments…'
  if (isError) return 'View comments'
  if (count === 0) return 'Click here to be the first to comment'
  if (count === 1) return 'View 1 comment'

  return `View all comments (${count})`
}

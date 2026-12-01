import { commentsReqObject } from '../../../../api/reqObj'
import { useApiGet } from '../../../../hooks/useApiGet'
import type { CommentResponse } from '../../../../types/api'
import CommentItem from './comment-item/CommentItem'
import styles from './display-comments.module.css'

type DisplayCommentsProps = {
  post_id: number
}

const DisplayComments = ({ post_id }: DisplayCommentsProps) => {
  const {
    data: comments,
    isPending,
    error,
  } = useApiGet<CommentResponse[]>(commentsReqObject(post_id))

  if (isPending) return <p className={styles.noComment}>Loading comments…</p>
  if (error)
    return (
      <p className={styles.noComment} role="alert">
        Could not load comments.
      </p>
    )
  if (!comments?.length)
    return <p className={styles.noComment}>No comments yet.</p>

  return (
    <ul className={styles.list}>
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </ul>
  )
}

export default DisplayComments

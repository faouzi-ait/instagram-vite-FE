import CommentItem from '../comment-item/CommentItem'
import { CreateCommentForm } from '../new-comment/NewComment'
import { useApiGet } from '../../../../../hooks/useApiGet'
import { useCurrentUser } from '../../../../../hooks/useAuth'
import { commentsReqObject } from '../../../../../api/reqObj'
import type { CommentResponse } from '../../../../../types/api'
import styles from './display-comments.module.css'

type DisplayCommentsProps = {
  post_id: number
}

const DisplayComments = ({ post_id }: DisplayCommentsProps) => {
  const { data: user } = useCurrentUser()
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

  return (
    <>
      {comments?.length ? (
        <ul className={styles.list}>
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </ul>
      ) : (
        <p className={styles.noComment}>No comments yet.</p>
      )}
      {user && <CreateCommentForm postId={String(post_id)} />}
    </>
  )
}

export default DisplayComments

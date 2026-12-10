import { singleUserReqObject } from '../../../../../api/reqObj'
import { useApiGet } from '../../../../../hooks/useApiGet'
import { useCurrentUser, useDeleteComment } from '../../../../../hooks/useAuth'
import type {
  CommentResponse,
  PublicUserResponse,
} from '../../../../../types/api'
import { getApiErrorMessage } from '../../../../../utils/getApiErrorMessage'
import { Button } from '../../../../atoms/buttons/Button'
import styles from '../display-comments/display-comments.module.css'

type CommentItemProps = {
  comment: CommentResponse
  postOwnerId?: number
}

const CommentItem = ({ comment, postOwnerId }: CommentItemProps) => {
  const { data: user } = useCurrentUser()
  const deleteMutation = useDeleteComment()

  const { data: author } = useApiGet<PublicUserResponse>(
    singleUserReqObject(comment.user_id),
  )

  const username = author?.username ?? `User ${comment.user_id}`

  const canDelete =
    Boolean(user) && (user?.id === comment.user_id || user?.id === postOwnerId)

  const handleDelete = () => {
    if (deleteMutation.isPending) return
    if (!window.confirm('Delete this comment? This cannot be undone.')) return
    deleteMutation.mutate({
      commentId: comment.id,
      postId: String(comment.post_id),
    })
  }

  return (
    <li className={styles.comment}>
      {author?.avatar_url ? (
        <img
          className={styles.avatar}
          src={author.avatar_url}
          alt=""
          loading="lazy"
          width={36}
          height={36}
        />
      ) : (
        <span className={styles.avatarFallback} aria-hidden="true">
          {username.charAt(0).toUpperCase()}
        </span>
      )}

      <div className={styles.commentBody}>
        <div>
          <span className={styles.username}>{username}</span>
          <p className={styles.content}>{comment.content}</p>
        </div>

        {canDelete && (
          <Button
            variant="primary"
            className={styles.deleteButton}
            disabled={deleteMutation.isPending}
            onClick={handleDelete}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        )}

        {deleteMutation.isError && (
          <p role="alert" className={styles.deleteError}>
            {getApiErrorMessage(
              deleteMutation.error,
              'Could not delete this comment.',
            )}
          </p>
        )}
      </div>
    </li>
  )
}

export default CommentItem

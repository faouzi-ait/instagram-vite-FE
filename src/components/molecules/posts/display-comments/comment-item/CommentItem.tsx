import { singleUserReqObject } from '../../../../../api/reqObj'
import { useApiGet } from '../../../../../hooks/useApiGet'
import type {
  CommentResponse,
  PublicUserResponse,
} from '../../../../../types/api'
import styles from '../display-comments.module.css'

type CommentItemProps = {
  comment: CommentResponse
}

const CommentItem = ({ comment }: CommentItemProps) => {
  const { data: author } = useApiGet<PublicUserResponse>(
    singleUserReqObject(comment.user_id),
  )

  const username = author?.username ?? `User ${comment.user_id}`
  console.log(comment.user_id)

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

      <div>
        <span className={styles.username}>{username}</span>
        <p className={styles.content}>{comment.content}</p>
      </div>
    </li>
  )
}

export default CommentItem

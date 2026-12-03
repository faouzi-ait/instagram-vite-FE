import DisplayComments from './display-comments/DisplayComments'
import { getCommentsLabel } from './display-comments/comment-label/CommentLabel'
import Icon from '../../atoms/Icon'
import { commentsReqObject } from '../../../api/reqObj'
import { useApiGet } from '../../../hooks/useApiGet'
import { useModal } from '../../../hooks/useModal'
import type { PostResponse, CommentResponse } from '../../../types/api'
import styles from './PostCard.module.css'

type PostCardProps = {
  post: PostResponse
}

const PostCard = ({ post }: PostCardProps) => {
  const { openModal } = useModal()
  const {
    data: comments,
    isPending: commentsPending,
    isError: commentsError,
  } = useApiGet<CommentResponse[]>({
    ...commentsReqObject(post.id),
    staleTime: 60_000,
    refetchOnMount: false,
    refetchInterval: false,
  })
  const author = `User ${post.user_id}`

  const formattedDate = new Date(post.created_at).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <article className={styles.post}>
      <header className={styles.header}>
        <div className={styles.authorLink}>
          <span className={styles.username}>{author}</span>
        </div>
      </header>

      <img
        className={styles.image}
        src={post.image_url}
        alt={post.caption || `Photo shared by ${author}`}
        width={post.image_width || undefined}
        height={post.image_height || undefined}
        loading="lazy"
        decoding="async"
      />

      <div className={styles.actions} aria-hidden="true">
        <Icon name="commentFull" />
        <Icon name="heartFull" />
        <time className={styles.date} dateTime={post.created_at}>
          {formattedDate}
        </time>
      </div>
      <p className={styles.caption}>{post.caption}</p>
      <button
        type="button"
        className={styles.commentsButton}
        onClick={() =>
          openModal(
            <h3 className="general-margin">Comments</h3>,
            <DisplayComments post_id={post.id} />,
          )
        }
      >
        {getCommentsLabel({
          count: comments?.length ?? 0,
          isPending: commentsPending,
          isError: Boolean(commentsError),
        })}
      </button>
    </article>
  )
}

export default PostCard

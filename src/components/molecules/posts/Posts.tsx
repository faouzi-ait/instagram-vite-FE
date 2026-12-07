import DisplayComments from './display-comments/DisplayComments'
import { Button } from '../../atoms/buttons/Button'
import { FollowButton } from '../follow-button/FollowButton'
import { getCommentsLabel } from './display-comments/comment-label/CommentLabel'
import Icon from '../../atoms/Icon'
import { useApiGet } from '../../../hooks/useApiGet'
import { useModal } from '../../../hooks/useModal'
import { useCurrentUser } from '../../../hooks/useAuth'
import type {
  PostResponse,
  CommentResponse,
  PublicUserResponse,
} from '../../../types/api'
import { commentsReqObject, singleUserReqObject } from '../../../api/reqObj'
import styles from './PostCard.module.css'

type PostCardProps = {
  post: PostResponse
}

const PostCard = ({ post }: PostCardProps) => {
  const { data: user } = useCurrentUser()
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

  const { data: creator } = useApiGet<PublicUserResponse>(
    singleUserReqObject(post.user_id),
  )

  const author = creator?.display_name || creator?.username || 'Loading author…'

  const formattedDate = new Date(post.created_at).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <article className={styles.post}>
      <header className={styles.header}>
        <div className={styles.authorLink}>
          {user && <FollowButton userId={post.user_id} />}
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
        <Icon name="heartFull" />
        <Icon name={`${comments?.length ? 'commentFull' : 'commentEmpty'}`} />
        <time className={styles.date} dateTime={post.created_at}>
          {formattedDate}
        </time>
      </div>
      <p className={styles.caption}>{post.caption}</p>
      <Button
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
      </Button>
    </article>
  )
}

export default PostCard

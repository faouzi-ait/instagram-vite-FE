import DisplayComments from './display-comments/DisplayComments'
import { Button } from '../../atoms/buttons/Button'
import { FollowButton } from '../follow-button/FollowButton'
import { getCommentsLabel } from './display-comments/comment-label/CommentLabel'
import Icon from '../../atoms/Icon'
import { useApiGet } from '../../../hooks/useApiGet'
import { useModal } from '../../../hooks/useModal'
import {
  useCurrentUser,
  useDeletePost,
  usePostLikes,
  useToggleLike,
} from '../../../hooks/useAuth'
import type {
  PostResponse,
  CommentResponse,
  PublicUserResponse,
} from '../../../types/api'
import { commentsReqObject, singleUserReqObject } from '../../../api/reqObj'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'

import styles from './PostCard.module.css'

type PostCardProps = {
  post: PostResponse
}

const PostCard = ({ post }: PostCardProps) => {
  const { openModal } = useModal()
  const deleteMutation = useDeletePost()
  const {
    data: user,
    isPending: userPending,
    isError: userError,
  } = useCurrentUser()
  const { data: creator } = useApiGet<PublicUserResponse>(
    singleUserReqObject(post.user_id),
  )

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

  const likesQuery = usePostLikes(post.id, user?.id, !userPending && !userError)
  const likeMutation = useToggleLike(post.id, user?.id)
  const likedByMe = likesQuery.data?.liked_by_me ?? false

  const handleDelete = () => {
    if (deleteMutation.isPending) return
    if (!window.confirm('Delete this post? This cannot be undone.')) return
    deleteMutation.mutate(post.id)
  }

  const handleLike = () => {
    if (
      !user ||
      !likesQuery.data ||
      likeMutation.isPending ||
      likesQuery.isFetching
    ) {
      return
    }

    likeMutation.mutate(likedByMe)
  }

  const author = creator?.display_name || creator?.username || 'Loading author…'
  const formattedDate = new Date(post.created_at).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <article className={styles.post}>
      <header className={styles.header}>
        <div className={styles.authorLink}>
          {creator?.avatar_url ? (
            <img
              className={styles.avatar}
              src={creator?.avatar_url || ''}
              alt=""
            />
          ) : (
            <div className={styles.avatarFallback} />
          )}
          <span className={styles.username}>{author}</span>
        </div>
        {user && user.id !== post.user_id && (
          <div className={styles.followButton}>
            <FollowButton userId={post.user_id} />
          </div>
        )}
        {user?.id === post.user_id && (
          <Button
            variant="primary"
            className={styles.deleteButton}
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        )}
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
        <Icon
          name={likedByMe ? 'heartFull' : 'heartEmpty'}
          onClick={handleLike}
        />

        {likesQuery.data && (
          <span className={styles.likesCount}>
            {likesQuery.data.likes_count}
          </span>
        )}

        {!userPending && !userError && !user && (
          <p>Log in to like this post.</p>
        )}

        {(likesQuery.isError || likeMutation.isError) && (
          <p role="alert">
            {getApiErrorMessage(
              likeMutation.error ?? likesQuery.error,
              'Could not update or load likes.',
            )}
          </p>
        )}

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

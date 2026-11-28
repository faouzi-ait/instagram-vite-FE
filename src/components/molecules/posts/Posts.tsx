import type { PostResponse } from '../../../types/api'
import styles from './PostCard.module.css'
import Icon from '../../atoms/Icon'

type PostCardProps = {
  post: PostResponse
}

const PostCard = ({ post }: PostCardProps) => {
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

      {post.caption && (
        <p className={styles.caption}>
          <span className={styles.username}>{author}</span> {post.caption}
        </p>
      )}
      <p className={styles.commentsPlaceholder}>View comments</p>
    </article>
  )
}

export default PostCard

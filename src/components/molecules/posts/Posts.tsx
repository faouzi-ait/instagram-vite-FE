import type { PostResponse } from '../../../types/api'
import { useModal } from '../../../hooks/useModal'
import Icon from '../../atoms/Icon'
import styles from './PostCard.module.css'
import DisplayComments from './display-comments/DisplayComments'

type PostCardProps = {
  post: PostResponse
}

const PostCard = ({ post }: PostCardProps) => {
  const { openModal } = useModal()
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
      <p
        onClick={() =>
          openModal(
            <h3 className="general-margin">Comments</h3>,
            <DisplayComments post_id={post.id} /*user_id={post.user_id}*/ />,
          )
        }
      >
        View comments
      </p>
    </article>
  )
}

export default PostCard

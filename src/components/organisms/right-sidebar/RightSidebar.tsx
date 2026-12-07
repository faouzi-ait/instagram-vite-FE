import { useCurrentUser } from '../../../hooks/useAuth'
import styles from './RightSidebar.module.css'

const RightSidebar = () => {
  const { data: user } = useCurrentUser()
  return (
    <aside className={styles.sidebar} aria-label="Your profile">
      {user && (
        <div className={styles.profile}>
          {user.avatar_url && (
            <img
              className={styles.avatar}
              src={user.avatar_url}
              alt=""
              width={80}
              height={80}
            />
          )}

          <div className={styles.identity}>
            <h2 className={styles.name}>
              {user.display_name || user.username}
            </h2>
            <p className={styles.username}>@{user.username}</p>
          </div>

          <p className={styles.email}>{user.email}</p>

          <div className={styles.footer}>
            <span className={styles.badge}>
              {user.is_private ? 'Private account' : 'Public account'}
            </span>
            <span className={styles.userId}>ID: {user.id}</span>
          </div>
        </div>
      )}
    </aside>
  )
}

export default RightSidebar

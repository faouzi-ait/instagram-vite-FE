import { useCurrentUser } from '../../../hooks/useAuth'
import { useModal } from '../../../hooks/useModal'
import { Button } from '../../atoms/buttons/Button'
import { UpdateAvatarForm } from './avatar-update/UpdateAvatarForm'

import styles from './RightSidebar.module.css'

const RightSidebar = () => {
  const { openModal, closeModal } = useModal()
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
          <Button
            variant="secondary"
            onClick={() =>
              openModal(
                <h3 className="general-margin">Edit Avatar</h3>,
                <UpdateAvatarForm onClose={closeModal} />,
                { size: 'compact' },
              )
            }
          >
            Update Avatar
          </Button>
        </div>
      )}
    </aside>
  )
}

export default RightSidebar

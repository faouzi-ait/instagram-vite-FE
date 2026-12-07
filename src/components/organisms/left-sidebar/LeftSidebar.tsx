import { useNavigate } from 'react-router-dom'
import { CreatePostForm } from './new-post/CreateNewPost'
import { useCurrentUser, useFollowRequests } from '../../../hooks/useAuth'
import { useModal } from '../../../hooks/useModal'
import LoginLink from '../../molecules/login-link/LoginLink'
import Icon from '../../atoms/Icon'
import styles from './LeftSidebar.module.css'
import { FollowRequests } from './follow-requests/FollowRequests'

const LeftSidebar = () => {
  const navigate = useNavigate()
  const { openModal, closeModal } = useModal()
  const { data: user } = useCurrentUser()

  const { data: requests /*, isLoading, error*/ } = useFollowRequests(user?.id)

  const requestCount = requests?.length ?? 0

  const menuItems = [
    { name: 'home', action: () => navigate('/') },
    {
      name: 'create',
      action: () =>
        user
          ? openModal(
              <h2 className="general-margin">Create a New Post</h2>,
              <CreatePostForm onClose={closeModal} />,
            )
          : alert('Login to create a post'),
    },
    {
      name: `${requestCount > 0 ? 'heartFull' : 'heartEmpty'}`,
      action: () =>
        user
          ? openModal(
              <h2 className="general-margin">Follow Requests </h2>,
              <FollowRequests />,
            )
          : alert('You must login first'),
    },
    {
      name: 'profile',
      action: () =>
        user ? navigate('/profile') : alert('You must login first'),
    },
  ] as const

  return (
    <aside className={styles.sidebar}>
      <nav>
        {menuItems.map((item) => (
          <li
            key={item.name}
            className={styles.menuItem}
            onClick={() => item.action()}
          >
            <Icon name={item.name} size={28} />
            <span>
              {item.name === 'heartFull'
                ? `Follow Requests (${requestCount})`
                : item.name === 'heartEmpty'
                  ? 'Follow Requests'
                  : item.name}
            </span>
          </li>
        ))}
      </nav>
      <LoginLink />
    </aside>
  )
}

export default LeftSidebar

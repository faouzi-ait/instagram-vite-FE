import { useNavigate } from 'react-router-dom'
import { FollowRequests } from './follow-requests/FollowRequests'
import { FollowTabs } from './follower-list/FollowTabs'
import { CreatePostForm } from './new-post/CreateNewPost'
import LoginLink from '../../molecules/login-link/LoginLink'
import { useCurrentUser, useFollowRequests } from '../../../hooks/useAuth'
import { useModal } from '../../../hooks/useModal'
import Icon from '../../atoms/Icon'

import styles from './LeftSidebar.module.css'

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
              <h2 className="general-margin">Follow Requests</h2>,
              <FollowRequests />,
            )
          : alert('You must login first'),
    },
    {
      name: 'profile',
      action: () =>
        user
          ? openModal(
              <h2 className="general-margin">Following/Followers</h2>,
              <FollowTabs userId={Number(user.id)} />,
            )
          : alert('You must login first'),
    },
  ] as const

  const menuLabels: Record<string, string> = {
    heartFull: `Follow Requests (${requestCount})`,
    heartEmpty: 'Follow Requests',
    profile: 'Following/Followers',
  }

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
            <span>{menuLabels[item.name] ?? item.name}</span>
          </li>
        ))}
      </nav>
      <LoginLink />
    </aside>
  )
}

export default LeftSidebar

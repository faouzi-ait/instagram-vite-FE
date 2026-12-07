import { Button } from '../../atoms/buttons/Button'
import { LoginForm } from '../login-form/LoginForm'
import {
  useCurrentUser,
  useFollowStatus,
  useToggleFollow,
} from '../../../hooks/useAuth'
import { useModal } from '../../../hooks/useModal'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'

type FollowButtonProps = {
  userId: number
}

export const FollowButton = ({ userId }: FollowButtonProps) => {
  const {
    data: user,
    isPending: checkingUser,
    isError: userError,
  } = useCurrentUser()
  const { openModal, closeModal } = useModal()

  const {
    data: relationship,
    isPending: checkingFollow,
    isError: followError,
    refetch,
  } = useFollowStatus(userId, user?.id)

  const mutation = useToggleFollow(userId, user?.id)

  if (checkingUser || userError || user?.id === userId) return null

  if (user && followError) {
    return (
      <Button variant="ghost" onClick={() => refetch()}>
        Retry follow status
      </Button>
    )
  }

  const status = relationship?.status ?? 'none'
  const hasRelationship = status !== 'none'

  const label =
    status === 'accepted'
      ? 'Following'
      : status === 'pending'
        ? 'Requested'
        : 'Follow'

  const handleClick = () => {
    if (!user) {
      openModal('Log in', <LoginForm onClose={closeModal} />)
      return
    }

    mutation.mutate(hasRelationship)
  }

  return (
    <div>
      <Button
        variant="primary"
        onClick={handleClick}
        isLoading={mutation.isPending}
        disabled={Boolean(user) && checkingFollow}
        aria-label={
          status === 'accepted'
            ? 'Unfollow user'
            : status === 'pending'
              ? 'Cancel follow request'
              : 'Follow user'
        }
      >
        {user && checkingFollow ? 'Loading…' : label}
      </Button>

      {mutation.isError && (
        <p role="alert">{getApiErrorMessage(mutation.error)}</p>
      )}
    </div>
  )
}

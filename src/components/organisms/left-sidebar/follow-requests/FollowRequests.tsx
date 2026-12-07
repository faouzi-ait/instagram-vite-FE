import { Button } from '../../../atoms/buttons/Button'
import {
  useCurrentUser,
  useRejectFollowRequest,
} from '../../../../hooks/useAuth'
import {
  useFollowRequests,
  useAcceptFollowRequest,
} from '../../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'
import styles from './followRequests.module.css'

export const FollowRequests = () => {
  const {
    data: user,
    isPending: checkingUser,
    isError: userError,
  } = useCurrentUser()

  const {
    data: requests,
    isPending,
    isError,
    error,
    refetch,
  } = useFollowRequests(user?.id)

  const acceptMutation = useAcceptFollowRequest()
  const rejectMutation = useRejectFollowRequest()

  const isUpdating = acceptMutation.isPending || rejectMutation.isPending

  if (checkingUser) return <p>Checking your session…</p>
  if (userError) return <p role="alert">Could not check your session.</p>
  if (!user) return <p>Log in to view follow requests.</p>
  if (isPending) return <p>Loading follow requests…</p>

  if (isError) {
    return (
      <div role="alert">
        <p>{getApiErrorMessage(error)}</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    )
  }

  return (
    <div>
      {requests?.length ? (
        <ul className={styles.list}>
          {requests.map((request) => (
            <li key={request.follower_id} className={styles.request}>
              {request.avatar_url ? (
                <img
                  className={styles.avatar}
                  src={request.avatar_url}
                  alt=""
                  width={40}
                  height={40}
                />
              ) : (
                <span className={styles.avatarFallback} aria-hidden="true">
                  {request.username.charAt(0).toUpperCase()}
                </span>
              )}

              <div className={styles.identity}>
                <strong>{request.display_name || request.username}</strong>
                <span>@{request.username}</span>
              </div>

              <Button
                disabled={acceptMutation.isPending}
                isLoading={
                  acceptMutation.isPending &&
                  acceptMutation.variables === request.follower_id
                }
                onClick={() => acceptMutation.mutate(request.follower_id)}
              >
                Accept
              </Button>
              <Button
                variant="secondary"
                disabled={isUpdating}
                isLoading={
                  rejectMutation.isPending &&
                  rejectMutation.variables === request.follower_id
                }
                onClick={() => {
                  acceptMutation.reset()
                  rejectMutation.mutate(request.follower_id)
                }}
              >
                Refuse
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.noRequests}>No pending follow requests.</p>
      )}
      {(acceptMutation.isError || rejectMutation.isError) && (
        <p role="alert">
          {getApiErrorMessage(
            acceptMutation.error ?? rejectMutation.error,
            'Could not update the follow request.',
          )}
        </p>
      )}
    </div>
  )
}

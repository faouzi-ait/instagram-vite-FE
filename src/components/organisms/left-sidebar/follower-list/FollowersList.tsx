import { useState } from 'react'
import { Button } from '../../../atoms/buttons/Button'
import { useApiGet } from '../../../../hooks/useApiGet'
import { useToggleFollow, useRemoveFollower } from '../../../../hooks/useAuth'
import type { FollowUserResponse } from '../../../../types/api'
import { followersReqObject, followingReqObject } from '../../../../api/reqObj'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'

import styles from './followers-list.module.css'

type ConnectionsListProps = {
  userId: number
  viewerId: number
  kind: 'followers' | 'following'
  isActive: boolean
}

type UnfollowButtonProps = {
  userId: number
  viewerId: number
  disabled: boolean
  onStart: () => void
  onFinish: () => void
  onSuccess: () => Promise<void>
}

const UnfollowButton = ({
  userId,
  viewerId,
  disabled,
  onStart,
  onFinish,
  onSuccess,
}: UnfollowButtonProps) => {
  const mutation = useToggleFollow(userId, viewerId)

  const handleUnfollow = () => {
    onStart()

    mutation.mutate(true, {
      onSuccess,
      onSettled: onFinish,
    })
  }

  return (
    <div>
      <Button
        variant="primary"
        disabled={disabled}
        isLoading={mutation.isPending}
        onClick={handleUnfollow}
      >
        {mutation.isPending ? 'Unfollowing…' : 'Unfollow'}
      </Button>

      {mutation.isError && (
        <p role="alert">
          {getApiErrorMessage(mutation.error, 'Could not unfollow user.')}
        </p>
      )}
    </div>
  )
}

export const ConnectionsList = ({
  userId,
  viewerId,
  kind,
  isActive,
}: ConnectionsListProps) => {
  const removeFollowerMutation = useRemoveFollower()
  const [offset] = useState(0)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)

  const request =
    kind === 'followers'
      ? followersReqObject(userId, viewerId, offset)
      : followingReqObject(userId, viewerId, offset)

  const {
    data: users,
    isPending,
    error,
    refetch,
  } = useApiGet<FollowUserResponse[]>({
    ...request,
    enabled: isActive,
    staleTime: 60_000,
    refetchInterval: false,
  })

  if (isPending) return <p>Loading {kind}…</p>

  if (error) {
    return (
      <div role="alert">
        <p>{getApiErrorMessage(error, `Could not load ${kind}.`)}</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    )
  }

  return (
    <>
      {users?.length ? (
        <ul className={styles.list}>
          {users.map((person) => (
            <li key={person.id} className={styles.row}>
              {person.avatar_url ? (
                <img
                  className={styles.avatar}
                  src={person.avatar_url}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                />
              ) : (
                <span className={styles.avatarFallback} aria-hidden="true">
                  {person.username.charAt(0).toUpperCase()}
                </span>
              )}

              <div className={styles.identity}>
                <strong>{person.display_name || person.username}</strong>
                <span>@{person.username}</span>
              </div>

              {kind === 'followers' && userId === viewerId && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={removeFollowerMutation.isPending}
                  isLoading={
                    removeFollowerMutation.isPending &&
                    removeFollowerMutation.variables === person.id
                  }
                  aria-label={`Remove @${person.username} from your followers`}
                  onClick={() => removeFollowerMutation.mutate(person.id)}
                >
                  {removeFollowerMutation.isPending &&
                  removeFollowerMutation.variables === person.id
                    ? 'Removing…'
                    : 'Remove'}
                </Button>
              )}

              {kind === 'following' && userId === viewerId && (
                <UnfollowButton
                  userId={person.id}
                  viewerId={viewerId}
                  disabled={
                    selectedUserId !== null && selectedUserId !== person.id
                  }
                  onStart={() => setSelectedUserId(person.id)}
                  onFinish={() => setSelectedUserId(null)}
                  onSuccess={async () => {
                    await refetch()
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>
          {offset > 0
            ? 'No more users.'
            : kind === 'followers'
              ? 'No followers yet.'
              : 'Not following anyone yet.'}
        </p>
      )}
    </>
  )
}

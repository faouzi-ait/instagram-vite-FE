import { Activity, useState } from 'react'
import { Followers } from './Followers'
import { useApiGet } from '../../../../hooks/useApiGet'
import { useCurrentUser } from '../../../../hooks/useAuth'
import type { FollowUserResponse } from '../../../../types/api'
import { followersReqObject, followingReqObject } from '../../../../api/reqObj'

import styles from './follow-tabs.module.css'

type FollowTabsProps = {
  userId: number
}

export const FollowTabs = ({ userId }: FollowTabsProps) => {
  const { data: user } = useCurrentUser()
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>(
    'followers',
  )

  const viewerId = user?.id ?? 0

  const { data: followers } = useApiGet<FollowUserResponse[]>({
    ...followersReqObject(userId, viewerId),
    enabled: Boolean(user),
    staleTime: 60_000,
    refetchInterval: false,
  })

  const { data: following } = useApiGet<FollowUserResponse[]>({
    ...followingReqObject(userId, viewerId),
    enabled: Boolean(user),
    staleTime: 60_000,
    refetchInterval: false,
  })

  return (
    <div>
      <div className={styles.tabs}>
        <button
          type="button"
          aria-pressed={activeTab === 'followers'}
          onClick={() => setActiveTab('followers')}
        >
          Followers ({followers?.length ?? '…'})
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'following'}
          onClick={() => setActiveTab('following')}
        >
          Following ({following?.length ?? '…'})
        </button>
      </div>

      <Activity mode={activeTab === 'followers' ? 'visible' : 'hidden'}>
        <Followers
          userId={userId}
          viewerId={viewerId}
          kind="followers"
          isActive={Boolean(user) && activeTab === 'followers'}
        />
      </Activity>

      <Activity mode={activeTab === 'following' ? 'visible' : 'hidden'}>
        <Followers
          userId={userId}
          viewerId={viewerId}
          kind="following"
          isActive={Boolean(user) && activeTab === 'following'}
        />
      </Activity>
    </div>
  )
}

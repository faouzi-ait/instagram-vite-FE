import { ConnectionsList } from './FollowersList'

export type ConnectionsProps = {
  userId: number
  viewerId: number
  isActive: boolean
  kind: 'followers' | 'following'
}

export const Followers = (props: ConnectionsProps) => (
  <ConnectionsList {...props} />
)

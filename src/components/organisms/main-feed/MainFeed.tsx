/* eslint-disable no-console */
import PostCard from '../../molecules/posts/Posts'
import { useApiGet } from '../../../hooks/useApiGet'
import { /* healthReqObject,*/ postsReqObject } from '../../../api/reqObj'
import type { PostResponse } from '../../../types/api'
import { useCurrentUser } from '../../../hooks/useAuth'
import styles from './MainFeed.module.css'

const MainFeed = () => {
  // const healthStatus = useApiGet<{ status: string }>(healthReqObject)
  const { data: user } = useCurrentUser()
  const {
    data: posts,
    isPending,
    error,
    // refetch,
  } = useApiGet<PostResponse[]>(postsReqObject)

  if (isPending) return <p>Retrieving Posts from API...</p>
  if (error) return <strong>Could not reach the API</strong>

  console.log(posts, user)

  return (
    <section className={styles.mainListing}>
      {posts?.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  )
}

export default MainFeed

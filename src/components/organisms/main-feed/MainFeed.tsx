import Post from '../../molecules/posts/Posts'
import { useApiGet } from '../../../hooks/useApiGet'
import { postsReqObject } from '../../../api/reqObj'
import type { PostResponse } from '../../../types/api'

import styles from './MainFeed.module.css'

const MainFeed = () => {
  const {
    data: posts,
    isPending,
    error,
  } = useApiGet<PostResponse[]>({
    ...postsReqObject,
    refetchInterval: false,
    staleTime: Infinity,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  if (isPending)
    return <p className={styles.mainListing}>Retrieving Posts from API...</p>
  if (error)
    return <p className={styles.mainListing}>Could not reach the API</p>

  return (
    <section className={styles.mainListing}>
      {posts?.map((post: PostResponse) => (
        <Post key={post.id} post={post} />
      ))}
    </section>
  )
}

export default MainFeed

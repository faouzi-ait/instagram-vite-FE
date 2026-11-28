import MainFeed from '../../components/organisms/main-feed/MainFeed'
import LeftSidebar from '../../components/organisms/left-sidebar/LeftSidebar'
import RightSidebar from '../../components/organisms/right-sidebar/RightSidebar'
import styles from './home.module.css'

const Home = () => {
  return (
    <main className={styles.homePage}>
      <LeftSidebar />
      <MainFeed />
      <RightSidebar />
    </main>
  )
}

export default Home

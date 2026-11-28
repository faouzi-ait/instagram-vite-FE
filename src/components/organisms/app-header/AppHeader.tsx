import { useNavigate } from 'react-router-dom'
import LoginLink from '../../molecules/login-link/LoginLink'
import styles from './AppHeader.module.css'

type AppHeaderProps = {
  title: string
}

const AppHeader = ({ title }: AppHeaderProps) => {
  const navigate = useNavigate()
  return (
    <header className={styles.header}>
      <p onClick={() => navigate('/')}>{title}</p>
      <LoginLink />
    </header>
  )
}

export default AppHeader

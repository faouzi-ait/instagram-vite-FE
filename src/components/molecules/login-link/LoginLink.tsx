import AuthModalContent from '../login-form/AuthModalContent'
import Theme from '../../atoms/theme/Theme'
import { useCurrentUser, useLogout } from '../../../hooks/useAuth'
import { useModal } from '../../../hooks/useModal'
import { Button } from '../../atoms/buttons/Button'
import styles from './loginLink.module.css'

const Login = () => {
  const logout = useLogout()
  const { data: user } = useCurrentUser()
  const { openModal } = useModal()

  return (
    <div className={styles.login}>
      {!user ? (
        <Button
          variant="ghost"
          onClick={() =>
            openModal(
              <h2 className="general-margin">Log in or join us</h2>,
              <AuthModalContent />,
            )
          }
        >
          Login
        </Button>
      ) : (
        <Button variant="ghost" onClick={() => logout.mutate()}>
          Logout
        </Button>
      )}
      <Theme />
    </div>
  )
}

export default Login

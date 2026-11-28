import { useModal } from '../../../hooks/useModal'
import { Button } from '../../atoms/buttons/Button'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'

const AuthModalContent = () => {
  const { isNewUser, toggleIsNewUser, closeModal } = useModal()
  return (
    <>
      {isNewUser ? (
        <RegisterForm onClose={closeModal} />
      ) : (
        <LoginForm onClose={closeModal} />
      )}
      <Button variant="ghost" onClick={toggleIsNewUser}>
        {isNewUser ? 'Already have an account? Log in' : 'New here? Register'}
      </Button>
    </>
  )
}

export default AuthModalContent

import { useTheme } from '../../../hooks/useTheme'
import { Button } from '../buttons/Button'
import Icon from '../Icon'

const Theme = () => {
  const { theme, toggleTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      aria-label={`Switch to ${theme ? 'dark' : 'light'} mode`}
      onClick={toggleTheme}
    >
      <Icon name={`${theme ? 'moon' : 'sun'}`} size={24} />
    </Button>
  )
}

export default Theme

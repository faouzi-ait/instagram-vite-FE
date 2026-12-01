import { use } from 'react'
import { ConfirmationContext } from '../context/ConfirmationProvider'

export const useConfirmation = () => {
  const context = use(ConfirmationContext)

  if (context === null) {
    throw new Error('useConfirmation must be used within ThemeProvider')
  }

  return context
}

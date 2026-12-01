/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, type ReactNode } from 'react'

export type Confirmation = boolean

export type ConfirmationContextValue = {
  isRegistrationSuccess: Confirmation
  isLoginSuccess: Confirmation
  toggleLoginSuccess: () => void
  toggleRegistrationSuccess: (value: boolean) => void
}

export const ConfirmationContext =
  createContext<ConfirmationContextValue | null>(null)

export const ConfirmationProvider = ({ children }: { children: ReactNode }) => {
  const [isLoginSuccess, setLoginSuccess] = useState<Confirmation>(false)
  const [isRegistrationSuccess, setConfirmationSuccess] =
    useState<Confirmation>(false)

  const toggleLoginSuccess = () => setLoginSuccess(!isLoginSuccess)
  const toggleRegistrationSuccess = (value: boolean) =>
    setConfirmationSuccess(value)

  return (
    <ConfirmationContext.Provider
      value={{
        isLoginSuccess,
        isRegistrationSuccess,
        toggleRegistrationSuccess,
        toggleLoginSuccess,
      }}
    >
      {children}
    </ConfirmationContext.Provider>
  )
}

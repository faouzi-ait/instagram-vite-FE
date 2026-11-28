/* eslint-disable react-refresh/only-export-components */
import {
  useState,
  createContext,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'

type ModalContextValue = {
  title: ReactNode
  content: ReactNode
  closeModal: () => void
  openModal: (title: ReactNode, content: ReactNode) => void
  isNewUser: boolean
  toggleIsNewUser: () => void
}

export const ModalContext = createContext<ModalContextValue | null>(null)

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false)
  const [title, setTitle] = useState<ReactNode>(null)
  const [content, setContent] = useState<ReactNode>(null)

  const toggleIsNewUser = useCallback(() => {
    setIsNewUser((previous) => !previous)
  }, [])

  const openModal = useCallback((title: ReactNode, content: ReactNode) => {
    setTitle(title)
    setContent(content)
  }, [])

  const closeModal = useCallback(() => {
    setTitle(null)
    setContent(null)
    setIsNewUser(false)
  }, [])

  const value = useMemo(
    () => ({
      title,
      content,
      isNewUser,
      toggleIsNewUser,
      openModal,
      closeModal,
    }),
    [title, content, isNewUser, toggleIsNewUser, openModal, closeModal],
  )

  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
}

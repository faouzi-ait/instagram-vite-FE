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
  size: 'default' | 'compact'
  closeModal: () => void
  openModal: (
    title: ReactNode,
    content: ReactNode,
    options?: { size?: 'default' | 'compact' },
  ) => void
  isNewUser: boolean
  toggleIsNewUser: () => void
}

export const ModalContext = createContext<ModalContextValue | null>(null)

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [isNewUser, setIsNewUser] = useState(false)
  const [title, setTitle] = useState<ReactNode>(null)
  const [content, setContent] = useState<ReactNode>(null)
  const [size, setSize] = useState<'default' | 'compact'>('default')

  const toggleIsNewUser = useCallback(() => {
    setIsNewUser((previous) => !previous)
  }, [])

  const openModal = useCallback(
    (
      title: ReactNode,
      content: ReactNode,
      options?: { size?: 'default' | 'compact' },
    ) => {
      setTitle(title)
      setContent(content)
      setSize(options?.size ?? 'default')
    },
    [],
  )

  const closeModal = useCallback(() => {
    setTitle(null)
    setContent(null)
    setSize('default')
    setIsNewUser(false)
  }, [])

  const value = useMemo(
    () => ({
      title,
      content,
      size,
      isNewUser,
      toggleIsNewUser,
      openModal,
      closeModal,
    }),
    [title, content, size, isNewUser, toggleIsNewUser, openModal, closeModal],
  )

  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
}

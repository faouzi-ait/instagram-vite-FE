import { ModalScreen } from '../../molecules/modal/ModalScreen'
import { useModal } from '../../../hooks/useModal'

export const ModalHost = () => {
  const { title, content, closeModal } = useModal()

  if (content === null) return null

  return (
    <ModalScreen title={title} onClose={closeModal}>
      {content}
    </ModalScreen>
  )
}

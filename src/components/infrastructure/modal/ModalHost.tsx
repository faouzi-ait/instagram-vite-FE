import Modal from '../../molecules/modal/Modal'
import { useModal } from '../../../hooks/useModal'

export const ModalHost = () => {
  const { title, content, size, closeModal } = useModal()

  if (content === null) return null

  return (
    <Modal title={title} size={size} onClose={closeModal}>
      {content}
    </Modal>
  )
}

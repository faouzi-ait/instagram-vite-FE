import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../../atoms/Icon'
import { Button } from '../../atoms/buttons/Button'
import styles from './modal.module.css'

type ModalProps = {
  title: ReactNode
  onClose: () => void
  children: ReactNode
  size?: 'default' | 'compact'
}

const Modal = ({ title, onClose, children, size = 'default' }: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const previouslyFocused = document.activeElement

    if (!dialog.open) dialog.showModal()

    return () => {
      if (dialog.open) dialog.close()
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus()
      }
    }
  }, [])

  const handleOutsideClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget || event.detail === 0) return

    const { left, right, top, bottom } =
      event.currentTarget.getBoundingClientRect()

    const { clientX: x, clientY: y } = event

    if (x < left || x > right || y < top || y > bottom) {
      onClose()
    }
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`${styles.modal} ${size === 'compact' ? styles.compact : ''}`}
      aria-label={typeof title === 'string' ? title : undefined}
      onClick={handleOutsideClick}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
    >
      <div className={styles.headerLayout}>
        {title}
        <Button
          aria-label="Close modal"
          variant="ghost"
          className={styles.closeButton}
          onClick={onClose}
        >
          <Icon name="remove" size={28} />
        </Button>
      </div>
      <hr className={styles.hr} />

      {children}
    </dialog>,
    document.body,
  )
}

export default Modal

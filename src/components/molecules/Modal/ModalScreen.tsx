import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './modal.module.css'
import Icon from '../../atoms/Icon'
import { Button } from '../../atoms/buttons/Button'

type ModalScreenProps = {
  title: ReactNode
  onClose: () => void
  children: ReactNode
}

export const ModalScreen = ({ title, onClose, children }: ModalScreenProps) => {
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
    const rect = event.currentTarget.getBoundingClientRect()
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom

    if (outside) onClose()
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-label={typeof title === 'string' ? title : undefined}
      onClick={handleOutsideClick}
      onCancel={(event) => {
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

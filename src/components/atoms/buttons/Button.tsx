import type { ComponentPropsWithoutRef } from 'react'
import styles from './button.module.css'

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  isLoading?: boolean
}

export const Button = ({
  children,
  variant = 'primary',
  isLoading = false,
  disabled,
  type = 'button',
  className,
  ...props
}: ButtonProps) => (
  <button
    {...props}
    type={type}
    className={[styles.button, styles[variant], className]
      .filter(Boolean)
      .join(' ')}
    disabled={disabled || isLoading}
    aria-busy={isLoading || undefined}
  >
    {children}
  </button>
)

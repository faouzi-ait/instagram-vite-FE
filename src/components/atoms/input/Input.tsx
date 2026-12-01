import { useId, type ComponentPropsWithoutRef } from 'react'
import styles from './input.module.css'

type InputProps = ComponentPropsWithoutRef<'input'> & {
  label: string
  error?: string
  labelStyle?: string
}

export const Input = ({
  id,
  label,
  error,
  className,
  labelStyle,
  'aria-describedby': describedBy,
  ...props
}: InputProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className={styles.field}>
      <label className={labelStyle} htmlFor={inputId}>
        {label}
      </label>

      <input
        {...props}
        id={inputId}
        className={[styles.input, className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={
          [describedBy, error ? errorId : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />

      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

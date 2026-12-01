import { useId } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'

import { Button } from '../../atoms/buttons/Button'
import { Input } from '../../atoms/input/Input'
import { useModal } from '../../../hooks/useModal'
import { useRegister } from '../../../hooks/useAuth'
import { useConfirmation } from '../../../hooks/useConfirmation'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import type { RegisterRequest } from '../../../types/api'

type RegisterFormProps = {
  onClose: () => void
}

export const RegisterForm = ({ onClose }: RegisterFormProps) => {
  const id = useId()
  const errorId = `${id}-error`
  const { toggleIsNewUser } = useModal()
  const { toggleRegistrationSuccess } = useConfirmation()
  const { isPending, isError, error, mutate, reset } = useRegister()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterRequest>({
    defaultValues: {
      email: '',
      username: '',
      password: '',
      display_name: '',
    },
  })

  const onSubmit: SubmitHandler<RegisterRequest> = (data) => {
    if (isPending) return

    mutate(
      {
        email: data.email.trim(),
        username: data.username.trim(),
        password: data.password,
        display_name: data.display_name?.trim() || undefined,
      },
      {
        onSuccess: () => {
          toggleIsNewUser()
          toggleRegistrationSuccess(true)
        },
      },
    )
  }

  return (
    <form
      className="general-margin"
      aria-busy={isPending}
      aria-describedby={isError ? errorId : undefined}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <Input
        type="email"
        label="Email"
        placeholder="you@example.com"
        autoComplete="off"
        autoCapitalize="none"
        error={errors.email?.message}
        {...register('email', {
          required: 'Enter your email.',
          validate: (value) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
            'Enter a valid email address.',
          onChange: () => reset(),
        })}
        disabled={isPending}
        autoFocus={true}
        required
      />

      <Input
        type="text"
        label="Username"
        placeholder="Your username"
        autoComplete="username"
        autoCapitalize="none"
        error={errors.username?.message}
        {...register('username', {
          required: 'Enter your username.',
          // String should match pattern '^[a-z0-9._]+$'
          onChange: () => reset(),
        })}
        disabled={isPending}
        required
      />

      <Input
        type="password"
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password', {
          required: 'Enter your password.',
          minLength: {
            value: 15,
            message: 'Password must be at least 15 characters long.',
          },
          onChange: () => reset(),
        })}
        disabled={isPending}
        required
      />

      <Input
        type="text"
        label="Display Name"
        placeholder="Your display name"
        autoComplete="off"
        autoCapitalize="none"
        error={errors.display_name?.message}
        {...register('display_name', {
          required: 'Enter your display name.',
          onChange: () => reset(),
        })}
        disabled={isPending}
        required
      />

      <Button type="submit" isLoading={isPending}>
        {isPending ? 'Registration in progress…' : 'Register'}
      </Button>

      <Button variant="secondary" onClick={onClose} disabled={isPending}>
        Cancel
      </Button>

      {isError && (
        <p
          id={errorId}
          role="alert"
          style={{ color: 'red', fontWeight: 'bold' }}
        >
          {getApiErrorMessage(error)}
        </p>
      )}
    </form>
  )
}

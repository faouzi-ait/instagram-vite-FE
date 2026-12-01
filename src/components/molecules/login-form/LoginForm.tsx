import { useId } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'

import { Button } from '../../atoms/buttons/Button'
import { Input } from '../../atoms/input/Input'
import { useLogin } from '../../../hooks/useAuth'
import { useConfirmation } from '../../../hooks/useConfirmation'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import type { LoginRequest } from '../../../types/api'

type LoginFormProps = {
  onClose: () => void
}

export const LoginForm = ({ onClose }: LoginFormProps) => {
  const loginMutation = useLogin()
  const { isRegistrationSuccess, toggleRegistrationSuccess } = useConfirmation()
  const id = useId()
  const errorId = `${id}-error`

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit: SubmitHandler<LoginRequest> = (data) => {
    if (loginMutation.isPending) return

    loginMutation.mutate(
      {
        email: data.email.trim(),
        password: data.password,
      },
      {
        onSuccess: () => {
          onClose()
        },
      },
    )
  }

  setTimeout(() => {
    toggleRegistrationSuccess(false)
  }, 2750)

  return (
    <form
      className="general-margin"
      aria-busy={loginMutation.isPending}
      aria-describedby={loginMutation.isError ? errorId : undefined}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {isRegistrationSuccess && (
        <p className="confirmation">Your account was created successfully</p>
      )}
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
          onChange: () => loginMutation.reset(),
        })}
        disabled={loginMutation.isPending}
        autoFocus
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
          onChange: () => loginMutation.reset(),
        })}
        disabled={loginMutation.isPending}
        required
      />

      <Button type="submit" isLoading={loginMutation.isPending}>
        {loginMutation.isPending ? 'Logging in…' : 'Log in'}
      </Button>

      <Button
        variant="secondary"
        onClick={onClose}
        disabled={loginMutation.isPending}
      >
        Cancel
      </Button>

      {loginMutation.isError && (
        <p
          id={errorId}
          role="alert"
          style={{ color: 'red', fontWeight: 'bold' }}
        >
          {getApiErrorMessage(loginMutation.error)}
        </p>
      )}
    </form>
  )
}

import { useForm, type SubmitHandler } from 'react-hook-form'

import { Input } from '../../../../atoms/input/Input'
import { Button } from '../../../../atoms/buttons/Button'
import { useCurrentUser, useCreateComment } from '../../../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../../../utils/getApiErrorMessage'
import styles from './new-comment.module.css'

type CreateCommentFormProps = {
  postId: string
}

type CommentFormValues = {
  content: string
}

export const CreateCommentForm = ({ postId }: CreateCommentFormProps) => {
  const { data: user, isPending, isError } = useCurrentUser()
  const mutation = useCreateComment()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    defaultValues: {
      content: '',
    },
  })

  const contentField = register('content', {
    validate: (value) => value.trim().length > 0 || 'Comment cannot be empty',
    maxLength: {
      value: 100,
      message: 'Comment must be 100 characters or fewer.',
    },
    onChange: () => mutation.reset(),
  })

  const onSubmit: SubmitHandler<CommentFormValues> = (data) => {
    if (mutation.isPending || !user) return

    mutation.mutate(
      {
        postId,
        content: data.content.trim(),
      },
      {
        onSuccess: () => reset(),
      },
    )
  }

  if (isPending) return <p>Checking your session…</p>
  if (isError) return <p role="alert">Could not check your session.</p>
  if (!user) return <p>Log in to add a comment.</p>

  return (
    <>
      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        aria-busy={mutation.isPending}
        noValidate
      >
        <div className={styles.row}>
          <Input
            label=""
            type="text"
            placeholder="Write a comment…"
            maxLength={100}
            disabled={mutation.isPending}
            error={errors.content?.message}
            {...contentField}
          />

          <Button type="submit" isLoading={mutation.isPending}>
            {mutation.isPending ? 'Posting…' : 'Post'}
          </Button>
        </div>

        {mutation.isError && (
          <p className={styles.error} role="alert">
            {getApiErrorMessage(
              mutation.error,
              'Could not post your comment. Please try again.',
            )}
          </p>
        )}
      </form>
    </>
  )
}

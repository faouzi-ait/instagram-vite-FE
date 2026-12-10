import { useId } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'

import { Button } from '../../../atoms/buttons/Button'
import { useUpdatePost } from '../../../../hooks/useAuth'
import type { PostResponse } from '../../../../types/api'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'

import styles from './edit-post.module.css'

type EditPostFormProps = {
  post: PostResponse
  onClose: () => void
}

type EditPostValues = {
  caption: string
  visibility: 'public' | 'private'
}

export const EditPostForm = ({ post, onClose }: EditPostFormProps) => {
  const id = useId()
  const mutation = useUpdatePost()

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<EditPostValues>({
    defaultValues: {
      caption: post.caption ?? '',
      visibility: post.visibility,
    },
  })

  const captionField = register('caption', {
    maxLength: {
      value: 2200,
      message: 'Caption must be 2,200 characters or fewer.',
    },
    onChange: () => mutation.reset(),
  })

  const visibilityField = register('visibility', {
    onChange: () => mutation.reset(),
  })

  const onSubmit: SubmitHandler<EditPostValues> = (data) => {
    if (mutation.isPending) return

    mutation.mutate(
      {
        postId: post.id,
        data: {
          caption: data.caption.trim() || null,
          visibility: data.visibility,
        },
      },
      {
        onSuccess: () => onClose(),
      },
    )
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={mutation.isPending}
      noValidate
    >
      <img
        className={styles.preview}
        src={post.image_url}
        alt={post.caption || 'Post being edited'}
      />

      <fieldset className={styles.fields} disabled={mutation.isPending}>
        <div className={styles.field}>
          <label htmlFor={`${id}-caption`}>Caption</label>

          <textarea
            id={`${id}-caption`}
            rows={5}
            maxLength={2200}
            placeholder="Write a caption…"
            aria-invalid={Boolean(errors.caption)}
            aria-describedby={
              errors.caption ? `${id}-caption-error` : undefined
            }
            {...captionField}
          />

          {errors.caption && (
            <p id={`${id}-caption-error`} role="alert">
              {errors.caption.message}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-visibility`}>Audience</label>

          <select id={`${id}-visibility`} {...visibilityField}>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={mutation.isPending}
            disabled={!isDirty || mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </fieldset>

      {mutation.isError && (
        <p role="alert">
          {getApiErrorMessage(mutation.error, 'Could not update your post.')}
        </p>
      )}
    </form>
  )
}

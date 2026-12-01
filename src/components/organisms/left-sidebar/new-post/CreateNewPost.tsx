import { useEffect, useId, useState, type ChangeEvent } from 'react'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'

import { Button } from '../../../atoms/buttons/Button'
import { Input } from '../../../atoms/input/Input'
import { useCreatePost, useCurrentUser } from '../../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'
import styles from './createPostForm.module.css'

type CreatePostFormProps = {
  onClose: () => void
}

type PostFormValues = {
  image: FileList
  caption: string
  visibility: 'public' | 'private'
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_CAPTION_LENGTH = 100

export const CreatePostForm = ({ onClose }: CreatePostFormProps) => {
  const id = useId()
  const mutation = useCreatePost()
  const { data: user, isPending, isError } = useCurrentUser()
  const [preview, setPreview] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PostFormValues>({
    defaultValues: {
      caption: '',
      visibility: 'public',
    },
  })

  const caption = useWatch({ control, name: 'caption' }) ?? ''

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const imageField = register('image', {
    validate: {
      required: (files) => Boolean(files?.length) || 'Choose an image.',
      type: (files) =>
        !files?.[0] ||
        IMAGE_TYPES.includes(files[0].type) ||
        'Choose a JPEG, PNG or WebP image.',
      size: (files) =>
        !files?.[0] ||
        files[0].size <= MAX_IMAGE_SIZE ||
        'Image must be 10 MB or smaller.',
    },
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      mutation.reset()

      const file = event.target.files?.[0]

      setPreview(file ? URL.createObjectURL(file) : null)
    },
  })

  const captionField = register('caption', {
    maxLength: {
      value: MAX_CAPTION_LENGTH,
      message: `Caption must be ${MAX_CAPTION_LENGTH} characters or fewer.`,
    },
    onChange: () => mutation.reset(),
  })

  const visibilityField = register('visibility', {
    onChange: () => mutation.reset(),
  })

  const onSubmit: SubmitHandler<PostFormValues> = (data) => {
    if (mutation.isPending || !user) return

    const file = data.image?.[0]
    if (!file) return

    const body = new FormData()
    body.append('image', file)
    body.append('visibility', data.visibility)

    if (data.caption.trim()) {
      body.append('caption', data.caption.trim())
    }

    mutation.mutate(body, {
      onSuccess: () => onClose(),
    })
  }

  if (isPending) return <p>Checking your session…</p>
  if (isError) return <p role="alert">Could not check your session.</p>
  if (!user) return <p>Please log in to create a post.</p>

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={mutation.isPending}
      noValidate
    >
      <fieldset className={styles.fields} disabled={mutation.isPending}>
        <div className={styles.imageColumn}>
          <div className={styles.preview}>
            {preview ? (
              <img src={preview} alt="Selected post image preview" />
            ) : (
              <p>Choose an image to preview your post</p>
            )}
          </div>

          <Input
            label="Choose / replace image"
            type="file"
            id={`${id}-image`}
            className={styles.fileInput}
            accept="image/jpeg,image/png,image/webp"
            onClick={(event) => event.stopPropagation()}
            onCancel={(event) => event.stopPropagation()}
            error={errors.image?.message}
            {...imageField}
          />
        </div>

        <div className={styles.details}>
          <div className={styles.captionGroup}>
            <label htmlFor={`${id}-caption`}>Caption</label>

            <textarea
              rows={5}
              id={`${id}-caption`}
              maxLength={MAX_CAPTION_LENGTH}
              placeholder="Write a caption…"
              aria-invalid={Boolean(errors.caption)}
              aria-describedby={`${id}-caption-help`}
              {...captionField}
            />

            <p id={`${id}-caption-help`} className={styles.help}>
              {errors.caption?.message ||
                `${caption.length} / ${MAX_CAPTION_LENGTH}`}
            </p>
          </div>

          <fieldset className={styles.audience}>
            <legend>Audience</legend>

            <div className={styles.options}>
              <label className={styles.option}>
                <input {...visibilityField} type="radio" value="public" />
                <span>Public</span>
              </label>

              <label className={styles.option}>
                <input {...visibilityField} type="radio" value="private" />
                <span>Private</span>
              </label>
            </div>
          </fieldset>

          <Button
            type="submit"
            className={styles.share}
            isLoading={mutation.isPending}
          >
            {mutation.isPending ? 'Sharing…' : 'Share'}
          </Button>
        </div>
      </fieldset>

      {mutation.isError && (
        <p className={styles.error} role="alert">
          {getApiErrorMessage(mutation.error, 'Could not create your post.')}
        </p>
      )}
    </form>
  )
}

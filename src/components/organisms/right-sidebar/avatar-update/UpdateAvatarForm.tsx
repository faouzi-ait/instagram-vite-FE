import { useEffect, useId, useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'

import { Button } from '../../../atoms/buttons/Button'
import { useCurrentUser, useUpdateAvatar } from '../../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'
import styles from './updateAvatarForm.module.css'

type UpdateAvatarFormProps = {
  onClose: () => void
}

type AvatarFormValues = {
  image: FileList
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const UpdateAvatarForm = ({ onClose }: UpdateAvatarFormProps) => {
  const id = useId()
  const { data: user, isPending, isError } = useCurrentUser()
  const mutation = useUpdateAvatar()
  const [preview, setPreview] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AvatarFormValues>()

  // Release the previous preview when replaced or unmounted.
  useEffect(() => {
    if (!preview) return

    return () => URL.revokeObjectURL(preview)
  }, [preview])

  const imageField = register('image', {
    validate: {
      required: (files) =>
        Boolean(files?.length) || 'Choose a profile picture.',

      type: (files) =>
        !files?.[0] ||
        IMAGE_TYPES.includes(files[0].type) ||
        'Choose a JPEG, PNG or WebP image.',

      size: (files) =>
        !files?.[0] ||
        files[0].size <= MAX_IMAGE_SIZE ||
        'Image must be 10 MB or smaller.',
    },
  })

  const onSubmit: SubmitHandler<AvatarFormValues> = (data) => {
    if (!user || mutation.isPending) return

    const image = data.image?.[0]
    if (!image) return

    mutation.mutate(image, {
      onSuccess: () => onClose(),
    })
  }

  if (isPending) return <p>Loading your profile…</p>

  if (isError) {
    return <p role="alert">Could not load your profile.</p>
  }

  if (!user) {
    return <p>Please log in to update your profile picture.</p>
  }

  const avatarUrl = preview ?? user.avatar_url
  const name = user.display_name || user.username

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      aria-busy={mutation.isPending}
      noValidate
    >
      <div className={styles.preview}>
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={preview ? 'Selected profile picture preview' : name}
            width={144}
            height={144}
          />
        ) : (
          <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
        )}
      </div>

      <fieldset className={styles.fields} disabled={mutation.isPending}>
        <label className={styles.label} htmlFor={`${id}-image`}>
          Choose a profile picture
        </label>

        <input
          {...imageField}
          id={`${id}-image`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={styles.fileInput}
          aria-invalid={Boolean(errors.image)}
          aria-describedby={`${id}-help ${id}-error`}
          onChange={(event) => {
            void imageField.onChange(event)
            mutation.reset()

            const file = event.target.files?.[0]

            const canPreview =
              file &&
              IMAGE_TYPES.includes(file.type) &&
              file.size <= MAX_IMAGE_SIZE

            setPreview(canPreview ? URL.createObjectURL(file) : null)
          }}
        />

        <p id={`${id}-help`} className={styles.help}>
          JPEG, PNG or WebP. Maximum 10 MB.
        </p>

        <p id={`${id}-error`} className={styles.error}>
          {errors.image?.message}
        </p>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>

          <Button type="submit" isLoading={mutation.isPending}>
            {mutation.isPending ? 'Uploading…' : 'Save picture'}
          </Button>
        </div>
      </fieldset>

      {mutation.isError && (
        <p role="alert" className={styles.error}>
          {getApiErrorMessage(
            mutation.error,
            'Could not update your profile picture.',
          )}
        </p>
      )}
    </form>
  )
}

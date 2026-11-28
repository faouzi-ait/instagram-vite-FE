import axios from 'axios'

export const getApiErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string => {
  if (!axios.isAxiosError<{ detail?: unknown }>(error)) {
    return fallback
  }

  const detail = error.response?.data?.detail
  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item: unknown) =>
        item !== null &&
        typeof item === 'object' &&
        'msg' in item &&
        typeof item.msg === 'string'
          ? item.msg
          : null,
      )
      .filter((message): message is string => message !== null)

    return messages.join(' ') || fallback
  }

  return fallback
}

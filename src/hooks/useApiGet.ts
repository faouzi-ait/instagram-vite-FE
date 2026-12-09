import type { AxiosRequestConfig } from 'axios'
import { useQuery, type QueryKey } from '@tanstack/react-query'

import { apiGet } from '../api/apiCalls'

type UseApiGetOptions = {
  queryKey: QueryKey
  url: string
  config?: AxiosRequestConfig
  enabled?: boolean
  staleTime?: number
  refetchOnMount?: boolean | 'always'
  refetchOnWindowFocus?: boolean | 'always'
  refetchOnReconnect?: boolean | 'always'
  refetchInterval?: number | false
}

export function useApiGet<TResponse>({
  queryKey,
  url,
  config,
  enabled = true,
  staleTime = Infinity,
  refetchOnMount = true,
  refetchOnWindowFocus = false,
  refetchOnReconnect = false,
  refetchInterval = false,
}: UseApiGetOptions) {
  return useQuery<TResponse, Error>({
    queryKey,
    queryFn: ({ signal }) => apiGet<TResponse>(url, { ...config, signal }),
    enabled,
    retry: false,
    staleTime,
    refetchOnMount,
    refetchOnWindowFocus,
    refetchOnReconnect,
    refetchInterval,
  })
}

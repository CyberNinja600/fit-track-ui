import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AxiosRequestConfig } from 'axios'
import { apiClient } from '../api/client'

export const errorMessage = (error: unknown): string | null => {
  if (!error) return null
  const e = error as { response?: { data?: { message?: string } }; message?: string }
  return e.response?.data?.message ?? e.message ?? 'Request failed.'
}

/** GET a `{ data: T[] }` collection. */
export const useList = <T,>(url: string, params?: Record<string, unknown>, enabled = true) =>
  useQuery({
    queryKey: [url, params ?? {}],
    queryFn: async () => (await apiClient.get<{ data: T[] }>(url, { params })).data.data,
    enabled,
    retry: false,
  })

/** Any write request. Refetches every list afterwards, since changes cross pages. */
export const useAction = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (config: AxiosRequestConfig) =>
      (await apiClient.request<{ message?: string }>(config)).data,
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

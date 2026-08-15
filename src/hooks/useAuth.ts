import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi, type LoginInput } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { STORAGE_KEYS } from '../constants'

const applyAuthPayload = (payload: { data: any }) => {
  const data = payload?.data
  if (data?.accessToken && data?.refreshToken) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken)
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken)
  }
  if (data?.user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user))
    useAuthStore.getState().setUser(data.user)
    useAuthStore.getState().setTokens(data.accessToken, data.refreshToken)
  }
}

export const useLookupUser = () => {
  return useMutation({
    mutationFn: async (identifier: string) => {
      return authApi.lookup(identifier)
    },
  })
}

export const useLogin = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: LoginInput) => {
      return authApi.login(input)
    },
    onSuccess: (payload) => {
      applyAuthPayload(payload)
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: (error: any) => {
      useAuthStore.getState().setError(error.response?.data?.message || 'Login failed')
    },
  })
}

export const useRegister = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: {
      name: string
      username: string
      email: string
      password: string
    }) => {
      return authApi.register(input)
    },
    onSuccess: (payload) => {
      applyAuthPayload(payload)
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: (error: any) => {
      useAuthStore.getState().setError(error.response?.data?.message || 'Registration failed')
    },
  })
}

export const useMe = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await authApi.getMe()
      if (response.data) {
        useAuthStore.getState().setUser(response.data)
      }
      return response.data
    },
    retry: 1,
    enabled: !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  })
}

export const useLogout = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      return await authApi.logout()
    },
    onSuccess: () => {
      useAuthStore.getState().logout()
      queryClient.clear()
    },
    onError: () => {
      useAuthStore.getState().logout()
      queryClient.clear()
    },
  })
}

import { apiClient } from './client'
import type { User } from '../types'
import { API_ENDPOINTS } from '../constants'

export interface AuthPayload {
  accessToken: string
  refreshToken: string
  expiresIn?: number
  user: User
}

export interface LookupPayload {
  user_type: 'fittrack_user' | 'staff' | 'member'
  requires_provider_code: boolean
}

export interface LoginInput {
  identifier: string
  password: string
  service_provider_code?: string
}

export interface ApiResponse<T> {
  data: T
  message?: string
  status?: number
}

export const authApi = {
  lookup: async (identifier: string): Promise<ApiResponse<LookupPayload>> => {
    const response = await apiClient.post(API_ENDPOINTS.LOGIN_LOOKUP, { identifier })
    return response.data
  },

  login: async (input: LoginInput): Promise<ApiResponse<AuthPayload>> => {
    const response = await apiClient.post(API_ENDPOINTS.LOGIN, input)
    return response.data
  },

  register: async (input: {
    name: string
    username: string
    email: string
    password: string
  }): Promise<ApiResponse<AuthPayload>> => {
    const response = await apiClient.post(API_ENDPOINTS.REGISTER, input)
    return response.data
  },

  logout: async (): Promise<ApiResponse<null>> => {
    const response = await apiClient.post(API_ENDPOINTS.LOGOUT)
    return response.data
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get(API_ENDPOINTS.ME)
    return response.data
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<AuthPayload>> => {
    const response = await apiClient.post(API_ENDPOINTS.REFRESH, { refreshToken })
    return response.data
  },

  masterLogin: async (serviceProviderCode: string, username: string): Promise<ApiResponse<AuthPayload>> => {
    const response = await apiClient.post(API_ENDPOINTS.MASTER_LOGIN, {
      service_provider_code: serviceProviderCode,
      username,
    })
    return response.data
  },
}

export const toAuthState = (payload: AuthPayload) => ({
  accessToken: payload.accessToken,
  refreshToken: payload.refreshToken,
  user: payload.user,
})

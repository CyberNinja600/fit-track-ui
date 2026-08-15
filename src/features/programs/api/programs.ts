import { apiClient } from '../../../api/client'
import { API_ENDPOINTS } from '../../../constants'
import type { ApiResponse } from '../../../api/auth'

export interface Program {
  id: number
  name: string
  description: string | null
  created_by: number
  admin: number
  enrollment_code: string
  created_at: string
  updated_at: string
}

export const programsApi = {
  create: (payload: { name: string; description?: string }): Promise<ApiResponse<Program>> =>
    apiClient.post(API_ENDPOINTS.PROGRAMS, payload).then((r: any) => r.data),

  getById: (id: number): Promise<ApiResponse<Program>> =>
    apiClient.get(API_ENDPOINTS.PROGRAMS, { params: { id } }).then((r: any) => r.data),

  update: (payload: { id: number; name?: string; description?: string }): Promise<ApiResponse<Program>> =>
    apiClient.post(`${API_ENDPOINTS.PROGRAMS}/update`, payload).then((r: any) => r.data),

  delete: (id: number): Promise<ApiResponse<null>> =>
    apiClient.delete(API_ENDPOINTS.PROGRAMS, { data: { id } }).then((r: any) => r.data),
}

export interface ProgramDetails {
  id: number
  user_id: number
  program_id: number
  start_date: string | null
  weeks: number | null
  program_timeline: string | null
  user_timeline: string | null
  completion_status: number | null
  created_at: string
  updated_at: string
  program?: Program
  user?: { id: number; name: string; username: string }
}

export const programDetailsApi = {
  create: (payload: {
    user_id: number
    program_id: number
    start_date?: string
    weeks?: number
    program_timeline?: string
    user_timeline?: string
    completion_status?: number
  }): Promise<ApiResponse<ProgramDetails>> =>
    apiClient.post(API_ENDPOINTS.PROGRAM_DETAILS, payload).then((r: any) => r.data),

  getById: (id: number): Promise<ApiResponse<ProgramDetails>> =>
    apiClient.get(API_ENDPOINTS.PROGRAM_DETAILS, { params: { id } }).then((r: any) => r.data),

  update: (payload: {
    id: number
    user_id?: number
    program_id?: number
    start_date?: string
    weeks?: number
    program_timeline?: string
    user_timeline?: string
    completion_status?: number
  }): Promise<ApiResponse<ProgramDetails>> =>
    apiClient.post(`${API_ENDPOINTS.PROGRAM_DETAILS}/update`, payload).then((r: any) => r.data),

  delete: (id: number): Promise<ApiResponse<null>> =>
    apiClient.delete(API_ENDPOINTS.PROGRAM_DETAILS, { data: { id } }).then((r: any) => r.data),
}

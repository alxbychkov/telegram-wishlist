import { api } from './axios'
import type { User } from '../types'

export interface LoginResponse {
  token: string
  user: User
}

export const authApi = {
  async login(initData: string): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/login', { initData })
    return data
  },

  async getMe(): Promise<{ user: User }> {
    const { data } = await api.get<{ user: User }>('/auth/me')
    return data
  }
}
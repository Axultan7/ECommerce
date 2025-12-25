export type Role = 'ADMIN' | 'MANAGER' | 'STOREKEEPER' | 'CUSTOMER'

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: Role
  isActive: boolean
  createdAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
  phone?: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
}

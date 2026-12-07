import type { UserRole } from '../domain/roles'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: UserRole
  customerId: string | null
  initials: string
  avatarColor: string
}

export interface SessionResponse {
  user: SessionUser
}

export interface ApiErrorPayload {
  statusCode: number
  statusMessage: string
  message: string
}

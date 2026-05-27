/**
 * Shared domain types for API responses.
 * Backend DTOs are defined in backend/src/types/index.ts.
 * This file mirrors the response shapes consumed by the frontend.
 */

// ── User ──────────────────────────────────────────────────────

export type UserRole = 'NEW_COLLABORATOR' | 'DELIVERY_LEADER' | 'DHO' | 'ADMIN'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  createdAt: string
  updatedAt: string
}

// ── Squad ─────────────────────────────────────────────────────

export interface Squad {
  id: string
  name: string
  project: string | null
  client: string | null
  createdAt: string
}

// ── Squad Membership ──────────────────────────────────────────

export interface SquadMembership {
  id: string
  userId: string
  squadId: string
  roleInSquad: string | null
  startDate: string
}

export interface SquadMembershipWithUser extends SquadMembership {
  user: Pick<User, 'id' | 'name' | 'email' | 'role'>
}

// ── API Response wrappers ──────────────────────────────────────

export interface ApiResponse<T> {
  data: T
}

export interface ApiListResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    pageSize: number
  }
}

export interface ApiError {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

// ── Auth ──────────────────────────────────────────────────────

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
}

export interface LoginResponse {
  data: {
    accessToken: string
    user: AuthUser
  }
}

export interface RefreshResponse {
  data: {
    accessToken: string
  }
}

import jwt from 'jsonwebtoken'
import { UserRole } from '@prisma/client'
import { config } from '../config'

export interface AccessTokenPayload {
  sub: string // userId
  email: string
  name: string
  role: UserRole
}

export interface RefreshTokenPayload {
  sub: string // userId
}

/**
 * Signs a short-lived access token (15 minutes).
 * Payload contains sub (userId), email, and role.
 * The `audience: 'access'` claim prevents refresh tokens from being accepted as access tokens.
 */
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '15m', audience: 'access' })
}

/**
 * Signs a long-lived refresh token (7 days).
 * Payload contains only sub (userId) — minimal surface area.
 * The `audience: 'refresh'` claim prevents access tokens from being accepted as refresh tokens.
 */
export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '7d', audience: 'refresh' })
}

/**
 * Verifies a JWT and returns the typed payload.
 * Throws JsonWebTokenError or TokenExpiredError if invalid.
 * The `audience` parameter enforces token-type isolation.
 */
export function verifyToken<T = AccessTokenPayload>(token: string, audience: 'access' | 'refresh' = 'access'): T {
  return jwt.verify(token, config.JWT_SECRET, { audience }) as T
}

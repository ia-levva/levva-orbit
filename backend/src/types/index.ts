import { Request } from 'express'
import { UserRole } from '@prisma/client'

/**
 * Authenticated user payload attached to req.user by auth.middleware.ts (Story 1.2).
 */
export interface AuthenticatedUser {
  id: string
  email: string
  role: UserRole
}

/**
 * Extend Express Request to include the authenticated user.
 * Populated by auth.middleware.ts after JWT verification.
 */
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser
    }
  }
}

export { UserRole }

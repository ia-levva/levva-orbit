import { Request, Response, NextFunction } from 'express'
import { UserRole } from '@prisma/client'
import { AppError } from '../lib/errors'

/**
 * Middleware factory that restricts access to users with specific roles.
 * MUST be used after the `authenticate` middleware (requires req.user to be set).
 *
 * Usage:
 *   router.get('/admin', authenticate, authorize(['ADMIN']), handler)
 *   router.get('/leaders', authenticate, authorize(['DELIVERY_LEADER', 'DHO', 'ADMIN']), handler)
 */
export function authorize(roles: UserRole[]) {
  if (roles.length === 0) {
    throw new Error('authorize() called with an empty roles array — this route would deny all authenticated users.')
  }

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('AUTH_REQUIRED', 'Autenticação necessária', 401))
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('FORBIDDEN', 'Acesso não permitido para este papel', 403))
    }

    next()
  }
}

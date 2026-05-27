import { Request, Response, NextFunction } from 'express'
import { AppError } from '../lib/errors'
import { verifyToken, AccessTokenPayload } from '../lib/jwt'

/**
 * Middleware that validates the Bearer token from the Authorization header.
 * On success, populates req.user with { id, email, role }.
 *
 * Usage:
 *   router.get('/protected', authenticate, handler)
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError('AUTH_REQUIRED', 'Token de autenticação necessário', 401))
  }

  const token = authHeader.slice(7)

  try {
    const payload = verifyToken<AccessTokenPayload>(token, 'access')
    req.user = { id: payload.sub, email: payload.email, role: payload.role }
    next()
  } catch (_err) {
    next(new AppError('AUTH_REQUIRED', 'Token inválido ou expirado', 401))
  }
}

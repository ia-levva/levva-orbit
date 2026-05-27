import { Request, Response, NextFunction } from 'express'
import { authService } from './auth.service'
import { AppError } from '../../lib/errors'
import { config } from '../../config'

const REFRESH_COOKIE_NAME = 'refresh_token'
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000 // 7 days in ms

/**
 * POST /api/v1/auth/login
 * Validates credentials, sets httpOnly refresh token cookie, returns access token.
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string }
    const result = await authService.login(email, password)

    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      secure: config.NODE_ENV === 'production',
      maxAge: COOKIE_MAX_AGE,
      path: '/',
    })

    res.status(200).json({ data: { accessToken: result.accessToken, user: result.user } })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/v1/auth/refresh
 * Reads refresh token from cookie and issues a new access token.
 */
export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies[REFRESH_COOKIE_NAME] as string | undefined

    if (!token) {
      throw new AppError('AUTH_REQUIRED', 'Token de renovação ausente', 401)
    }

    const result = await authService.refresh(token)
    res.status(200).json({ data: result })
  } catch (err) {
    next(err)
  }
}

/**
 * POST /api/v1/auth/logout
 * Clears the refresh token cookie. Returns 204 No Content.
 */
export function logout(_req: Request, res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.NODE_ENV === 'production',
    path: '/',
  })
  res.status(204).send()
}

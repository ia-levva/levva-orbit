import bcrypt from 'bcryptjs'
import { prisma } from '../../lib/prisma'
import { AppError } from '../../lib/errors'
import { signAccessToken, signRefreshToken, verifyToken, RefreshTokenPayload } from '../../lib/jwt'

/**
 * Dummy hash used when the requested user does not exist.
 * Ensures bcrypt.compare always runs, preventing timing-based
 * user enumeration attacks.
 * Must be a full 60-character bcrypt hash; a truncated hash causes bcryptjs to throw
 * instead of returning false, breaking the anti-enumeration guarantee.
 */
const DUMMY_HASH = '$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW'

export const authService = {
  /**
   * Validates email/password and returns JWT tokens + user data.
   * Returns the same AUTH_REQUIRED error whether the email doesn't
   * exist OR the password is wrong — no user enumeration.
   */
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } })

    // Always compare to prevent timing-based user enumeration
    const hash = user?.passwordHash ?? DUMMY_HASH
    const isValid = await bcrypt.compare(password, hash)

    if (!user || !isValid) {
      throw new AppError('AUTH_REQUIRED', 'Credenciais inválidas', 401)
    }

    const accessToken = signAccessToken({ sub: user.id, email: user.email, name: user.name, role: user.role })
    const refreshToken = signRefreshToken({ sub: user.id })

    return {
      accessToken,
      refreshToken,
      // Never expose passwordHash in the response
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    }
  },

  /**
   * Verifies the refresh token and issues a new access token.
   * Also validates that the user still exists in the database.
   */
  async refresh(token: string) {
    let payload: RefreshTokenPayload
    try {
      payload = verifyToken<RefreshTokenPayload>(token, 'refresh')
    } catch {
      throw new AppError('AUTH_REQUIRED', 'Token de renovação inválido ou expirado', 401)
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) {
      throw new AppError('AUTH_REQUIRED', 'Usuário não encontrado', 401)
    }

    const accessToken = signAccessToken({ sub: user.id, email: user.email, name: user.name, role: user.role })
    return { accessToken }
  },
}

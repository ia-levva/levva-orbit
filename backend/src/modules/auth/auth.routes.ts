import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validate } from '../../middleware/validate.middleware'
import { LoginSchema } from './auth.schema'
import * as authController from './auth.controller'

const router = Router()

const authRateLimitMessage = {
  error: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Muitas tentativas de acesso. Tente novamente em alguns minutos.',
  },
}

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: authRateLimitMessage,
})

/**
 * Separate rate limiter for /refresh — higher limit since legitimate apps
 * refresh frequently, but still bounded to prevent token-farming abuse.
 */
const refreshRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: authRateLimitMessage,
})

router.post('/login', loginRateLimiter, validate(LoginSchema), authController.login)
router.post('/refresh', refreshRateLimiter, authController.refresh)
router.post('/logout', authController.logout)

export default router

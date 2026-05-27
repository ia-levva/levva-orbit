import { Request, Response, NextFunction } from 'express'
import { ZodSchema } from 'zod'

type Target = 'body' | 'params' | 'query'

/**
 * Middleware factory that validates req[target] against a Zod schema.
 * Throws ZodError on failure — caught by the centralized errorHandler.
 *
 * Usage:
 *   router.post('/users', validate(CreateUserSchema), usersController.create)
 */
export function validate(schema: ZodSchema, target: Target = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(req as any)[target] = schema.parse(req[target])
      next()
    } catch (err) {
      next(err)
    }
  }
}

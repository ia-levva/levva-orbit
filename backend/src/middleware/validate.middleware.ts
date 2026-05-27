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
      const parsed = schema.parse(req[target])
      // Use defineProperty to handle targets like `query` that may be defined
      // as a getter-only property on the IncomingMessage prototype.
      Object.defineProperty(req, target, {
        value: parsed,
        writable: true,
        configurable: true,
        enumerable: true,
      })
      next()
    } catch (err) {
      next(err)
    }
  }
}

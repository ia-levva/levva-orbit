import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { AppError, PRISMA_ERROR_MAP } from '../lib/errors'

/**
 * Centralized error handler middleware.
 * Must be the last middleware registered in app.ts.
 *
 * Maps:
 * - AppError           → structured JSON error response
 * - ZodError           → VALIDATION_ERROR (400)
 * - Prisma known errors → CONFLICT (409) / NOT_FOUND (404)
 * - Unknown errors      → INTERNAL_ERROR (500) without leaking stack in production
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const isDev = process.env.NODE_ENV !== 'production'

  // AppError — known business errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(isDev && { stack: err.stack }),
      },
    })
    return
  }

  // ZodError — validation failures
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dados de entrada inválidos',
        details: err.flatten().fieldErrors,
      },
    })
    return
  }

  // Prisma known errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const mapped = PRISMA_ERROR_MAP[err.code]
    if (mapped) {
      res.status(mapped.statusCode).json({
        error: {
          code: mapped.code,
          message:
            mapped.code === 'CONFLICT'
              ? 'Registro duplicado ou conflito de estado'
              : 'Recurso não encontrado',
        },
      })
      return
    }
  }

  // Unknown / unhandled errors
  console.error('Unhandled error:', err)
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Erro interno do servidor',
      ...(isDev && { detail: String(err) }),
    },
  })
}

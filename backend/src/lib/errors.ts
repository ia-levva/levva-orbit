export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
  ) {
    super(message)
    this.name = 'AppError'
    // Maintain proper stack trace in V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError)
    }
  }
}

/**
 * Maps Prisma known request error codes to AppError equivalents.
 * P2002 = unique constraint violation → CONFLICT (409)
 * P2025 = record not found           → NOT_FOUND (404)
 */
export const PRISMA_ERROR_MAP: Record<string, { code: string; statusCode: number }> = {
  P2002: { code: 'CONFLICT', statusCode: 409 },
  P2025: { code: 'NOT_FOUND', statusCode: 404 },
}

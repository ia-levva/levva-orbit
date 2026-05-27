import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Utility function for merging Tailwind CSS class names.
 * Used by all shadcn/ui components.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format an ISO 8601 date string to a localized Brazilian Portuguese date.
 * Example: "2026-05-18T10:30:00.000Z" → "18/05/2026"
 */
export function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(isoString))
}

/**
 * Format an ISO 8601 date string to a localized Brazilian Portuguese datetime.
 * Example: "2026-05-18T10:30:00.000Z" → "18/05/2026 07:30"
 */
export function formatDateTime(isoString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoString))
}

/**
 * Decodes a JWT payload segment with correct base64url → base64 normalization.
 * JWT uses base64url (replaces + with -, / with _); native `atob` expects standard base64.
 */
export function decodeJwtPayload<T = Record<string, unknown>>(token: string): T {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join(''),
  )
  return JSON.parse(jsonPayload) as T
}

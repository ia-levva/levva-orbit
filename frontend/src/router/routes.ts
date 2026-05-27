import type { UserRole } from '../types'

export function getDashboardRoute(role: UserRole): string {
  switch (role) {
    case 'NEW_COLLABORATOR':
      return '/onboarding'
    case 'DELIVERY_LEADER':
      return '/leadership'
    case 'DHO':
      return '/governance'
    case 'ADMIN':
      return '/admin'
    default:
      return '/'
  }
}

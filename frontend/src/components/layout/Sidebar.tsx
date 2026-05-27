import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../features/auth/authStore'
import type { UserRole } from '../../types'

interface NavItem {
  label: string
  path: string
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  NEW_COLLABORATOR: [{ label: 'Minha Jornada', path: '/onboarding' }],
  DELIVERY_LEADER: [{ label: 'Visão do Time', path: '/leadership' }],
  DHO: [{ label: 'Governança', path: '/governance' }],
  ADMIN: [
    { label: 'Governança', path: '/governance' },
    { label: 'Administração', path: '/admin' },
  ],
}

export function Sidebar() {
  const { user } = useAuthStore()
  const items = user ? NAV_ITEMS[user.role] : []

  return (
    <aside className="w-64 border-r bg-card flex flex-col shrink-0">
      <div className="h-14 flex items-center px-4 border-b">
        <span className="font-bold text-foreground">Levva Orbit</span>
      </div>
      <nav className="flex-1 p-2" aria-label="Navegação principal">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

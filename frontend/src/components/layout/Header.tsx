import { useAuth } from '../../features/auth/useAuth'

export function Header() {
  const { user, logout, isLoggingOut } = useAuth()

  return (
    <header className="h-14 shrink-0 border-b flex items-center justify-between px-6 bg-card">
      <div />
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm text-muted-foreground">
            {user.name ?? user.email}
          </span>
        )}
        <button
          onClick={() => void logout()}
          disabled={isLoggingOut}
          className="text-sm font-medium text-foreground hover:text-destructive transition-colors disabled:opacity-50"
          aria-label="Sair da conta"
        >
          {isLoggingOut ? 'Saindo...' : 'Sair'}
        </button>
      </div>
    </header>
  )
}

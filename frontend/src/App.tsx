import { useState, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import axios from 'axios'
import { router } from './router'
import { Toaster } from './components/ui/sonner'
import { LoadingSpinner } from './components/shared/LoadingSpinner'
import { useAuthStore } from './features/auth/authStore'
import { decodeJwtPayload } from './lib/utils'
import type { AuthUser } from './types'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

// Chamada direta (sem `api`) para evitar que o interceptor cause loop
async function tryRestoreSession(): Promise<void> {
  try {
    const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`
    const response = await axios.post(
      `${BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true, timeout: 10000 },
    )
    const { accessToken } = response.data.data as { accessToken: string }
    const payload = decodeJwtPayload<{
      sub: string
      email: string
      name: string
      role: AuthUser['role']
    }>(accessToken)
    useAuthStore.getState().setAuth(
      { id: payload.sub, email: payload.email, name: payload.name, role: payload.role },
      accessToken,
    )
  } catch {
    // Sem cookie de refresh válido — usuário precisa fazer login
  }
}

function App() {
  const [authInitialized, setAuthInitialized] = useState(false)

  useEffect(() => {
    tryRestoreSession().finally(() => setAuthInitialized(true))
  }, [])

  if (!authInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  )
}

export default App

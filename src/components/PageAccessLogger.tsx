import { useEffect, useRef } from 'react'
import { useRouterState } from '@tanstack/react-router'

import { useAuth } from '@/contexts/use-auth'
import { logService } from '@/services/logService'

/**
 * Registra na tabela de logs o acesso do usuário a cada página (rota).
 * Deve ser montado apenas quando o usuário está autenticado.
 */
export function PageAccessLogger() {
  const { user } = useAuth()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const lastLoggedPathRef = useRef<string | null>(null)

  useEffect(() => {
    if (lastLoggedPathRef.current === pathname) {
      return
    }

    lastLoggedPathRef.current = pathname

    void logService.record({
      action: 'access',
      entity: 'page',
      description: `Acessou a página ${pathname}`,
      metadata: { path: pathname },
      userEmail: user?.email ?? null,
    })
  }, [pathname, user?.email])

  return null
}

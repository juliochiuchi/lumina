import { supabase } from '@/utils/supabase'

export type LogAction =
  | 'access'
  | 'view'
  | 'create'
  | 'update'
  | 'delete'
  | 'export'
  | 'notify'
  | 'print'
  | 'login'
  | 'logout'

export type LogEntry = {
  id: string
  user_email: string | null
  action: LogAction
  entity: string | null
  entity_id: string | null
  description: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export type LogPayload = {
  action: LogAction
  entity?: string | null
  entityId?: string | null
  description?: string | null
  metadata?: Record<string, unknown> | null
  userEmail?: string | null
}

async function resolveUserEmail(explicitEmail?: string | null) {
  if (explicitEmail) {
    return explicitEmail
  }

  try {
    const { data } = await supabase.auth.getSession()
    return data.session?.user?.email ?? null
  } catch {
    return null
  }
}

export const logService = {
  /**
   * Registra uma ação do usuário na tabela de logs.
   * Nunca lança erro: a auditoria não deve interromper o fluxo da aplicação.
   */
  async record(payload: LogPayload): Promise<void> {
    try {
      const userEmail = await resolveUserEmail(payload.userEmail)

      const { error } = await supabase.from('logs').insert({
        user_email: userEmail,
        action: payload.action,
        entity: payload.entity ?? null,
        entity_id: payload.entityId ?? null,
        description: payload.description ?? null,
        metadata: payload.metadata ?? null,
      })

      if (error) {
        throw error
      }
    } catch (error) {
      console.error('Falha ao registrar log de auditoria:', error)
    }
  },

  async getAll(limit = 200): Promise<LogEntry[]> {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      throw error
    }

    return (data ?? []) as LogEntry[]
  },
}

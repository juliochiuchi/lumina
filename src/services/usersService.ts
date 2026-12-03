import { supabase } from "@/utils/supabase"
import { logService } from "@/services/logService"

export type AppUser = {
  id: string
  email: string
  whatsapp: string | null
  rules_admin: boolean
  created_at: string
}

export type UserPayload = {
  email: string
  whatsapp: string | null
  rules_admin: boolean
}

const USERS_COLUMNS = "id, email, whatsapp, rules_admin, created_at"

const normalizePayload = (payload: UserPayload) => ({
  email: payload.email.trim().toLowerCase(),
  whatsapp: payload.whatsapp?.trim() ? payload.whatsapp.trim() : null,
  rules_admin: payload.rules_admin,
})

export const usersService = {
  async getAll() {
    const { data, error } = await supabase
      .from("users")
      .select(USERS_COLUMNS)
      .order("email", { ascending: true })

    if (error) {
      throw error
    }

    void logService.record({
      action: "view",
      entity: "user",
      description: "Consultou os usuários",
    })

    return (data ?? []) as AppUser[]
  },

  async create(payload: UserPayload) {
    const { data, error } = await supabase
      .from("users")
      .insert(normalizePayload(payload))
      .select(USERS_COLUMNS)
      .single()

    if (error) {
      throw error
    }

    void logService.record({
      action: "create",
      entity: "user",
      entityId: data.id,
      description: `Cadastrou o usuário "${data.email}"`,
      metadata: { rules_admin: data.rules_admin },
    })

    return data as AppUser
  },

  async update(id: string, payload: UserPayload) {
    const { data, error } = await supabase
      .from("users")
      .update(normalizePayload(payload))
      .eq("id", id)
      .select(USERS_COLUMNS)
      .single()

    if (error) {
      throw error
    }

    void logService.record({
      action: "update",
      entity: "user",
      entityId: data.id,
      description: `Editou o usuário "${data.email}"`,
      metadata: { rules_admin: data.rules_admin },
    })

    return data as AppUser
  },

  async delete(id: string) {
    const { error } = await supabase
      .from("users")
      .delete()
      .eq("id", id)

    if (error) {
      throw error
    }

    void logService.record({
      action: "delete",
      entity: "user",
      entityId: id,
      description: "Removeu um usuário",
    })
  },
}

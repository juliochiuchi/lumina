import { supabase } from "@/utils/supabase"
import { sanitizeCpf } from "@/lib/cpf"
import { logService } from "@/services/logService"

export type Member = {
  id: string
  name: string
  cpf: string | null
}

type MemberPayload = {
  name: string
  cpf?: string | null
}

const normalizePayload = (payload: MemberPayload) => ({
  name: payload.name.trim(),
  cpf: payload.cpf ? sanitizeCpf(payload.cpf) : null,
})

export const membersService = {
  async getAll() {
    const { data, error } = await supabase
      .from("members")
      .select("id, name, cpf")
      .order("name", { ascending: true })

    if (error) {
      throw error
    }

    void logService.record({
      action: "view",
      entity: "member",
      description: "Consultou os contribuintes",
    })

    return (data ?? []) as Member[]
  },

  async create(payload: MemberPayload) {
    const { data, error } = await supabase
      .from("members")
      .insert(normalizePayload(payload))
      .select("id, name, cpf")
      .single()

    if (error) {
      throw error
    }

    void logService.record({
      action: "create",
      entity: "member",
      entityId: data.id,
      description: `Cadastrou o contribuinte "${data.name}"`,
    })

    return data as Member
  },

  async update(id: string, payload: MemberPayload) {
    const { data, error } = await supabase
      .from("members")
      .update(normalizePayload(payload))
      .eq("id", id)
      .select("id, name, cpf")
      .single()

    if (error) {
      throw error
    }

    void logService.record({
      action: "update",
      entity: "member",
      entityId: data.id,
      description: `Editou o contribuinte "${data.name}"`,
    })

    return data as Member
  },

  async delete(id: string) {
    const { error } = await supabase
      .from("members")
      .delete()
      .eq("id", id)

    if (error) {
      throw error
    }

    void logService.record({
      action: "delete",
      entity: "member",
      entityId: id,
      description: "Removeu um contribuinte",
    })
  },
}

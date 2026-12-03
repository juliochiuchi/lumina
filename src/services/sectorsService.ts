import { supabase } from "@/utils/supabase"
import { logService } from "@/services/logService"

export type Sector = {
  id: string
  name: string
}

type SectorPayload = {
  name: string
}

const normalizePayload = (payload: SectorPayload) => ({
  name: payload.name.trim(),
})

export const sectorsService = {
  async getAll() {
    const { data, error } = await supabase
      .from("sectors")
      .select("id, name")
      .order("name", { ascending: true })

    if (error) {
      throw error
    }

    void logService.record({
      action: "view",
      entity: "sector",
      description: "Consultou os setores",
    })

    return (data ?? []) as Sector[]
  },

  async create(payload: SectorPayload) {
    const { data, error } = await supabase
      .from("sectors")
      .insert(normalizePayload(payload))
      .select("id, name")
      .single()

    if (error) {
      throw error
    }

    void logService.record({
      action: "create",
      entity: "sector",
      entityId: data.id,
      description: `Cadastrou o setor "${data.name}"`,
    })

    return data as Sector
  },

  async update(id: string, payload: SectorPayload) {
    const { data, error } = await supabase
      .from("sectors")
      .update(normalizePayload(payload))
      .eq("id", id)
      .select("id, name")
      .single()

    if (error) {
      throw error
    }

    void logService.record({
      action: "update",
      entity: "sector",
      entityId: data.id,
      description: `Editou o setor "${data.name}"`,
    })

    return data as Sector
  },

  async delete(id: string) {
    const { error } = await supabase
      .from("sectors")
      .delete()
      .eq("id", id)

    if (error) {
      throw error
    }

    void logService.record({
      action: "delete",
      entity: "sector",
      entityId: id,
      description: "Removeu um setor",
    })
  },
}

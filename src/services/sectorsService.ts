import { supabase } from "@/utils/supabase"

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
  },
}

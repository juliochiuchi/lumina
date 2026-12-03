import { supabase } from '@/utils/supabase'

export type Category = {
  id: string
  name: string
  created_at: string
}

type CategoryPayload = {
  name: string
}

const normalizePayload = (payload: CategoryPayload) => ({
  name: payload.name.trim(),
})

export const categoriesService = {
  async getAll() {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true })

    if (error) {
      throw error
    }

    return data as Category[]
  },

  async create(payload: CategoryPayload) {
    const { data, error } = await supabase
      .from('categories')
      .insert(normalizePayload(payload))
      .select('*')
      .single()

    if (error) {
      throw error
    }

    return data as Category
  },

  async update(id: string, payload: CategoryPayload) {
    const { data, error } = await supabase
      .from('categories')
      .update(normalizePayload(payload))
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      throw error
    }

    return data as Category
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }
  },
}

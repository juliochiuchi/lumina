export type CashFlowFormMode = 'create' | 'edit'

export interface CashFlowFormData {
  description: string
  type: string
  sector: string
  amount: number
}

export interface CashFlowRecord extends CashFlowFormData {
  id: string
  date: string
  createdAt?: string
  sectorId?: string | null
}

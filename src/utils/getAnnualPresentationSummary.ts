import type { Category } from '@/services/categoriesService'
import type { CashFlowWithMovements } from '@/services/cashFlowService'
import type { Sector } from '@/services/sectorsService'

export type AnnualSectorTotal = {
  name: string
  total: number
}

export type AnnualCategoryTotal = {
  name: string
  total: number
  sectors: AnnualSectorTotal[]
}

export type AnnualPresentationSummary = {
  revenueCategories: AnnualCategoryTotal[]
  expenseCategories: AnnualCategoryTotal[]
  totalRevenue: number
  totalExpense: number
}

const UNCATEGORIZED_LABEL = 'Sem categoria'
const UNASSIGNED_SECTOR_LABEL = 'Sem setor'
const REDEMPTION_LABEL = 'Resgate aplicação'

function resolveCategoryName(categoryIdOrName: string, categoryMap: Record<string, string>) {
  if (!categoryIdOrName) {
    return UNCATEGORIZED_LABEL
  }

  return categoryMap[categoryIdOrName] ?? categoryIdOrName
}

function resolveSectorName(sectorIdOrName: string | null | undefined, sectorMap: Record<string, string>) {
  if (!sectorIdOrName) {
    return UNASSIGNED_SECTOR_LABEL
  }

  return sectorMap[sectorIdOrName] ?? sectorIdOrName
}

function sortTotals(totals: Record<string, number>) {
  return Object.entries(totals)
    .map(([name, total]) => ({ name, total }))
    .sort((firstTotal, secondTotal) => secondTotal.total - firstTotal.total)
}

function buildCategoryTotals(
  categoryTotals: Record<string, number>,
  sectorTotals: Record<string, Record<string, number>>
): AnnualCategoryTotal[] {
  return sortTotals(categoryTotals).map((category) => ({
    name: category.name,
    total: category.total,
    sectors: sortTotals(sectorTotals[category.name] ?? {}),
  }))
}

function accumulateSectorTotal(
  sectorTotals: Record<string, Record<string, number>>,
  categoryName: string,
  sectorName: string,
  value: number
) {
  const categorySectorTotals = (sectorTotals[categoryName] ??= {})
  categorySectorTotals[sectorName] = (categorySectorTotals[sectorName] || 0) + value
}

export function getAnnualPresentationSummary(
  movements: CashFlowWithMovements[],
  categories: Category[],
  sectors: Sector[]
): AnnualPresentationSummary {
  const categoryMap = categories.reduce<Record<string, string>>((accumulator, category) => {
    accumulator[category.id] = category.name
    return accumulator
  }, {})

  const sectorMap = sectors.reduce<Record<string, string>>((accumulator, sector) => {
    accumulator[sector.id] = sector.name
    return accumulator
  }, {})

  const revenueTotals: Record<string, number> = {}
  const revenueSectorTotals: Record<string, Record<string, number>> = {}
  const expenseTotals: Record<string, number> = {}
  const expenseSectorTotals: Record<string, Record<string, number>> = {}
  let totalRevenue = 0
  let totalExpense = 0

  movements.forEach((movement) => {
    movement.inflows.forEach((inflow) => {
      const categoryName = resolveCategoryName(inflow.category, categoryMap)
      const sectorName = resolveSectorName(inflow.sector, sectorMap)
      const value = Number(inflow.inflow_value) || 0

      revenueTotals[categoryName] = (revenueTotals[categoryName] || 0) + value
      accumulateSectorTotal(revenueSectorTotals, categoryName, sectorName, value)
      totalRevenue += value
    })

    const redemptionValue = Number(movement.redemption_application) || 0
    if (redemptionValue > 0) {
      revenueTotals[REDEMPTION_LABEL] = (revenueTotals[REDEMPTION_LABEL] || 0) + redemptionValue
      totalRevenue += redemptionValue
    }

    movement.outflows.forEach((outflow) => {
      const categoryName = resolveCategoryName(outflow.category, categoryMap)
      const sectorName = resolveSectorName(outflow.sector, sectorMap)
      const value = Number(outflow.outflow_value) || 0

      expenseTotals[categoryName] = (expenseTotals[categoryName] || 0) + value
      accumulateSectorTotal(expenseSectorTotals, categoryName, sectorName, value)
      totalExpense += value
    })
  })

  return {
    revenueCategories: buildCategoryTotals(revenueTotals, revenueSectorTotals),
    expenseCategories: buildCategoryTotals(expenseTotals, expenseSectorTotals),
    totalRevenue,
    totalExpense,
  }
}

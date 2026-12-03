import type { LucideIcon } from 'lucide-react'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { formatCurrency } from '@/lib/currency'
import { cn } from '@/lib/utils'
import type { AnnualCategoryTotal } from '@/utils/getAnnualPresentationSummary'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type AnnualCategorySectionProps = {
  title: string
  description: string
  totalLabel: string
  totalValue: number
  categories: AnnualCategoryTotal[]
  emptyMessage: string
  icon: LucideIcon
  tone: 'revenue' | 'expense'
}

const toneStyles = {
  revenue: {
    badge: 'bg-emerald-500/10 text-emerald-400',
    total: 'text-emerald-400',
  },
  expense: {
    badge: 'bg-rose-500/10 text-rose-400',
    total: 'text-rose-400',
  },
} as const

type AnnualCategoryRowProps = {
  category: AnnualCategoryTotal
  totalClassName: string
}

function AnnualCategoryRow({ category, totalClassName }: AnnualCategoryRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const canExpand = category.sectors.length > 1
  const singleSector = category.sectors.length === 1 ? category.sectors[0] : null

  const subtitle = canExpand
    ? `${category.sectors.length} setores`
    : singleSector
      ? `Setor: ${singleSector.name}`
      : 'Total acumulado no ano'

  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-background/40">
      <button
        type="button"
        onClick={() => {
          if (canExpand) setIsOpen((current) => !current)
        }}
        disabled={!canExpand}
        aria-expanded={canExpand ? isOpen : undefined}
        className={cn(
          'flex w-full items-center justify-between gap-4 px-4 py-3 text-left',
          canExpand && 'transition-colors hover:bg-accent/40',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {canExpand ? (
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                isOpen && 'rotate-180',
              )}
            />
          ) : null}

          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{category.name}</p>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <p className={cn('shrink-0 text-right text-sm font-semibold sm:text-base', totalClassName)}>
          {formatCurrency(category.total)}
        </p>
      </button>

      {canExpand && isOpen ? (
        <div className="space-y-2 border-t border-border/60 bg-background/20 px-4 py-3">
          {category.sectors.map((sector) => (
            <div key={sector.name} className="flex items-center justify-between gap-4 pl-6">
              <p className="min-w-0 truncate text-sm text-muted-foreground">{sector.name}</p>
              <p className="shrink-0 text-right text-sm font-medium text-foreground">
                {formatCurrency(sector.total)}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function AnnualCategorySection({
  title,
  description,
  totalLabel,
  totalValue,
  categories,
  emptyMessage,
  icon: Icon,
  tone,
}: AnnualCategorySectionProps) {
  const styles = toneStyles[tone]

  return (
    <Card className="border-border bg-card">
      <CardHeader className="space-y-4">
        <div className="flex items-start gap-3">
          <div className={`rounded-xl p-3 ${styles.badge}`}>
            <Icon className="h-5 w-5" />
          </div>

          <div className="space-y-1">
            <CardTitle className="text-xl text-foreground">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-background/60 p-4">
          <p className="text-sm text-muted-foreground">{totalLabel}</p>
          <p className={`mt-2 text-3xl font-semibold tracking-tight ${styles.total}`}>
            {formatCurrency(totalValue)}
          </p>
        </div>
      </CardHeader>

      <CardContent>
        {categories.length > 0 ? (
          <div className="space-y-3">
            {categories.map((category) => (
              <AnnualCategoryRow
                key={category.name}
                category={category}
                totalClassName={styles.total}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-background/30 px-4 py-10 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

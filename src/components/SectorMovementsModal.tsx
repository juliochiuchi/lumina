import { useEffect, useMemo, useState } from 'react'
import { Building2 } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DEFAULT_SECTOR_NAME } from '@/lib/cash-flow'
import { sectorsService, type Sector } from '@/services/sectorsService'
import type { CashFlowWithMovements } from '@/services/cashFlowService'

const REDEMPTION_LABEL = 'Resgate de Aplicação'

interface SectorMovementsModalProps {
  isOpen: boolean
  onClose: () => void
  month: string
  year: string
  flows: CashFlowWithMovements[]
}

interface SectorRow {
  name: string
  inflows: number
  outflows: number
}

export function SectorMovementsModal({
  isOpen,
  onClose,
  month,
  year,
  flows,
}: SectorMovementsModalProps) {
  const [sectors, setSectors] = useState<Sector[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)

    sectorsService
      .getAll()
      .then((data) => {
        if (active) setSectors(data)
      })
      .catch((error) => console.error('Erro ao buscar setores no modal:', error))
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const rows = useMemo<SectorRow[]>(() => {
    const map = new Map<string, SectorRow>()

    const ensure = (name: string) => {
      const existing = map.get(name)
      if (existing) return existing

      const created: SectorRow = { name, inflows: 0, outflows: 0 }
      map.set(name, created)
      return created
    }

    const resolveSectorName = (id: string | null | undefined) => {
      if (!id) return DEFAULT_SECTOR_NAME

      const sector = sectors.find((item) => item.id === id)
      return sector ? sector.name : DEFAULT_SECTOR_NAME
    }

    let redemptionTotal = 0

    flows.forEach((flow) => {
      flow.inflows?.forEach((inflow) => {
        ensure(resolveSectorName(inflow.sector)).inflows += Number(inflow.inflow_value)
      })
      flow.outflows?.forEach((outflow) => {
        ensure(resolveSectorName(outflow.sector)).outflows += Number(outflow.outflow_value)
      })
      redemptionTotal += Number(flow.redemption_application || 0)
    })

    if (redemptionTotal > 0) {
      ensure(REDEMPTION_LABEL).inflows += redemptionTotal
    }

    return Array.from(map.values()).sort(
      (a, b) => b.inflows + b.outflows - (a.inflows + a.outflows),
    )
  }, [flows, sectors])

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => ({
          inflows: acc.inflows + row.inflows,
          outflows: acc.outflows + row.outflows,
        }),
        { inflows: 0, outflows: 0 },
      ),
    [rows],
  )

  const balance = totals.inflows - totals.outflows
  const hasData = rows.length > 0

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-h-[calc(100%-2rem)] max-w-2xl overflow-y-auto border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 className="h-4 w-4" />
            </span>
            Entradas e saídas por setor
          </DialogTitle>
          <DialogDescription>
            Detalhamento de {month} de {year} agrupado por setor.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full rounded-lg" />
              ))}
            </div>
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-9 w-full rounded-md" />
              ))}
            </div>
          </div>
        ) : hasData ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3">
                <p className="text-xs font-medium text-emerald-200/80">Entradas</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-emerald-400">
                  {formatCurrency(totals.inflows)}
                </p>
              </div>
              <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3">
                <p className="text-xs font-medium text-rose-200/80">Saídas</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-rose-400">
                  {formatCurrency(totals.outflows)}
                </p>
              </div>
              <div
                className={cn(
                  'rounded-lg border p-3',
                  balance >= 0
                    ? 'border-blue-500/20 bg-blue-500/10'
                    : 'border-rose-500/20 bg-rose-500/10',
                )}
              >
                <p className="text-xs font-medium text-zinc-400">Saldo</p>
                <p
                  className={cn(
                    'mt-1 text-lg font-semibold tabular-nums',
                    balance >= 0 ? 'text-blue-400' : 'text-rose-400',
                  )}
                >
                  {formatCurrency(balance)}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-foreground">Setor</TableHead>
                    <TableHead className="text-right text-foreground">Entradas</TableHead>
                    <TableHead className="text-right text-foreground">Saídas</TableHead>
                    <TableHead className="text-right text-foreground">Saldo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const rowBalance = row.inflows - row.outflows

                    return (
                      <TableRow key={row.name} className="border-border/60">
                        <TableCell className="font-medium text-foreground">{row.name}</TableCell>
                        <TableCell className="text-right tabular-nums text-emerald-400">
                          {row.inflows > 0 ? formatCurrency(row.inflows) : '—'}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-rose-400">
                          {row.outflows > 0 ? formatCurrency(row.outflows) : '—'}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right font-medium tabular-nums',
                            rowBalance >= 0 ? 'text-blue-400' : 'text-rose-400',
                          )}
                        >
                          {rowBalance !== 0 ? formatCurrency(rowBalance) : '—'}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
                <TableFooter>
                  <TableRow className="border-border bg-muted/40">
                    <TableCell className="font-semibold text-foreground">Total</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-emerald-400">
                      {formatCurrency(totals.inflows)}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-rose-400">
                      {formatCurrency(totals.outflows)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'text-right font-semibold tabular-nums',
                        balance >= 0 ? 'text-blue-400' : 'text-rose-400',
                      )}
                    >
                      {formatCurrency(balance)}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-muted/40">
              <Building2 className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              Nenhuma movimentação neste mês
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Não há entradas ou saídas registradas para o período selecionado.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

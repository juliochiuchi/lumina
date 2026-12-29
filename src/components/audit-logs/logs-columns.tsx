import type { ColumnDef } from "@tanstack/react-table"

import { cn } from "@/lib/utils"
import type { LogAction, LogEntry } from "@/services/logService"

export const LOG_ACTION_LABELS: Record<LogAction, string> = {
  access: "Acesso",
  view: "Consulta",
  create: "Criação",
  update: "Edição",
  delete: "Remoção",
  export: "Exportação",
  notify: "Notificação",
  print: "Impressão",
  login: "Login",
  logout: "Logout",
}

const ENTITY_LABELS: Record<string, string> = {
  page: "Página",
  session: "Sessão",
  cash_flow: "Fluxo de caixa",
  inflow: "Entrada",
  outflow: "Saída",
  member: "Contribuinte",
  category: "Categoria",
  sector: "Setor",
  opening_contribution: "Abertura de contribuição",
  contribution: "Contribuição",
  receipt: "Recibo",
  notification: "Notificação",
  user: "Usuário",
  accountability: "Prestação de contas",
}

const ACTION_BADGE_CLASSES: Record<LogAction, string> = {
  create: "bg-emerald-500/10 text-emerald-400",
  login: "bg-emerald-500/10 text-emerald-400",
  update: "bg-sky-500/10 text-sky-400",
  delete: "bg-rose-500/10 text-rose-400",
  logout: "bg-rose-500/10 text-rose-400",
  export: "bg-violet-500/10 text-violet-400",
  print: "bg-violet-500/10 text-violet-400",
  notify: "bg-violet-500/10 text-violet-400",
  access: "bg-zinc-500/10 text-zinc-400",
  view: "bg-zinc-500/10 text-zinc-400",
}

function formatDateTime(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function getLogsColumns(): ColumnDef<LogEntry>[] {
  return [
    {
      accessorKey: "created_at",
      header: "Data/Hora",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDateTime(row.original.created_at)}
        </span>
      ),
    },
    {
      accessorKey: "user_email",
      header: "Usuário",
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.original.user_email ?? "—"}</span>
      ),
    },
    {
      accessorKey: "action",
      header: "Ação",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
            ACTION_BADGE_CLASSES[row.original.action] ?? "bg-muted text-muted-foreground",
          )}
        >
          {LOG_ACTION_LABELS[row.original.action] ?? row.original.action}
        </span>
      ),
    },
    {
      accessorKey: "entity",
      header: "Recurso",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.entity ? ENTITY_LABELS[row.original.entity] ?? row.original.entity : "—"}
        </span>
      ),
    },
    {
      accessorKey: "description",
      header: "Descrição",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.description ?? "—"}</span>
      ),
    },
  ]
}

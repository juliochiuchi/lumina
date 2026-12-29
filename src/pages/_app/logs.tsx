import { createFileRoute, Link } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import { ScrollText, ShieldAlert } from "lucide-react"
import { toast } from "sonner"

import { getLogsColumns, LOG_ACTION_LABELS } from "@/components/audit-logs/logs-columns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { GlobalLoading } from "@/components/ui/global-loading"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/use-auth"
import { logService, type LogAction, type LogEntry } from "@/services/logService"

export const Route = createFileRoute("/_app/logs")({
  component: LogsPage,
})

const ACTION_FILTER_ALL = "all"

type ActionFilter = typeof ACTION_FILTER_ALL | LogAction

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }

  return null
}

function LogsPage() {
  const { isAdmin } = useAuth()
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [actionFilter, setActionFilter] = useState<ActionFilter>(ACTION_FILTER_ALL)

  const columns = useMemo(() => getLogsColumns(), [])

  const filteredLogs = useMemo(() => {
    if (actionFilter === ACTION_FILTER_ALL) {
      return logs
    }

    return logs.filter((log) => log.action === actionFilter)
  }, [actionFilter, logs])

  useEffect(() => {
    if (!isAdmin) {
      return
    }

    const fetchLogs = async () => {
      setLoading(true)

      try {
        const data = await logService.getAll()
        setLogs(data)
      } catch (error) {
        console.error(error)
        toast.error(getErrorMessage(error) ?? "Não foi possível carregar os logs")
      } finally {
        setLoading(false)
      }
    }

    void fetchLogs()
  }, [isAdmin])

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background p-4 text-foreground sm:p-6">
        <div className="container mx-auto max-w-3xl">
          <Card className="border-border bg-card">
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-xl font-semibold text-foreground">Acesso restrito</h1>
                <p className="text-sm text-muted-foreground">
                  Somente usuários administradores podem visualizar os logs do sistema.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link to="/">Voltar ao início</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 text-foreground sm:p-6">
      <GlobalLoading visible={loading} text="Carregando logs..." />

      <div className="container mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ScrollText className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Logs</h1>
                <p className="text-sm text-muted-foreground">
                  Trilha de auditoria com todas as ações realizadas pelos usuários.
                </p>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-64">
            <Select
              value={actionFilter}
              onValueChange={(value) => setActionFilter(value as ActionFilter)}
            >
              <SelectTrigger className="border-border bg-background">
                <SelectValue placeholder="Filtrar por ação" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ACTION_FILTER_ALL}>Todas as ações</SelectItem>
                {(Object.keys(LOG_ACTION_LABELS) as LogAction[]).map((action) => (
                  <SelectItem key={action} value={action}>
                    {LOG_ACTION_LABELS[action]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xl text-foreground">Registros de atividades</CardTitle>
              <p className="text-sm text-muted-foreground">
                Consulte quem acessou, criou, editou, removeu, exportou ou notificou no sistema.
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={filteredLogs}
              searchColumn="user_email"
              searchPlaceholder="Buscar por usuário..."
              emptyMessage="Nenhum log registrado até o momento."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

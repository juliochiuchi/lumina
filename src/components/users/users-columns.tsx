import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AppUser } from "@/services/usersService"

interface UsersColumnsOptions {
  canManage: boolean
  onEdit: (user: AppUser) => void
  onDelete: (user: AppUser) => void
}

export function getUsersColumns({
  canManage,
  onEdit,
  onDelete,
}: UsersColumnsOptions): ColumnDef<AppUser>[] {
  const columns: ColumnDef<AppUser>[] = [
    {
      accessorKey: "email",
      header: "E-mail",
      cell: ({ row }) => <span className="font-medium text-foreground">{row.original.email}</span>,
    },
    {
      accessorKey: "whatsapp",
      header: "WhatsApp",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.whatsapp ?? "—"}</span>
      ),
    },
    {
      accessorKey: "rules_admin",
      header: "Perfil",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
            row.original.rules_admin
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground",
          )}
        >
          {row.original.rules_admin ? "Administrador" : "Usuário"}
        </span>
      ),
    },
  ]

  if (canManage) {
    columns.push({
      id: "actions",
      header: "Ações",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(row.original)}
            aria-label={`Editar ${row.original.email}`}
            title="Editar usuário"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(row.original)}
            aria-label={`Excluir ${row.original.email}`}
            title="Excluir usuário"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    })
  }

  return columns
}

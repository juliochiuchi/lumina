import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Sector } from "@/services/sectorsService"

interface SectorsColumnsOptions {
  canManage: boolean
  onEdit: (sector: Sector) => void
  onDelete: (sector: Sector) => void
}

export function getSectorsColumns({
  canManage,
  onEdit,
  onDelete,
}: SectorsColumnsOptions): ColumnDef<Sector>[] {
  const columns: ColumnDef<Sector>[] = [
    {
      accessorKey: "name",
      header: "Setor",
      cell: ({ row }) => <span className="font-medium text-foreground">{row.original.name}</span>,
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
            aria-label={`Editar ${row.original.name}`}
            title="Editar setor"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(row.original)}
            aria-label={`Excluir ${row.original.name}`}
            title="Excluir setor"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    })
  }

  return columns
}

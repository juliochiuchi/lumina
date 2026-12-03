import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Category } from "@/services/categoriesService"

interface CategoriesColumnsOptions {
  canManage: boolean
  onEdit: (category: Category) => void
  onDelete: (category: Category) => void
}

export function getCategoriesColumns({
  canManage,
  onEdit,
  onDelete,
}: CategoriesColumnsOptions): ColumnDef<Category>[] {
  const columns: ColumnDef<Category>[] = [
    {
      accessorKey: "name",
      header: "Categoria",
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
            title="Editar categoria"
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
            title="Excluir categoria"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    })
  }

  return columns
}

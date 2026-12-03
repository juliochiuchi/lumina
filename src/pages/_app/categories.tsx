import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import { Plus, Tags } from "lucide-react"
import { toast } from "sonner"

import { CategoryFormModal, type CategoryFormPayload } from "@/components/categories/CategoryFormModal"
import { getCategoriesColumns } from "@/components/categories/categories-columns"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import { GlobalLoading } from "@/components/ui/global-loading"
import { useAuth } from "@/contexts/use-auth"
import { categoriesService, type Category } from "@/services/categoriesService"

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }

  return null
}

export const Route = createFileRoute("/_app/categories")({
  component: CategoriesPage,
})

function CategoriesPage() {
  const { isAdmin } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const columns = useMemo(
    () =>
      getCategoriesColumns({
        canManage: isAdmin,
        onEdit: (category) => {
          if (!isAdmin) return
          setSelectedCategory(category)
          setIsModalOpen(true)
        },
        onDelete: (category) => {
          if (!isAdmin) return
          setCategoryToDelete(category)
        },
      }),
    [isAdmin],
  )

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true)

      try {
        const data = await categoriesService.getAll()
        setCategories(data)
      } catch (error) {
        console.error(error)
        toast.error(getErrorMessage(error) ?? "Não foi possível carregar as categorias")
      } finally {
        setLoading(false)
      }
    }

    void fetchCategories()
  }, [])

  const handleOpenCreateModal = () => {
    if (!isAdmin) return
    setSelectedCategory(null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    if (isSubmitting) return
    setIsModalOpen(false)
    setSelectedCategory(null)
  }

  const handleSubmitCategory = async (payload: CategoryFormPayload) => {
    if (!isAdmin) return

    setIsSubmitting(true)

    try {
      if (selectedCategory) {
        const updatedCategory = await categoriesService.update(selectedCategory.id, payload)
        setCategories((current) =>
          current
            .map((category) => (category.id === updatedCategory.id ? updatedCategory : category))
            .sort((left, right) => left.name.localeCompare(right.name, "pt-BR"))
        )
        toast.success("Categoria atualizada com sucesso")
      } else {
        const newCategory = await categoriesService.create(payload)
        setCategories((current) =>
          [...current, newCategory].sort((left, right) => left.name.localeCompare(right.name, "pt-BR"))
        )
        toast.success("Categoria cadastrada com sucesso")
      }

      setIsModalOpen(false)
      setSelectedCategory(null)
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error) ?? "Não foi possível salvar a categoria")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCategory = async () => {
    if (!isAdmin || !categoryToDelete) return

    setIsDeleting(true)

    try {
      await categoriesService.delete(categoryToDelete.id)
      setCategories((current) => current.filter((category) => category.id !== categoryToDelete.id))
      toast.success("Categoria excluída com sucesso")
      setCategoryToDelete(null)
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error) ?? "Não foi possível excluir a categoria")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 text-foreground sm:p-6">
      <GlobalLoading visible={loading} text="Carregando categorias..." />

      <CategoryFormModal
        isOpen={isModalOpen}
        category={selectedCategory}
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmitCategory}
      />

      <ConfirmationModal
        isOpen={categoryToDelete !== null}
        onClose={() => {
          if (!isDeleting) setCategoryToDelete(null)
        }}
        onConfirm={handleDeleteCategory}
        title="Excluir categoria"
        description={
          categoryToDelete
            ? `Tem certeza que deseja excluir ${categoryToDelete.name}? Esta ação não pode ser desfeita.`
            : "Tem certeza que deseja excluir esta categoria?"
        }
        confirmText="Excluir"
        cancelText="Cancelar"
        isLoading={isDeleting}
      />

      <div className="container mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Tags className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Categorias</h1>
                <p className="text-sm text-muted-foreground">
                  {isAdmin
                    ? "Gerencie as categorias utilizadas nas entradas e saídas do fluxo de caixa."
                    : "Consulte as categorias cadastradas na base da igreja."}
                </p>
              </div>
            </div>
          </div>

          {isAdmin ? (
            <Button onClick={handleOpenCreateModal} className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Nova categoria
            </Button>
          ) : null}
        </div>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xl text-foreground">Lista de categorias</CardTitle>
              <p className="text-sm text-muted-foreground">
                {isAdmin
                  ? "Consulte, cadastre, edite ou remova registros da tabela de categorias."
                  : "Consulte a listagem de categorias cadastradas."}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={categories}
              searchColumn="name"
              searchPlaceholder="Buscar categoria por nome..."
              emptyMessage="Nenhuma categoria cadastrada até o momento."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

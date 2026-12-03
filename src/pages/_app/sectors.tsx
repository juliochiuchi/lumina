import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import { Building2, Plus } from "lucide-react"
import { toast } from "sonner"

import { SectorFormModal, type SectorFormPayload } from "@/components/sectors/SectorFormModal"
import { getSectorsColumns } from "@/components/sectors/sectors-columns"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import { GlobalLoading } from "@/components/ui/global-loading"
import { useAuth } from "@/contexts/use-auth"
import { sectorsService, type Sector } from "@/services/sectorsService"

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }

  return null
}

export const Route = createFileRoute("/_app/sectors")({
  component: SectorsPage,
})

function SectorsPage() {
  const { isAdmin } = useAuth()
  const [sectors, setSectors] = useState<Sector[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sectorToDelete, setSectorToDelete] = useState<Sector | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const columns = useMemo(
    () =>
      getSectorsColumns({
        canManage: isAdmin,
        onEdit: (sector) => {
          if (!isAdmin) return
          setSelectedSector(sector)
          setIsModalOpen(true)
        },
        onDelete: (sector) => {
          if (!isAdmin) return
          setSectorToDelete(sector)
        },
      }),
    [isAdmin],
  )

  useEffect(() => {
    const fetchSectors = async () => {
      setLoading(true)

      try {
        const data = await sectorsService.getAll()
        setSectors(data)
      } catch (error) {
        console.error(error)
        toast.error(getErrorMessage(error) ?? "Não foi possível carregar os setores")
      } finally {
        setLoading(false)
      }
    }

    void fetchSectors()
  }, [])

  const handleOpenCreateModal = () => {
    if (!isAdmin) return
    setSelectedSector(null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    if (isSubmitting) return
    setIsModalOpen(false)
    setSelectedSector(null)
  }

  const handleSubmitSector = async (payload: SectorFormPayload) => {
    if (!isAdmin) return

    setIsSubmitting(true)

    try {
      if (selectedSector) {
        const updatedSector = await sectorsService.update(selectedSector.id, payload)
        setSectors((current) =>
          current
            .map((sector) => (sector.id === updatedSector.id ? updatedSector : sector))
            .sort((left, right) => left.name.localeCompare(right.name, "pt-BR"))
        )
        toast.success("Setor atualizado com sucesso")
      } else {
        const newSector = await sectorsService.create(payload)
        setSectors((current) =>
          [...current, newSector].sort((left, right) => left.name.localeCompare(right.name, "pt-BR"))
        )
        toast.success("Setor cadastrado com sucesso")
      }

      setIsModalOpen(false)
      setSelectedSector(null)
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error) ?? "Não foi possível salvar o setor")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteSector = async () => {
    if (!isAdmin || !sectorToDelete) return

    setIsDeleting(true)

    try {
      await sectorsService.delete(sectorToDelete.id)
      setSectors((current) => current.filter((sector) => sector.id !== sectorToDelete.id))
      toast.success("Setor excluído com sucesso")
      setSectorToDelete(null)
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error) ?? "Não foi possível excluir o setor")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 text-foreground sm:p-6">
      <GlobalLoading visible={loading} text="Carregando setores..." />

      <SectorFormModal
        isOpen={isModalOpen}
        sector={selectedSector}
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmitSector}
      />

      <ConfirmationModal
        isOpen={sectorToDelete !== null}
        onClose={() => {
          if (!isDeleting) setSectorToDelete(null)
        }}
        onConfirm={handleDeleteSector}
        title="Excluir setor"
        description={
          sectorToDelete
            ? `Tem certeza que deseja excluir ${sectorToDelete.name}? Esta ação não pode ser desfeita.`
            : "Tem certeza que deseja excluir este setor?"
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
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Setores</h1>
                <p className="text-sm text-muted-foreground">
                  {isAdmin
                    ? "Gerencie os setores utilizados nas entradas e saídas do fluxo de caixa."
                    : "Consulte os setores cadastrados na base da igreja."}
                </p>
              </div>
            </div>
          </div>

          {isAdmin ? (
            <Button onClick={handleOpenCreateModal} className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Novo setor
            </Button>
          ) : null}
        </div>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xl text-foreground">Lista de setores</CardTitle>
              <p className="text-sm text-muted-foreground">
                {isAdmin
                  ? "Consulte, cadastre, edite ou remova registros da tabela de setores."
                  : "Consulte a listagem de setores cadastrados."}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={sectors}
              searchColumn="name"
              searchPlaceholder="Buscar setor por nome..."
              emptyMessage="Nenhum setor cadastrado até o momento."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

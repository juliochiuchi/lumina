import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import { Plus, Users } from "lucide-react"
import { toast } from "sonner"

import { UserFormModal, type UserFormPayload } from "@/components/users/UserFormModal"
import { getUsersColumns } from "@/components/users/users-columns"
import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import { GlobalLoading } from "@/components/ui/global-loading"
import { useAuth } from "@/contexts/use-auth"
import { usersService, type AppUser } from "@/services/usersService"

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }

  return null
}

export const Route = createFileRoute("/_app/users")({
  component: UsersPage,
})

function UsersPage() {
  const { isAdmin } = useAuth()
  const [users, setUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [userToDelete, setUserToDelete] = useState<AppUser | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const columns = useMemo(
    () =>
      getUsersColumns({
        canManage: isAdmin,
        onEdit: (user) => {
          if (!isAdmin) return
          setSelectedUser(user)
          setIsModalOpen(true)
        },
        onDelete: (user) => {
          if (!isAdmin) return
          setUserToDelete(user)
        },
      }),
    [isAdmin],
  )

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true)

      try {
        const data = await usersService.getAll()
        setUsers(data)
      } catch (error) {
        console.error(error)
        toast.error(getErrorMessage(error) ?? "Não foi possível carregar os usuários")
      } finally {
        setLoading(false)
      }
    }

    void fetchUsers()
  }, [])

  const handleOpenCreateModal = () => {
    if (!isAdmin) return
    setSelectedUser(null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    if (isSubmitting) return
    setIsModalOpen(false)
    setSelectedUser(null)
  }

  const handleSubmitUser = async (payload: UserFormPayload) => {
    if (!isAdmin) return

    setIsSubmitting(true)

    try {
      if (selectedUser) {
        const updatedUser = await usersService.update(selectedUser.id, payload)
        setUsers((current) =>
          current
            .map((user) => (user.id === updatedUser.id ? updatedUser : user))
            .sort((left, right) => left.email.localeCompare(right.email, "pt-BR"))
        )
        toast.success("Usuário atualizado com sucesso")
      } else {
        const newUser = await usersService.create(payload)
        setUsers((current) =>
          [...current, newUser].sort((left, right) => left.email.localeCompare(right.email, "pt-BR"))
        )
        toast.success("Usuário cadastrado com sucesso")
      }

      setIsModalOpen(false)
      setSelectedUser(null)
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error) ?? "Não foi possível salvar o usuário")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!isAdmin || !userToDelete) return

    setIsDeleting(true)

    try {
      await usersService.delete(userToDelete.id)
      setUsers((current) => current.filter((user) => user.id !== userToDelete.id))
      toast.success("Usuário excluído com sucesso")
      setUserToDelete(null)
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error) ?? "Não foi possível excluir o usuário")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 text-foreground sm:p-6">
      <GlobalLoading visible={loading} text="Carregando usuários..." />

      <UserFormModal
        isOpen={isModalOpen}
        user={selectedUser}
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmitUser}
      />

      <ConfirmationModal
        isOpen={userToDelete !== null}
        onClose={() => {
          if (!isDeleting) setUserToDelete(null)
        }}
        onConfirm={handleDeleteUser}
        title="Excluir usuário"
        description={
          userToDelete
            ? `Tem certeza que deseja excluir ${userToDelete.email}? Esta ação não pode ser desfeita.`
            : "Tem certeza que deseja excluir este usuário?"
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
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Usuários</h1>
                <p className="text-sm text-muted-foreground">
                  {isAdmin
                    ? "Gerencie os usuários com acesso à plataforma e suas permissões."
                    : "Consulte os usuários cadastrados na plataforma."}
                </p>
              </div>
            </div>
          </div>

          {isAdmin ? (
            <Button onClick={handleOpenCreateModal} className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Novo usuário
            </Button>
          ) : null}
        </div>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xl text-foreground">Lista de usuários</CardTitle>
              <p className="text-sm text-muted-foreground">
                {isAdmin
                  ? "Consulte, cadastre, edite ou remova usuários da plataforma."
                  : "Consulte a listagem de usuários cadastrados."}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={users}
              searchColumn="email"
              searchPlaceholder="Buscar usuário por e-mail..."
              emptyMessage="Nenhum usuário cadastrado até o momento."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

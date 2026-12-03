import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useEffect } from "react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AppUser } from "@/services/usersService"

const userSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "E-mail é obrigatório")
    .email("Informe um e-mail válido")
    .max(255, "E-mail deve ter no máximo 255 caracteres"),
  whatsapp: z
    .string()
    .trim()
    .max(20, "WhatsApp deve ter no máximo 20 caracteres"),
  rules_admin: z.boolean(),
})

type UserFormValues = z.input<typeof userSchema>

export type UserFormPayload = {
  email: string
  whatsapp: string | null
  rules_admin: boolean
}

interface UserFormModalProps {
  isOpen: boolean
  user: AppUser | null
  isSubmitting?: boolean
  onClose: () => void
  onSubmit: (payload: UserFormPayload) => Promise<void>
}

export function UserFormModal({
  isOpen,
  user,
  isSubmitting = false,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: "",
      whatsapp: "",
      rules_admin: false,
    },
  })

  useEffect(() => {
    if (!isOpen) {
      form.reset({
        email: "",
        whatsapp: "",
        rules_admin: false,
      })
      return
    }

    form.reset({
      email: user?.email ?? "",
      whatsapp: user?.whatsapp ?? "",
      rules_admin: user?.rules_admin ?? false,
    })
  }, [form, isOpen, user])

  if (!isOpen) return null

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      email: values.email.trim(),
      whatsapp: values.whatsapp?.trim() ? values.whatsapp.trim() : null,
      rules_admin: values.rules_admin,
    })
  })

  const title = user ? "Editar usuário" : "Novo usuário"
  const description = user
    ? "Atualize os dados do usuário selecionado."
    : "Preencha os dados para cadastrar um novo usuário."

  return (
    <div
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
      onClick={() => {
        if (!isSubmitting) onClose()
      }}
      role="presentation"
    >
      <div
        className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-card p-6 shadow-lg"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-form-title"
        aria-describedby="user-form-description"
      >
        <div className="space-y-2">
          <h2 id="user-form-title" className="text-xl font-semibold text-foreground">
            {title}
          </h2>
          <p id="user-form-description" className="text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user-email">E-mail</Label>
            <Input
              id="user-email"
              type="email"
              {...form.register("email")}
              placeholder="usuario@email.com"
              className="bg-input"
              disabled={isSubmitting}
            />
            {form.formState.errors.email ? (
              <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-whatsapp">WhatsApp</Label>
            <Input
              id="user-whatsapp"
              {...form.register("whatsapp")}
              placeholder="(00) 00000-0000"
              className="bg-input"
              disabled={isSubmitting}
            />
            {form.formState.errors.whatsapp ? (
              <p className="text-sm text-destructive">{form.formState.errors.whatsapp.message}</p>
            ) : null}
          </div>

          <div className="flex items-start gap-3">
            <input
              id="user-rules-admin"
              type="checkbox"
              {...form.register("rules_admin")}
              disabled={isSubmitting}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border bg-input accent-primary"
            />
            <div className="space-y-0.5">
              <Label htmlFor="user-rules-admin" className="cursor-pointer">
                Administrador
              </Label>
              <p className="text-xs text-muted-foreground">
                Administradores podem criar, editar e excluir registros no sistema.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : user ? "Salvar alterações" : "Cadastrar usuário"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

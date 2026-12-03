import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useEffect } from "react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Sector } from "@/services/sectorsService"

const sectorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nome é obrigatório")
    .max(120, "Nome deve ter no máximo 120 caracteres"),
})

type SectorFormValues = z.input<typeof sectorSchema>

export type SectorFormPayload = {
  name: string
}

interface SectorFormModalProps {
  isOpen: boolean
  sector: Sector | null
  isSubmitting?: boolean
  onClose: () => void
  onSubmit: (payload: SectorFormPayload) => Promise<void>
}

export function SectorFormModal({
  isOpen,
  sector,
  isSubmitting = false,
  onClose,
  onSubmit,
}: SectorFormModalProps) {
  const form = useForm<SectorFormValues>({
    resolver: zodResolver(sectorSchema),
    defaultValues: {
      name: "",
    },
  })

  useEffect(() => {
    if (!isOpen) {
      form.reset({
        name: "",
      })
      return
    }

    form.reset({
      name: sector?.name ?? "",
    })
  }, [form, isOpen, sector])

  if (!isOpen) return null

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      name: values.name.trim(),
    })
  })

  const title = sector ? "Editar setor" : "Novo setor"
  const description = sector
    ? "Atualize o nome do setor selecionado."
    : "Preencha o nome para cadastrar um novo setor."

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
        aria-labelledby="sector-form-title"
        aria-describedby="sector-form-description"
      >
        <div className="space-y-2">
          <h2 id="sector-form-title" className="text-xl font-semibold text-foreground">
            {title}
          </h2>
          <p id="sector-form-description" className="text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sector-name">Nome</Label>
            <Input
              id="sector-name"
              {...form.register("name")}
              placeholder="Nome do setor"
              className="bg-input"
              disabled={isSubmitting}
            />
            {form.formState.errors.name ? (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            ) : null}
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
              {isSubmitting ? "Salvando..." : sector ? "Salvar alterações" : "Cadastrar setor"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

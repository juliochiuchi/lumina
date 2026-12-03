import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useEffect } from "react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Category } from "@/services/categoriesService"

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nome é obrigatório")
    .max(120, "Nome deve ter no máximo 120 caracteres"),
})

type CategoryFormValues = z.input<typeof categorySchema>

export type CategoryFormPayload = {
  name: string
}

interface CategoryFormModalProps {
  isOpen: boolean
  category: Category | null
  isSubmitting?: boolean
  onClose: () => void
  onSubmit: (payload: CategoryFormPayload) => Promise<void>
}

export function CategoryFormModal({
  isOpen,
  category,
  isSubmitting = false,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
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
      name: category?.name ?? "",
    })
  }, [form, isOpen, category])

  if (!isOpen) return null

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      name: values.name.trim(),
    })
  })

  const title = category ? "Editar categoria" : "Nova categoria"
  const description = category
    ? "Atualize o nome da categoria selecionada."
    : "Preencha o nome para cadastrar uma nova categoria."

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
        aria-labelledby="category-form-title"
        aria-describedby="category-form-description"
      >
        <div className="space-y-2">
          <h2 id="category-form-title" className="text-xl font-semibold text-foreground">
            {title}
          </h2>
          <p id="category-form-description" className="text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category-name">Nome</Label>
            <Input
              id="category-name"
              {...form.register("name")}
              placeholder="Nome da categoria"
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
              {isSubmitting ? "Salvando..." : category ? "Salvar alterações" : "Cadastrar categoria"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

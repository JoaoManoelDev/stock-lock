import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { QuantityInput } from "@/components/quantity-input"
import type { Product } from "@/types/product"
import { useInventoryMutation } from "../hooks/use-products"
import { errorMessage, saveProduct } from "../services/inventory"
import { productSchema, type ProductForm } from "../validations/product"

type Props = {
  product?: Product
  products: Product[]
  onSaved: (product: Product) => void
  onClose: () => void
}

export default function ProductDialog({ product, products, onSaved, onClose }: Props) {
  const save = useInventoryMutation(saveProduct)
  const action = product ? "Salvar alterações" : "Cadastrar produto"
  const schema = productSchema.refine(
    ({ sku }) => !products.some((item) => item.id !== product?.id && item.sku === sku),
    { path: ["sku"], message: "Já existe um produto com este SKU." }
  )
  const { register, control, handleSubmit, formState: { errors, isValid, isDirty } } = useForm<ProductForm>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      name: product?.name ?? "",
      sku: product?.sku ?? "",
      stock: product?.stock ?? 0,
    },
  })

  function submit(values: ProductForm) {
    save.mutate({ product, values }, { onSuccess: onSaved })
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !save.isPending) onClose() }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Editar produto" : "Novo produto"}</DialogTitle>
          <DialogDescription>
            Alterações no saldo ficam registradas no histórico do produto.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
          <FieldGroup className="gap-4" inert={save.isPending}>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Nome do produto</FieldLabel>
              <Input id="name" maxLength={60} aria-invalid={!!errors.name} {...register("name")} />
              {errors.name && <FieldError>{errors.name.message}</FieldError>}
            </Field>
            <Field data-invalid={!!errors.sku}>
              <FieldLabel htmlFor="sku">SKU</FieldLabel>
              <Input
                id="sku"
                className="uppercase"
                maxLength={20}
                aria-invalid={!!errors.sku}
                {...register("sku")}
              />
              {errors.sku && <FieldError>{errors.sku.message}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="balance">Saldo</FieldLabel>
              <Controller
                name="stock"
                control={control}
                render={({ field }) => (
                  <QuantityInput id="balance" label="Saldo" value={field.value} onChange={field.onChange} />
                )}
              />
            </Field>
          </FieldGroup>
          {save.isError && <FieldError role="alert">{errorMessage(save.error)}</FieldError>}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" disabled={save.isPending} />}>
              Cancelar
            </DialogClose>
            <Button type="submit" disabled={save.isPending || !isValid || !isDirty}>
              {save.isPending ? "Salvando…" : action}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

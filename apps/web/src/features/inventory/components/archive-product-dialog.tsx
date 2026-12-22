import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import type { Product } from "@/types/product"
import { useInventoryMutation } from "../hooks/use-products"
import { archiveProduct, errorMessage } from "../services/inventory"

type Props = {
  product: Product
  onClose: () => void
}

export function ArchiveProductDialog({ product, onClose }: Props) {
  const archive = useInventoryMutation(archiveProduct)

  return (
    <AlertDialog open onOpenChange={(open) => { if (!open && !archive.isPending) onClose() }}>
      <AlertDialogContent className="max-h-[92dvh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir produto?</AlertDialogTitle>
          <AlertDialogDescription>
            {product.name} será arquivado. O saldo e o histórico serão mantidos e o SKU continuará reservado.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {archive.isError && (
          <p role="alert" className="text-sm text-destructive">{errorMessage(archive.error)}</p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={archive.isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={archive.isPending}
            onClick={() => archive.mutate(product.id, { onSuccess: onClose })}
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

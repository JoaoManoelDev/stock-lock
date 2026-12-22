import { useQuery } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import type { Product } from "@/types/product"
import { listMovements } from "../services/inventory"

const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "medium" })

export function MovementHistory({ product, onClose }: { product: Product; onClose: () => void }) {
  const history = useQuery({
    queryKey: ["products", product.id, "movements"],
    queryFn: () => listMovements(product.id),
  })

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Histórico de estoque</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {product.name} · {product.sku}
          </DialogDescription>
        </DialogHeader>
        {history.isPending && <Spinner aria-label="Carregando histórico" />}
        {history.isError && (
          <div role="alert" className="grid gap-3">
            Não foi possível carregar as movimentações.
            <Button variant="outline" onClick={() => history.refetch()}>Tentar novamente</Button>
          </div>
        )}
        {history.isSuccess && history.data.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma movimentação registrada.</p>
        )}
        {history.isSuccess && history.data.length > 0 && (
          <ol className="divide-y text-sm tabular-nums">
            {history.data.map((movement) => (
              <li key={movement.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="grid gap-1">
                  <Badge variant={movement.type === "IN" ? "soft" : "secondary"}>
                    {movement.type === "IN" ? "Entrada +" : "Saída −"}{movement.quantity}
                  </Badge>
                  <time className="text-xs text-muted-foreground" dateTime={movement.createdAt}>
                    {date.format(new Date(movement.createdAt))}
                  </time>
                </div>
                <span className="flex items-center gap-1">
                  {movement.balanceBefore}
                  <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
                  <span className="sr-only">para</span>
                  {movement.balanceAfter}
                </span>
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  )
}

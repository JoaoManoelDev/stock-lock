import { lazy, Suspense, useState } from "react"
import { Box, Plus } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { CardContent } from "@workspace/ui/components/card"
import { Spinner } from "@workspace/ui/components/spinner"
import { Panel, PanelHeader } from "@/components/panel"
import type { Product } from "@/types/product"
import { ArchiveProductDialog } from "../components/archive-product-dialog"
import { InventoryTable } from "../components/inventory-table"
import { MovementHistory } from "../components/movement-history"
import { ProductFilters } from "../components/product-filters"
import { useProductFilters } from "../hooks/use-product-filters"

const ProductDialog = lazy(() => import("../components/product-dialog"))

type Props = {
  products: Product[]
  selected: string
  running: boolean
  onSelect: (id: string) => void
}

export function InventoryScreen({ products, selected, running, onSelect }: Props) {
  const { search, setSearch, filter, setFilter, visible, clearFilters } = useProductFilters(products)
  const [editing, setEditing] = useState<Product | "new" | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [history, setHistory] = useState<Product | null>(null)

  return (
    <Panel inert={running}>
      <PanelHeader
        icon={Box}
        title="Estoque"
        badge={
          <Badge variant="secondary" className="font-sans max-xs:px-1.5">
            {products.length}
          </Badge>
        }
      >
        <Button variant="outline" className="max-xs:h-9.5" onClick={() => setEditing("new")}>
          <Plus data-icon="inline-start" />
          Novo produto
        </Button>
      </PanelHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col gap-4.5">
        <ProductFilters search={search} filter={filter} onSearch={setSearch} onFilter={setFilter} />
        <InventoryTable
          products={visible}
          selected={selected}
          onSelect={onSelect}
          onHistory={setHistory}
          onEdit={setEditing}
          onDelete={setDeleting}
          onClearFilters={products.length ? clearFilters : undefined}
        />
      </CardContent>
      {history && <MovementHistory product={history} onClose={() => setHistory(null)} />}
      {editing && (
        <Suspense fallback={<Spinner className="mx-auto" aria-label="Carregando formulário" />}>
          <ProductDialog
            product={editing === "new" ? undefined : editing}
            products={products}
            onClose={() => setEditing(null)}
            onSaved={(product) => {
              if (editing === "new") onSelect(product.id)
              clearFilters()
              setEditing(null)
            }}
          />
        </Suspense>
      )}
      {deleting && <ArchiveProductDialog product={deleting} onClose={() => setDeleting(null)} />}
    </Panel>
  )
}

import type { ComponentProps } from "react"
import { Button } from "@workspace/ui/components/button"
import { Empty, EmptyTitle } from "@workspace/ui/components/empty"
import { RadioGroup } from "@workspace/ui/components/radio-group"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import type { Product } from "@/types/product"
import { ProductRow } from "./product-row"

type Props = Omit<ComponentProps<typeof ProductRow>, "product" | "selected"> & {
  products: Product[]
  selected: string
  onClearFilters?: () => void
}

export function InventoryTable({ products, selected, onClearFilters, ...actions }: Props) {
  return (
    <RadioGroup
      aria-label="Produto para simulação"
      value={selected}
      onValueChange={actions.onSelect}
      className="-mx-1 flex w-auto min-w-0 flex-1 flex-col tablet:-mx-[0.3rem]"
    >
      <Table
        aria-label="Estoque"
        containerClassName="max-h-128 rounded-lg border tablet:max-h-114"
        className="table-fixed max-tablet:block"
      >
        <TableHeader className="sticky top-0 z-1 bg-muted max-tablet:sr-only">
          <TableRow className="*:h-8.5 *:px-1.75 *:font-semibold">
            <TableHead className="w-[5.4%]" aria-label="Seleção" />
            <TableHead className="w-[35%] desktop:w-[36%]">Produto</TableHead>
            <TableHead className="w-[14%]">SKU</TableHead>
            <TableHead className="w-[17%] pl-4!">Saldo</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[7%]" aria-label="Ações" />
          </TableRow>
        </TableHeader>
        <TableBody className="max-tablet:block">
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              selected={selected === product.id}
              {...actions}
            />
          ))}
        </TableBody>
      </Table>
      {!products.length && (
        <Empty>
          <EmptyTitle>{onClearFilters ? "Nenhum produto encontrado" : "Estoque vazio"}</EmptyTitle>
          {onClearFilters && (
            <Button variant="outline" onClick={onClearFilters}>
              Limpar filtros
            </Button>
          )}
        </Empty>
      )}
    </RadioGroup>
  )
}

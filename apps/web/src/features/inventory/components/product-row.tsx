import { Ellipsis, History, Package, Pencil, Trash2, TriangleAlert } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { RadioGroupItem } from "@workspace/ui/components/radio-group"
import { TableCell, TableRow } from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"
import { QuantityInput } from "@/components/quantity-input"
import type { Product } from "@/types/product"
import { useInventoryMutation } from "../hooks/use-products"
import { errorMessage, setStockQuantity } from "../services/inventory"
import { stockLabels, stockStatus } from "../utils/stock"

type Props = {
  product: Product
  selected: boolean
  onSelect: (id: string) => void
  onHistory: (product: Product) => void
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

const imageClasses: Record<string, string> = {
  "keyboard.jpg": "-rotate-8 scale-115 [clip-path:inset(34%_9%)] xs:scale-135 tablet:scale-172",
  "monitor.jpg": "scale-105 xs:scale-125",
  "mouse.png": "-rotate-12 scale-127",
  "webcam.png": "max-xs:scale-115",
}

function StockBadge({ stock }: { stock: number }) {
  const status = stockStatus(stock)
  const variants = { available: "soft", low: "secondary", empty: "destructive" } as const
  return (
    <Badge variant={variants[status]} className="max-xs:px-1.5">
      {status === "low" ? <TriangleAlert /> : <span className="size-1.75 rounded-full bg-current" />}
      {stockLabels[status]}
    </Badge>
  )
}

export function ProductRow({
  product, selected, onSelect, onHistory, onEdit, onDelete,
}: Props) {
  const stockUpdate = useInventoryMutation(setStockQuantity)

  return (
    <TableRow
      className={cn(
        "grid cursor-pointer items-center gap-1 px-1 py-3 data-[state=selected]:bg-primary/9 *:min-w-0 *:p-0",
        "grid-cols-[1.35rem_minmax(0,1fr)_7rem_1.65rem]",
        "xs:grid-cols-[1.35rem_minmax(0,1fr)_7.5rem_1.8rem] xs:gap-x-2 xs:gap-y-1.5 xs:px-2",
        "tablet:table-row tablet:h-15 tablet:p-0 tablet:*:px-1.75"
      )}
      data-state={selected ? "selected" : undefined}
      onClick={() => onSelect(product.id)}
    >
      <TableCell className="row-span-2 text-center">
        <RadioGroupItem
          className="mx-auto max-tablet:after:-inset-x-0.5"
          value={product.id}
          aria-label={`Selecionar ${product.name}`}
        />
      </TableCell>
      <TableCell className="row-span-2">
        <div className="flex min-w-0 items-center gap-2 tablet:gap-3">
          <span
            className={cn(
              "hidden h-10.5 w-11 flex-none place-items-center overflow-hidden rounded-md",
              "bg-muted text-muted-foreground dark:has-[img]:bg-foreground",
              "2xs:grid xs:w-13 tablet:w-16.5"
            )}
          >
            {product.image ? (
              <img
                alt=""
                src={`/products/${product.image}`}
                className={cn("h-10.5 w-full object-contain mix-blend-multiply", imageClasses[product.image])}
              />
            ) : (
              <Package aria-hidden="true" />
            )}
          </span>
          <span className="font-medium wrap-anywhere whitespace-normal tablet:truncate" title={product.name}>
            {product.name}
            <small className="mt-0.5 block text-xs font-normal text-muted-foreground tablet:hidden">
              {product.sku}
            </small>
          </span>
        </div>
      </TableCell>
      <TableCell title={product.sku} className="truncate max-tablet:hidden">
        {product.sku}
      </TableCell>
      <TableCell className="col-start-3 max-tablet:text-center" onClick={(event) => event.stopPropagation()}>
        <QuantityInput
          key={product.stock}
          compact
          commitOnBlur
          loading={stockUpdate.isPending}
          label={`Saldo de ${product.name}`}
          value={product.stock}
          onChange={(stock) => stockUpdate.mutate({ product, stock })}
        />
        {stockUpdate.isError && (
          <p role="alert" className="mt-1 text-xs whitespace-normal text-destructive">
            {errorMessage(stockUpdate.error)}
          </p>
        )}
      </TableCell>
      <TableCell className="col-start-3 max-tablet:text-center">
        <StockBadge stock={product.stock} />
      </TableCell>
      <TableCell
        className="col-start-4 row-span-2 row-start-1 text-right"
        onClick={(event) => event.stopPropagation()}
      >
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={stockUpdate.isPending}
                className="max-tablet:w-full"
                aria-label={`Ações de ${product.name}`}
              />
            }
          >
            <Ellipsis />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onEdit(product)}>
                <Pencil />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onHistory(product)}>
                <History />
                Histórico
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => onDelete(product)}>
                <Trash2 />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

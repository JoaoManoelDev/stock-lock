import { ListFilter, Search } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { stockLabels } from "../utils/stock"

type Props = {
  search: string
  filter: string
  onSearch: (value: string) => void
  onFilter: (value: string) => void
}

export function ProductFilters({ search, filter, onSearch, onFilter }: Props) {
  return (
    <div className="flex items-center gap-2">
      <InputGroup className="max-tablet:min-h-10.5">
        <InputGroupInput
          type="search"
          placeholder="Buscar produto ou SKU"
          aria-label="Buscar produto ou SKU"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant={filter === "all" ? "outline" : "secondary"} />}
        >
          <ListFilter data-icon="inline-start" />
          Filtros{filter !== "all" && " (1)"}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-max min-w-44 whitespace-nowrap">
          <DropdownMenuRadioGroup value={filter} onValueChange={onFilter}>
            <DropdownMenuRadioItem closeOnClick value="all">
              Todos os produtos
            </DropdownMenuRadioItem>
            {Object.entries(stockLabels).map(([value, label]) => (
              <DropdownMenuRadioItem closeOnClick key={value} value={value}>
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

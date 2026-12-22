import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  useComboboxAnchor,
} from "@workspace/ui/components/combobox"
import { CustomerAvatar } from "@/components/customer-avatar"
import { customers } from "../mocks"

type Props = {
  value: string[]
  onChange: (customers: string[]) => void
}

export function CustomerSelect({ value, onChange }: Props) {
  const anchor = useComboboxAnchor()

  return (
    <Combobox multiple items={customers} value={value} onValueChange={onChange}>
      <ComboboxChips ref={anchor} className="max-tablet:min-h-10.5">
        {value.map((customer) => (
          <ComboboxChip key={customer} className="h-6 gap-1.5 pl-px" removeLabel={`Remover ${customer}`}>
            <CustomerAvatar name={customer} className="size-5.5" />
            {customer}
          </ComboboxChip>
        ))}
        <ComboboxChipsInput
          id="customers"
          className="min-w-8"
          placeholder={value.length ? "" : "Selecione os clientes"}
        />
        <ComboboxTrigger className="mr-2 ml-auto" aria-label="Mostrar clientes" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>Nenhum cliente encontrado</ComboboxEmpty>
        <ComboboxList>
          {(name: string) => (
            <ComboboxItem key={name} value={name}>
              <CustomerAvatar name={name} />
              {name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

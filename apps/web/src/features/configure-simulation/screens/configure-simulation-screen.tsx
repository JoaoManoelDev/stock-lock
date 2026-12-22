import { useIsMutating } from "@tanstack/react-query"
import { Play, RotateCcw, SlidersHorizontal } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { CardContent } from "@workspace/ui/components/card"
import { Field, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import { OptionSelect } from "@/components/option-select"
import { Panel, PanelHeader } from "@/components/panel"
import type { Product } from "@/types/product"
import { CustomerSelect } from "../components/customer-select"
import { QuantityField } from "../components/quantity-field"
import { SendMode } from "../components/send-mode"
import { StrategySelect } from "../components/strategy-select"
import type { SimulationConfig } from "../types"
import { canSimulate } from "../validations/simulation"

type Props = {
  products: Product[]
  config: SimulationConfig
  running: boolean
  hasResult: boolean
  onSelect: (id: string) => void
  onChange: (config: SimulationConfig) => void
  onRun: () => void
  onRestore: () => void
}

export function ConfigureSimulationScreen({
  products,
  config,
  running,
  hasResult,
  onSelect,
  onChange,
  onRun,
  onRestore,
}: Props) {
  const action = hasResult ? "Simular novamente" : "Simular"
  const updatingInventory = useIsMutating({ mutationKey: ["inventory"] }) > 0

  function update(patch: Partial<SimulationConfig>) {
    onChange({ ...config, ...patch })
  }

  return (
    <Panel>
      <PanelHeader icon={SlidersHorizontal} title="Configurar simulação">
        <Button variant="ghost" size="sm" disabled={running} onClick={onRestore}>
          <RotateCcw data-icon="inline-start" />
          Restaurar
        </Button>
      </PanelHeader>

      <CardContent className="flex min-w-0 flex-1 flex-col gap-4">
        <FieldGroup
          inert={running}
          className="flex-1 justify-between gap-3 tablet:max-desktop:grid tablet:max-desktop:grid-cols-2 tablet:max-desktop:items-end tablet:max-desktop:gap-x-5"
        >
          <Field className="min-w-0 gap-1.5">
            <FieldLabel htmlFor="product">Produto</FieldLabel>
            <OptionSelect
              id="product"
              label="Produto"
              placeholder="Nenhum produto"
              value={config.productId}
              onChange={onSelect}
              options={products.map((product) => ({ value: product.id, label: product.name }))}
            />
          </Field>

          <Field className="min-w-0 gap-1.5">
            <FieldLabel htmlFor="customers">Clientes</FieldLabel>
            <CustomerSelect
              value={config.customers}
              onChange={(customers) => update({ customers })}
            />
          </Field>

          <FieldGroup className="grid grid-cols-1 max-tablet:gap-3! 2xs:grid-cols-2 tablet:max-desktop:row-start-2">
            <QuantityField
              id="requests"
              label="Requisições por cliente"
              min={1}
              max={100}
              value={config.requests}
              onChange={(requests) => update({ requests })}
            />
            <QuantityField
              id="units"
              label="Unidades por pedido"
              min={1}
              value={config.units}
              onChange={(units) => update({ units })}
            />
          </FieldGroup>

          <SendMode value={config.mode} onChange={(mode) => update({ mode })} />
          <StrategySelect value={config.strategy} onChange={(strategy) => update({ strategy })} />
        </FieldGroup>

        <Button
          className="w-full gap-3 max-tablet:min-h-10.5"
          size="lg"
          onClick={onRun}
          disabled={updatingInventory || !canSimulate(config)}
        >
          {running ? <Spinner /> : <Play data-icon="inline-start" />}
          {running ? "Simulando…" : action}
        </Button>
      </CardContent>
    </Panel>
  )
}

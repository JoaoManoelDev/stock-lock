import { List, Zap } from "lucide-react"
import { Field, FieldTitle } from "@workspace/ui/components/field"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import type { SimulationConfig } from "../types"

type Props = {
  value: SimulationConfig["mode"]
  onChange: (mode: SimulationConfig["mode"]) => void
}

export function SendMode({ value, onChange }: Props) {
  return (
    <Field className="min-w-0 gap-1.5">
      <FieldTitle id="mode">Modo de envio</FieldTitle>
      <ToggleGroup
        className="grid w-full grid-cols-2"
        aria-labelledby="mode"
        variant="outline"
        value={[value]}
        spacing={0}
        onValueChange={([mode]) => {
          if (mode === "parallel" || mode === "sequential") onChange(mode)
        }}
      >
        <ToggleGroupItem value="parallel">
          <Zap data-icon="inline-start" />
          Simultâneo
        </ToggleGroupItem>
        <ToggleGroupItem value="sequential">
          <List data-icon="inline-start" />
          Sequencial
        </ToggleGroupItem>
      </ToggleGroup>
    </Field>
  )
}

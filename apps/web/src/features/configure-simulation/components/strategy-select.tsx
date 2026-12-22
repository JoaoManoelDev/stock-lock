import { Info } from "lucide-react"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { OptionSelect } from "@/components/option-select"
import type { SimulationConfig } from "../types"

type Strategy = SimulationConfig["strategy"]

const strategies: { value: Strategy; label: string }[] = [
  { value: "atomic", label: "Atualização atômica" },
  { value: "optimistic", label: "Bloqueio otimista" },
  { value: "pessimistic", label: "Bloqueio pessimista" },
]

type Props = {
  value: Strategy
  onChange: (strategy: Strategy) => void
}

export function StrategySelect({ value, onChange }: Props) {
  return (
    <Field className="min-w-0 gap-1.5 tablet:max-desktop:col-span-full">
      <div className="flex items-center gap-1">
        <FieldLabel htmlFor="strategy">Estratégia de concorrência</FieldLabel>
        <Tooltip>
          <TooltipTrigger className="text-muted-foreground" aria-label="Sobre as estratégias">
            <Info className="size-3.5" />
          </TooltipTrigger>
          <TooltipContent>
            A atualização atômica confere e baixa o saldo de uma vez. O bloqueio otimista tenta
            novamente se o saldo mudou. O pessimista bloqueia a linha de estoque antes da baixa.
          </TooltipContent>
        </Tooltip>
      </div>
      <OptionSelect
        id="strategy"
        label="Estratégia de concorrência"
        value={value}
        options={strategies}
        onChange={onChange}
      />
    </Field>
  )
}

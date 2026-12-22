import { Check, Terminal, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { CardContent } from "@workspace/ui/components/card"
import { Empty, EmptyTitle } from "@workspace/ui/components/empty"
import { Spinner } from "@workspace/ui/components/spinner"
import { OptionSelect } from "@/components/option-select"
import { Panel, PanelHeader } from "@/components/panel"
import type { SimulationResult } from "@/types/simulation"
import { EventTable } from "../components/event-table"
import { LogSummary } from "../components/log-summary"
import { useEventFilter } from "../hooks/use-event-filter"
import type { EventFilter } from "../types"

const filters: { value: EventFilter; label: string }[] = [
  { value: "all", label: "Todos os eventos" },
  { value: "approved", label: "Aprovadas" },
  { value: "rejected", label: "Recusadas" },
]

type Props = {
  result: SimulationResult | null
  running: boolean
  onClear: () => void
}

export function LogsScreen({ result, running, onClear }: Props) {
  const events = result?.events ?? []
  const { filter, setFilter, visible } = useEventFilter(events)

  const status = running ? (
    <Badge className="font-sans" variant="secondary">
      <Spinner />
      Simulando
    </Badge>
  ) : result?.interrupted ? (
    <Badge className="font-sans" variant="destructive">Interrompida</Badge>
  ) : result && (
    <Badge className="font-sans" variant="soft">
      <Check />
      Concluída
    </Badge>
  )

  return (
    <Panel aria-busy={running}>
      <PanelHeader
        icon={Terminal}
        title="Registro de eventos"
        badge={status}
        className="max-tablet:flex-col max-tablet:items-stretch max-tablet:gap-3.5"
      >
        <div className="flex items-center gap-3">
          <OptionSelect
            className="max-tablet:flex-1 tablet:w-51.5"
            label="Filtrar eventos"
            value={filter}
            onChange={setFilter}
            options={filters}
          />
          <Button variant="outline" disabled={!result} onClick={onClear}>
            <Trash2 data-icon="inline-start" />
            Limpar
          </Button>
        </div>
      </PanelHeader>
      <CardContent className="min-w-0">
        {result?.interrupted && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            Não foi possível confirmar todos os pedidos. Confira o saldo e o histórico antes de simular novamente.
          </p>
        )}
        <LogSummary events={events} elapsed={result?.elapsed ?? 0} />
        {result && visible.length > 0 ? (
          <EventTable product={result.product} events={visible} />
        ) : (
          <Empty className="border py-10">
            <EmptyTitle>
              {running && "Processando requisições…"}
              {!running && !result && "Execute uma simulação para ver os eventos."}
              {result && (events.length ? "Nenhum evento para este filtro." : "Nenhum pedido confirmado pela API.")}
            </EmptyTitle>
          </Empty>
        )}
      </CardContent>
    </Panel>
  )
}

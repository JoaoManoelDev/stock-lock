import { ArrowRight, Check, X } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"
import { CustomerAvatar } from "@/components/customer-avatar"
import type { SimulationEvent } from "@/types/simulation"
import { describeEvent } from "../utils/events"

type Props = {
  product: string
  events: SimulationEvent[]
}

export function EventTable({ product, events }: Props) {
  return (
    <Table
      aria-label={`Registro de eventos de ${product}`}
      containerClassName="max-h-100 rounded-lg border"
      className={cn(
        "table-fixed max-tablet:block [&_tr>*]:min-w-0 [&_tr>*]:p-0",
        "tablet:[&_tr>*]:px-2.25 desktop:[&_tr>*]:px-3.5"
      )}
    >
      <TableHeader className="sticky top-0 z-1 bg-muted max-tablet:sr-only">
        <TableRow className="*:h-9 *:font-semibold">
          <TableHead className="max-desktop:w-[18%]">Horário</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Resultado</TableHead>
          <TableHead className="w-1/4">Detalhes</TableHead>
          <TableHead className="w-[13%]">Saldo</TableHead>
          <TableHead>Duração</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="max-tablet:block">
        {events.map((event) => (
          <TableRow
            key={event.id}
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2.5 p-3 tablet:table-row tablet:h-11 tablet:p-0"
          >
            <TableCell className="col-span-2 col-start-2 row-start-1 tabular-nums max-tablet:text-right max-tablet:text-muted-foreground">
              {event.time}
            </TableCell>
            <TableCell className="col-start-1 row-start-1 max-tablet:font-medium">
              <span className="flex items-center gap-2">
                <CustomerAvatar name={event.customer} />
                {event.customer}
              </span>
            </TableCell>
            <TableCell className="col-start-3 row-start-2 max-tablet:text-right">
              {event.approved ? (
                <Badge variant="soft">
                  <Check />
                  Aprovada
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <X />
                  Recusada
                </Badge>
              )}
            </TableCell>
            <TableCell className="col-span-2 col-start-1 row-start-2 max-tablet:whitespace-normal">
              {describeEvent(event)}
            </TableCell>
            <TableCell className="tabular-nums">
              <span className="tablet:hidden">Saldo: </span>
              <span className="inline-flex items-center gap-1">
                {event.before}
                <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">para</span>
                {event.after}
              </span>
            </TableCell>
            <TableCell className="col-span-2 col-start-2 tabular-nums max-tablet:text-right">
              {event.duration} ms
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

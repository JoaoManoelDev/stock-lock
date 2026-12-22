import { Check, Clock, Layers, X } from "lucide-react"
import { Separator } from "@workspace/ui/components/separator"
import { cn } from "@workspace/ui/lib/utils"
import type { SimulationEvent } from "@/types/simulation"
import { countEvents } from "../utils/events"

type Props = {
  events: SimulationEvent[]
  elapsed: number
}

export function LogSummary({ events, elapsed }: Props) {
  const { total, approved, rejected } = countEvents(events)

  return (
    <div
      role="status"
      className={cn(
        "mt-1 mb-4 grid grid-cols-2 items-center gap-x-1.5 gap-y-3 text-[0.87rem]",
        "tablet:mt-0 tablet:mb-4.5 tablet:ml-1.5 tablet:flex tablet:gap-5.5 desktop:gap-7.5",
        "[&>span]:flex [&>span]:items-center [&>span]:gap-2.5"
      )}
    >
      <span>
        <Layers className="size-5 text-muted-foreground" />
        {total} {total === 1 ? "requisição" : "requisições"}
      </span>
      <Separator orientation="vertical" className="h-5.5 bg-input max-tablet:hidden" />
      <span>
        <Check className="size-5 rounded-full bg-primary p-0.75 stroke-[2.4] text-primary-foreground" />
        {approved} {approved === 1 ? "aprovada" : "aprovadas"}
      </span>
      <Separator orientation="vertical" className="h-5.5 bg-input max-tablet:hidden" />
      <span>
        <X className="size-5 rounded-full bg-destructive/10 p-0.75 stroke-[2.4] text-destructive" />
        {rejected} {rejected === 1 ? "recusada" : "recusadas"}
      </span>
      <Separator orientation="vertical" className="h-5.5 bg-input max-tablet:hidden" />
      <span>
        <Clock className="size-5 text-muted-foreground" />
        {elapsed} ms
      </span>
    </div>
  )
}

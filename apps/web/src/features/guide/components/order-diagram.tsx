import { Check, Hourglass, LockKeyhole, LockKeyholeOpen, RefreshCw, ScanSearch, TriangleAlert, X, Zap } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { CustomerAvatar } from "@/components/customer-avatar"
import type { OrderStep, OrderTopic } from "../types"
import { Connection, Route } from "./connection"
import { Server } from "./illustrations/server"
import { Stock } from "./stock"

function Buyer({ name, status }: { name: "Ana" | "João"; status: string }) {
  const waiting = status === "Aguarda" || status === "Na fila"
  const approved = status === "Aprovada"
  const rejected = status === "Recusada"
  const conflict = status === "Conflito"
  return (
    <div className={cn(
      "flex w-full items-center gap-2 rounded-2xl border bg-card p-2 text-left text-card-foreground shadow-xs transition-colors @min-[44rem]:gap-3 @min-[44rem]:p-3.5",
      approved && "border-primary/40",
      rejected && "border-destructive/40",
      waiting && "border-dashed"
    )}>
      <CustomerAvatar name={name} className="size-9 @min-[44rem]:size-12 @min-[56rem]:size-14" />
      <div className="min-w-0">
        <p className="font-semibold @min-[44rem]:text-base">{name}</p>
        <p key={status} className={cn(
          "flex items-center gap-1 text-xs text-muted-foreground motion-safe:animate-in motion-safe:fade-in @min-[44rem]:text-sm",
          approved && "font-medium text-primary dark:text-chart-1",
          rejected && "font-medium text-destructive",
          conflict && "font-medium text-foreground"
        )}>
          {approved && <Check className="size-3.5" />}
          {rejected && <X className="size-3.5" />}
          {waiting && <Hourglass className="size-3" />}
          {conflict && <TriangleAlert className="size-3.5" />}
          {status}
        </p>
      </div>
    </div>
  )
}

function Requests({ customers, returning }: Pick<OrderStep, "customers"> & { returning: boolean }) {
  const [ana, joao] = customers
  const sending = (status: string) => !["Na fila", "Aguarda", "Aprovada"].includes(status) || returning
  return (
    <div aria-hidden="true" className="relative col-span-full h-10 @min-[38rem]:col-span-1 @min-[38rem]:h-full">
      <svg
        className="absolute inset-0 hidden size-full @min-[38rem]:block"
        viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" strokeLinecap="round"
      >
        <g className="text-primary dark:text-chart-2">
          <Route d={returning ? "M98 44H75C42 44 56 25 23 25H4" : "M2 25H23C56 25 42 44 75 44H96"} active={sending(ana)} />
          <path fill="currentColor" d={returning ? "M0 25L10 22V28Z" : "M100 44L90 41V47Z"} />
        </g>
        <g className="text-chart-2 dark:text-chart-1">
          <Route d={returning ? "M98 56H75C42 56 56 75 23 75H4" : "M2 75H23C56 75 42 56 75 56H96"} active={sending(joao)} />
          <path fill="currentColor" d={returning ? "M0 75L10 72V78Z" : "M100 56L90 53V59Z"} />
        </g>
      </svg>
      <svg className="absolute inset-0 size-full @min-[38rem]:hidden" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">
        <g className="text-primary dark:text-chart-2">
          <Route d={returning ? "M17 40V2" : "M17 0V38"} active={sending(ana)} />
        </g>
        <g className="text-chart-2 dark:text-chart-1">
          <Route d={returning ? "M25 40C25 12 75 28 75 2" : "M75 0C75 28 25 12 25 38"} active={sending(joao)} />
        </g>
      </svg>
    </div>
  )
}

function StrategyIcon({ topic, frame }: { topic: OrderTopic; frame: OrderStep }) {
  const locked = frame.customers.includes("Com a vez")
  const conflict = frame.customers.includes("Conflito")
  const icons = {
    atomic: Zap,
    optimistic: conflict ? RefreshCw : ScanSearch,
    pessimistic: locked ? LockKeyhole : LockKeyholeOpen,
    race: TriangleAlert,
  }
  if (topic !== "atomic" && topic !== "optimistic" && topic !== "pessimistic" && topic !== "race") return null
  const Icon = icons[topic]
  return (
    <div className={cn(
      "absolute right-0 bottom-0 rounded-full border bg-card p-2 shadow-sm motion-safe:animate-in motion-safe:zoom-in",
      topic === "race" ? "text-destructive" : "text-primary dark:text-chart-1"
    )}>
      <Icon className={cn("size-5 @min-[44rem]:size-6", conflict && "motion-safe:animate-spin")} />
    </div>
  )
}

export function OrderDiagram({ topic, frame, returning }: { topic: OrderTopic; frame: OrderStep; returning: boolean }) {
  const error = topic === "race" && returning
  return (
    <div className="grid w-full grid-cols-[40%_20%_40%] items-center @min-[38rem]:h-[clamp(12.8rem,27dvh,22rem)] @min-[38rem]:grid-cols-[24%_14%_24%_14%_24%]">
      <div className="col-span-full grid grid-cols-2 gap-2 @min-[38rem]:col-span-1 @min-[38rem]:h-full @min-[38rem]:grid-cols-1 @min-[38rem]:grid-rows-2 @min-[38rem]:items-center @min-[38rem]:gap-0">
        <Buyer name="Ana" status={frame.customers[0]} />
        <Buyer name="João" status={frame.customers[1]} />
      </div>
      <Requests customers={frame.customers} returning={returning} />
      <div className="grid place-items-center gap-1">
        <div className="relative w-[78%] max-w-[clamp(7rem,18dvh,12rem)]">
          <Server />
          <StrategyIcon topic={topic} frame={frame} />
        </div>
        <p className="font-heading text-lg font-bold @min-[44rem]:text-xl">API</p>
        <p key={frame.action} className={cn("text-sm font-medium motion-safe:animate-in motion-safe:fade-in @min-[44rem]:text-base", error && "text-destructive")}>
          {frame.action}
        </p>
      </div>
      <Connection returning={returning} />
      <Stock quantity={frame.stock} />
    </div>
  )
}

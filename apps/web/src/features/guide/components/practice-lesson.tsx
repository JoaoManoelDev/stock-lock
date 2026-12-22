import { useState } from "react"
import { ArrowRight, Check, Package, X } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { QuantityInput } from "@/components/quantity-input"
import { CustomerAvatar } from "@/components/customer-avatar"
import { practiceSteps } from "../content/lesson-steps"
import { LessonPlayer } from "./lesson-player"

export function PracticeLesson() {
  const [stock, setStock] = useState(5)
  const [requests, setRequests] = useState(1)
  const [units, setUnits] = useState(3)
  const total = requests * 2
  const approved = Math.min(total, Math.floor(stock / units))
  const remaining = stock - approved * units

  return (
    <LessonPlayer steps={practiceSteps}>
      {(step) => (
        <div className="grid w-full items-stretch gap-3 text-left @min-[38rem]:grid-cols-2 @min-[38rem]:gap-6">
          <section className="rounded-2xl border bg-card p-4 text-card-foreground shadow-xs @min-[44rem]:p-6">
            <div className="mb-3 flex items-center gap-2 font-semibold">
              <Package className="size-5 text-primary dark:text-chart-1" /> Teclado
              <span className="text-xs text-muted-foreground">TEC-001</span>
            </div>
            {[
              { label: "Saldo", value: stock, set: setStock, min: 0, active: step === 0 },
              { label: "Requisições por cliente", value: requests, set: setRequests, min: 1, active: step === 1 },
              { label: "Unidades por pedido", value: units, set: setUnits, min: 1, active: step === 1 },
            ].map(({ label, value, set, min, active }) => (
              <div key={label} className="mt-2 flex items-center justify-between gap-2">
                <span className={cn(active && "font-medium text-primary dark:text-chart-1")}>{label}</span>
                <div className="w-27 shrink-0">
                  <QuantityInput compact label={label} value={value} min={min} max={99} onChange={set} />
                </div>
              </div>
            ))}
          </section>
          <section className="flex flex-col justify-center gap-3 rounded-2xl border bg-card p-4 text-card-foreground shadow-xs @min-[44rem]:gap-4 @min-[44rem]:p-6">
            <div className="flex items-center gap-2">
              <CustomerAvatar name="Ana" /><CustomerAvatar name="João" />
              <strong className="font-semibold">Ana e João</strong>
            </div>
            <div aria-live="polite" aria-atomic="true" className="grid gap-2 tabular-nums">
              <p>2 clientes × {requests} = <b>{total} pedidos</b></p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                <span className="flex items-center gap-1 text-primary dark:text-chart-1"><Check className="size-4" />{approved} {approved === 1 ? "aprovado" : "aprovados"}</span>
                <span className="flex items-center gap-1 text-destructive"><X className="size-4" />{total - approved} {total - approved === 1 ? "recusado" : "recusados"}</span>
              </div>
              <p className="flex items-center gap-2 border-t pt-3 font-medium">
                Saldo previsto <b className="ml-auto text-lg">{stock}</b>
                <ArrowRight className="size-4 text-muted-foreground" aria-label="para" />
                <b key={remaining} className="text-lg text-primary dark:text-chart-1 motion-safe:animate-in motion-safe:zoom-in-75">{remaining}</b>
              </p>
            </div>
          </section>
        </div>
      )}
    </LessonPlayer>
  )
}

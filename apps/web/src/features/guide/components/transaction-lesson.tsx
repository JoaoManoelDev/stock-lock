import { Check, Clock3, RotateCcw, X } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { transactionSteps } from "../content/lesson-steps"
import { Connection } from "./connection"
import { LessonPlayer } from "./lesson-player"
import { Stock } from "./stock"

type Props = {
  options: readonly string[]
  selected: number
  onSelect: (option: number) => void
}

export function TransactionLesson({ options, selected, onSelect }: Props) {
  const failure = selected === 1
  const steps = transactionSteps(failure)
  return (
    <LessonPlayer steps={steps} options={options} selected={selected} onSelect={onSelect}>
      {(index) => {
        const error = failure && index >= 2
        const rollback = error && index === 3
        return (
          <div className="w-full max-w-3xl">
            <div className="grid grid-cols-[40%_20%_40%] items-center rounded-3xl border border-dashed border-muted-foreground/40 bg-card text-card-foreground px-2 py-2 @min-[38rem]:px-6">
              <Stock quantity={index === 0 || rollback ? 1 : 0} label="Estoque" />
              <Connection active={index > 0} returning={rollback} />
              <div className="grid place-items-center gap-1">
                <div className="flex aspect-[200/184] w-[78%] max-w-[clamp(7rem,18dvh,12rem)] items-center justify-center">
                  <div className="grid h-[90%] w-[76%] -rotate-6 place-items-center rounded-lg border bg-muted py-2 text-muted-foreground shadow-[5px_6px_0_var(--border)]">
                    <div className="flex w-[70%] flex-col gap-1 border-b border-dashed border-muted-foreground/50 py-1.5">
                      <span className="h-1.5 w-2/3 rounded-full bg-muted-foreground/60" />
                      <span className="h-1.5 rounded-full bg-muted-foreground/30" />
                    </div>
                    {error ? <X className="size-8 text-destructive" /> : index < 2 ? <Clock3 className="size-6" /> : <Check className="size-8 text-primary dark:text-chart-1" />}
                    <span className="h-1.5 w-[70%] rounded-full bg-muted-foreground/30" />
                  </div>
                </div>
                <p className="font-heading text-lg font-bold @min-[44rem]:text-xl">Histórico</p>
                <p className="font-medium @min-[44rem]:text-base">
                  {rollback ? "Sem saída" : error ? "Falha" : index < 2 ? "Pendente" : "Saída de 1"}
                </p>
              </div>
            </div>
            <p key={index} className={cn("mt-1.5 flex items-center justify-center gap-2 font-mono font-bold motion-safe:animate-in motion-safe:fade-in", error ? "text-destructive" : "text-primary dark:text-chart-1")}>
              {rollback && <RotateCcw className="size-4" />}
              {["BEGIN", "UPDATE inventory", error ? "INSERT falhou" : "INSERT stock_movements", rollback ? "ROLLBACK" : "COMMIT"][index]}
            </p>
          </div>
        )
      }}
    </LessonPlayer>
  )
}

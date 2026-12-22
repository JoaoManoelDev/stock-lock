import { Archive, ArrowDownLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { inventorySteps } from "../content/lesson-steps"
import { Connection } from "./connection"
import { Keyboard } from "./illustrations/keyboard"
import { LessonPlayer } from "./lesson-player"
import { Stock } from "./stock"

const movements = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 1 },
]

export function InventoryLesson() {
  return (
    <LessonPlayer steps={inventorySteps}>
      {(index) => (
        <div className="grid w-full grid-cols-[40%_20%_40%] items-center gap-y-3 @min-[38rem]:grid-cols-[24%_13%_24%_13%_26%]">
          <div className="grid justify-items-center gap-1">
            <div className={cn("relative grid aspect-[200/184] w-[78%] max-w-[clamp(7rem,18dvh,12rem)] place-items-center", index === 3 && "grayscale")}>
              <Keyboard />
              {index === 3 && <Archive className="absolute right-0 bottom-3 size-9 rounded-full bg-secondary p-2 text-secondary-foreground shadow-sm" />}
            </div>
            <p className="font-heading text-lg font-bold @min-[44rem]:text-xl">{index === 3 ? "Arquivado" : "Teclado"}</p>
            <p className="text-sm @min-[44rem]:text-base">TEC-001</p>
          </div>
          <Connection active={index !== 3} />
          <Stock quantity={index === 1 ? 2 : 1} label="Estoque" />
          <div className="hidden @min-[38rem]:block"><Connection active={index !== 3} /></div>
          <div className="col-span-full rounded-xl border bg-card p-3 text-card-foreground shadow-xs @min-[38rem]:col-span-1 @min-[44rem]:p-4">
            <p className="mb-2 font-semibold">Histórico</p>
            {movements.slice(0, index + 1).reverse().map(({ from, to }) => (
              <div key={from} className="flex items-center justify-between gap-1 border-t py-2 text-xs tabular-nums motion-safe:animate-in motion-safe:fade-in @min-[50rem]:text-sm">
                {from < to ? (
                  <span className="flex items-center gap-1 text-primary dark:text-chart-1"><ArrowDownLeft className="size-4" />Entrada</span>
                ) : (
                  <span className="flex items-center gap-1 text-muted-foreground"><ArrowUpRight className="size-4" />Saída</span>
                )}
                <span className="flex items-center gap-1">{from}<ArrowRight className="size-3.5" aria-label="para" />{to}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </LessonPlayer>
  )
}

import { useEffect, useRef, type ReactNode } from "react"
import { Lightbulb, Pause, Play, RotateCcw } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { cn } from "@workspace/ui/lib/utils"
import { useLessonPlayer } from "../hooks/use-lesson-player"
import type { Step } from "../types"

type Props = {
  steps: Step[]
  children: (index: number) => ReactNode
  options?: readonly string[]
  selected?: number
  onSelect?: (option: number) => void
}

export function LessonPlayer({ steps, children, options, selected, onSelect }: Props) {
  const { index, playback, playing, ended, advance, togglePlayback, selectStep } = useLessonPlayer(steps.length)
  const step = steps[index]
  const explanation = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (index > 0) explanation.current?.scrollIntoView({ block: "nearest" })
  }, [index, step.text])

  return (
    <>
      {options && (
        <ToggleGroup
          aria-label="Cenário do exemplo"
          className="mx-auto mt-3 grid grid-cols-2 bg-card"
          variant="outline"
          spacing={0}
          value={[String(selected)]}
          onValueChange={([option]) => {
            if (option !== undefined) onSelect?.(Number(option))
          }}
        >
          {options.map((option, i) => (
            <ToggleGroupItem key={option} value={String(i)} className="h-9 @min-[44rem]:h-8">
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <div className={cn("flex flex-1 items-center justify-center py-[clamp(0.5rem,9dvh-3.5rem,1.5rem)]", playback === "paused" && "guide-paused")}>
        {children(index)}
      </div>
      <div className="flex flex-wrap items-center gap-2 @min-[44rem]:gap-6">
        <Button
          onClick={togglePlayback}
          size="lg"
          className="h-11 px-3.5 font-semibold @min-[38rem]:min-w-34"
          aria-label={playing ? "Pausar" : ended ? "Rever" : "Reproduzir"}
        >
          {playing ? <Pause className="fill-current" /> : ended ? <RotateCcw /> : <Play className="fill-current" />}
          <span className="hidden @min-[38rem]:inline">{playing ? "Pausar" : ended ? "Rever" : "Reproduzir"}</span>
        </Button>
        <div role="group" aria-label="Etapas da animação" className="flex flex-1 items-center">
          {steps.map(({ label }, i) => (
            <div key={label} className="flex flex-1 items-center first:flex-none">
              {i > 0 && (
                <div className={cn("mx-1 h-0.5 flex-1", i <= index ? "bg-primary dark:bg-chart-2" : "bg-border")}>
                  {i === index + 1 && playback !== "ready" && (
                    <div
                      className="guide-progress h-full origin-left bg-primary dark:bg-chart-2"
                      style={{ animationPlayState: playing ? "running" : "paused" }}
                      onAnimationEnd={advance}
                    />
                  )}
                </div>
              )}
              <Button
                variant="ghost"
                aria-label={`Etapa ${i + 1} de ${steps.length} — ${label}`}
                aria-current={index === i ? "step" : undefined}
                onClick={() => selectStep(i)}
                className={cn(
                  "h-11 gap-2 rounded-full px-1.5",
                  index === i ? "text-primary dark:text-chart-1" : "text-muted-foreground"
                )}
              >
                <span className={cn(
                  "grid size-7 place-items-center rounded-full border font-semibold transition-colors",
                  index === i && "border-primary bg-primary text-primary-foreground",
                  i < index && "border-primary text-primary dark:border-chart-2 dark:text-chart-1"
                )}>
                  {i + 1}
                </span>
                <span className="hidden @min-[44rem]:inline">{label}</span>
              </Button>
            </div>
          ))}
        </div>
      </div>
      <div
        ref={explanation}
        aria-live="polite"
        aria-atomic="true"
        className="mt-3 flex scroll-mb-3 gap-3 rounded-2xl border bg-card p-4 text-left text-card-foreground shadow-xs @min-[44rem]:min-h-31 @min-[44rem]:gap-4 @min-[44rem]:px-5"
      >
        <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary @min-[34rem]:grid dark:bg-primary/20 dark:text-chart-1">
          <Lightbulb className="size-5.5" />
        </span>
        <div key={index} className="min-w-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
          <h4 className="text-base font-semibold @min-[44rem]:text-lg">{step.title}</h4>
          <p className="mt-1 text-sm leading-relaxed text-foreground/80 @min-[44rem]:text-[0.96rem]">{step.text}</p>
          {step.code && <code className="mt-2 block text-sm wrap-anywhere text-primary dark:text-chart-1">{step.code}</code>}
        </div>
      </div>
    </>
  )
}

import { useState } from "react"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DialogClose } from "@workspace/ui/components/dialog"
import { ChapterContent } from "../components/chapter-content"
import { GuideNavigation } from "../components/guide-navigation"
import { chapters, chapterNumber } from "../content/chapters"
import "../guide.css"

export default function GuideScreen() {
  const [index, setIndex] = useState(0)
  const chapter = chapters[index]
  const last = index === chapters.length - 1

  return (
    <div className="relative grid h-full grid-rows-[auto_minmax(0,1fr)] desktop:grid-cols-[18.5rem_minmax(0,1fr)] desktop:grid-rows-1">
      <GuideNavigation index={index} onSelect={setIndex} />

      <div className="guide-stage @container flex min-h-0 flex-col bg-background text-foreground">
        <div key={chapter.id} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex min-h-full max-w-[72rem] flex-col px-3 py-[clamp(0.75rem,10dvh-3.75rem,2.5rem)] text-center @min-[34rem]:px-7 @min-[44rem]:px-10 @min-[58rem]:px-14">
            <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1" aria-live="polite">
              <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-primary uppercase dark:text-chart-1">
                {chapterNumber(index)} / {chapters.length} <span className="mx-1">·</span> {chapter.name}
              </p>
              <h3 className="font-heading text-[1.65rem] leading-tight font-bold tracking-tight text-balance @min-[22rem]:text-[1.8rem] @min-[38rem]:text-[clamp(2.1rem,5dvh,2.75rem)]">
                {chapter.title}
              </h3>
              <p className="mx-auto mt-2 max-w-3xl text-sm leading-relaxed text-pretty text-muted-foreground @min-[38rem]:text-base @min-[56rem]:text-[1.05rem]">
                {chapter.summary}
              </p>
            </div>
            <ChapterContent chapter={chapter} />
          </div>
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-2 border-t bg-card px-3 py-2.5 text-card-foreground @min-[38rem]:px-7">
          <Button
            variant="ghost"
            className="h-10"
            disabled={!index}
            onClick={() => setIndex(index - 1)}
          >
            <ArrowLeft /> Anterior
          </Button>
          {last ? (
            <DialogClose render={<Button variant="outline" className="h-10" />}>
              Voltar ao painel <ArrowRight />
            </DialogClose>
          ) : (
            <Button variant="outline" className="h-10" onClick={() => setIndex(index + 1)}>
              Próximo capítulo <ArrowRight />
            </Button>
          )}
        </footer>
      </div>

      <DialogClose
        render={
          <Button
            size="icon-lg"
            variant="ghost"
            aria-label="Fechar guia"
            className="absolute top-2 right-2 desktop:top-4 desktop:right-4"
          />
        }
      >
        <X className="size-5" />
      </DialogClose>
    </div>
  )
}

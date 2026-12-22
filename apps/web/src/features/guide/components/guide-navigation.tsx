import { BookOpenText, ChevronDown, FlaskConical } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { chapters, chapterNumber } from "../content/chapters"

type NavigationProps = {
  index: number
  onSelect: (index: number) => void
}

function ChapterMenu({ index, onSelect }: NavigationProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" className="ml-auto h-10 desktop:hidden" />}>
        Capítulos <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-max">
        <DropdownMenuRadioGroup value={String(index)} onValueChange={(value) => onSelect(Number(value))}>
          {chapters.map((chapter, i) => (
            <DropdownMenuRadioItem closeOnClick key={chapter.id} value={String(i)} className="min-h-11">
              {chapterNumber(i)} · {chapter.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ChapterList({ index, onSelect }: NavigationProps) {
  return (
    <nav aria-label="Capítulos do guia" className="hidden min-h-0 flex-1 overflow-y-auto px-3 pb-3 desktop:block">
      {chapters.map((chapter, i) => (
        <div key={chapter.id}>
          {"section" in chapter && (
            <p className="mt-[clamp(0.65rem,2dvh,1.5rem)] mb-1.5 px-3 text-[0.7rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              {chapter.section}
            </p>
          )}
          <Button
            variant="ghost"
            aria-current={index === i ? "page" : undefined}
            onClick={() => onSelect(i)}
            className={cn(
              "mt-0.5 h-[clamp(2.1rem,5dvh,2.85rem)] w-full justify-start gap-3 px-3 text-sm font-medium",
              index === i && "bg-primary/10 font-semibold text-primary hover:bg-primary/15 hover:text-primary dark:bg-primary/20 dark:text-chart-1 dark:hover:bg-primary/30 dark:hover:text-chart-1"
            )}
          >
            <span className={cn("grid size-6 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground tabular-nums", index === i && "bg-primary text-primary-foreground")}>
              {i + 1}
            </span>
            {chapter.name}
          </Button>
        </div>
      ))}
    </nav>
  )
}

export function GuideNavigation({ index, onSelect }: NavigationProps) {
  return (
    <aside className="flex min-h-0 flex-col border-sidebar-border bg-sidebar text-sidebar-foreground desktop:border-r">
      <div className="flex items-center gap-2.5 border-b py-2 pr-15 pl-3 desktop:px-6 desktop:py-4">
        <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary max-2xs:hidden dark:bg-primary/20 dark:text-chart-1">
          <BookOpenText className="size-5" />
        </span>
        <span className="font-heading text-lg font-bold tracking-tight desktop:text-xl">Guia interativo</span>
        <ChapterMenu index={index} onSelect={onSelect} />
      </div>
      <ChapterList index={index} onSelect={onSelect} />
      <div className="hidden items-start gap-3 border-t p-4 text-sm leading-relaxed text-muted-foreground desktop:flex">
        <FlaskConical className="mt-0.5 size-4.5" />
        Os exemplos do guia não alteram seu estoque.
      </div>
    </aside>
  )
}

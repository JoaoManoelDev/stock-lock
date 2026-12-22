import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { GuideDialog } from "@/features/guide/components/guide-dialog"
import { ThemeToggle } from "./theme-toggle"

const apiStatus = {
  pending: { label: "Conectando…", color: "bg-muted-foreground" },
  success: { label: "API online", color: "bg-chart-3" },
  error: { label: "API indisponível", color: "bg-destructive" },
}

export function DashboardHeader({ status }: { status: keyof typeof apiStatus }) {
  const { label, color } = apiStatus[status]
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex min-h-16 max-w-page items-center gap-2 px-2 2xs:px-4 tablet:gap-4 desktop:gap-5.5 desktop:px-9.5">
        <div className="flex items-center gap-2 xs:gap-2.5">
          <svg
            viewBox="0 0 32 32"
            className="size-9 text-primary dark:text-chart-2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.95"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m15 2 13 7-13 7L2 9zM2 9v14l13 7V16M28 9v6M8.5 12.5l13-7" />
            <rect x="20" y="22" width="10" height="8" rx="1.6" fill="currentColor" />
            <path d="M22 22v-2a3 3 0 0 1 6 0v2" />
            <path d="M25 25.5v1.4" className="stroke-card" />
          </svg>
          <span className="font-heading text-2xl font-bold tracking-tight">StockLock</span>
        </div>
        <Separator orientation="vertical" className="hidden h-5.5 data-vertical:self-center md:block" />
        <h1 className="hidden font-heading text-lg font-medium md:block">Simulador de concorrência</h1>
        <div className="ml-auto flex items-center gap-2 xs:gap-2.5">
          <Tooltip>
            <TooltipTrigger
              className="hidden items-center gap-2 text-[0.84rem] 2xs:flex tablet:mr-3.5"
              aria-label={label}
            >
              <span className={`size-2.25 rounded-full ${color}`} />
              <span className="hidden sm:inline">{label}</span>
            </TooltipTrigger>
            <TooltipContent>{label} · Última consulta ao estoque</TooltipContent>
          </Tooltip>
          <GuideDialog />
          <ThemeToggle />
          <Tooltip>
            <TooltipTrigger render={<span tabIndex={0} className="hidden sm:inline-flex" />}>
              <Button variant="outline" size="icon" disabled aria-label="GitHub">
                <img src="/github.svg" alt="" className="size-[1.2rem] dark:invert" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Repositório ainda não publicado</TooltipContent>
          </Tooltip>
        </div>
      </div>
      <h1 className="pb-3 text-center font-heading font-medium md:hidden">Simulador de concorrência</h1>
    </header>
  )
}

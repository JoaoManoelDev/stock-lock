import { cn } from "@workspace/ui/lib/utils"

export function Route({ d, active }: { d: string; active: boolean }) {
  return (
    <>
      <path d={d} stroke="currentColor" strokeOpacity={active ? 0.6 : 0.25} strokeDasharray="5 6" />
      {active && <path className="guide-packet" d={d} pathLength="100" stroke="currentColor" strokeWidth="3" />}
    </>
  )
}

export function Connection({ returning = false, active = true }: { returning?: boolean; active?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="100"
      height="16"
      viewBox="0 0 100 16"
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      className={cn("h-4 w-full max-w-40 place-self-center text-primary dark:text-chart-2", returning && "rotate-180")}
    >
      <Route d="M2 8H93" active={active} />
      <path d="M100 8L88 1V15Z" fill="currentColor" />
    </svg>
  )
}

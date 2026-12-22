import type { ComponentProps, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Card, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

export function Panel({ className, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card
      size="sm"
      className={cn(
        "min-w-0 gap-4 max-tablet:data-[size=sm]:[--card-spacing:0.9rem] max-2xs:data-[size=sm]:[--card-spacing:0.7rem]",
        className
      )}
      {...props}
    />
  )
}

type PanelHeaderProps = {
  icon: LucideIcon
  title: string
  badge?: ReactNode
  children: ReactNode
  className?: string
}

export function PanelHeader({ icon: Icon, title, badge, children, className }: PanelHeaderProps) {
  return (
    <CardHeader className={cn("flex min-h-7.5 items-center justify-between", className)}>
      <CardTitle className="flex items-center gap-2 max-2xs:text-[1rem] tablet:gap-2.5">
        <Icon className="size-5.5" />
        {title}
        {badge}
      </CardTitle>
      {children}
    </CardHeader>
  )
}

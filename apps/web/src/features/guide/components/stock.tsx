import { cn } from "@workspace/ui/lib/utils"
import { Database } from "./illustrations/database"
import { Parcel } from "./illustrations/parcel"

export function Stock({ quantity, label = "PostgreSQL" }: { quantity: number; label?: string }) {
  return (
    <div className="grid place-items-center gap-1 text-center">
      <div className="relative w-[78%] max-w-[clamp(7rem,18dvh,12rem)]">
        <Database />
        <div key={quantity} className="absolute inset-x-0 top-0 flex justify-center motion-safe:animate-in motion-safe:slide-in-from-top-3">
          {Array.from({ length: quantity }, (_, i) => (
            <Parcel key={i} className={cn("guide-hover drop-shadow-sm", quantity === 1 ? "w-[42%]" : "mt-[7%] w-[33%]")} />
          ))}
        </div>
      </div>
      <p className="font-heading text-lg font-bold @min-[44rem]:text-xl">{label}</p>
      <p key={quantity} className="text-sm font-medium tabular-nums motion-safe:animate-in motion-safe:zoom-in-90 @min-[44rem]:text-base">
        {quantity} {quantity === 1 ? "unidade" : "unidades"}
      </p>
    </div>
  )
}

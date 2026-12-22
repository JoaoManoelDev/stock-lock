import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"

type Props = {
  id?: string
  label: string
  value: number
  min?: number
  max?: number
  compact?: boolean
  commitOnBlur?: boolean
  loading?: boolean
  onChange: (value: number) => void
}

export function QuantityInput({
  id, label, value, min = 0, max = 99999, compact, commitOnBlur, loading, onChange,
}: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const current = draft ? Number(draft) : value
  const buttonClass = compact
    ? cn("h-8 tablet:h-6", current > 999 ? "w-4.5" : "w-7 tablet:w-6")
    : "w-8 max-xs:w-6.5 max-desktop:h-8.5"

  function commit(next: number) {
    setDraft(null)
    const quantity = Math.min(max, Math.max(min, next))
    if (!loading && quantity !== value) onChange(quantity)
  }

  function change(raw: string) {
    if (!/^\d*$/.test(raw)) return
    if (!raw) return setDraft("")
    if (commitOnBlur) return setDraft(String(Math.min(max, Number(raw))))
    commit(Number(raw))
  }

  return (
    <InputGroup className={compact ? "h-9 tablet:h-7.25 tablet:w-26.5" : "max-tablet:min-h-10.5"}>
      <InputGroupAddon className="px-1 py-0 text-foreground has-[>button]:ml-0">
        <InputGroupButton
          className={buttonClass}
          size="icon-xs"
          aria-label={`Diminuir ${label}`}
          disabled={loading || current <= min}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => commit(current - 1)}
        >
          <Minus />
        </InputGroupButton>
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        className={cn("p-0! text-center tabular-nums", loading && "opacity-0!")}
        aria-label={label}
        aria-busy={loading}
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={max}
        disabled={loading}
        aria-valuenow={current}
        value={draft ?? value}
        onChange={(event) => change(event.target.value)}
        onBlur={() => commit(current)}
        onKeyDown={(event) => {
          if (commitOnBlur && event.key === "Enter") {
            event.preventDefault()
            event.currentTarget.blur()
          }
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault()
            commit(current + (event.key === "ArrowUp" ? 1 : -1))
          }
        }}
      />
      {loading && (
        <Spinner
          aria-label={`Atualizando ${label}`}
          className="pointer-events-none absolute inset-0 m-auto size-3.5"
        />
      )}
      <InputGroupAddon align="inline-end" className="px-1 py-0 text-foreground has-[>button]:mr-0">
        <InputGroupButton
          className={buttonClass}
          size="icon-xs"
          aria-label={`Aumentar ${label}`}
          disabled={loading || current >= max}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => commit(current + 1)}
        >
          <Plus />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

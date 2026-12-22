import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"

type Props<T extends string> = {
  id?: string
  className?: string
  label: string
  placeholder?: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export function OptionSelect<T extends string>({
  id, className, label, placeholder, value, options, onChange,
}: Props<T>) {
  return (
    <Select
      items={options}
      value={value || null}
      disabled={!options.length}
      onValueChange={(next) => {
        if (next) onChange(next)
      }}
    >
      <SelectTrigger id={id} aria-label={label} className={cn("w-full max-tablet:min-h-10.5", className)}>
        <SelectValue className="block min-w-0 truncate" placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="[&>span:first-child]:min-w-0 [&>span:first-child]:shrink"
            >
              <span className="truncate">{option.label}</span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

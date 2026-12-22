import type { ComponentProps } from "react"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { QuantityInput } from "@/components/quantity-input"

type Props = ComponentProps<typeof QuantityInput> & { id: string }

export function QuantityField(props: Props) {
  return (
    <Field className="min-w-0 gap-1.5">
      <FieldLabel htmlFor={props.id}>{props.label}</FieldLabel>
      <QuantityInput {...props} />
    </Field>
  )
}

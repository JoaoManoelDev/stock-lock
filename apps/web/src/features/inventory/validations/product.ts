import { z } from "zod"

export const productSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome.").max(60),
  sku: z.string().trim().toUpperCase().min(1, "Informe o SKU.").max(20),
  stock: z.number().int().min(0).max(99999),
})

export type ProductForm = z.infer<typeof productSchema>

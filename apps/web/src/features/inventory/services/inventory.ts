import axios from "axios"
import { api } from "@/lib/api"
import type { Product } from "@/types/product"
import type { StockMovement } from "../types"
import type { ProductForm } from "../validations/product"

export async function listProducts() {
  const { data } = await api.get<Product[]>("/products")
  if (!Array.isArray(data)) throw new Error("Lista de produtos inválida.")
  return data
}

export async function saveProduct({ values, product }: { values: ProductForm; product?: Product }) {
  if (!product) {
    const { data } = await api.post<Product>("/products", values)
    return data
  }
  const { name, sku, stock } = values
  const changes = {
    ...(name !== product.name && { name }),
    ...(sku !== product.sku && { sku }),
    ...(stock !== product.stock && { stock, expectedStock: product.stock }),
  }
  if (!Object.keys(changes).length) return product
  const { data } = await api.patch<Product>(`/products/${product.id}`, changes)
  return data
}

export async function archiveProduct(id: string) {
  await api.delete(`/products/${id}`)
}

export async function setStockQuantity({ product, stock }: { product: Product; stock: number }) {
  await api.patch(`/inventory/${product.id}`, { stock, expectedStock: product.stock })
}

export async function listMovements(id: string) {
  const { data } = await api.get<StockMovement[]>(`/inventory/${id}/movements`)
  return data
}

export function errorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.status === 409) return error.response.data.message ?? "Conflito ao salvar."
    if (error.response?.status === 404) return "O produto não está mais disponível."
    if (error.response?.status === 400) return "Confira os dados preenchidos."
  }
  return "Não foi possível confirmar a operação. Verifique a conexão e o saldo antes de tentar de novo."
}

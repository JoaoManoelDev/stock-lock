import { useState } from "react"
import type { Product } from "@/types/product"
import { stockStatus } from "../utils/stock"

export function useProductFilters(products: Product[]) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const query = search.trim().toLowerCase()
  const visible = products.filter(
    (product) =>
      (filter === "all" || stockStatus(product.stock) === filter) &&
      (product.name + " " + product.sku).toLowerCase().includes(query)
  )

  function clearFilters() {
    setSearch("")
    setFilter("all")
  }

  return { search, setSearch, filter, setFilter, visible, clearFilters }
}

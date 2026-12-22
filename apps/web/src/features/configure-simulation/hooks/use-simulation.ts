import { useState } from "react"
import { useInventoryMutation } from "@/features/inventory/hooks/use-products"
import type { Product } from "@/types/product"
import { defaultConfig } from "../mocks"
import { simulate } from "../utils/simulation"
import { canSimulate } from "../validations/simulation"

export function useSimulation(products: Product[]) {
  const [settings, setConfig] = useState(defaultConfig)
  const selected = products.find((item) => item.id === settings.productId) ?? products[0]
  const config = { ...settings, productId: selected?.id ?? "" }
  const simulation = useInventoryMutation((productName: string) => simulate(config, productName))

  function selectProduct(productId: string) {
    setConfig((current) => ({ ...current, productId }))
  }

  function runSimulation() {
    if (simulation.isPending || !selected || !canSimulate(config)) return
    simulation.mutate(selected.name)
  }

  return {
    config,
    result: simulation.data ?? null,
    running: simulation.isPending,
    setConfig,
    selectProduct,
    restoreConfig: () => setConfig(defaultConfig),
    runSimulation,
    clearResult: simulation.reset,
  }
}

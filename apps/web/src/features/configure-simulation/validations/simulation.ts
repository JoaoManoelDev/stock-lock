import type { SimulationConfig } from "../types"

export function canSimulate(config: SimulationConfig) {
  return Boolean(config.productId) && config.customers.length > 0
}

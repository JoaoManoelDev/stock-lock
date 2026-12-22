import type { SimulationConfig } from "./types"

export const customers = ["Ana", "João", "Carla", "Diego", "Elisa", "Felipe"]

export const defaultConfig: SimulationConfig = {
  productId: "",
  customers: ["Ana", "João"],
  requests: 1,
  units: 1,
  mode: "parallel",
  strategy: "atomic",
}

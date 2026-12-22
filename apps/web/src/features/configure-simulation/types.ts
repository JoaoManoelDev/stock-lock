export type SimulationConfig = {
  productId: string
  customers: string[]
  requests: number
  units: number
  mode: "parallel" | "sequential"
  strategy: "atomic" | "optimistic" | "pessimistic"
}

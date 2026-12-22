import type { SimulationEvent } from "@/types/simulation"

export function countEvents(events: SimulationEvent[]) {
  const total = events.length
  const approved = events.filter((event) => event.approved).length
  return { total, approved, rejected: total - approved }
}

export function describeEvent({ approved, units }: SimulationEvent) {
  if (!approved) return "Estoque insuficiente"
  return `Compra de ${units} ${units === 1 ? "unidade" : "unidades"}`
}

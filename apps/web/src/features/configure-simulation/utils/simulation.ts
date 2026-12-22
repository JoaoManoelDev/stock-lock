import type { SimulationEvent, SimulationResult } from "@/types/simulation"
import { withdrawStock } from "../services/simulation"
import type { SimulationConfig } from "../types"

function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  return date.toTimeString().slice(0, 8) + "." + String(date.getMilliseconds()).padStart(3, "0")
}

export async function simulate(config: SimulationConfig, product: string): Promise<SimulationResult> {
  const { customers, requests, units, mode } = config
  const total = customers.length * requests
  const batchSize = mode === "parallel" ? 6 : 1
  const start = performance.now()
  const events: SimulationEvent[] = []

  async function sendRequest(id: number) {
    const sent = performance.now()
    const result = await withdrawStock(config)
    events.push({
      id,
      customer: customers[id % customers.length],
      time: formatTime(Date.now()),
      units,
      ...result,
      duration: Math.round(performance.now() - sent),
    })
  }

  for (let offset = 0; offset < total; offset += batchSize) {
    const count = Math.min(batchSize, total - offset)
    const batch = Array.from({ length: count }, (_, index) => sendRequest(offset + index))
    const results = await Promise.allSettled(batch)
    if (results.some((result) => result.status === "rejected")) break
  }

  return {
    product,
    events,
    elapsed: Math.round(performance.now() - start),
    interrupted: events.length < total,
  }
}

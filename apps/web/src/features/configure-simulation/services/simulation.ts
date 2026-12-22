import { api } from "@/lib/api"
import type { SimulationConfig } from "../types"

type WithdrawalResult = {
  approved: boolean
  before: number
  after: number
}

export async function withdrawStock({ productId, units, strategy }: SimulationConfig) {
  const { data } = await api.post<WithdrawalResult>(`/inventory/${productId}/withdrawals`, {
    units,
    strategy,
  })
  return data
}

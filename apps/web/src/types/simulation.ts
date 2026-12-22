export type SimulationEvent = {
  id: number
  customer: string
  time: string
  approved: boolean
  units: number
  before: number
  after: number
  duration: number
}

export type SimulationResult = {
  product: string
  events: SimulationEvent[]
  elapsed: number
  interrupted: boolean
}

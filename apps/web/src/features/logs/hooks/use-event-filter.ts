import { useState } from "react"
import type { SimulationEvent } from "@/types/simulation"
import type { EventFilter } from "../types"

export function useEventFilter(events: SimulationEvent[]) {
  const [filter, setFilter] = useState<EventFilter>("all")
  const visible = filter === "all"
    ? events
    : events.filter((event) => event.approved === (filter === "approved"))

  return { filter, setFilter, visible }
}

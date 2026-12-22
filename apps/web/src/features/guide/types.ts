import type { chapters } from "./content/chapters"

export type Chapter = (typeof chapters)[number]
export type Topic = Chapter["id"]

export type Step = {
  label: string
  title: string
  text: string
  code?: string
}

export type OrderStep = Step & {
  customers: [string, string]
  action: string
  stock: number
}

export type OrderTopic = Exclude<Topic, "inventory" | "practice" | "quiz" | "transaction">
